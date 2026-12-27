"""Trusted Case 005 recordings and independent scaler checks."""
import json
from itertools import product
from pathlib import Path

import numpy as np
import sklearn
from sklearn.preprocessing import MinMaxScaler, StandardScaler

from similarity_reference import record


def programs(east, north, column, weight):
    return [record(source) for source in [
        f"""east = {east}
north = {north}
cm = east * 100
total = cm ** 2 + north ** 2
score = total ** 0.5
print(score)""",
        f"""east = {column}
low = min(east)
high = max(east)
span = high - low
scaled = 0
if span > 0:
    scaled = (east[1] - low) / span
print(scaled)""",
        f"""east = {column}
count = len(east)
mean = sum(east) / count
total = 0
for x in east:
    gap = x - mean
    total = total + gap ** 2
variance = total / count
sd = variance ** 0.5
print(sd)""",
        f"""dx = {east}
dy = {north}
weight = {weight:.1f}
part = weight * dx ** 2
score = (part + dy ** 2) ** 0.5
print(score)"""]]


def cases():
    # Exhaust the two columns independently. Neither scaler mixes features.
    tests = []
    for x, y in product(range(7), repeat=2):
        for extra in [[], [0], [20]]:
            for factor in [1, 100]:
                values = np.array([0, x, y] + extra).reshape(-1, 1)*factor
                tests.append(dict(column=values.ravel().tolist(),
                                  mean=values.mean(), std=values.std(ddof=0),
                                  minimum=MinMaxScaler().fit_transform(values).ravel().tolist(),
                                  standard=StandardScaler().fit_transform(values).ravel().tolist()))
    return tests


if __name__ == "__main__":
    practice = [record("""data = [2, 5, 8]
span = max(data) - min(data)
print(span)"""), record("""data = [2, 5, 8]
low = min(data)
high = max(data)
span = high - low
scaled = 0
if span > 0:
    scaled = (data[1] - low) / span
print(scaled)""")]
    assert [r["output"] for r in practice] == ["6", "0.5"]
    # Trusted fixed library examples, independent of any learner input.
    library = []
    east = [[0], [100], [0]]
    for scaler in (MinMaxScaler(), StandardScaler()):
        scaled = scaler.fit_transform(east)
        library.append(float(scaled[1][0]))
    assert np.allclose(library, [1, np.sqrt(2)])
    data = dict(library=library, numpy=np.__version__, sklearn=sklearn.__version__,
                original=programs(1, 0, [0, 100, 0], 1),
                constant=programs(0, 2, [0, 0, 0], 0),
                outlier=programs(3, 4, [0, 300, 200, 2000], 2.5), practice=practice)
    Path("scaler_cases.json").write_text(json.dumps(cases(), separators=(",", ":"))+"\n")
    Path("scaling_reference.json").write_text(json.dumps(data, indent=1)+"\n")
