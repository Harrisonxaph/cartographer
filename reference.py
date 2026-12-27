"""Record trusted, fixed examples only. Never accept learner source."""
import contextlib
import io
import json
from pathlib import Path


def record(source):
    variables, steps = {}, []
    with contextlib.redirect_stdout(io.StringIO()) as output:
        for line in source.splitlines():
            exec(line, {"__builtins__": {"print": print}}, variables)
            steps.append(dict(line=line, values=variables.copy(),
                              types={k: type(v).__name__ for k,v in variables.items()},
                              output=output.getvalue().strip()))
    return steps


if __name__ == "__main__":
    cases = {}
    for name,x,y in [('indie',30,55),('labrador',32,57),('cat',5,25),
                     ('rabbit',2,20),('border_collie',20,50)]:
        cases[name] = [record(f"weight = {x}\nprint(weight)"),
                       record(f"{name} = [{x}, {y}]\nweight = {name}[0]\nheight = {name}[1]\nprint(weight)\nprint(height)")]
        assert cases[name][1][-1]["output"] == f"{x}\n{y}"
    Path('reference.json').write_text(json.dumps(cases, indent=2)+'\n')
