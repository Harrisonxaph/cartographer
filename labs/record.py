"""Run only repository-owned Python teaching examples, never submissions."""
import io
import json
import runpy
import sys
from contextlib import redirect_stdout
from pathlib import Path


def capture(title, annotated):
    lines, explanations = zip(*(line.split("  # ", 1) for line in annotated.strip().splitlines()))
    source = compile("\n".join(lines), "<lab>", "exec")
    events = []
    output = io.StringIO()

    def observe(frame, event, result):
        if frame.f_code.co_filename == "<lab>" and event in ("line", "return"):
            values = []
            for name, value in frame.f_locals.items():
                if name.startswith("_"):
                    continue
                shown = value.__name__ if callable(value) or type(value).__name__ == 'module' else repr(value)
                values.append(f"{name} · {type(value).__name__} = {shown}")
            if event == 'return' and result is not None:
                values.append('Return · '+repr(result))
            events.append((frame.f_lineno-1, event, '\n'.join(values), output.getvalue().strip(), frame.f_code.co_name))
        return observe

    previous = sys.gettrace()
    with redirect_stdout(output):
        try:
            sys.settrace(observe)
            exec(source, {})
        finally:
            sys.settrace(previous)
    steps = []
    for i, (n, event, values, printed, scope) in enumerate(events):
        if i == len(events)-1:
            break
        if event == 'return':
            continue
        after = events[i+1]
        steps.append(dict(line=n, comment=explanations[n], values=after[2],
                          output=after[3], focus='Line '+str(n+1)+' · '+after[4]))
        if scope != after[4] and event == 'line':
            # The caller resumes its unfinished assignment after the function returns.
            end = next(j for j in range(i+1, len(events)) if events[j][1]=='return')
            events[end] = (n, 'resume', *events[end][2:])
    return dict(title=title, lines=lines, steps=steps, intro="Trace this fixed example first. Predict the next value before choosing Next.")


if __name__ == '__main__':
    root = Path(__file__).parent
    for case in sys.argv[1:]:
        data = runpy.run_path(str(root / f"{int(case)}.py"))
        examples = [capture(*lesson) for lesson in data['lessons']]
        for task in data['tasks']:
            if '\n' in task[4]:
                with redirect_stdout(io.StringIO()) as out:
                    exec(task[4], {})
                assert out.getvalue().strip() == task[5].split(' · ')[0], task
        (root / f"{case}.json").write_text(json.dumps(dict(examples=examples, tasks=data['tasks']),
                                                     ensure_ascii=False, indent=1)+'\n')
