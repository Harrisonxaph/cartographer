import { caseStore } from "./case-store.js";
import { workshop } from "./workshop.js";
import {
  original,
  analyse,
  validate,
  methods,
  display,
  fmt,
  pair,
  trace,
  tasks,
  check,
} from "./scalers.js";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const state = {
  version: 1,
  p: original,
  example: 0,
  task: 0,
  history: [],
  attempts: [],
  answers: tasks.map((t) => t[6] || ""),
  help: tasks.map(() => 0),
  guided: [],
};
const save = caseStore({
  name: "scaling",
  number: "005",
  state,
  tasks,
  check,
  validate,
  validSelection: () => true,
  refresh() {
    render();
    practice();
    logbook();
  },
});
const { pause, show, practice, logbook } = workshop({
  state,
  tasks,
  check,
  save,
  trace,
  drawFrame: (_, frame) =>
    put("mini", frame?.focus || "Trace the arithmetic one line at a time."),
});
const names = ["Q", "A", "B", "O"],
  titles = ["East m · North m", "East cm · North m"];
function update(p, label) {
  validate(p);
  if (JSON.stringify(state.p) === JSON.stringify(p)) return;
  state.history.push({ before: state.p, after: p, label });
  state.p = p;
  render();
}
const buttons = Array.from($("methods").children);
buttons.forEach(
  (b, method) =>
    (b.onclick = () =>
      update({ ...state.p, method }, "Method · " + methods[method])),
);
$("reset").onclick = () => update(original, "Reset all");
$("restore").onclick = () =>
  update({ ...state.p, docks: original.docks }, "Restore docks");
$("constant").onclick = () =>
  update(
    { ...state.p, docks: state.p.docks.map(([, y]) => [0, y]) },
    "Set dock east values to zero",
  );
$("weight").oninput = (e) =>
  update({ ...state.p, weight: e.target.valueAsNumber }, "East weight");
$("outlier").onchange = (e) =>
  update({ ...state.p, outlier: e.target.checked }, "Distant reference");
const inputs = [];
for (let i = 0; i < 2; i++) {
  const row = $("docks").insertRow(),
    th = document.createElement("th");
  th.textContent = names[i + 1];
  row.append(th);
  for (let j = 0; j < 2; j++) {
    const input = document.createElement("input"),
      label = th.textContent + (j ? " north" : " east");
    Object.assign(input, {
      type: "number",
      inputMode: "numeric",
      min: 0,
      max: 6,
      required: true,
    });
    input.setAttribute("aria-label", label + " in metres");
    input.oninput = () => {
      if (!input.validity.valid)
        return put(
          "error",
          "Use a whole number from 0 to 6. The last valid map remains in place.",
        );
      put("error", "");
      const docks = structuredClone(state.p.docks);
      docks[i][j] = input.valueAsNumber;
      update({ ...state.p, docks }, label);
    };
    input.onblur = () => {
      if (!input.validity.valid) {
        input.value = state.p.docks[i][j];
        put("error", "");
      }
    };
    row.insertCell().append(input);
    inputs.push({ i, j, input });
  }
}
for (const [i, title] of titles.entries()) {
  const panel = document.createElement("div");
  panel.className = "panel";
  panel.innerHTML =
    "<h3>" +
    title +
    '<strong id="winner' +
    i +
    '"></strong></h3>' +
    ["A", "B"]
      .map(
        (n) =>
          '<div class="barline">' +
          n +
          '<div class="track" aria-hidden="true"><i></i></div><output aria-label="Dock ' +
          n +
          ' score"></output></div>',
      )
      .join("");
  $("charts").append(panel);
}
function map(docks) {
  const parts = [];
  for (let i = 0; i <= 6; i++) {
    const x = 74 + i * 26,
      y = 172 - i * 26;
    parts.push(
      '<path d="M' + x + " 16V172 M74 " + y + 'H230" stroke="#304660"/>',
    );
    if (i > 0)
      parts.push(
        '<text x="' +
          x +
          '" y="189">' +
          i +
          '</text><text x="54" y="' +
          (y + 4) +
          '">' +
          i +
          "</text>",
      );
  }
  parts.push(
    '<text x="267" y="176">East</text><text x="27" y="97">North</text>',
  );
  const points = [[0, 0], ...docks];
  points.forEach(([a, b], i) => {
    const x = 74 + a * 26,
      y = 172 - b * 26,
      color = ["#ffbf59", "#68e4fa", "#b49aff"][i];
    if (i)
      parts.push(
        '<path d="M74 172L' +
          x +
          " " +
          y +
          '" stroke="' +
          color +
          '" stroke-width="2" stroke-dasharray="4 3"/>',
      );
  });
  points.forEach(([a, b], i) => {
    const matches = points.flatMap(([x, y], j) =>
      x === a && y === b ? [j] : [],
    );
    if (matches[0] !== i) return;
    const x = 74 + a * 26,
      y = 172 - b * 26,
      color = ["#ffbf59", "#68e4fa", "#b49aff"][i];
    parts.push(
      '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="10" fill="' +
        color +
        '"/><text style="fill:#081423;stroke:none;font-weight:bold" x="' +
        x +
        '" y="' +
        (y + 4) +
        '">' +
        names[i] +
        "</text>",
    );
  });
  $("map").innerHTML = parts.join("");
  const overlap = points.flatMap(([a, b], i) =>
    points
      .slice(i + 1)
      .flatMap(([x, y], j) =>
        x === a && y === b ? [names[i] + " and " + names[i + j + 1]] : [],
      ),
  );
  put(
    "overlap",
    overlap.length ? "Shared positions · " + overlap.join(", ") : "",
  );
}
const scoreText = (r) => r.scores.map(display).join(" vs ") + " → " + r.winner;
function history() {
  function describe(p) {
    const [m, cm] = analyse(p);
    return (
      p.docks.map(pair).join(" / ") +
      " · " +
      methods[p.method] +
      " · w " +
      p.weight +
      (p.outlier ? " · O included" : " · no O") +
      "\nMetres " +
      scoreText(m) +
      "\nMixed " +
      scoreText(cm)
    );
  }
  put(
    "changes",
    state.history
      .map(
        (h) =>
          h.label +
          "\nBefore " +
          describe(h.before) +
          "\nAfter " +
          describe(h.after),
      )
      .join("\n\n") || "No changes yet.",
  );
}
$("changes").parentElement.ontoggle = history;
function table(r, title) {
  const rows = r.raw
    .map(
      (v, i) =>
        "<tr><th>" +
        names[i] +
        "</th><td>" +
        pair(v) +
        "</td><td>" +
        pair(r.scaled[i]) +
        "</td></tr>",
    )
    .join("");
  const stats = ["min", "max", "range", "mean", "variance", "std"]
    .map(
      (key, i) =>
        "<tr><th>" +
        ["Min", "Max", "Range", "Mean", "Variance", "Std dev"][i] +
        "</th>" +
        r.stats.map((s) => "<td>" + display(s[key]) + "</td>").join("") +
        "</tr>",
    )
    .join("");
  return (
    "<h3>" +
    title +
    "</h3><table><tr><th>Row</th><th>Raw</th><th>Used</th></tr>" +
    rows +
    "</table><table><tr><th>Statistic</th><th>East</th><th>North</th></tr>" +
    stats +
    "</table>"
  );
}
function render() {
  pause();
  const p = state.p,
    results = analyse(p),
    [m, cm] = results;
  const physical = p.method === 0 && p.weight === 1;
  put("error", "");
  inputs.forEach(({ input, i, j }) => (input.value = p.docks[i][j]));
  buttons.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(p.method === i)),
  );
  $("weight").value = p.weight;
  put("weightValue", p.weight);
  $("outlier").checked = p.outlier;
  if (p.outlier || p.weight !== 1) $("advanced").open = true;
  map(p.docks);
  results.forEach((r, i) => {
    put("winner" + i, r.winner === "Tie" ? "Tie" : "Nearest " + r.winner);
    const max = Math.max(...r.scores);
    $("charts")
      .children[i].querySelectorAll(".barline")
      .forEach((el, j) => {
        el.querySelector("i").style.width =
          (max ? (100 * r.scores[j]) / max : 0) + "%";
        el.querySelector("output").textContent =
          display(r.scores[j]) + (physical && !i ? " m" : "");
      });
  });
  let verdict =
    m.winner !== cm.winner
      ? "The choice changes. Only the east unit differs between panels."
      : p.method
        ? "Both panels agree after scaling. The units cancel within each column."
        : "Both panels currently agree. A unit change can still alter the scores.";
  if (m.winner === "Tie" && cm.winner === "Tie")
    verdict += " Both docks have equal scores in each panel.";
  put("verdict", verdict);
  put(
    "settings",
    methods[p.method] +
      " · East weight " +
      p.weight +
      (p.outlier ? " · Outlier on" : " · Outlier off"),
  );
  const other = analyse({ ...p, outlier: !p.outlier })[0];
  put(
    "effect",
    "Metre panel " +
      (p.outlier ? "without" : "with") +
      " O · " +
      scoreText(other) +
      ". Current · " +
      scoreText(m) +
      ". " +
      (p.method
        ? "The reference participates in both column statistics."
        : "Raw distances ignore reference rows."),
  );
  $("tables").innerHTML = results.map((r, i) => table(r, titles[i])).join("");
  const raw = analyse({ ...p, method: 0, weight: 1 });
  put(
    "rawMath",
    "Raw, equal weights · A vs B\nMetres " +
      scoreText(raw[0]) +
      "\nMixed " +
      scoreText(raw[1]),
  );
  const s = cm.stats[0],
    x = cm.raw[1][0],
    col = cm.raw.map((v) => v[0]);
  put(
    "minMath",
    "East in cm · " +
      pair(col) +
      "\nRange = " +
      s.max +
      " − " +
      s.min +
      " = " +
      s.range +
      "\nA → " +
      (s.range
        ? "(" +
          x +
          " − " +
          s.min +
          ") / " +
          s.range +
          " → " +
          display((x - s.min) / s.range)
        : "0 · constant column"),
  );
  put(
    "stdMath",
    "East mean = (" +
      col.join(" + ") +
      ") / " +
      col.length +
      " → " +
      display(s.mean) +
      " cm\nSquared gaps · " +
      pair(s.squares) +
      "\nVariance → " +
      display(s.variance) +
      " cm²\nσ → " +
      display(s.std) +
      " cm\nA → " +
      (s.std
        ? "(" +
          x +
          " − " +
          fmt(s.mean) +
          ") / " +
          fmt(s.std) +
          " → " +
          display((x - s.mean) / s.std)
        : "0 · constant column"),
  );
  put(
    "weighted",
    methods[p.method] +
      " · current settings\n" +
      results
        .map(
          (r, i) =>
            titles[i] +
            "\n" +
            r.gaps
              .map(
                ([x, y], j) =>
                  names[j + 1] +
                  " · √(" +
                  p.weight +
                  " × " +
                  fmt(x) +
                  "² + " +
                  fmt(y) +
                  "²) → " +
                  display(r.scores[j]),
              )
              .join("\n"),
        )
        .join("\n\n"),
  );
  $("example").selectedIndex = state.example;
  show(-1);
  save();
  if ($("changes").parentElement.open) history();
}
render();
practice();
logbook();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => put("message", "Offline cache unavailable."));
