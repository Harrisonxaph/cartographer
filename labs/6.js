import { rank, fmt, vec, mean } from "./math.js";
const X = [
  [1, 2],
  [2, 1],
  [2, 3],
  [3, 2],
  [5, 5],
  [6, 4],
  [6, 6],
  [7, 5],
];
const types = [
  "Scout",
  "Scout",
  "Carrier",
  "Scout",
  "Carrier",
  "Scout",
  "Carrier",
  "Carrier",
];
const hours = [2, 3, 5, 4, 8, 6, 9, 10];
const test = [
  [[1, 1], "Scout", 2],
  [[3, 3], "Scout", 4],
  [[5, 4], "Carrier", 7],
  [[7, 6], "Carrier", 10],
];
export function predict(q, k, metric) {
  if (!Number.isInteger(k) || k < 1 || k > X.length)
    throw Error("K must be between 1 and 8.");
  const order = rank(X, q, metric),
    chosen = order.slice(0, k);
  const scouts = chosen.filter((r) => types[r.i] === "Scout").length;
  return {
    order,
    chosen,
    scouts,
    vote: 2 * scouts === k ? "Tie" : 2 * scouts > k ? "Scout" : "Carrier",
    estimate: mean(chosen.map((r) => hours[r.i])),
  };
}
export const lesson = {
  question: "What kind of robot just arrived?",
  lead: "Eight fictional robots have known roles and battery lives. Compare a newcomer Q by speed and lifting capacity. Start with one neighbour, then let several vote.",
  chartTitle: "Robot test range",
  topic: "From one comparison to a prediction",
  concept:
    "Each point stores [speed in m/s, lift in kg]. Subtract Q from each pair. Euclidean distance squares both differences, adds and takes the root. Manhattan distance adds their absolute values. Rank from smallest to largest. K is the number of examples you keep.",
  try: "Classification chooses the most common role. Regression averages battery hours. Change K from 1 to 3, then try 8. The four separate check robots below never join the training rows. Accuracy counts correct roles, treating ties as unresolved. MAE averages absolute errors in hours.",
  limits:
    "One numerical unit on each axis has equal weight by design. These scores are not physical metres. An equal distance at the cutoff is resolved by earlier row ID. A tied vote remains a tie. Comparing K here is exploratory tuning. A final evaluation would need untouched data. Fit any scaler on training rows only. Scikit-learn KNeighborsClassifier and KNeighborsRegressor take a training table and targets, then predict from neighbouring votes or values. They automate the same operations, with their own tie rules.",
  defaults: { id: 0, speed: 3, lift: 4, k: 3, metric: "Euclidean" },
  controls: {
    speed: ["Q speed", 0, 8],
    lift: ["Q lift", 0, 8],
    k: ["K neighbours", 1, 8],
    metric: ["Distance", ["Euclidean", "Manhattan"]],
  },
  compute(p) {
    if (p.id > X.length) p.id = 0;
    const q = [p.speed, p.lift],
      labels = ["Q", ...X.map((_, i) => "R" + (i + 1))],
      points = [q, ...X];
    const { order, chosen, vote, estimate, scouts } = predict(q, p.k, p.metric);
    const checks = [...new Set([1, 3, 5, p.k])].map((k) => {
      const trials = test.map(([v, t, h]) => {
        const r = predict(v, k, p.metric);
        return [+(r.vote === t), Math.abs(h - r.estimate)];
      });
      return (
        "K " +
        k +
        " · " +
        trials.filter((v) => v[0]).length +
        "/4 correct · MAE " +
        fmt(mean(trials.map((t) => t[1]))) +
        " h"
      );
    });
    const names = chosen.map((r) => labels[r.i + 1]),
      i = p.id - 1;
    const first = X[order[0].i];
    return {
      plots: [
        {
          points,
          labels,
          groups: [7, ...types.map((t) => +(t === "Carrier"))],
          bounds: [
            [0, 8],
            [0, 8],
          ],
          tick: 1,
          lines: chosen.map((r) => [q, X[r.i]]),
          caption: "Speed → · Lift ↑",
        },
      ],
      legend: [
        ["Scout", 0],
        ["Carrier", 1],
        ["Q · newcomer", 7],
        ["Ring · selected"],
      ],
      result:
        "Nearest · " +
        names.join(", ") +
        "\nScout " +
        scouts +
        " / Carrier " +
        (p.k - scouts) +
        "\nRole · " +
        vote +
        "\nBattery · " +
        fmt(estimate) +
        " h",
      note: "Tap a point or select its ID below. Lines connect Q to its K nearest training rows. No scaling is fitted.",
      labels,
      info:
        labels[p.id] +
        " " +
        vec(points[p.id]) +
        (i < 0 ? " · query" : " · " + types[i] + " · " + hours[i] + " h") +
        "\nRanked from Q\n" +
        order
          .map(
            (r, j) =>
              j +
              1 +
              ". R" +
              (r.i + 1) +
              " · " +
              fmt(r.d) +
              (j < p.k ? " ✓" : ""),
          )
          .join("\n"),
      calculation:
        "Closest row " +
        vec(first) +
        " minus " +
        vec(q) +
        "\nDifferences " +
        vec(first.map((x, j) => x - q[j])) +
        " → " +
        fmt(order[0].d) +
        "\nHours " +
        vec(chosen.map((r) => hours[r.i])) +
        " → mean " +
        fmt(estimate) +
        "\n\nHeld-out checks\n" +
        checks.join("\n"),
      headers: ["ID", "Features", "Role", "Hours", "Score"],
      rows: order.map((r) => [
        labels[r.i + 1],
        vec(X[r.i]),
        types[r.i],
        hours[r.i],
        fmt(r.d),
      ]),
      test,
    };
  },
};
