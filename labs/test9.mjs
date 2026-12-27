import assert from "node:assert/strict";
import { matrix, mean } from "./math.js";
import { readings, contrast, lesson } from "./9.js";
assert.throws(() => matrix([[1], [1, 2]]));
const full = readings(100, 7);
for (const d of [1, 2, 3, 5, 10, 100]) {
  assert.deepEqual(
    readings(d, 7),
    full.map((v) => v.slice(0, d)),
  );
  assert.equal(
    lesson.compute({ ...lesson.defaults, d: String(d) }).X[0].length,
    d,
  );
}
const score = (X) => mean(X.map((_, i) => contrast(X, i)));
assert.ok(score(full) < score(readings(2, 7)));
