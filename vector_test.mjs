import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  original,
  combine,
  flight,
  list,
  rounded,
  trace,
  tasks,
  check,
} from "./vectors.js";
import { projector } from "./camera.js";
const recorded = JSON.parse(readFileSync("vector_reference.json"));
for (const dimensions of [2, 3]) {
  const p = { moves: original, dimensions };
  const { net, a, b } = flight(p);
  assert.deepEqual(combine(net, a, true), b);
  const examples = dimensions === 2 ? recorded.two : recorded.three;
  examples.forEach(({ lines, steps, output }, i) => {
    const live = trace(p, i);
    assert.deepEqual(live.lines, lines);
    assert.deepEqual(
      live.steps.map((f) => f.line),
      steps.map((f) => f.line),
    );
    steps.forEach((f, j) => {
      const values = Object.entries(f.values)
        .map(([k, v]) => {
          const type = f.types[k];
          const printed =
            type === "tuple"
              ? "(" + v.join(", ") + ")"
              : type === "list"
                ? list(v)
                : rounded(v);
          return k + " · " + type + " = " + printed;
        })
        .join("\n");
      assert.equal(live.steps[j].values, values);
    });
    assert.equal(live.steps.at(-1).output, i === 3 ? rounded(+output) : output);
  });
}
for (const bad of [
  [],
  [1],
  [1, 2],
  [1, 2, NaN],
  [1, 2, Infinity],
  [1, 2, 3, 4],
  Array(3),
])
  assert.throws(() => combine([1, 2, 3], bad));
for (let x = -4; x <= 4; x++)
  for (let y = -4; y <= 4; y++)
    for (let z = -4; z <= 4; z++) {
      const a = [x, y, z],
        b = a.map((v) => -v);
      const f = flight({ moves: [a, b], dimensions: 3 });
      assert.equal(f.magnitude, 0);
      assert.deepEqual(f.net, [0, 0, 0]);
      assert.ok(
        Math.abs(f.distance - 2 * Math.sqrt(x * x + y * y + z * z)) < 1e-12,
      );
    }
assert.throws(() =>
  flight({
    moves: [
      [1, 2, 5],
      [1, 2, 3],
    ],
    dimensions: 3,
  }),
);
const camera = { yaw: 0, pitch: 0, zoom: 1, px: 0, py: 0, perspective: false };
const points = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 1, 1],
];
const ortho = projector(points, 400, 300, camera);
assert.deepEqual(ortho(points[0]), [200, 150]);
assert.equal(ortho(points[1])[0], ortho(points[2])[0]);
assert.ok(ortho(points[2])[1] < 150);
const perspective = projector(points, 400, 300, {
  ...camera,
  perspective: true,
});
assert.ok(perspective(points[2])[0] < perspective(points[1])[0]);
tasks.forEach((t, i) => {
  assert.equal(check(i, t[4]), "");
  assert.ok(check(i, ""));
});
recorded.practice.forEach((r, i) =>
  assert.deepEqual(r.lines, tasks[i + 2][4].split("\n")),
);
assert.ok(check(2, tasks[2][6]).startsWith("Line 2"));
assert.ok(check(3, tasks[3][4].replace("    ", "")));
console.log(
  "8 CPython traces, 729 return trips, projections and 5 exercise contracts passed",
);
