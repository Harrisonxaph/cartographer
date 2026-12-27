import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compare, lesson } from "./11.js";
const data = JSON.parse(
  readFileSync(new URL("./projections.json", import.meta.url)),
);
assert.equal(compare(data.X, data.X, 5).recall, 1);
for (const seed of ["4", "17"])
  for (const scale of ["5", "20"]) {
    const r = lesson.compute({ ...lesson.defaults, seed, scale }, data);
    assert.equal(r.plots.length, 4);
    assert.ok(
      r.checks.every(
        (c) => c.recall >= 0 && c.recall <= 1 && c.visible.length === 72,
      ),
    );
  }
