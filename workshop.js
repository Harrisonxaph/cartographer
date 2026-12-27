const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
export function workshop({ state, tasks, check, save, trace, drawFrame }) {
  function logbook() {
    const solved = state.attempts.filter((a) => a.ok);
    put(
      "summary",
      "Guided examples completed · " +
        state.guided.length +
        " / " +
        $("example").options.length +
        "\nTasks solved · " +
        new Set(solved.map((a) => a.task)).size +
        " / " +
        tasks.length +
        "\n" +
        tasks
          .map(
            ([name], i) =>
              name +
              " · " +
              (solved.some((a) => a.task === i && !a.assisted)
                ? "unaided"
                : solved.some((a) => a.task === i)
                  ? "assisted"
                  : "open"),
          )
          .join("\n") +
        "\nEvidence only. No automatic mastery rating.",
    );
    put(
      "attempts",
      state.attempts
        .map(
          (a) =>
            tasks[a.task][0] +
            " · " +
            (a.assisted ? "assisted" : "unaided") +
            " · " +
            (a.ok ? "correct" : "retry") +
            "\n" +
            a.answer,
        )
        .join("\n\n"),
    );
  }
  let timer,
    step = -1;
  function pause() {
    clearInterval(timer);
    timer = null;
    put("play", "Play");
  }
  function show(n) {
    const { steps, lines, intro } = trace(state.p, state.example);
    step = Math.min(steps.length - 1, Math.max(-1, n));
    const frame = steps[step];
    put("intro", intro);
    drawFrame(step, frame);
    $("code").replaceChildren(
      ...lines.map((l, i) => {
        const el = document.createElement("span");
        el.textContent = i + 1 + "  " + l;
        if (i === frame?.line) el.className = "current";
        return el;
      }),
    );
    put("step", "STEP " + (step + 1) + " / " + steps.length);
    put(
      "comment",
      frame?.comment || "Predict the first instruction, then press Next.",
    );
    put(
      "memory",
      "Variables\n" +
        (frame?.values || "—") +
        "\nOutput\n" +
        (frame?.output || "—"),
    );
    put(
      "history",
      steps
        .slice(0, step + 1)
        .map(
          (f) =>
            "Line " +
            (f.line + 1) +
            " · " +
            f.comment +
            "\n" +
            f.values +
            "\nOutput " +
            (f.output || "—"),
        )
        .join("\n\n"),
    );
    $("back").disabled = step < 0;
    $("next").disabled = step === steps.length - 1;
    if ($("next").disabled) {
      pause();
      if (!state.guided.includes(state.example)) {
        state.guided.push(state.example);
        save();
        logbook();
      }
    }
  }
  for (const [id, d] of [
    ["restart", -100],
    ["back", -1],
    ["next", 1],
  ])
    $(id).onclick = () => {
      pause();
      show(step + d);
    };
  $("play").onclick = () => {
    if (timer) return pause();
    if ($("next").disabled) show(-1);
    timer = setInterval(() => show(step + 1), +$("speed").value);
    put("play", "Pause");
  };
  $("speed").onchange = () => {
    if (timer) {
      pause();
      $("play").click();
    }
  };
  $("example").onchange = () => {
    state.example = $("example").selectedIndex;
    pause();
    show(-1);
    save();
  };
  tasks.forEach(([name]) => $("task").add(new Option(name)));
  function practice() {
    const i = state.task,
      h = state.help[i];
    $("task").selectedIndex = i;
    put("prompt", tasks[i][1]);
    $("answer").value = state.answers[i];
    $("solution").disabled = h !== 2;
    $("hint").disabled = h >= 2;
    put("feedback", "");
    put("help", h === 3 ? tasks[i][4] : tasks[i].slice(2, 2 + h).join("\n"));
  }
  $("task").onchange = () => {
    state.task = $("task").selectedIndex;
    practice();
    save();
  };
  $("answer").oninput = () => {
    state.answers[state.task] = $("answer").value;
    put("feedback", "");
    save();
  };
  $("hint").onclick = $("solution").onclick = () => {
    state.help[state.task]++;
    practice();
    save();
  };
  $("check").onclick = () => {
    const task = state.task,
      answer = state.answers[task],
      reason = check(task, answer);
    state.attempts.push({
      task,
      answer,
      assisted: state.help[task] > 0,
      ok: !reason,
    });
    put("feedback", reason || "Correct. " + tasks[task][5]);
    logbook();
    save();
  };
  return { pause, show, practice, logbook };
}
