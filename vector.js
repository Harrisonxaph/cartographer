import { cameraView } from "./camera.js";
import { workshop } from "./workshop.js";
import {
  original,
  flight,
  list,
  metres,
  trace,
  tasks,
  check,
} from "./vectors.js";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const key = "cartographer-vector-v1";
const initial = { moves: original, dimensions: 2 };
const state = {
  version: 1,
  p: initial,
  point: 2,
  example: 0,
  task: 0,
  history: [],
  attempts: [],
  answers: tasks.map((t) => t[6] || ""),
  help: tasks.map(() => 0),
  guided: [],
};
const index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
function restore(s) {
  const each = (arr, test) =>
    Array.isArray(arr) && arr.length === tasks.length && arr.every(test);
  if (
    s?.version !== 1 ||
    !index(s.point, 3) ||
    !index(s.example, 4) ||
    !index(s.task, tasks.length) ||
    !each(s.answers, (x) => typeof x === "string" && x.length <= 1500) ||
    !each(s.help, (x) => index(x, 4)) ||
    !Array.isArray(s.guided) ||
    !s.guided.every((i) => index(i, 4)) ||
    !Array.isArray(s.attempts) ||
    !s.attempts.every(
      (a) =>
        index(a.task, tasks.length) &&
        typeof a.answer === "string" &&
        typeof a.assisted === "boolean" &&
        a.ok === !check(a.task, a.answer),
    ) ||
    !Array.isArray(s.history)
  )
    throw Error();
  flight(s.p);
  for (const h of s.history) {
    if (typeof h.label !== "string") throw Error();
    flight(h.before);
    flight(h.after);
  }
  for (const k of Object.keys(state)) state[k] = s[k];
}
try {
  restore(JSON.parse(localStorage.getItem(key)));
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    put("status", "Saved on this device.");
  } catch {
    put("status", "Storage unavailable. Export to keep your work.");
  }
}
const { pause, show, practice, logbook } = workshop({
  state,
  tasks,
  check,
  save,
  trace,
  drawFrame,
});
const axes = ["East", "North", "Up"];
function drawFrame(_, frame) {
  const v = frame?.components || [];
  $("mini").innerHTML = axes
    .slice(0, state.p.dimensions)
    .map((name, i) => {
      const active = frame?.index === i;
      return (
        '<g transform="translate(' +
        (i * 120 + 4) +
        ' 16)"><rect width="108" height="106" rx="12" fill="#081223" stroke="' +
        (active ? "#ffbf59" : "#374769") +
        '"/><text x="54" y="33">' +
        name +
        " [" +
        i +
        ']</text><text x="54" y="82" style="font-size:30px;fill:' +
        (active ? "#ffbf59" : "#b49aff") +
        '">' +
        (v[i] ?? "·") +
        "</text></g>"
      );
    })
    .join("");
}
const view = cameraView(select);
function select(i) {
  state.point = i;
  $("point").selectedIndex = i;
  const { points } = flight(state.p),
    position = points[i];
  put(
    "position",
    list(position) + " m\nFrom home · " + metres(Math.hypot(...position)),
  );
  view(points, i);
  save();
}
$("point").onchange = () => select($("point").selectedIndex);
function edit(moves, dimensions, label) {
  const after = { moves, dimensions };
  if (JSON.stringify(after) === JSON.stringify(state.p)) return;
  state.history.push({ label, before: state.p, after });
  state.p = after;
  render();
}
const inputs = [];
for (let j = 0; j < 2; j++) {
  const row = $("moves").insertRow(),
    name = j ? "Second" : "First";
  row.insertCell().textContent = name;
  axes.forEach((axis, i) => {
    const input = document.createElement("input");
    Object.assign(input, { type: "number", min: -4, max: 4, required: true });
    input.setAttribute("aria-label", name + " move " + axis + " metres");
    input.oninput = () => {
      if (!input.validity.valid)
        return put(
          "error",
          "Use a whole number from −4 to 4. The diagram keeps its last valid move.",
        );
      put("error", "");
      const moves = structuredClone(state.p.moves);
      moves[j][i] = input.valueAsNumber;
      edit(moves, state.p.dimensions, name + " move · " + axis);
    };
    input.onblur = () => {
      if (!input.validity.valid) {
        input.value = state.p.moves[j][i];
        put("error", "");
      }
    };
    row.insertCell().append(input);
    inputs.push({ input, j, i });
  });
}
$("flat").onclick = () => edit(state.p.moves, 2, "Use two axes");
$("space").onclick = () => edit(state.p.moves, 3, "Include height");
$("expand").onclick = () => {
  if (state.p.dimensions === 2) {
    $("space").click();
    $("scene").scrollIntoView({ block: "center" });
  } else location.hash = "python";
};
$("reset").onclick = () => edit(original, state.p.dimensions, "Reset moves");
$("cancel").onclick = () => {
  select(2);
  const [a, b] = state.p.moves;
  edit(
    [a, b.map((v, i) => (i < state.p.dimensions ? -a[i] : v))],
    state.p.dimensions,
    "Return home",
  );
};
function history() {
  function describe(p) {
    const { a, b, net, magnitude } = flight(p);
    return (
      list(a) + " + " + list(b) + " = " + list(net) + " · " + metres(magnitude)
    );
  }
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
function render() {
  pause();
  const { moves, dimensions } = state.p,
    flat = dimensions === 2;
  const { a, b, net, points, distance, magnitude } = flight(state.p);
  $("flat").setAttribute("aria-pressed", String(flat));
  $("space").setAttribute("aria-pressed", String(!flat));
  $("up").hidden = flat;
  for (const { input, j, i } of inputs) {
    input.parentElement.hidden = i >= dimensions;
    input.value = moves[j][i];
  }
  put("expand", flat ? "Add height · 3D →" : "Trace in Python ↓");
  put("error", "");
  $("positions").innerHTML = points
    .map(
      (p, i) =>
        "<tr><th>" +
        ["O · Home", "A · Turn", "B · Finish"][i] +
        "</th><td>" +
        list(p) +
        "</td><td>" +
        metres(Math.hypot(...p)) +
        "</td></tr>",
    )
    .join("");
  const calc = (sub) =>
    net
      .map(
        (v, i) =>
          axes[i] +
          " · " +
          (sub
            ? v + " − (" + a[i] + ") = " + b[i]
            : a[i] + " + (" + b[i] + ") = " + v) +
          " m",
      )
      .join("\n");
  put(
    "sum",
    list(a) +
      " + " +
      list(b) +
      "\n" +
      calc(false) +
      "\nNet move = " +
      list(net) +
      " m",
  );
  put(
    "difference",
    list(net) +
      " − " +
      list(a) +
      "\n" +
      calc(true) +
      "\nSecond move = " +
      list(b) +
      " m",
  );
  const sum = net.reduce((s, n) => s + n * n, 0);
  put(
    "length",
    net.map((n) => "(" + n + ")²").join(" + ") +
      " = " +
      sum +
      " m²\nNet length · √" +
      sum +
      " " +
      (Number.isInteger(magnitude) ? "= " : "") +
      metres(magnitude) +
      "\nPath travelled · " +
      metres(distance),
  );
  $("example").selectedIndex = state.example;
  show(-1);
  select(state.point);
  if ($("changes").parentElement.open) history();
}
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.download = "vector-v1.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("load").onchange = async (e) => {
  try {
    restore(JSON.parse(await e.target.files[0].text()));
    render();
    practice();
    logbook();
    put("message", "Case 003 restored.");
  } catch {
    put("message", "Invalid Case 003 file. No changes made.");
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
