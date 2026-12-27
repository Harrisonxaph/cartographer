"""Trusted examples only. Generate the offline recording or stream test cases."""
import io
import json
import sys
from contextlib import redirect_stdout
from itertools import product
from pathlib import Path

import numpy as np


def record(source):
    frames = []
    code = compile(source, "<similarity>", "exec")

    def snapshot(frame, event, arg):
        if frame.f_code is code and event in ("line", "return"):
            values = {}
            for key, value in frame.f_locals.items():
                if key.startswith("_"):
                    continue
                plain = ("numpy" if value is np else value.tolist()
                         if isinstance(value, (np.ndarray, np.generic)) else value)
                values[key] = [type(value).__name__, plain]
            frames.append((frame.f_lineno - 1, values))
        return snapshot

    with redirect_stdout(io.StringIO()) as output:
        previous = sys.gettrace()
        try:
            sys.settrace(snapshot)
            exec(code, {})
        finally:
            sys.settrace(previous)
    steps = [dict(line=f[0], values=g[1]) for f, g in zip(frames, frames[1:])]
    return dict(lines=source.splitlines(), steps=steps, output=output.getvalue().strip())


def programs(a, b):
    return [record(source) for source in [
        f"""a = {a}
b = {b}
east = a[0] * b[0]
north = a[1] * b[1]
dot = east + north
print(dot)""",
        f"""a = {a}
total = a[0] ** 2 + a[1] ** 2
size = total ** 0.5
unit = None
if size > 0:
    unit = [a[0]/size, a[1]/size]
print(unit)""",
        f"""import numpy as np
a = np.array({a})
b = np.array({b})
parts = a * b
dot = np.dot(a, b)
print(dot)""",
        f"""import numpy as np
a = np.array({a})
b = np.array({b})
len_a = np.linalg.norm(a)
len_b = np.linalg.norm(b)
scale = len_a * len_b
score = None
if scale > 0:
    score = np.dot(a, b) / scale
print(score)"""]]


def cases():
    vectors = np.array(list(product(range(-6, 7), repeat=2)))
    a = np.repeat(vectors, len(vectors), axis=0)
    b = np.tile(vectors, (len(vectors), 1))
    products = a * b
    dot = products.sum(axis=1)
    norms = np.linalg.norm(vectors, axis=1)
    unit = np.divide(vectors, norms[:, None], out=np.zeros_like(vectors, dtype=float),
                     where=norms[:, None] > 0)
    scores = (unit @ unit.T).ravel()
    gaps = np.linalg.norm(a-b, axis=1)
    angles = np.degrees(np.arctan2(np.abs(a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0]), dot))
    return dict(vectors=vectors.tolist(), norms=norms.tolist(), units=unit.tolist(),
                dots=dot.tolist(), gaps=gaps.tolist(),
                scores=scores.tolist(), angles=angles.tolist())


if __name__ == "__main__":
    if "--cases" in sys.argv:
        print(json.dumps(cases()))
    else:
        practice = [record("""import numpy as np
a = np.array([3, 0])
b = np.array([3, 4])
dot = np.dot(a, b)"""), record("""a = [2, 3]
b = [4, -1]
east = a[0] * b[0]
north = a[1] * b[1]
dot = east + north
print(dot)""")]
        assert practice[0]["steps"][-1]["values"]["dot"][1] == 9
        assert practice[1]["output"] == "5"
        data = dict(numpy=np.__version__, original=programs([3, 0], [3, 4]),
                    zero=programs([0, 0], [3, 4]), practice=practice)
        Path("similarity_reference.json").write_text(json.dumps(data, indent=2)+"\n")
