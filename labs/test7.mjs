import assert from "node:assert/strict";
import { kmeans, field } from "./7.js";
for (const shape of ["Landing sites", "Arcs", "Unequal density"])
  for (let seed = 1; seed < 25; seed++) {
    const x = field(shape),
      f = kmeans(x, 3, seed);
    assert.deepEqual(f, kmeans(x, 3, seed));
    assert.ok(f.at(-1).stable);
    f.forEach((v, i) => assert.ok(!i || v.inertia <= f[i - 1].inertia + 1e-10));
  }
assert.deepEqual(kmeans([[1], [3]], 1, 1)[1].centers, [[2]]);
assert.deepEqual(kmeans([[1], [1]], 2, 1)[1].counts, [2, 0]);
