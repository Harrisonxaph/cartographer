import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { unpack, cosine, lesson } from "./12.js";
const D = unpack(
  JSON.parse(readFileSync(new URL("./embeddings.json", import.meta.url))),
);
assert.ok(D.X.length >= 200);
assert.ok(Math.abs(cosine(D.X[0], D.X[1]) - D.reference) < 1e-6);
assert.equal(cosine([0], [1]), null);
D.X.forEach((v, i) => {
  assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-6);
  D.axes.forEach((a, j) =>
    assert.ok(
      Math.abs(
        v.reduce((s, x, k) => s + (x - D.centre[k]) * a[k], 0) - D.Y[i][j],
      ) < 1e-7,
    ),
  );
});
assert.equal(lesson.compute(lesson.defaults, D).rows.length, D.X.length);
