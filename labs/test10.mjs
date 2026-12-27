import assert from "node:assert/strict";
import { project } from "./10.js";
const X = [
    [2, 2],
    [3, 4],
    [4, 2],
    [6, 5],
    [8, 6],
    [9, 8],
    [10, 7],
  ],
  r = project(X);
assert.equal(
  project([
    [1, 1],
    [1, 1],
  ]).retained,
  null,
);
assert.ok(Math.abs(r.retained - 0.9614826749143182) < 1e-10);
for (let t = 0; t < 180; t++)
  assert.ok(project(X, t).retained <= r.retained + 1e-12);
const x = project(X, 0),
  y = project(X, 90);
X.forEach((v, i) =>
  v.forEach((a, j) =>
    assert.ok(Math.abs(x.Y[i][j] + y.Y[i][j] + x.origin[j] - a) < 1e-10),
  ),
);
