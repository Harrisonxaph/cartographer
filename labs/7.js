import { matrix, random, rank, mean, sum, fmt, vec } from "./math.js";
export function field(shape) {
  if (shape === "Landing sites")
    return [
      [1, 2],
      [2, 1],
      [3, 3],
      [6, 7],
      [7, 6],
      [8, 8],
      [9, 2],
      [8, 1],
    ];
  if (shape === "Arcs")
    return Array.from({ length: 34 }, (_, i) => {
      const a = ((i % 17) * Math.PI) / 16;
      return i < 17
        ? [3 + 3 * Math.cos(a), 4 + 3 * Math.sin(a)]
        : [6 - 3 * Math.cos(a), 5 - 3 * Math.sin(a)];
    });
  return [
    [1, 1],
    [1, 1.3],
    [1.3, 1],
    [1.3, 1.3],
    [1.6, 1],
    [6, 5],
    [6, 7],
    [8, 5],
    [8, 7],
    [7, 6],
    [3, 9],
  ];
}
export function kmeans(X, k, seed) {
  matrix(X);
  if (!Number.isInteger(k) || k < 1 || k > X.length)
    throw Error("Choose one centre per row at most.");
  const rng = random(seed),
    pool = X.slice(),
    frames = [];
  let centers = Array.from(
    { length: k },
    () => pool.splice(Math.floor(rng() * pool.length), 1)[0],
  );
  for (let iter = 0; iter <= 50; iter++) {
    const winners = X.map((v) => rank(centers, v)[0]),
      groups = winners.map((r) => r.i);
    const counts = centers.map((_, g) => groups.filter((i) => i === g).length);
    const next = centers.map((old, g) => {
      const members = X.filter((_, i) => groups[i] === g);
      return members.length
        ? old.map((_, j) => mean(members.map((v) => v[j])))
        : old;
    });
    const stable =
      iter > 0 && groups.every((g, i) => frames.at(-1).groups[i] === g);
    frames.push({
      centers,
      groups,
      counts,
      next,
      stable,
      inertia: sum(winners.map((r) => r.d ** 2)),
    });
    if (stable) break;
    centers = next;
  }
  return frames;
}
export const lesson = {
  question: "Where should the rovers regroup?",
  lead: "Pretend each landing site needs a depot. Choose K depots, send each rover to its closest depot, then move each depot to the average location of its team.",
  topic: "A centre is a pair of averages",
  concept:
    "At x positions 1 and 3, the mean is (1 + 3) ÷ 2 = 2. Repeat for y. This gives a centroid, which can sit on empty ground. A seed fixes which distinct rows start as centres. Each step moves the crosses and assigns again.",
  try: "Play, then rewind. Compare seeds with K fixed. Inertia adds the squared distances to assigned centres. A smaller value means tighter groups. Extra centres can reduce it just by splitting a group. Explain aloud why a depot group cannot tell us a rover’s model.",
  limits:
    "Fictional map units. Ties go to the first centre. Empty centres stay put. Unchanged assignments signal convergence. Stop after 50 moves even if unstable. Different starts can settle at different local solutions.",
  chartTitle: "K-means · east × north",
  defaults: { id: 0, step: 0, k: 3, seed: 4, shape: "Landing sites" },
  controls: {
    shape: ["Map", ["Landing sites", "Arcs", "Unequal density"]],
    k: ["K centres", 1, 5],
    seed: ["Start seed", 1, 99],
  },
  validate: (p) => {
    if (!Number.isInteger(p.step) || p.step < 0 || p.step > 50) throw Error();
  },
  compute(p) {
    const X = field(p.shape),
      frames = kmeans(X, p.k, p.seed),
      last = frames.length - 1;
    p.step = Math.min(last, p.step);
    if (!X[p.id]) p.id = 0;
    const { groups, centers, next, inertia, stable, counts } = frames[p.step],
      g = groups[p.id],
      labels = X.map((_, i) => "R" + (i + 1));
    const members = X.filter((_, i) => groups[i] === g);
    return {
      last,
      frames,
      labels,
      plots: [
        {
          points: X,
          centers,
          groups,
          lines: X.map((v, i) => [v, centers[groups[i]]]),
          bounds: [
            [0, 10],
            [0, 10],
          ],
          tick: 1,
          caption: "Square = depot · line = assignment",
        },
      ],
      legend: centers.map((_, i) => ["Team " + (i + 1), i]),
      result:
        "Move " +
        p.step +
        " / " +
        last +
        " · " +
        (stable ? "Converged" : p.step === 50 ? "Limit reached" : "Assigned") +
        "\nInertia " +
        fmt(inertia),
      note:
        "Inertia so far · " +
        frames
          .slice(0, p.step + 1)
          .map((f) => fmt(f.inertia))
          .join(" → "),
      info:
        labels[p.id] +
        " " +
        vec(X[p.id]) +
        " → team " +
        (g + 1) +
        "\nDistances by centre " +
        vec(centers.map((c) => rank([c], X[p.id])[0].d)),
      calculation:
        members.map(vec).join(" + ") +
        "\nSum each column and divide by " +
        counts[g] +
        " → " +
        vec(next[g]) +
        "\n" +
        centers
          .map(
            (c, i) =>
              "Team " +
              (i + 1) +
              " · " +
              vec(c) +
              " → " +
              vec(next[i]) +
              " (" +
              counts[i] +
              " sites)",
          )
          .join("\n"),
      headers: ["Site", "Position", "Team", "Centre", "Next mean"],
      rows: X.map((v, i) => [
        labels[i],
        vec(v),
        groups[i] + 1,
        vec(centers[groups[i]]),
        vec(next[groups[i]]),
      ]),
    };
  },
};
