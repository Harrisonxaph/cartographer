import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { unpack } from "./12.js";
import { search, run, lesson } from "./13.js";
const D = unpack(
  JSON.parse(readFileSync(new URL("./embeddings.json", import.meta.url))),
);
assert.deepEqual(
  search(
    [
      [0, 1],
      [1, 0],
      [1, 0],
    ],
    [1, 0],
    [2, 1, 0],
    2,
  ).map((r) => r.i),
  [1, 2],
);
for (const q of lesson.controls.name[1])
  assert.equal(run(D, q, 10, 12).match, 1);
assert.deepEqual(
  run(D, "bank · money", 5, 1).exact,
  run(D, "bank · river", 5, 1).exact,
);
