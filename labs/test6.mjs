import assert from "node:assert/strict";
import { predict, lesson } from "./6.js";
import { rank } from "./math.js";
assert.throws(() => predict([0, 0], 0));
assert.throws(() => predict([0, 0], 9));
assert.equal(predict([3, 4], 8).vote, "Tie");
assert.deepEqual(
  rank(
    [
      [1, 1],
      [1, 1],
    ],
    [1, 1],
  ).map((r) => r.i),
  [0, 1],
);
for (const metric of ["Manhattan", "Euclidean"])
  for (let k = 1; k <= 8; k++) {
    const r = predict([3, 4], k, metric);
    assert.equal(r.chosen.length, k);
    assert.ok(r.chosen.every((v, i) => !i || v.d >= r.chosen[i - 1].d));
  }
assert.equal(predict([3, 4], 1).estimate, 5);
assert.equal(lesson.compute(lesson.defaults).rows.length, 8);
