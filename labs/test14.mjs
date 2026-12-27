import assert from "node:assert/strict";
import { parse, reduce } from "./import.js";
import { lesson, analyse } from "./14.js";
for (const raw of [
  "x,y\n1,2",
  "x,x\n1,2\n3,4\n5,6",
  "x,y\n,2\n3,4\n5,6",
  'x,y\n1,2\n3,4\n5,"6',
  "x,y\nInfinity,2\n3,4\n5,6",
])
  assert.throws(() => parse(raw, "csv"));
assert.throws(() => parse("x".repeat(65537), "txt"));
const D = parse('label,x,y,z\n"A,B",1,2,3\nC,4,5,6\nD,7,8,9', "csv");
assert.equal(D.labels[0], "1 · A,B");
assert.deepEqual(
  parse('[{"a":1,"b":2},{"b":4,"a":3},{"a":1,"b":1}]', "json").X[1],
  [3, 4],
);
assert.equal(parse("hi?\nbye\nhello", "txt").X[0][2], 1);
const before = JSON.stringify(D);
for (const scale of ["Raw", "Range", "Standard"])
  assert.ok(analyse(D, { ...lesson.defaults, map: "PCA", scale }).loss < 1e-10);
assert.equal(before, JSON.stringify(D));
assert.equal(
  reduce(
    [
      [1, 1],
      [1, 1],
    ],
    "PCA",
  ).loss,
  null,
);
const large = parse("hello world 2?\n".repeat(300), "txt");
console.time("300 rows");
analyse(large, { ...lesson.defaults, method: "DBSCAN" });
console.timeEnd("300 rows");
