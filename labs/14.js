import { parse, reduce } from "./import.js";
import { mean, fmt, vec, rank } from "./math.js";
import { kmeans } from "./7.js";
import { density } from "./8.js";
export const sample = parse(
  "label,speed,lift,battery\nA,2,6,40\nB,4,8,39\nC,3,5,80\nD,8,1,92\nE,7,2,90\nF,6,3,77",
  "csv",
);
let data = sample;
export function analyse(D, p) {
  const indices = D.names.flatMap((_, i) => (p.mask & (1 << i) ? [i] : []));
  if (indices.length < 2) throw Error("Choose at least two features.");
  const fields = indices.map((i) => D.names[i]),
    cols = indices.map((i) => D.X.map((v) => v[i]));
  const stats = cols.map((col) => {
    const avg = mean(col),
      min = Math.min(...col),
      max = Math.max(...col);
    return {
      avg,
      min,
      max,
      sd: min === max ? 0 : Math.sqrt(mean(col.map((x) => (x - avg) ** 2))),
    };
  });
  const X = D.X.map((v) =>
    indices.map((h, j) => {
      const { avg, min, max, sd } = stats[j];
      return p.scale === "Raw"
        ? v[h]
        : p.scale === "Range"
          ? max === min
            ? 0
            : (v[h] - min) / (max - min)
          : sd
            ? (v[h] - avg) / sd
            : 0;
    }),
  );
  const { points, loss, axes } = reduce(X, p.map);
  const groups =
    p.method === "K-means"
      ? kmeans(X, Math.min(p.k, X.length), p.seed).at(-1).groups
      : density(X, p.eps / 10, p.min).groups;
  const order = rank(X, X[p.id], p.metric, p.id),
    labels = D.labels,
    i = p.id;
  return {
    labels,
    source: D,
    fields,
    stats,
    X,
    groups,
    loss,
    axes,
    order,
    plots: [
      {
        points,
        groups,
        caption: p.map === "PCA" ? "PC1 × PC2" : fields.slice(0, 2).join(" × "),
      },
    ],
    legend: [["Selected"], ["Noise", -1]],
    result:
      fields.length +
      " features · " +
      X.length +
      " rows\nNearest " +
      labels[order[0].i] +
      " · " +
      fmt(order[0].d) +
      "\nVariance omitted " +
      (loss === null ? "undefined" : fmt(loss * 100) + "%"),
    note:
      "Neighbour metric applies to the full selected table. Clustering always uses Euclidean geometry. K is capped at row count. DBSCAN radius " +
      fmt(p.eps / 10) +
      ". Group −1 denotes noise. Equal distances keep source order.",
    info:
      labels[i] +
      "\nRaw " +
      vec(D.X[i]) +
      "\n" +
      fields.join(" / ") +
      " " +
      vec(X[i]) +
      "\nMap " +
      vec(points[i]) +
      " · group " +
      groups[i],
    calculation:
      "Closest rows\n" +
      order
        .slice(0, 5)
        .map((r) => labels[r.i] + " · " + fmt(r.d))
        .join("\n") +
      "\nProjection axes " +
      axes.map(vec).join(" / "),
    headers: ["ID", "Raw", "Selected & scaled", "Map", "Group"],
    rows: X.map((v, j) => [
      labels[j],
      vec(D.X[j]),
      vec(v),
      vec(points[j]),
      groups[j],
    ]),
  };
}
export const lesson = {
  question: "What does your dataset reveal?",
  lead: "Try six fictional robots or load a local file. Change one feature at a time and watch which neighbours change. Experiment exports include original data.",
  topic: "Define the comparison before drawing",
  chartTitle: "Local observations",
  concept:
    "Start with raw speed, lift and battery scores. Range scaling subtracts each column minimum and divides by its span. Standard scaling subtracts the mean and divides by population standard deviation. Constant columns become zero when scaled. Scaling changes how much a feature contributes.",
  try: "Keep two or more columns. First axes displays the first two selected columns in source order. PCA centres and rotates to keep maximum variance. Compare nearest rows before and after scaling. K and seed control K-means. Radius and minimum count control DBSCAN.",
  limits:
    "Exploratory fits use all rows. Text lines become counts of whitespace-separated words, Unicode characters, question marks and ASCII digits. These features cannot establish meaning. Review exports before sharing. Reloading drops imported rows. Progress retains numerical settings and practice only.",
  defaults: {
    id: 0,
    mask: 4095,
    scale: "Raw",
    metric: "Euclidean",
    map: "First axes",
    method: "K-means",
    k: 2,
    seed: 4,
    eps: 10,
    min: 3,
  },
  controls: {
    scale: ["Scaling", ["Raw", "Range", "Standard"]],
    metric: ["Ranking", ["Euclidean", "Manhattan"]],
    map: ["Projection", ["First axes", "PCA"]],
    method: ["Clusters", ["K-means", "DBSCAN"]],
    k: ["K", 1, 8],
    seed: ["Seed", 1, 99],
    eps: ["Radius × 10", 1, 100],
    min: ["Min samples", 1, 12],
  },
  validate(p) {
    if (!Number.isInteger(p.mask) || p.mask < 1 || p.mask > 4095) throw Error();
  },
  compute(p) {
    p.k = Math.min(p.k, data.X.length);
    if (!data.X[p.id]) p.id = 0;
    if (data.names.filter((_, i) => p.mask & (1 << i)).length < 2)
      p.mask = 4095;
    return analyse(data, p);
  },
  mount({ read, change, clearHistory, onSource }) {
    const host = document.getElementById("extra");
    host.innerHTML =
      '<details><summary>Local file &amp; features</summary><p>UTF-8 · 64 KiB · 3–300 rows · 2–12 numeric columns. CSV header or JSON array of records with optional first label field. Or TXT with one observation per line. Labels up to 300 characters. Nonzero magnitudes 0.000001 to 1000000. Case 014 drops files on reload. Case 015 also keeps a temporary tab copy for recovery. Remove data clears it.</p><input type="file" id="file" aria-label="Local observations" accept=".csv,.json,.txt"><button id="remove">Cancel / remove data</button><p role="status" id="fileStatus"></p><fieldset id="fields"><legend>Choose at least two</legend></fieldset></details>';
    const file = host.querySelector("input"),
      status = host.querySelector("#fileStatus"),
      fields = host.querySelector("#fields");
    let generation = 0;
    function populate() {
      fields.querySelectorAll("label").forEach((l) => l.remove());
      data.names.forEach((name, i) => {
        const label = document.createElement("label"),
          box = document.createElement("input");
        box.type = "checkbox";
        box.onchange = () => {
          const mask = read()[0].mask ^ (1 << i);
          if (data.names.filter((_, j) => mask & (1 << j)).length < 2) {
            box.checked = true;
            status.textContent = "Keep at least two columns.";
            return;
          }
          change({ mask }, "Feature " + i);
        };
        label.append(box, name);
        fields.append(label);
      });
    }
    function replace(D) {
      generation++;
      data = D;
      clearHistory();
      onSource?.();
      populate();
      change(lesson.defaults, "Select");
      status.textContent =
        (D === sample ? "Fictional sample" : "Local " + D.format) +
        " · " +
        D.X.length +
        " observations";
    }
    populate();
    host.querySelector("#remove").onclick = () => {
      generation++;
      file.value = "";
      replace(sample);
    };
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      file.value = "";
      const turn = ++generation;
      try {
        if (f.size > 65536) throw Error("File exceeds 64 KiB.");
        const raw = new TextDecoder("utf-8", { fatal: true }).decode(
          await f.arrayBuffer(),
        );
        if (turn === generation)
          replace(parse(raw, f.name.split(".").pop().toLowerCase()));
      } catch (e) {
        if (turn === generation)
          status.textContent = e.message + " Previous data retained.";
      }
    };
    return replace;
  },
  after(p) {
    document
      .querySelectorAll("#fields input")
      .forEach((box, i) => (box.checked = !!(p.mask & (1 << i))));
  },
};
export const isSample = () => data === sample;
