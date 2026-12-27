import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { start, measure, trace, tasks, check } from "./routes.js";
const ref = JSON.parse(readFileSync("distance_reference.json"));
for (const [i, r] of ref.examples.entries()) {
  const { lines, steps } = trace(start, i);
  assert.deepEqual(lines, r.lines);
  assert.equal(steps.at(-1).output, r.output);
  for (const [key, value] of Object.entries(r.values)) {
    assert.ok(
      steps
        .at(-1)
        .values.includes(
          key +
            " · " +
            (Array.isArray(value)
              ? "list"
              : key === "trip" || key === "distance"
                ? "float"
                : "int") +
            " = " +
            JSON.stringify(value).replace(",", ", "),
        ),
    );
  }
}
assert.deepEqual(
  trace(start, 2).steps.map((s) => s.line),
  [0, 3, 1, 2, 3, 4],
);
for (const [i, r] of ref.practice.entries())
  assert.deepEqual(tasks[i + 2][4].split("\n"), r.lines);
for (const [i, t] of tasks.entries()) {
  assert.equal(check(i, t[4]), "");
  assert.ok(check(i, ""));
  assert.ok(check(i, t[4] + "\nprint(0)"));
}
assert.ok(check(3, tasks[3][4].replace("    ", "")).startsWith("Line 2"));
assert.ok(check(2, tasks[2][6]).startsWith("Line 3"));
for (let a = 0; a <= 10; a++)
  for (let b = 0; b <= 7; b++)
    for (let c = 0; c <= 10; c++)
      for (let d = 0; d <= 7; d++) {
        const p = [a, b, c, d],
          { direct, grid, x, y } = measure(p);
        assert.equal(x, c - a);
        assert.equal(y, d - b);
        assert.ok(
          Math.abs(direct - ref.direct[Math.abs(x)][Math.abs(y)]) < 1e-12,
        );
        assert.equal(
          grid,
          Math.max(a, c) - Math.min(a, c) + Math.max(b, d) - Math.min(b, d),
        );
        assert.ok(grid >= direct);
        assert.equal(direct === grid, !x || !y);
        assert.equal(direct, measure([c, d, a, b]).direct);
      }
for (const p of [
  [],
  [1, 2, 3],
  [1, 2, 3, 4, 5],
  [0, -1, 10, 7],
  [0, 8, 1, 1],
  [11, 0, 1, 1],
  [0.2, 0, 0, 0],
  [0, 0, NaN, 1],
])
  assert.throws(() => measure(p));
console.log("7744 ordered trips, 4 example programs and 6 tasks passed");
