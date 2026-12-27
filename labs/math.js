export const fmt = (x) =>
  !Number.isFinite(x)
    ? "undefined"
    : x !== 0 && Math.abs(x) < 0.001
      ? String(+x.toPrecision(6))
      : String(+x.toFixed(4));
export const vec = (v) => "[" + v.map(fmt).join(", ") + "]";
export function matrix(X) {
  if (
    !Array.isArray(X) ||
    !X.length ||
    !X[0]?.length ||
    Array.from(X).some(
      (v) =>
        !Array.isArray(v) ||
        v.length !== X[0].length ||
        !Array.from(v).every(Number.isFinite),
    )
  )
    throw Error("Use complete, finite rows of equal length.");
  return X;
}
export const sum = (a) => a.reduce((s, x) => s + x, 0),
  mean = (a) => sum(a) / a.length;
export function distance(a, b, metric = "Euclidean") {
  if (!a.length || a.length !== b.length)
    throw Error("Incompatible dimensions");
  if (metric === "Manhattan") return sum(a.map((x, j) => Math.abs(x - b[j])));
  return Math.hypot(...a.map((x, j) => x - b[j]));
}
export function rank(X, q, metric, exclude = -1) {
  return X.map((x, i) => ({ i, d: distance(x, q, metric) }))
    .filter((r) => r.i !== exclude && Number.isFinite(r.d))
    .sort((a, b) => a.d - b.d || a.i - b.i);
}
export function random(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
export const near = (X, i, k = 3) =>
  rank(X, X[i], undefined, i)
    .slice(0, k)
    .map((r) => r.i);
export const neighbours = (X, i, labels, k = 3) =>
  rank(X, X[i], undefined, i)
    .slice(0, k)
    .map((r) => labels[r.i] + " · " + fmt(r.d))
    .join("\n");
