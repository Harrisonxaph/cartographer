import { mean, sum, matrix } from "./math.js";
function csv(text) {
  const rows = [];
  let row = [],
    value = "",
    quoted = false,
    closed = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (text[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        closed = true;
        quoted = false;
      }
    } else if (c === "," || c === "\n") {
      row.push(value);
      value = "";
      closed = false;
      if (c === "\n") {
        rows.push(row);
        row = [];
      }
    } else if (c === '"' && !value && !closed) quoted = true;
    else if (c === '"' || closed)
      throw Error("Unexpected quote at record " + (rows.length + 1));
    else value += c;
  }
  if (quoted) throw Error("Unclosed quote at record " + (rows.length + 1));
  rows.push([...row, value]);
  return rows;
}
export function parse(raw, format) {
  if (new TextEncoder().encode(raw).length > 65536)
    throw Error("File exceeds 64 KiB.");
  const text = raw
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n$/, "");
  let fields, rows;
  if (format === "csv") [fields, ...rows] = csv(text);
  else if (format === "json") {
    const items = JSON.parse(text);
    if (!Array.isArray(items) || !items.length)
      throw Error("Expected an array of records.");
    fields = Object.keys(items[0] ?? {});
    rows = items.map((item, i) => {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        Object.keys(item).length !== fields.length ||
        fields.some((f) => !Object.hasOwn(item, f))
      )
        throw Error("Inconsistent keys at row " + (i + 1));
      return fields.map((f) => item[f]);
    });
  } else if (format === "txt") {
    fields = ["label", "words", "characters", "questions", "digits"];
    rows = text
      .split("\n")
      .map((s) => [
        s,
        s.trim().split(/\s+/).length,
        Array.from(s).length,
        (s.match(/\?/g) || []).length,
        (s.match(/[0-9]/g) || []).length,
      ]);
  } else throw Error("Use CSV, JSON or TXT.");
  if (rows.length < 3 || rows.length > 300)
    throw Error("Use 3 to 300 observations.");
  if (format === "json" && fields.includes("label") && fields[0] !== "label") {
    const h = fields.indexOf("label");
    fields.unshift(...fields.splice(h, 1));
    rows.forEach((row) => row.unshift(...row.splice(h, 1)));
  }
  const named = fields[0] === "label",
    names = fields.slice(+named);
  if (
    names.length < 2 ||
    names.length > 12 ||
    new Set(fields).size !== fields.length ||
    fields.some((f) => !f.trim() || f.length > 40 || f.trim() !== f)
  )
    throw Error(
      "Use 2–12 distinct numeric headings of 1–40 characters and optional first label column.",
    );
  const labels = [];
  const X = rows.map((row, i) => {
    const at = "Row " + (i + 1);
    if (row.length !== fields.length)
      throw Error(at + " has the wrong column count.");
    if (
      named &&
      (typeof row[0] !== "string" || !row[0].trim() || row[0].length > 300)
    )
      throw Error(at + " needs a label of 1–300 characters.");
    labels.push(i + 1 + (named ? " · " + row[0] : ""));
    return row.slice(+named).map((v, j) => {
      if (
        (format === "json"
          ? typeof v !== "number"
          : !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(
              String(v).trim(),
            )) ||
        !Number.isFinite(+v) ||
        Math.abs(+v) > 1e6 ||
        (+v !== 0 && Math.abs(+v) < 1e-6)
      )
        throw Error(at + " · " + names[j] + " needs a finite number in range.");
      return +v;
    });
  });
  return { labels, names, X: matrix(X), format, raw };
}
const dot = (a, b) => sum(a.map((x, j) => x * b[j]));
export function reduce(X, mode) {
  const d = X[0].length,
    cols = X[0].map((_, j) => X.map((v) => v[j])),
    means = cols.map((col) =>
      col.every((x) => x === col[0]) ? col[0] : mean(col),
    ),
    Z = X.map((v) => v.map((x, j) => x - means[j]));
  const A = cols.map((_, j) =>
    cols.map((_, k) => sum(Z.map((z) => z[j] * z[k]))),
  );
  const V = cols.map((_, j) => cols.map((_, k) => +(j === k)));
  // Jacobi rotations diagonalise the small symmetric scatter matrix.
  function rotate(a, b, c, s) {
    for (let i = 0; i < d; i++) {
      const x = a[i],
        y = b[i];
      a[i] = c * x - s * y;
      b[i] = s * x + c * y;
    }
  }
  if (mode === "PCA")
    for (let pass = 0; pass < 40; pass++) {
      let changed = false;
      for (let j = 0; j < d; j++)
        for (let k = j + 1; k < d; k++) {
          if (
            Math.abs(A[j][k]) <=
            Number.EPSILON * (Math.abs(A[j][j]) + Math.abs(A[k][k]))
          )
            continue;
          changed = true;
          const angle = Math.atan2(2 * A[j][k], A[k][k] - A[j][j]) / 2,
            c = Math.cos(angle),
            s = Math.sin(angle);
          rotate(A[j], A[k], c, s);
          rotate(V[j], V[k], c, s);
          for (const row of A) {
            const x = row[j],
              y = row[k];
            row[j] = c * x - s * y;
            row[k] = s * x + c * y;
          }
          A[j][k] = A[k][j] = 0;
        }
      if (!changed) break;
    }
  const order = cols.map((_, j) => j);
  if (mode === "PCA") order.sort((a, b) => A[b][b] - A[a][a]);
  const axes = order.slice(0, 2).map((j) => V[j]),
    total = sum(Z.map((z) => dot(z, z))),
    points = (mode === "PCA" ? Z : X).map((v) => axes.map((a) => dot(a, v)));
  const kept = sum(order.slice(0, 2).map((i) => A[i][i]));
  return { points, axes, loss: total ? Math.max(0, 1 - kept / total) : null };
}
