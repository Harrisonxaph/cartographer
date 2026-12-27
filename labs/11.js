import { near, mean, fmt, vec } from "./math.js";
const data =
  typeof window === "undefined"
    ? null
    : await (await fetch("./labs/projections.json")).json();
export function compare(A, B, k) {
  const expected = A.map((_, i) => near(A, i, k)),
    visible = B.map((_, i) => near(B, i, k));
  return {
    visible,
    recall: mean(
      visible.map(
        (row, i) => row.filter((j) => expected[i].includes(j)).length / k,
      ),
    ),
  };
}
export const lesson = {
  question: "Can you trust this gap?",
  lead: "Follow a simulated spacecraft through 72 readings. Five features describe its orbit. Each map shows exactly the same observations. Tap a dot to find it in all four.",
  topic: "Check neighbours before interpreting islands",
  chartTitle: "Four maps · linked IDs",
  concept:
    "Start with two columns. PCA keeps the most variance on two straight axes. t-SNE matches probabilities of nearby pairs, with perplexity setting the effective neighbourhood size. UMAP builds a weighted neighbour graph and tries to preserve its links in a plane. Its neighbour count controls the scale.",
  try: "Choose a seed and compare islands. A seed fixes random choices. A larger scale changes both nonlinear models in this paired demonstration. For each point, count how many of its K nearest original IDs remain among the K closest on the map. Average the fraction across all rows. One match out of two gives 50%.",
  limits:
    "Recorded Python fits on all rows for exploration. Equal scores use row order. Map axes have independent ranges. t-SNE island sizes and global gaps can be misleading. A high local score cannot validate global separation. Neither method proves that clusters exist.",
  defaults: { id: 0, axes: "0,1", seed: "4", scale: "5", k: 5 },
  controls: {
    axes: ["Columns", ["0,1", "2,3", "3,4"]],
    seed: ["Seed", ["4", "17"]],
    scale: ["Scale", ["5", "20"]],
    k: ["Check K", 1, 12],
  },
  compute(p, D = data) {
    const { X, PCA, variance, versions } = D;
    if (!X[p.id]) p.id = 0;
    const labels = X.map((_, i) => "T" + i),
      A = X.map((v) => p.axes.split(",").map((j) => v[j])),
      names = ["Columns " + p.axes, "PCA", "t-SNE", "UMAP"],
      maps = [A, PCA, ...D[p.seed + "-" + p.scale]],
      checks = maps.map((Y) => compare(X, Y, p.k)),
      i = p.id,
      orig = near(X, i, p.k),
      groups = X.map((_, j) => (orig.includes(j) ? 1 : 0));
    return {
      labels,
      checks,
      plots: maps.map((points, j) => ({
        points,
        groups,
        caption: names[j] + " · " + fmt(100 * checks[j].recall) + "%",
      })),
      legend: [["Selected"], ["Original neighbours", 1], ["Other", 0]],
      result:
        "Mean neighbour recall\n" +
        names.map((s, j) => s + " " + fmt(checks[j].recall)).join("\n"),
      note:
        "Original features [sin t, cos t, t/6, sin 2t, cos 2t] · t advances by π/18 radians. PCA variance kept " +
        fmt(variance * 100) +
        "%. Euclidean distances throughout.",
      info:
        labels[i] +
        " " +
        vec(X[i]) +
        "\nOriginal neighbours " +
        orig.map((j) => labels[j]).join(", ") +
        "\n" +
        names
          .map(
            (s, j) =>
              s +
              " " +
              vec(maps[j][i]) +
              " → " +
              checks[j].visible[i].map((h) => labels[h]).join(", "),
          )
          .join("\n"),
      calculation:
        "scikit-learn / UMAP / NumPy " +
        versions.join(" / ") +
        " · t-SNE random start, auto rate, 1000 iterations, perplexity " +
        p.scale +
        " · UMAP min_dist 0.1, neighbours " +
        p.scale +
        " · seed " +
        p.seed,
      headers: ["Time", "Raw", ...names],
      rows: X.map((v, j) => [labels[j], vec(v), ...maps.map((Y) => vec(Y[j]))]),
      X,
      versions,
    };
  },
};
