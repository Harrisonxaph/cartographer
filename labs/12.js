import { fmt, vec, sum, near } from "./math.js";
import { kmeans } from "./7.js";
export function unpack(D) {
  const raw = Uint8Array.from(atob(D.vectors), (c) => c.charCodeAt(0)),
    view = new DataView(raw.buffer);
  const X = D.texts.map((_, i) =>
    Array.from({ length: 64 }, (_, j) =>
      view.getFloat32(4 * (64 * i + j), true),
    ),
  );
  return { ...D, X };
}
export const corpus =
  typeof window === "undefined"
    ? null
    : unpack(await (await fetch("./labs/embeddings.json")).json());
export function cosine(a, b) {
  if (!a.length || a.length !== b.length) throw Error("Check vector shape.");
  const norm = Math.hypot(...a) * Math.hypot(...b);
  return norm
    ? Math.min(1, Math.max(-1, sum(a.map((x, j) => x * b[j])) / norm))
    : null;
}
const cache = new WeakMap();
export function clusters(X) {
  if (!cache.has(X)) cache.set(X, kmeans(X, 6, 17).at(-1).groups);
  return cache.get(X);
}
export const lesson = {
  question: "Where does a word live?",
  lead: "Explore recorded English vectors from MinishLab potion-base-2M (MIT). The model stays off your device. Start with bank. Compare a loan with a river bank, then find dog and canine.",
  topic: "From tokens to a point",
  chartTitle: "Language atlas · PCA",
  concept:
    "A tokenizer splits text into known pieces. Each piece indexes a learned row of 64 numbers. Average the rows column by column and divide by the length of that average. This creates a unit embedding. A dot product between unit vectors gives cosine similarity. Higher means closer in direction.",
  try: "Drag to orbit. Pinch to zoom or use the buttons. Switch to two dimensions. PCA subtracts the corpus mean then takes a dot product with each principal axis. Compare original neighbours with those near the projection. The camera only rotates and scales the displayed triples.",
  limits:
    "The pretrained static model averages without word order. Reversing sentence order can leave the vector nearly unchanged. A word alone cannot specify a sense. Similarity establishes neither truth nor human understanding. K-means groups are exploratory. Each text is authored for this lesson. Source, hashes and projection coefficients accompany the export.",
  defaults: { id: 0, view: "3D", colour: "Text type", component: 0 },
  controls: {
    view: ["View", ["3D", "2D"]],
    colour: ["Colour", ["Text type", "Cluster"]],
    component: ["Component", 0, 63],
  },
  compute(p, D = corpus) {
    const { X, texts, tokens, Y, axes, centre, source, hashes, variance } = D,
      d = p.view === "3D" ? 3 : 2;
    if (!X[p.id]) p.id = 0;
    const i = p.id,
      points = Y.map((v) => v.slice(0, d)),
      groups = clusters(X),
      types = texts.map((t) => t.split(".").length - 1),
      names = ["Word", "Sentence", "Document"],
      labels = texts.map((t, j) => j + " · " + t),
      scores = X.map((x) => cosine(x, X[i])),
      order = X.map((_, j) => j)
        .filter((j) => j !== i)
        .sort((a, b) => scores[b] - scores[a] || a - b);
    const j = order[0],
      h = p.component;
    return {
      labels,
      source,
      hashes,
      axes,
      centre,
      X,
      plots: [
        {
          points,
          space: d === 3,
          groups: p.colour === "Cluster" ? groups : types,
          caption:
            "PC1 · PC2" +
            (d === 3 ? " · PC3" : "") +
            " · " +
            texts.length +
            " texts",
        },
      ],
      legend: (p.colour === "Cluster"
        ? Array.from({ length: 6 }, (_, j) => "G" + (j + 1))
        : names
      ).map((s, j) => [s, j]),
      result:
        "64 → " +
        d +
        " dimensions\nVariance kept " +
        fmt(sum(variance.slice(0, d)) * 100) +
        "%\nClosest · " +
        labels[j] +
        " · " +
        fmt(scores[j]),
      note: "Recorded float32 embeddings · PCA coordinates to eight decimals · live K-means on all 64 columns, K 6, seed 17.",
      info:
        labels[i] +
        "\nTokens " +
        tokens[i].join(" / ") +
        "\nEmbedding " +
        vec(X[i]) +
        "\nMap " +
        vec(points[i]) +
        " · G" +
        (groups[i] + 1),
      calculation:
        "Component " +
        h +
        " of the dot product with ID " +
        j +
        "\n" +
        fmt(X[i][h]) +
        " × " +
        fmt(X[j][h]) +
        " = " +
        fmt(X[i][h] * X[j][h]) +
        "\nCosine ranking\n" +
        order
          .slice(0, 4)
          .map((j) => labels[j] + " · " + fmt(scores[j]))
          .join("\n") +
        "\nNearest projected IDs " +
        near(points, i, 4).join(", "),
      headers: ["Text", "Type", "Cosine", "Group", "Map"],
      rows: texts.map((t, j) => [
        labels[j],
        names[types[j]],
        fmt(scores[j]),
        groups[j] + 1,
        vec(points[j]),
      ]),
    };
  },
};
