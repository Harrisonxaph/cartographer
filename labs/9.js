import { random, rank, near, vec, fmt, mean } from "./math.js";
export function readings(d, seed) {
  const rng = random(seed);
  return Array.from({ length: 48 }, (_, i) =>
    Array.from({ length: 100 }, (_, j) =>
      j === 0
        ? ((i % 8) - 3.5) / 4
        : j === 1
          ? (Math.floor(i / 8) - 2.5) / 3
          : rng() * 2 - 1,
    ).slice(0, d),
  );
}
export function contrast(X, i) {
  const r = rank(X, X[i], undefined, i);
  return (r.at(-1).d - r[0].d) / r.at(-1).d;
}
export const lesson = {
  question: "Can more sensors make matching harder?",
  lead: "Start with a robot’s speed offset. Add its grip offset. Every later sensor reports unrelated random noise. All readings use the same fictional score scale.",
  chartTitle: "Sensor table in space",
  topic: "A list inside a list",
  concept:
    "A matrix is a rectangular table. Each row represents one robot. Each column holds one feature. Shape 48 × 5 means 48 robots with five numbers each. Python starts counting both rows and columns at zero.",
  try: "Keep the seed fixed and increase the column count. The first columns stay identical. Contrast is (farthest gap − nearest gap) ÷ farthest gap, averaged across robots. Smaller contrast makes neighbours harder to distinguish. Compare the two real sensor columns with all 100.",
  limits:
    "This is one simulation of the curse of dimensionality. Splitting each axis in two creates 2 to the power d boxes in d dimensions. Just 48 rows leave most high-dimensional boxes empty. Extra useful measurements could help. Drag the 3D view to orbit. Camera rotation never changes the table.",
  defaults: { id: 0, d: "1", seed: 7, view: "First" },
  controls: {
    d: ["Columns", ["1", "2", "3", "5", "10", "100"]],
    seed: ["Noise seed", 1, 99],
    view: ["Visible axes", ["First", "Last", "Flat"]],
  },
  compute(p) {
    const d = +p.d,
      X = readings(d, p.seed),
      start = p.view === "Last" ? Math.max(0, d - 3) : 0,
      end = p.view === "Flat" ? Math.min(2, d) : Math.min(start + 3, d),
      axes = X[0].slice(start, end).map((_, i) => start + i);
    const Y = X.map((v) => (d === 1 ? [v[0], 0] : v.slice(start, end))),
      labels = X.map((_, i) => "Bot " + i),
      r = rank(X, X[p.id] || X[0], undefined, p.id);
    if (!X[p.id]) p.id = 0;
    const names = (A) =>
      near(A, p.id)
        .map((i) => labels[i])
        .join(", ");
    return {
      labels,
      plots: [
        {
          points: Y,
          space: axes.length === 3,
          bounds: [
            [-1, 1],
            [-1, 1],
          ],
          tick: 0.5,
          caption:
            "Column indices " +
            axes.join(" · ") +
            (d === 1 ? " · repeated values overlap" : ""),
        },
      ],
      legend: [["Selected"], ["Robot", 0]],
      result:
        "Shape 48 × " +
        d +
        "\nMean contrast " +
        fmt(mean(X.map((_, i) => contrast(X, i)))) +
        "\nOmitted columns " +
        (d - axes.length),
      note: "One column puts every dot on y = 0. Two use the plane. Three use an orthographic camera. All distances below use coordinates before camera rotation.",
      info:
        "rows[" +
        p.id +
        "] = " +
        vec(X[p.id]) +
        "\nDraw " +
        vec(Y[p.id]) +
        "\nClosest " +
        fmt(r[0].d) +
        " · farthest " +
        fmt(r.at(-1).d),
      calculation:
        "Nearest three · all columns\n" +
        names(X) +
        "\nVisible columns only\n" +
        names(Y) +
        "\nEqual distances use row order.",
      headers: ["Row", "All sensors", "Draw"],
      rows: X.map((v, i) => [labels[i], vec(v), vec(Y[i])]),
      X,
    };
  },
};
