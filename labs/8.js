import { matrix, distance, vec, fmt } from "./math.js";
import { field, kmeans } from "./7.js";
export function density(X, eps, min) {
  matrix(X);
  if (!Number.isFinite(eps) || eps <= 0 || !Number.isInteger(min) || min < 1)
    throw Error("Use a positive radius and sample count.");
  const sets = X.map((v) =>
      X.flatMap((w, i) => (distance(v, w) <= eps ? [i] : [])),
    ),
    core = sets.map((s) => s.length >= min),
    groups = X.map(() => -1);
  let count = 0;
  for (let i = 0; i < X.length; i++) {
    if (!core[i] || groups[i] >= 0) continue;
    const q = [i];
    groups[i] = count;
    for (const j of q)
      for (const h of sets[j])
        if (groups[h] < 0) {
          groups[h] = count;
          if (core[h]) q.push(h);
        }
    count++;
  }
  return {
    groups,
    count,
    sets,
    roles: groups.map((g, i) =>
      core[i] ? "Core" : g < 0 ? "Noise" : "Border",
    ),
  };
}
export const lesson = {
  question: "Which signals belong together?",
  lead: "A radio telescope sees fictional signals across the sky. Count dots inside a circle, including the dot at its centre. Can a chain of overlapping neighbourhoods follow a curve?",
  chartTitle: "Sky offsets · horizontal × vertical",
  topic: "Let dense regions grow",
  concept:
    "Epsilon is the radius. At radius 1 a point exactly 1 away counts. A core reaches the minimum count including itself. Linked cores form a group. A non-core within reach of a core is a border point. The rest are noise at this setting.",
  try: "At the start S2 sees S1, S2 and S3. Select S1. It can join through S2 but cannot extend the chain. Raise the minimum by one. Then reset and try Arcs. K-means always assigns every row.",
  limits:
    "A border touching two groups joins the first one reached in row order. Noise need not be a mistake. One global radius can merge dense regions or miss sparse ones. Both maps use the same units. Colour numbers are local to each algorithm.",
  defaults: { id: 1, shape: "Chain", radius: 10, min: 3, k: 2 },
  controls: {
    shape: ["Sky", ["Chain", "Arcs", "Unequal density"]],
    radius: ["Radius × 10", 1, 35],
    min: ["Min samples", 1, 8],
    k: ["K-means K", 1, 4],
  },
  compute(p) {
    const X =
      p.shape === "Chain"
        ? [
            [1, 2],
            [2, 2],
            [3, 2],
            [6, 6],
            [7, 6],
            [8, 6],
            [9, 9],
          ]
        : field(p.shape);
    if (!X[p.id]) p.id = 0;
    const eps = p.radius / 10,
      { groups, sets, roles, count } = density(X, eps, p.min),
      km = kmeans(X, p.k, 4).at(-1),
      labels = X.map((_, i) => "S" + (i + 1)),
      plot = {
        points: X,
        bounds: [
          [0, 10],
          [0, 10],
        ],
        tick: 1,
      },
      name = (g) => (g < 0 ? "—" : g + 1);
    return {
      labels,
      plots: [
        { ...plot, groups, radius: eps, caption: "DBSCAN · ε = " + fmt(eps) },
        {
          ...plot,
          groups: km.groups,
          centers: km.centers,
          caption: "K-means · seed 4",
        },
      ],
      legend: [["Selected"], ["Noise", -1]],
      result:
        count +
        " density groups · " +
        roles.filter((v) => v === "Noise").length +
        " noise\nRadius " +
        fmt(eps),
      note: "Circle shows the inclusive distance threshold. The radius control uses tenths of a map unit.",
      info:
        labels[p.id] +
        " " +
        vec(X[p.id]) +
        " · " +
        roles[p.id] +
        " · group " +
        name(groups[p.id]),
      calculation:
        sets[p.id].map((i) => labels[i]).join(", ") +
        "\n" +
        sets[p.id].length +
        " ≥ " +
        p.min +
        " → " +
        (sets[p.id].length >= p.min),
      headers: ["ID", "Offsets", "Gap", "Count", "Role", "DBSCAN", "K-means"],
      rows: X.map((v, i) => [
        labels[i],
        vec(v),
        fmt(distance(v, X[p.id])),
        sets[i].length,
        roles[i],
        name(groups[i]),
        km.groups[i] + 1,
      ]),
    };
  },
};
