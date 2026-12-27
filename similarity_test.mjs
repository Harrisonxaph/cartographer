import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { compare, trace, original, fmt, pair, check, tasks } from "./cosine.js";
const recorded = JSON.parse(readFileSync("similarity_reference.json"));
for (const [p, fixtures] of [
  [original, recorded.original],
  [
    [
      [0, 0],
      [3, 4],
    ],
    recorded.zero,
  ],
]) {
  fixtures.forEach(({ lines, steps, output }, i) => {
    const live = trace(p, i);
    assert.deepEqual(live.lines, lines);
    assert.deepEqual(
      live.steps.map((f) => f.line),
      steps.map((f) => f.line),
    );
    steps.forEach((f, j) => {
      const values = Object.entries(f.values)
        .map(
          ([k, [type, v]]) =>
            k +
            " · " +
            type +
            " = " +
            (v === null
              ? "None"
              : Array.isArray(v)
                ? pair(v)
                : typeof v === "string"
                  ? v
                  : fmt(v)),
        )
        .join("\n");
      assert.equal(live.steps[j].values, values);
    });
    assert.equal(
      live.steps.at(-1).output,
      output === "None"
        ? output
        : i === 1
          ? pair(JSON.parse(output))
          : fmt(+output),
    );
  });
}
const data = JSON.parse(
  execFileSync("python", ["similarity_reference.py", "--cases"], {
    maxBuffer: 4000000,
  }),
);
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10);
const { vectors, norms } = data;
let count = 0;
vectors.forEach((a, i) =>
  vectors.forEach((b, j) => {
    const k = count++,
      r = compare([a, b]);
    assert.equal(r.dot, data.dots[k]);
    near(r.gap, data.gaps[k]);
    near(r.lengths[0], norms[i]);
    if (norms[i]) r.units[0].forEach((n, t) => near(n, data.units[i][t]));
    else assert.equal(r.units[0], null);
    if (!norms[i] || !norms[j]) {
      assert.equal(r.score, null);
      assert.equal(r.angle, null);
    } else {
      near(r.score, data.scores[k]);
      near(r.angle, data.angles[k]);
      assert.ok(r.score >= -1 && r.score <= 1);
    }
  }),
);
for (const bad of [
  [],
  [[1], [1, 2]],
  [
    [7, 0],
    [0, 0],
  ],
  [
    [1, 2],
    [0, NaN],
  ],
  [
    [1, 1.5],
    [1, 0],
  ],
])
  assert.throws(() => compare(bad));
for (const [i, t] of tasks.entries()) {
  assert.equal(check(i, t[4]), "");
  assert.ok(check(i, ""));
}
assert.ok(check(3, tasks[3][6]).startsWith("Line 4"));
recorded.practice.forEach((f, i) =>
  assert.deepEqual(f.lines, tasks[i + 3][4].split("\n")),
);
console.log(
  count,
  "ordered comparisons, eight CPython traces and six exercises passed",
);
