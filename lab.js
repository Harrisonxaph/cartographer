import { tokens } from "./practice.js";
import { workshop } from "./workshop.js";
import { caseStore } from "./case-store.js";
import { displayPlots, colors } from "./labs/chart.js";
import { catalog } from "./catalog.js";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const n = Number(new URLSearchParams(location.search).get("case")) || 6;
if (!Number.isInteger(n) || n < 6 || !catalog[n]) location.replace("./");
const number = String(n).padStart(3, "0");
const { lesson } = await import("./labs/" + n + ".js");
const { examples, tasks } = await (await fetch("./labs/" + n + ".json")).json();
const files = [
  "./",
  "distance.html",
  "vector.html",
  "similarity.html",
  "scaling.html",
];
catalog.forEach((s, i) => {
  if (i)
    $("cases").add(
      new Option(
        String(i).padStart(3, "0") + " · " + s,
        files[i - 1] || "lab.html?case=" + i,
      ),
    );
});
$("cases").selectedIndex = n - 1;
$("cases").onchange = () => (location.href = $("cases").value);
document.title = catalog[n] + " · Cartographer";
put("case", "CASE " + number + " / " + catalog[n].toUpperCase());
for (const key of [
  "question",
  "lead",
  "concept",
  "topic",
  "limits",
  "try",
  "chartTitle",
])
  put(key, lesson[key]);
examples.forEach((e) => $("example").add(new Option(e.title)));
put("bookTitle", "Case " + number + " logbook");
function check(i, answer) {
  const goal = tasks[i][4];
  if (!goal.includes("\n"))
    return answer.trim().toLowerCase() === goal.toLowerCase()
      ? ""
      : tasks[i][2];
  const lines = answer.trimEnd().split("\n"),
    target = goal.split("\n");
  for (let j = 0; j < target.length; j++) {
    const line = lines[j] || "",
      msg = "Line " + (j + 1) + " · ";
    if (line.match(/^\s*/)[0] !== target[j].match(/^\s*/)[0])
      return (
        msg + "Check the indentation. Use four spaces for each block level."
      );
    if (
      tokens(line) !== tokens(target[j]) &&
      /(?:[<>=!]\s+=|\*\s+\*|\/\s+\/)/.test(line)
    )
      return (
        msg +
        "Keep both parts of a Python operator together, for example <= or **."
      );
    if (tokens(line) !== tokens(target[j]))
      return (
        msg +
        (target[j].includes("print(")
          ? "Check what is being printed."
          : tasks[i][2])
      );
  }
  return lines.length === target.length
    ? ""
    : "Check the extra lines at the end.";
}
const state = {
  version: 1,
  p: { ...lesson.defaults },
  example: 0,
  task: 0,
  history: [],
  attempts: [],
  answers: tasks.map((t) => t[6] || ""),
  help: tasks.map(() => 0),
  guided: [],
};
const controls = lesson.controls;
function validate(p) {
  for (const [key, value] of Object.entries(lesson.defaults)) {
    const v = p[key],
      def = controls[key];
    if (
      typeof v !== typeof value ||
      (typeof v === "number" && !Number.isFinite(v))
    )
      throw Error();
    if (
      def &&
      (Array.isArray(def[1])
        ? !def[1].includes(v)
        : v < def[1] || v > def[2] || !Number.isInteger(v))
    )
      throw Error();
  }
  if (
    !Number.isInteger(p.id) ||
    p.id < 0 ||
    p.id > 5000 ||
    Object.keys(p).length !== Object.keys(lesson.defaults).length
  )
    throw Error();
  lesson.validate?.(p);
}
const save = caseStore({
  name: "lab-" + n,
  number,
  state,
  tasks,
  check,
  validate,
  validSelection: () => true,
  examples: examples.length,
  refresh() {
    render();
    practice();
    logbook();
  },
});
const { show, practice, logbook } = workshop({
  state,
  tasks,
  check,
  save,
  trace: (_, i) => examples[i],
  drawFrame: (_, f) =>
    put(
      "mini",
      f?.focus || "Recorded CPython · " + examples[state.example].title,
    ),
});
const inputs = {};
for (const [key, [name, min, max]] of Object.entries(controls)) {
  const label = document.createElement("label");
  label.textContent = name;
  const options = Array.isArray(min),
    el = document.createElement(options ? "select" : "input");
  if (options) min.forEach((x) => el.add(new Option(x)));
  else Object.assign(el, { type: "number", min, max, step: 1, required: true });
  el.id = "param-" + key;
  el.onchange = () => {
    if (!el.validity.valid) {
      el.value = state.p[key];
      put(
        "note",
        "Enter a whole number from " +
          min +
          " to " +
          max +
          ". The last valid result is unchanged.",
      );
      return;
    }
    change({ [key]: options ? el.value : el.valueAsNumber }, name);
  };
  inputs[key] = el;
  label.append(el);
  $("inputs").append(label);
}
let graph, current, timer;
const initialCamera = () => ({ yaw: -0.45, pitch: 0.42, zoom: 1, x: 0, y: 0 });
let camera = initialCamera();
function stop() {
  clearInterval(timer);
  timer = null;
  put("run", "Play");
}
function change(patch, label = "Select", advance = false) {
  if (!advance) stop();
  const before = state.p;
  const after = { ...before, ...patch };
  if (!advance && label !== "Select" && "step" in after) after.step = 0;
  validate(after);
  state.p = after;
  render();
  if (label !== "Select") state.history.push({ before, after, label });
  save();
  historyView();
}
function historyView() {
  if ($("changes").parentElement.open)
    put(
      "changes",
      state.history
        .map(
          (h) =>
            h.label +
            "\n" +
            JSON.stringify(h.before) +
            "\n→ " +
            JSON.stringify(h.after),
        )
        .join("\n\n") || "No edits yet.",
    );
}
$("changes").parentElement.ontoggle = historyView;
function table() {
  if (!$("table").parentElement.open) return $("table").replaceChildren();
  const t = document.createElement("table");
  for (const [i, row] of [current.headers, ...current.rows].entries()) {
    const tr = t.insertRow();
    row.forEach((v, j) => {
      const cell = document.createElement(!i || !j ? "th" : "td");
      cell.textContent = v;
      tr.append(cell);
    });
  }
  $("table").replaceChildren(t);
}
$("table").parentElement.ontoggle = table;
function render() {
  const p = state.p;
  current = lesson.compute(p);
  const r = current;
  if (p.id >= r.labels.length) {
    p.id = 0;
    return render();
  }
  for (const [key, input] of Object.entries(inputs)) input.value = p[key];
  for (const key of ["result", "note", "info", "calculation"]) put(key, r[key]);
  const sel = $("select");
  sel.replaceChildren(...r.labels.map((v, i) => new Option(v, i)));
  sel.value = p.id;
  $("legend").replaceChildren(
    ...r.legend.map(([s, k]) => {
      const el = document.createElement("span");
      el.textContent = s;
      el.style.color = k === undefined ? "#ffbf59" : colors[k] || "#b9c9de";
      return el;
    }),
  );
  graph?.destroy();
  graph = displayPlots(
    $("charts"),
    r.plots,
    p.id,
    (i) => change({ id: i }),
    camera,
  );
  $("camera").hidden = !r.plots.some((x) => x.space);
  $("timeline").hidden = !r.last;
  if (r.last) {
    $("prev").disabled = p.step === 0;
    $("forward").disabled = p.step >= r.last;
    if (p.step >= r.last) stop();
    put("run", timer ? "Pause" : p.step >= r.last ? "Replay" : "Play");
  }
  table();
  historyView();
  $("example").selectedIndex = state.example;
  lesson.after?.(p, r);
}
$("select").onchange = () => change({ id: +$("select").value });
$("reset").onclick = () => {
  camera = initialCamera();
  change(lesson.defaults, "Reset");
};
for (const [id, d] of [
  ["forward", 1],
  ["prev", -1],
])
  $(id).onclick = () => {
    stop();
    change({ step: state.p.step + d }, "Iteration", true);
  };
$("run").onclick = () => {
  if (timer) return stop();
  if (state.p.step >= current.last) change({ step: 0 }, "Replay", true);
  timer = setInterval(
    () => change({ step: state.p.step + 1 }, "Iteration", true),
    +$("rate").value,
  );
  put("run", "Pause");
};
$("rate").onchange = () => {
  if (timer) {
    stop();
    $("run").click();
  }
};
for (const id of ["left", "right", "zoom", "out", "home"])
  $(id).onclick = () => {
    if (id === "home") Object.assign(camera, initialCamera());
    else if (id === "left" || id === "right")
      camera.yaw += id === "left" ? -0.25 : 0.25;
    else
      camera.zoom = Math.max(
        0.35,
        Math.min(5, camera.zoom * (id === "zoom" ? 1.25 : 0.8)),
      );
    graph.draw();
  };
function download(data, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.download = name + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
$("export").onclick = () =>
  download(
    { case: n, parameters: state.p, changes: state.history, ...current },
    "experiment-" + n,
  );
window.addEventListener("pageshow", () => graph?.draw());
lesson.mount?.({
  validate,
  clearHistory: () => {
    state.history = [];
    put("changes", "");
  },
  change,
  download,
  read: () => [state.p, current],
});
render();
show(-1);
practice();
logbook();
save();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => put("message", "Offline cache unavailable."));
