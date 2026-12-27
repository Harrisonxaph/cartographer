import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  original,
  analyse,
  statistics,
  fmt,
  pair,
  trace,
  check,
  tasks,
} from "./scalers.js";
const recorded = JSON.parse(readFileSync("scaling_reference.json"));
for (const [p, fixtures] of [
  [original, recorded.original],
  [
    {
      ...original,
      docks: [
        [0, 2],
        [0, 0],
      ],
      weight: 0,
    },
    recorded.constant,
  ],
  [
    {
      ...original,
      docks: [
        [3, 4],
        [2, 1],
      ],
      outlier: true,
      weight: 2.5,
    },
    recorded.outlier,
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
            k + " · " + type + " = " + (Array.isArray(v) ? pair(v) : fmt(v)),
        )
        .join("\n");
      assert.equal(live.steps[j].values, values);
    });
    assert.equal(live.steps.at(-1).output, fmt(+output));
  });
}
const ref = new Map(
  JSON.parse(readFileSync("scaler_cases.json")).map((r) => [
    String(r.column),
    r,
  ]),
);
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10);
const winner = (rows) => rows.map((r) => r.winner);
assert.deepEqual(winner(analyse(original)), ["A", "B"]);
for (const method of [1, 2])
  assert.deepEqual(winner(analyse({ ...original, method })), ["Tie", "Tie"]);
let count = 0;
for (let n = 0; n < 2401; n++) {
  const [x, y, a, b] = [0, 1, 2, 3].map((i) => Math.floor(n / 7 ** i) % 7);
  for (const outlier of [false, true])
    for (const method of [0, 1, 2]) {
      const p = {
        docks: [
          [x, y],
          [a, b],
        ],
        method,
        outlier,
        weight: 1,
      };
      const references = [1, 100].map((factor) => [
        ref.get(
          [0, x * factor, a * factor, ...(outlier ? [20 * factor] : [])].join(),
        ),
        ref.get([0, y, b, ...(outlier ? [0] : [])].join()),
      ]);
      const key = ["column", "minimum", "standard"][method];
      for (let weight = 0; weight <= 6; weight += 0.5) {
        const result = analyse({ ...p, weight });
        if (method) assert.equal(result[0].winner, result[1].winner);
        result.forEach(({ stats, scaled, scores, winner }, i) => {
          const [east, north] = references[i];
          if (weight === 1) {
            references[i].forEach((col, j) => {
              near(stats[j].mean, col.mean);
              near(stats[j].std, col.std);
              col[key].forEach((v, k) => near(scaled[k][j], v));
            });
          }
          const expected = [1, 2].map((j) =>
            Math.hypot(
              Math.sqrt(weight) * (east[key][j] - east[key][0]),
              north[key][j] - north[key][0],
            ),
          );
          near(scores[0], expected[0]);
          near(scores[1], expected[1]);
          assert.equal(
            winner,
            Math.abs(expected[0] - expected[1]) < 1e-10
              ? "Tie"
              : expected[0] < expected[1]
                ? "A"
                : "B",
          );
          count++;
        });
      }
    }
}
for (const bad of [
  { method: 3 },
  { weight: -1 },
  { weight: 1.2 },
  {
    docks: [
      [0, 0],
      [7, 1],
    ],
  },
  { docks: [[1], [1, 1]] },
  { outlier: 1 },
])
  assert.throws(() => analyse({ ...original, ...bad }));
assert.throws(() => statistics([]));
assert.throws(() => statistics([NaN]));
for (const [i, t] of tasks.entries()) {
  assert.equal(check(i, t[4]), "");
  assert.ok(check(i, ""));
}
assert.ok(check(3, tasks[3][6]).startsWith("Line 2"));
recorded.practice.forEach((f, i) =>
  assert.deepEqual(f.lines, tasks[i + 3][4].split("\n")),
);
console.log(count, "panel comparisons, 12 CPython traces and 6 tasks passed");
