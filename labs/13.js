import { cosine, corpus } from "./12.js";
import { fmt, vec, mean } from "./math.js";
import { kmeans } from "./7.js";
const queries = {
  dog: [3, 4, 5, 7, 9],
  football: [43, 44, 45, 46, 49],
  "bank · money": [82, 83, 84, 86, 87, 88, 89],
  "bank · river": [102, 103, 104, 105, 109],
  job: [163, 164, 165, 166, 167, 169],
};
export function search(X, q, ids, k) {
  return ids
    .map((i) => ({ i, score: cosine(X[i], q) }))
    .filter((r) => r.score !== null)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, k);
}
export const recall = (ids, truth) =>
  ids.filter((i) => truth.includes(i)).length / truth.length;
const indexes = new WeakMap();
export function index(D) {
  if (!indexes.has(D)) {
    const ids = D.texts.flatMap((t, i) =>
      Object.keys(queries).some((name) => name.split(" ")[0] === t) ? [] : [i],
    );
    const { centers, groups } = kmeans(
      ids.map((i) => D.X[i]),
      12,
      17,
    ).at(-1);
    indexes.set(D, { ids, centers, groups });
  }
  return indexes.get(D);
}
export function run(D, name, k, probes) {
  const q = D.texts.indexOf(name.split(" ")[0]),
    v = D.X[q],
    { ids, centers, groups } = index(D);
  const start = performance.now(),
    exact = search(D.X, v, ids, k),
    mid = performance.now();
  const chosen = search(
    centers,
    v,
    centers.map((_, i) => i),
    probes,
  ).map((r) => r.i);
  const candidates = ids.filter((_, i) => chosen.includes(groups[i])),
    approx = search(D.X, v, candidates, k),
    end = performance.now();
  const hits = (a) => a.map((r) => r.i);
  return {
    q,
    exact,
    approx,
    candidates,
    ms: [mid - start, end - mid],
    match: recall(hits(approx), hits(exact)),
    quality: [exact, approx].map((a) => recall(hits(a), queries[name])),
  };
}
export const lesson = {
  question: "What does search leave out?",
  lead: "Ask for one recorded word. Scan the collection, then try a shortcut. Both searches use the same pretrained vectors. Try the two meanings of bank.",
  chartTitle: "Retrieval on the language map",
  topic: "Rank first, then evaluate",
  concept:
    "Exact search compares the query with every candidate and keeps the K highest cosines. The shortcut first compares 12 K-means centres, then scores only rows in the most promising buckets. Probes controls how many buckets open. This trades comparisons for possible misses.",
  try: "Set probes to 12 to recover exact search. Index recall is the fraction of exact top K recovered. Label recall is the fraction of teacher-selected target words retrieved. For example, finding two of five target words yields 0.4. The intended meaning of bank changes the labels but leaves its query vector unchanged.",
  limits:
    "Only recorded queries are supported. Query words are excluded from the index. Labels cover selected vocabulary, not all plausible results. Times are single browser runs excluding index construction. Clock rounding can give zero. This tiny set cannot establish a speed advantage. Cosines are not probabilities. Retrieval stops at evidence.",
  defaults: { id: 3, name: "dog", k: 5, probes: 1 },
  controls: {
    name: ["Query intent", Object.keys(queries)],
    k: ["Top K", 1, 12],
    probes: ["Probes", 1, 12],
  },
  compute(p, D = corpus) {
    const all = Object.keys(queries).map((q) => run(D, q, p.k, p.probes)),
      r = all[Object.keys(queries).indexOf(p.name)],
      { q, exact, approx, quality, candidates, ms } = r;
    if (!D.X[p.id]) p.id = 0;
    const labels = D.texts.map((t, i) => i + " · " + t),
      groups = labels.map((_, i) =>
        i === q
          ? 3
          : exact.some((v) => v.i === i)
            ? approx.some((v) => v.i === i)
              ? 1
              : 2
            : 0,
      ),
      i = p.id;
    return {
      labels,
      all,
      source: D.source,
      targets: queries,
      plots: [
        {
          points: D.Y.map((v) => v.slice(0, 2)),
          groups,
          caption: "PCA for orientation · ranking uses 64 components",
        },
      ],
      legend: [
        ["Query", 3],
        ["Recovered", 1],
        ["Missed", 2],
      ],
      result:
        "Index recall " +
        fmt(r.match) +
        "\nLabel recall " +
        quality.map(fmt).join(" / ") +
        "\nExact / shortcut ms " +
        ms.map(fmt).join(" / "),
      note:
        "Scored " +
        index(D).ids.length +
        " vs " +
        candidates.length +
        " candidates plus 12 centres · seed 17. Mean index recall over five intents " +
        fmt(mean(all.map((a) => a.match))) +
        ". IDs break ties.",
      info:
        labels[i] +
        " · cosine " +
        fmt(cosine(D.X[q], D.X[i])) +
        "\nTarget IDs " +
        queries[p.name].join(", ") +
        "\nQuery vector " +
        vec(D.X[q]),
      calculation:
        "Exact ranking\n" +
        exact
          .map((v, j) => j + 1 + ". " + labels[v.i] + " · " + fmt(v.score))
          .join("\n") +
        "\nShortcut IDs " +
        approx.map((v) => v.i).join(", "),
      headers: ["Rank", "Exact", "Cosine", "Shortcut", "Cosine"],
      rows: exact.map((v, j) => [
        j + 1,
        labels[v.i],
        fmt(v.score),
        labels[approx[j]?.i] || "—",
        fmt(approx[j]?.score),
      ]),
    };
  },
};
