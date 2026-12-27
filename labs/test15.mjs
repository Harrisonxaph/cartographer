import assert from "node:assert/strict";
import { missing, lesson, snapshot } from "./15.js";
const p = lesson.defaults;
const records = [snapshot(p, lesson.compute(p))];
assert.deepEqual(missing(records), ["metric", "scale", "map", "k"]);
records.push({ settings: { ...p, id: 1, k: 3 } });
assert.ok(missing(records).includes("k"));
for (const patch of [
  { metric: "Manhattan" },
  { scale: "Standard" },
  { map: "PCA" },
  { k: 3 },
]) {
  const params = { ...p, ...patch };
  records.push(snapshot(params, lesson.compute(params)));
}
assert.deepEqual(missing(records), []);
assert.equal(records[0].settings.k, 2);
