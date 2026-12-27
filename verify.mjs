import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { lesson, check, tasks } from "./lessons.js";
const recorded = JSON.parse(readFileSync("reference.json"));
for (const [name, cases] of Object.entries(recorded)) {
  const pair = cases[1][0].values[name];
  cases.forEach((trace, d) => {
    const { lines, steps } = lesson(name, pair, !!d);
    assert.deepEqual(
      lines,
      trace.map((t) => t.line),
    );
    trace.forEach(({ values, types, output }, line) => {
      const [, , memory, , printed = ""] = steps.findLast((s) => s[0] === line);
      assert.equal(printed, output);
      assert.equal(
        memory,
        Object.entries(values)
          .map(
            ([k, v]) =>
              k +
              " · " +
              types[k] +
              " = " +
              JSON.stringify(v).replace(",", ", "),
          )
          .join("\n"),
      );
    });
  });
}
tasks.forEach((task, i) => {
  assert.equal(check(i, task[3]), "");
  assert.ok(check(i, ""));
  assert.ok(check(i, task[3] + "\nprint(0)"));
});
assert.ok(check(2, tasks[2][4]).startsWith("Line 2"));
assert.ok(check(3, "dog = [42, 18]\nheight = dog[1]\nprint(height)"));
assert.ok(check(0, "weight=8\n print(weight)"));
assert.equal(check(0, "weight=8\nprint( weight )"), "");
console.log("10 traces and 5 exercise contracts passed");
