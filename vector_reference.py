"""Generate trusted fixtures only, without external inputs."""
import io
import json
import sys
from contextlib import redirect_stdout
from pathlib import Path


def record(source):
    frames = []
    code = compile(source, "<workshop>", "exec")

    def snapshot(frame):
        frames.append(dict(line=frame.f_lineno - 1,
                           values={k: v[:] if isinstance(v, list) else v
                                   for k, v in frame.f_locals.items() if not k.startswith("_")},
                           types={k: type(v).__name__ for k, v in frame.f_locals.items()
                                  if not k.startswith("_")}))

    def observe(frame, event, arg):
        if frame.f_code is code and event in ("line", "return"):
            snapshot(frame)
        return observe

    with redirect_stdout(io.StringIO()) as output:
        previous = sys.gettrace()
        try:
            sys.settrace(observe)
            exec(code, {"__builtins__": {"range": range, "print": print}})
        finally:
            sys.settrace(previous)
    # A line event precedes the instruction. Its effects appear at the next event.
    steps = [dict(line=f["line"], values=g["values"], types=g["types"])
             for f, g in zip(frames, frames[1:])]
    return dict(lines=source.splitlines(), steps=steps, output=output.getvalue().strip())


def flight(n):
    a, b = [3, 1, 2][:n], (-1, 3, 1)[:n]
    net = [x+y for x, y in zip(a, b, strict=True)]
    return [record(s) for s in [
        f"""first = {a}
second = {b}
east = first[0] + second[0]
print(east)""",
        f"""first = {a}
second = {b}
move = []
for i in range({n}):
    value = first[i] + second[i]
    move.append(value)
print(move)""",
        f"""end = {net}
turn = {tuple(a)}
move = []
for i in range({n}):
    value = end[i] - turn[i]
    move.append(value)
print(move)""",
        f"""move = {net}
total = 0
for part in move:
    total = total + part ** 2
size = total ** 0.5
print(size)"""]]


if __name__ == "__main__":
    practice = [record("""move = [2, 1, 4]
for i in range(3):
    print(move[i])"""), record("""a = [1, 2]
b = (3, -1)
net = []
for i in range(2):
    value = a[i] + b[i]
    net.append(value)
print(net)""")]
    assert [r["output"] for r in practice] == ["2\n1\n4", "[4, 1]"]
    Path("vector_reference.json").write_text(json.dumps(
        dict(two=flight(2), three=flight(3), practice=practice), indent=2)+"\n")
