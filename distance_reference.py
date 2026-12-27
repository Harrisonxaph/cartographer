"""Record trusted, fixed examples only. No user submissions."""
import io
import json
import math
from contextlib import redirect_stdout
from pathlib import Path


def record(source):
    env = {}
    with redirect_stdout(io.StringIO()) as output:
        exec(source, env)
    return dict(lines=source.splitlines(), output=output.getvalue().strip(),
                values={k: v for k, v in env.items() if isinstance(v, (int, float, list))})


examples = [
    """dx = 5 - 2
dy = 7 - 3
area = dx ** 2 + dy ** 2
distance = area ** 0.5
print(distance)""",
    """dx = 5 - 2
dy = 7 - 3
route = abs(dx) + abs(dy)
print(route)""",
    """def length(x, y):
    total = x ** 2 + y ** 2
    return total ** 0.5
trip = length(3, 4)
print(trip)""",
    """import math
a = [2, 3]
b = [5, 7]
trip = math.dist(a, b)
print(trip)""",
]
practice = [
    """dx = -3
dy = 3
route = abs(dx) + abs(dy)""",
    """def grid(x, y):
    return abs(x) + abs(y)
trip = grid(-2, 5)""",
    """import math
a = [1, 2]
b = [4, 6]
gap = math.dist(a, b)""",
]
if __name__ == "__main__":
    result = dict(examples=list(map(record, examples)), practice=list(map(record, practice)),
                  direct=[[math.dist([0, 0], [x, y]) for y in range(8)] for x in range(11)])
    assert [r["output"] for r in result["examples"]] == ["5.0", "7", "5.0", "5.0"]
    assert [row["values"][name] for row, name in zip(result["practice"], ["route","trip","gap"])] == [6, 7, 5]
    Path("distance_reference.json").write_text(json.dumps(result, indent=2)+"\n")
