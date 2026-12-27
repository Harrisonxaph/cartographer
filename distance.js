import {
  start,
  measure,
  validPoint,
  fmt,
  trace,
  tasks,
  check,
} from "./routes.js";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const key = "cartographer-distance-v1";
let state = {
  version: 1,
  p: start,
  grid: false,
  example: 0,
  task: 0,
  history: [],
  attempts: [],
  answers: tasks.map((t) => t[6] || ""),
  help: tasks.map(() => 0),
  guided: [],
};
const index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
function valid(s) {
  const six = (a, f) =>
    Array.isArray(a) && a.length === tasks.length && a.every(f);
  return (
    s?.version === 1 &&
    validPoint(s.p) &&
    typeof s.grid === "boolean" &&
    index(s.example, 4) &&
    index(s.task, tasks.length) &&
    six(s.answers, (a) => typeof a === "string" && a.length <= 1500) &&
    six(s.help, (n) => index(n, 4)) &&
    Array.isArray(s.history) &&
    s.history.every(
      (h) =>
        validPoint(h.before) &&
        validPoint(h.after) &&
        typeof h.label === "string",
    ) &&
    Array.isArray(s.guided) &&
    s.guided.every((i) => index(i, 4)) &&
    Array.isArray(s.attempts) &&
    s.attempts.every(
      (a) =>
        index(a.task, tasks.length) &&
        typeof a.answer === "string" &&
        typeof a.assisted === "boolean" &&
        a.ok === !check(a.task, a.answer),
    )
  );
}
try {
  const cached = JSON.parse(localStorage.getItem(key));
  if (valid(cached)) state = cached;
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    put("status", "Saved on this device.");
  } catch {
    put("status", "Storage unavailable. Export your work to keep it.");
  }
}
function logbook() {
  const solved = state.attempts.filter((a) => a.ok);
  put(
    "summary",
    "Guided examples completed · " +
      state.guided.length +
      " / 4\nTasks solved · " +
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
const lengthText = (n) => (Number.isInteger(n) ? "" : "≈ ") + fmt(n) + " m";
function describe(p) {
  const { direct, grid } = measure(p);
  return (
    "[" +
    p.slice(0, 2) +
    "] → [" +
    p.slice(2) +
    "] · direct " +
    lengthText(direct) +
    " · grid " +
    grid +
    " m"
  );
}
function history() {
  put(
    "changes",
    state.history
      .map(
        (h) => h.label + "\n" + describe(h.before) + "\n" + describe(h.after),
      )
      .join("\n\n") || "No edits yet.",
  );
}
$("changes").parentElement.ontoggle = history;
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
  const [a, b, c, d] = state.p;
  const path = "M" + X(a) + " " + Y(b);
  const ready = state.example === 3 ? 3 : state.example === 2 ? 1 : 0;
  const vertical = state.example < 2 ? 1 : ready;
  const line = (route, color) =>
    '<path d="' +
    route +
    '" stroke="' +
    color +
    '" stroke-width="4" fill="none"/>';
  let drawing = '<path d="M30 12V222H330" fill="none" stroke="#6983ab" />';
  if (step >= ready)
    drawing += line(
      path + "H" + X(c) + (step >= vertical ? "V" + Y(d) : ""),
      "#b49aff",
    );
  if (step >= 3 && state.example !== 1)
    drawing += line(path + "L" + X(c) + " " + Y(d), "#ffbf59");
  for (const [u, v] of [
    [a, b],
    [c, d],
  ])
    drawing +=
      '<circle cx="' + X(u) + '" cy="' + Y(v) + '" fill="#68e4fa" r="7"/>';
  $("mini").innerHTML = drawing;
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
function edit(after, label) {
  if (!validPoint(after) || after.join() === state.p.join()) return;
  state.history.push({ before: state.p, after, label });
  state.p = after;
  render();
}
const X = (x) => 30 + x * 30,
  Y = (y) => 222 - y * 30;
for (let n = 0; n <= 10; n++) {
  $("ticks").innerHTML +=
    '<text x="' +
    X(n) +
    '" y="242">' +
    n +
    "</text>" +
    (n <= 7 ? '<text x="10" y="' + (Y(n) + 4) + '">' + n + "</text>" : "");
}
$("ticks").innerHTML +=
  '<text x="180" y="258">East (m)</text><text x="72" y="10" id="north">North (m)</text>';
const inputs = [];
for (let j = 0; j < 2; j++) {
  const name = j ? "B · Base" : "A · Rover",
    row = $("coords").insertRow(),
    pin = $(j ? "b" : "a");
  row.insertCell().textContent = name;
  for (let k = 0; k < 2; k++) {
    const input = document.createElement("input"),
      i = 2 * j + k;
    inputs.push(input);
    Object.assign(input, {
      type: "number",
      inputMode: "numeric",
      min: 0,
      max: k ? 7 : 10,
      required: true,
    });
    const label = name + (k ? " north" : " east");
    input.setAttribute("aria-label", label + " in metres");
    input.oninput = () => {
      if (!input.validity.valid)
        return put(
          "error",
          "Use a whole number from 0 to " +
            input.max +
            ". The map keeps its last valid position.",
        );
      put("error", "");
      const p = state.p.slice();
      p[i] = input.valueAsNumber;
      edit(p, label);
    };
    input.onblur = () => {
      if (!input.validity.valid) {
        input.value = state.p[i];
        put("error", "");
      }
    };
    row.insertCell().append(input);
  }
  let drag;
  pin.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    pin.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, p: state.p };
  };
  pin.onlostpointercapture = () => (drag = null);
  pin.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    const size = $("map").getBoundingClientRect().width / 12;
    move(
      drag.p,
      Math.round((e.clientX - drag.x) / size),
      Math.round((drag.y - e.clientY) / size),
    );
  };
  pin.onkeydown = (e) => {
    const delta = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[e.key];
    if (delta) {
      e.preventDefault();
      move(state.p, ...delta);
    }
  };
  function move(base, x, y) {
    const p = state.p.slice();
    p[j * 2] = Math.max(0, Math.min(10, base[j * 2] + x));
    p[j * 2 + 1] = Math.max(0, Math.min(7, base[j * 2 + 1] + y));
    edit(p, "Move " + name);
  }
}
function select(grid) {
  state.grid = grid;
  $("map")
    .querySelector("svg")
    .insertBefore($(grid ? "legs" : "hyp"), $("annotations"));
  $("map").classList.toggle("grid", grid);
  for (const id of ["direct", "grid"])
    $(id).setAttribute("aria-pressed", String((id === "grid") === grid));
  const { direct, grid: m } = measure(state.p);
  put(
    "readout",
    (grid
      ? "Grid · Follow the purple legs. "
      : "Direct · Follow the amber line. ") +
      (m === direct
        ? m
          ? "Both routes follow one axis."
          : "Already at base. The points overlap."
        : "Following the grid adds " + lengthText(m - direct) + "."),
  );
  save();
}
$("grid").onclick = () => select(true);
$("direct").onclick = () => select(false);
$("swap").onclick = () =>
  edit([...state.p.slice(2), ...state.p.slice(0, 2)], "Swap endpoints");
$("reset").onclick = () => {
  edit(start, "Reset coordinates");
  select(false);
};
function render() {
  pause();
  const [a, b, c, d] = state.p,
    { x, y, s, direct, grid } = measure(state.p);
  inputs.forEach((input, i) => (input.value = state.p[i]));
  for (const [id, u, v] of [
    ["a", a, b],
    ["b", c, d],
  ]) {
    const pin = $(id);
    pin.style.left = (X(u) / 360) * 100 + "%";
    pin.style.top = (Y(v) / 264) * 100 + "%";
    pin.setAttribute(
      "aria-label",
      id.toUpperCase() +
        " at " +
        u +
        " east, " +
        v +
        " north. Use arrow keys to move.",
    );
  }
  const path = "M" + X(a) + " " + Y(b);
  $("hyp").setAttribute("d", path + "L" + X(c) + " " + Y(d));
  $("legs").setAttribute("d", path + "H" + X(c) + "V" + Y(d));
  $("corner").setAttribute(
    "d",
    x && y
      ? "M" +
          (X(c) - Math.sign(x) * 8) +
          " " +
          Y(b) +
          "v" +
          -Math.sign(y) * 8 +
          "H" +
          X(c)
      : "",
  );
  $("north").setAttribute(
    "x",
    (b === 7 && a <= 3) || (d === 7 && c <= 3) ? 180 : 72,
  );
  put("moves", "East change  " + x + " m\nNorth change " + y + " m");
  const tag = (u, v, t, color) =>
    '<text x="' + u + '" y="' + v + '" fill="' + color + '">' + t + "</text>";
  let labels = "";
  if (x && y) {
    if (Math.abs(x) >= 2)
      labels += tag(
        (X(a) + X(c)) / 2,
        Y(b) + (y > 0 ? 14 : -9),
        Math.abs(x) + " m",
        "#d6c6ff",
      );
    if (Math.abs(y) >= 2)
      labels += tag(
        X(c) + (x > 0 ? 16 : -16),
        (Y(b) + Y(d)) / 2 + 4,
        Math.abs(y) + " m",
        "#d6c6ff",
      );
    if (Math.abs(x) >= 3 && Math.abs(y) >= 3)
      labels += tag(
        (X(a) + X(c)) / 2,
        (Y(b) + Y(d)) / 2 + 4,
        lengthText(direct),
        "#ffbf59",
      );
  }
  $("annotations").innerHTML = labels;
  put("e", lengthText(direct));
  put("m", grid + " m");
  put(
    "diff",
    "dx = " +
      c +
      " − " +
      a +
      " = " +
      x +
      " m\ndy = " +
      d +
      " − " +
      b +
      " = " +
      y +
      " m",
  );
  put(
    "taxi",
    "|" +
      x +
      "| + |" +
      y +
      "| = " +
      Math.abs(x) +
      " + " +
      Math.abs(y) +
      " = " +
      grid +
      " m",
  );
  put(
    "pyth",
    "(" +
      x +
      ")² + (" +
      y +
      ")² = " +
      x * x +
      " + " +
      y * y +
      " = " +
      s +
      " m²\n√" +
      s +
      " " +
      (Number.isInteger(direct) ? "= " : "") +
      lengthText(direct),
  );
  $("example").selectedIndex = state.example;
  show(-1);
  select(state.grid);
  if ($("changes").parentElement.open) history();
}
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
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.download = "distance-v1.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("load").onchange = async (e) => {
  try {
    const s = JSON.parse(await e.target.files[0].text());
    if (!valid(s)) throw Error();
    state = s;
    render();
    practice();
    logbook();
    put("message", "Case 002 restored.");
  } catch {
    put("message", "Invalid Case 002 file. No changes made.");
  }
  e.target.value = "";
};
render();
practice();
logbook();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => put("message", "Offline cache unavailable."));
