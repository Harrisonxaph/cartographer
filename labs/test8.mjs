import assert from "node:assert/strict";
import { density } from "./8.js";
assert.deepEqual(density([[1], [2], [3], [7]], 1, 3).roles, [
  "Border",
  "Core",
  "Border",
  "Noise",
]);
assert.equal(density([[1], [2], [3]], 0.99, 3).count, 0);
assert.deepEqual(
  density([[-1], [-2], [-2], [-2], [0], [1], [2], [2], [2]], 1, 4).groups,
  [0, 0, 0, 0, 0, 1, 1, 1, 1],
);
assert.throws(() => density([], 1, 1));
