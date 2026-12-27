import { matrix, mean, sum, fmt, vec, distance } from "./math.js";
export function project(X, angle) {
  matrix(X);
  if (X[0].length !== 2) throw Error("Use two columns.");
  const origin = [0, 1].map((j) => mean(X.map((v) => v[j]))),
    Z = X.map((v) => v.map((x, j) => x - origin[j]));
  const cov = (j, k) => mean(Z.map((v) => v[j] * v[k])),
    a = cov(0, 0),
    b = cov(1, 1),
    c = cov(0, 1);
  const best = Math.atan2(2 * c, a - b) / 2,
    t = angle == null ? best : (angle * Math.PI) / 180,
    u = [Math.cos(t), Math.sin(t)];
  const scores = Z.map(([x, y]) => x * u[0] + y * u[1]),
    Y = scores.map((s) => u.map((v) => s * v)),
    errors = Z.map((z, i) => distance(z, Y[i]) ** 2);
  return {
    Z,
    Y,
    errors,
    origin,
    best: (best * 180) / Math.PI,
    scores,
    u,
    a,
    b,
    c,
    retained: a + b ? mean(scores.map((s) => s * s)) / (a + b) : null,
  };
}
export const lesson = {
  question: "How much fits on a line?",
  lead: "A probe has room to send one number per crater. Keep a shadow of each fictional [width, depth] pair on a line. Rotate the line to shorten the lost part.",
  chartTitle: "Centred crater survey · metres",
  topic: "Find the direction with the most spread",
  concept:
    "Subtract each column mean. Variance averages squared offsets. Covariance averages x offset times y offset. Positive covariance means high values tend to occur together. Rotate a unit arrow u. A shadow’s signed length is x × u₁ + y × u₂. Multiply u by that length to reconstruct the centred pair.",
  try: "Try 0° then 90°. The small connectors show what the probe discards. PCA chooses the axis with greatest variance in shadow lengths. Its arrow is an eigenvector of the covariance matrix, meaning that multiplying by the matrix only scales it. Reversing the arrow flips the scores and preserves the shadows.",
  limits:
    "Population averages divide by the row count. The retained fraction is shadow variance divided by total variance. Equal principal variances have no preferred direction. Constant data have no spread to retain. Correlation cannot establish causation.",
  defaults: { id: 0, angle: 0, mode: "Rotate", sample: "Craters" },
  controls: {
    angle: ["Degrees", 0, 180],
    mode: ["Direction", ["Rotate", "PCA"]],
    sample: ["Data", ["Craters", "Constant"]],
  },
  compute(p) {
    const X = [
      [2, 2],
      [3, 4],
      [4, 2],
      [6, 5],
      [8, 6],
      [9, 8],
      [10, 7],
    ].map((v) => (p.sample === "Constant" ? [4, 4] : v));
    const r = project(X, p.mode === "Rotate" ? p.angle : null),
      { Z, Y, origin, best, scores, u, a, b, c, retained, errors } = r,
      labels = X.map((_, i) => "C" + i),
      i = Math.min(p.id, X.length - 1);
    return {
      labels,
      ...r,
      plots: [
        {
          points: Z,
          lines: [
            [u.map((v) => -6 * v), u.map((v) => 6 * v), "#bb97ff"],
            ...Z.map((v, j) => [v, Y[j]]),
          ],
          bounds: [
            [-6, 6],
            [-6, 6],
          ],
          tick: 2,
          caption: "Width offset × depth offset · violet axis",
        },
        {
          points: scores.map((x) => [x, 0]),
          bounds: [
            [-6, 6],
            [-1, 1],
          ],
          tick: 2,
          caption: "Transmitted signed length →",
        },
      ],
      legend: [["Selected"], ["Survey", 0]],
      result:
        "Retained " +
        (retained === null ? "undefined" : fmt(100 * retained) + "%") +
        "\nMean squared loss " +
        fmt(mean(errors)) +
        " m²\nPCA angle " +
        (a === b && !c ? "any" : fmt(best) + "°"),
      note:
        "Means " +
        vec(origin) +
        " · variances " +
        vec([a, b]) +
        " · covariance " +
        fmt(c),
      info:
        labels[i] +
        " " +
        vec(X[i]) +
        " − " +
        vec(origin) +
        " = " +
        vec(Z[i]) +
        "\nDot with " +
        vec(u) +
        " → " +
        fmt(scores[i]),
      calculation:
        "Shadow " +
        vec(Y[i]) +
        " + means → " +
        vec(Y[i].map((x, j) => x + origin[j])) +
        "\nSquared residual " +
        fmt(errors[i]) +
        " m²",
      headers: ["Site", "Raw", "Centred", "Score", "Shadow", "Squared loss"],
      rows: X.map((v, j) => [
        labels[j],
        vec(v),
        vec(Z[j]),
        fmt(scores[j]),
        vec(Y[j]),
        fmt(errors[j]),
      ]),
    };
  },
};
