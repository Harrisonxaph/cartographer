import { plot } from "./plot.js";
import { lesson, tasks, check } from "./lessons.js";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const names = ["Indie", "Labrador", "Cat", "Rabbit", "Border Collie"];
const original = Object.freeze(
  [
    [30, 55],
    [32, 57],
    [5, 25],
    [2, 20],
    [20, 50],
  ].map((v) => Object.freeze(v)),
);
const key = "cartographer-1";
const initial = {
  version: 1,
  rows: structuredClone(original),
  id: 0,
  other: 1,
  two: false,
  task: 0,
  answers: tasks.map((t) => t[4] || ""),
  help: tasks.map(() => 0),
  attempts: [],
  history: [],
  motion: false,
  seen: [],
  guided: [],
};
function valid(s) {
  let index = (n) => Number.isInteger(n) && n >= 0 && n < 5;
  let five = (a, test) => Array.isArray(a) && a.length === 5 && a.every(test);
  let pair = (a) =>
    Array.isArray(a) &&
    a.length === 2 &&
    a.every((n) => Number.isInteger(n) && n >= 0 && n <= 60);
  return (
    s?.version === 1 &&
    five(s.rows, pair) &&
    [s.id, s.other, s.task].every(index) &&
    s.id !== s.other &&
    typeof s.two === "boolean" &&
    typeof s.motion === "boolean" &&
    five(s.answers, (a) => typeof a === "string" && a.length <= 2000) &&
    five(s.help, (n) => [0, 1, 2, 3].includes(n)) &&
    ["seen", "guided"].every(
      (k) => Array.isArray(s[k]) && s[k].every((v) => ["1D", "2D"].includes(v)),
    ) &&
    Array.isArray(s.attempts) &&
    s.attempts.every(
      (a) =>
        index(a.task) &&
        typeof a.answer === "string" &&
        typeof a.assisted === "boolean" &&
        typeof a.ok === "boolean" &&
        a.ok === !check(a.task, a.answer),
    ) &&
    Array.isArray(s.history) &&
    s.history.every(
      (a) =>
        index(a.id) &&
        pair(a.before) &&
        pair(a.after) &&
        typeof a.action === "string",
    )
  );
}
let s = initial;
try {
  let stored = JSON.parse(localStorage.getItem(key));
  if (valid(stored)) s = stored;
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
    put("status", "Saved on this device. Resume here anytime.");
  } catch {
    put("status", "Storage unavailable. Export to keep your work.");
  }
  const passed = s.attempts.filter((a) => a.ok);
  put(
    "record",
    "Viewed · " +
      s.seen.join(", ") +
      "\nGuided playback finished · " +
      (s.guided.join(", ") || "—") +
      "\nTasks solved · " +
      new Set(passed.map((a) => a.task)).size +
      " / 5\nAttempts · " +
      s.attempts.length +
      "\nUnassisted correct · " +
      passed.filter((a) => !a.assisted).length +
      "\nAssisted correct · " +
      passed.filter((a) => a.assisted).length +
      "\n\nPython · " +
      (passed.some((a) => a.task === 3 && !a.assisted)
        ? "List exercise solved unaided"
        : "Practice in progress") +
      "\nMathematics · " +
      (passed.some((a) => a.task === 1 && !a.assisted)
        ? "Index predicted"
        : "Prediction pending") +
      "\nAI engineering · Feature choice needs explanation\nData interpretation · " +
      (passed.some((a) => a.task === 4 && !a.assisted)
        ? "Planet transfer demonstrated"
        : "Planet transfer pending") +
      "\nEvidence only. No automatic mastery rating.",
  );
  put(
    "attempts",
    s.attempts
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
for (let id of ["other", "animal", "task"])
  (id === "task" ? tasks.map((t) => t[0]) : names).forEach((n, i) =>
    $(id).add(new Option(n, i)),
  );
let step = -1,
  timer,
  focus = -1;
const mode = () => (s.two ? "2D" : "1D");
const draw = plot(
  $("sky"),
  $("chart"),
  names,
  () => ({ ...s, focus }),
  (i) => {
    if (i !== s.id) {
      s.id = i;
      if (i === s.other) s.other = (i + 1) % 5;
      render();
    }
  },
  (v) => edit(v, "Move"),
);
function edit(v, action) {
  let before = s.rows[s.id];
  if (v.join() === before.join()) return;
  s.history.push({ id: s.id, before, after: v, action });
  s.rows[s.id] = v;
  render();
}
function pause() {
  clearInterval(timer);
  timer = null;
  put("play", "Play");
}
function show(n) {
  const { lines, steps } = lesson(names[s.id], s.rows[s.id], s.two);
  step = Math.min(steps.length - 1, Math.max(-1, n));
  const [line, comment, mem, axis, out] = steps[step] || [
    -1,
    "Predict what Python will store, then press Next.",
    "",
    -1,
  ];
  focus = axis;
  $("code").innerHTML = lines
    .map(
      (l, i) =>
        '<span class="' +
        (line === i ? "current" : "") +
        '">' +
        (i + 1) +
        "   " +
        l +
        "</span>",
    )
    .join("");
  put("comment", comment);
  put("step", "STEP " + (step + 1) + " / " + steps.length);
  put("memory", "Variables\n" + (mem || "—") + "\n\nOutput\n" + (out || "—"));
  put("log", "");
  steps.slice(0, step + 1).forEach(([i, c, m]) => {
    let p = document.createElement("pre");
    p.textContent = "Line " + (i + 1) + " · " + c + "\n" + m;
    $("log").append(p);
  });
  $("back").disabled = step < 0;
  $("next").disabled = step === steps.length - 1;
  if ($("next").disabled) {
    pause();
    if (!s.guided.includes(mode())) s.guided.push(mode());
    save();
  }
  let [x, y] = s.rows[s.id],
    val = (v, i) => (focus === i ? "<mark>" + v + "</mark>" : v);
  $("representation").innerHTML = s.two
    ? lines[0].split("[")[0] + "[" + val(x, 0) + ", " + val(y, 1) + "]"
    : "weight = " + val(x, 0);
  const ready = s.two ? step >= 6 : step >= 1;
  const point = ready
    ? '<circle cx="' +
      (15 + 3 * x) +
      '" cy="' +
      (s.two ? 105 - y * 1.5 : 105) +
      '" r="5" fill="#ffbf59"/>'
    : "";
  $("tracePlot").innerHTML =
    '<svg viewBox="0 0 220 130" height="120" role="img" aria-label="Browser plot of assigned coordinates"><path d="M15 105H195' +
    (s.two ? "M15 105V12" : "") +
    '" stroke="#68e4fa"/>' +
    point +
    '<text x="15" y="126" fill="white" font-size="12">' +
    (ready
      ? x + " kg" + (s.two ? " · " + y + " cm" : "")
      : "Waiting for coordinates") +
    "</text></svg><code>" +
    $("representation").innerHTML +
    "</code>";
  draw(focus);
}
for (let [id, d] of [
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
function portrait(i) {
  const ears = [
    "M26 26Q3 23 5 61Q12 82 28 57",
    "M26 26Q3 23 5 61Q12 82 28 57",
    "M20 46L15 10L45 31",
    "M28 52Q1 -18 32 6L46 44",
    "M28 44L9 29L28 10L45 29",
  ][i];
  const color = ["#f4bb67", "#ba7446", "#acb9ce", "#d3c4bc", "#58647f"][i];
  $("portrait").innerHTML =
    '<g fill="' +
    color +
    '"><path id="ear" d="' +
    ears +
    'Z" stroke="#573320" stroke-opacity=".3" stroke-width="3"/><use href="#ear" transform="translate(100) scale(-1 1)"/><path d="M17 57Q15 23 50 23Q85 23 83 57L77 76Q50 104 23 76Z"/></g><path fill="#fff0d4" d="M26 71Q28 54 43 54L50 34L57 54Q72 54 74 71Q50 100 26 71"/><g fill="#251e26"><circle cx="34" cy="50" r="5"/><circle cx="66" cy="50" r="5"/><path d="M41 62Q50 57 59 62Q50 79 41 62"/></g><path d="M39 74Q44 79 50 71Q56 79 61 74" fill="none" stroke="#392c33" stroke-width="2"/>';
}
function render() {
  pause();
  if (!s.seen.includes(mode())) s.seen.push(mode());
  document.body.classList.toggle("still", s.motion);
  $("motion").checked = s.motion;
  put(
    "intro",
    s.two
      ? "Add height as a second feature. Weight moves a dot right, height moves it up. Read each pair in that order."
      : "A feature is something we can measure. Start with weight. A computer can compare these numbers to find heavier animals. Look farther right for more kilograms.",
  );
  put("title", s.two ? "Coordinate plane" : "Weight number line");
  for (let id of ["one", "two"])
    $(id).setAttribute("aria-pressed", String((id === "two") === s.two));
  $("first").hidden = s.two;
  put(
    "return",
    s.two ? "Back to the plot ↑" : "Return to the plot and add height ↑",
  );
  $("heightLabel").hidden = !s.two;
  $("swap").hidden = !s.two;
  $("weight").value = s.rows[s.id][0];
  $("height").value = s.rows[s.id][1];
  put("error", "");
  $("animal").value = s.id;
  $("other").value = s.other;
  for (let op of $("other").options) op.disabled = +op.value === s.id;
  portrait(s.id);
  put(
    "description",
    s.id === 0 ? "Labrador · Example 01" : "Example 0" + (s.id + 1),
  );
  put("advance", s.two ? "Explore Python ↓" : "Add height · 2D →");
  put("lesson", s.two ? "Read a pair with indexes" : "Give a number a name");
  put(
    "why",
    s.two
      ? "A list keeps related values in order. Count from 0. Read weight at [0] and height at [1]. Change either measurement above and replay."
      : "Read down the lines. = gives a value to the name on its left. print(...) displays the value. Change weight above and predict the output.",
  );
  $("table").innerHTML =
    "<table><tr><th>Animal</th><th>Original</th><th>Experiment</th></tr>" +
    names
      .map(
        (n, i) =>
          '<tr><td><button data-id="' +
          i +
          '">' +
          n +
          "</button></td><td>" +
          format(original[i]) +
          "</td><td>" +
          format(s.rows[i]) +
          "</td></tr>",
      )
      .join("") +
    "</table>";
  function format([x, y]) {
    return x + " kg" + (s.two ? " · " + y + " cm" : "");
  }
  let a = s.rows[s.id],
    b = s.rows[s.other];
  put(
    "comparison",
    names[s.id] +
      " and " +
      names[s.other] +
      " differ by " +
      Math.abs(a[0] - b[0]) +
      " kg" +
      (s.two ? " and " + Math.abs(a[1] - b[1]) + " cm" : "") +
      ". Compare each feature separately. Similar weight alone cannot establish breed.",
  );
  put(
    "order",
    s.two
      ? "Try reversing [" +
          a.join(", ") +
          "]. Python will still read the first number as kg. The chart keeps its axes, so a misplaced height becomes a false weight. Reverse again to undo."
      : "One number hides differences in height. Add height above to compare both features.",
  );
  put(
    "history",
    s.history
      .map(
        (h) =>
          h.action +
          " · " +
          names[h.id] +
          " [" +
          h.before +
          "] → [" +
          h.after +
          "]",
      )
      .join("\n") || "No edits yet.",
  );
  show(-1);
  save();
}
$("animal").onchange = () => {
  s.id = +$("animal").value;
  if (s.id === s.other) s.other = (s.id + 1) % 5;
  render();
};
$("table").onclick = (e) => {
  if (e.target.dataset.id) {
    $("animal").value = e.target.dataset.id;
    $("animal").onchange();
  }
};
$("other").onchange = () => {
  s.other = +$("other").value;
  render();
};
$("one").onclick = () => {
  s.two = false;
  render();
};
$("two").onclick = () => {
  s.two = true;
  render();
};
$("advance").onclick = () =>
  s.two ? (location.hash = "python") : $("two").click();
$("swap").onclick = () => edit([...s.rows[s.id]].reverse(), "Reversed");
$("reset").onclick = () => {
  s.rows.forEach((v, id) => {
    if (String(v) !== String(original[id]))
      s.history.push({ id, before: v, after: original[id], action: "Reset" });
  });
  s.rows = structuredClone(original);
  render();
};
for (let [j, id] of ["weight", "height"].entries()) {
  let input = $(id);
  input.oninput = () => {
    if (!input.validity.valid) {
      put(
        "error",
        "Enter a whole number from 0 to 60. The plot keeps the last valid value.",
      );
      return;
    }
    put("error", "");
    let v = [...s.rows[s.id]];
    v[j] = input.valueAsNumber;
    edit(v, "Edit");
  };
  input.onblur = () => {
    if (!input.validity.valid) render();
  };
}
function practice() {
  let i = s.task,
    h = s.help[i];
  $("task").value = i;
  put("prompt", tasks[i][1]);
  $("answer").value = s.answers[i];
  put("feedback", "");
  put(
    "help",
    h === 3 ? tasks[i][3] : tasks[i][2].split("|").slice(0, h).join("\n"),
  );
  $("hint").disabled = h >= 2;
  $("solution").disabled = h < 2 || h === 3;
}
$("task").onchange = () => {
  s.task = +$("task").value;
  practice();
  save();
};
$("answer").maxLength = 2000;
$("answer").oninput = () => {
  s.answers[s.task] = $("answer").value;
  put("feedback", "");
  save();
};
$("hint").onclick = $("solution").onclick = () => {
  s.help[s.task]++;
  practice();
  save();
};
$("check").onclick = () => {
  let task = s.task,
    answer = s.answers[task],
    reason = check(task, answer);
  s.attempts.push({ task, answer, assisted: s.help[task] > 0, ok: !reason });
  put(
    "feedback",
    reason ||
      [
        "Correct. weight holds the integer 8.",
        "Correct. One step reaches 25.",
        "Fixed. Index 1 selects 55 cm.",
        "Correct. height holds 42.",
        "Correct. Two moons first, then radius 9.",
      ][task],
  );
  save();
};
$("motion").onchange = () => {
  s.motion = $("motion").checked;
  render();
};
$("save").onclick = () => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(s)], { type: "application/json" }),
  );
  a.download = "cartographer-v1.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("load").onchange = async (e) => {
  try {
    let data = JSON.parse(await e.target.files[0].text());
    if (!valid(data)) throw Error();
    s = data;
    render();
    practice();
    put("message", "Progress restored.");
  } catch {
    put("message", "Invalid version 1 file. Progress unchanged.");
  }
  e.target.value = "";
};
render();
practice();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => put("message", "Offline cache unavailable."));
