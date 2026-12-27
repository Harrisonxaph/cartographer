import { caseStore } from "./case-store.js";
import { workshop } from "./workshop.js";
import {
  original,
  compare,
  pair,
  display,
  fmt,
  trace,
  tasks,
  check,
} from "./cosine.js";
const $ = (id) => document.getElementById(id),
  put = (id, v) => ($(id).textContent = v);
const state = {
  version: 1,
  p: original,
  unit: false,
  example: 0,
  task: 0,
  history: [],
  attempts: [],
  answers: tasks.map((t) => t[6] || ""),
  help: tasks.map(() => 0),
  guided: [],
};
const save = caseStore({
  name: "similarity",
  number: "004",
  state,
  tasks,
  check,
  validate: compare,
  validSelection: (s) => typeof s.unit === "boolean",
  refresh() {
    render();
    practice();
    logbook();
  },
});
const { pause, show, practice, logbook } = workshop({
  state,
  tasks,
  check,
  save,
  trace,
  drawFrame: (_, frame) =>
    put(
      "mini",
      frame?.focus || "A " + pair(state.p[0]) + " · B " + pair(state.p[1]),
    ),
});
const field = $("field"),
  tips = [$("a"), $("b")],
  inputs = [],
  names = ["A", "B"];
const scale = () =>
  Math.min(field.clientWidth - 108, field.clientHeight - 72) /
  2 /
  (state.unit ? 1 : 6);
function draw() {
  const { angle, units } = compare(state.p);
  const w = field.clientWidth,
    h = field.clientHeight,
    cx = w / 2,
    cy = h / 2,
    k = scale(),
    r = k * (state.unit ? 1 : 6);
  const xy = ([x, y]) => [cx + x * k, cy - y * k];
  const parts = [];
  function line(x, y, u, v, color, width = 1, dash = "") {
    parts.push(
      '<path d="M' +
        x +
        " " +
        y +
        "L" +
        u +
        " " +
        v +
        '" stroke="' +
        color +
        '" stroke-width="' +
        width +
        '" stroke-dasharray="' +
        dash +
        '"/>',
    );
  }
  function text(x, y, t) {
    parts.push('<text x="' + x + '" y="' + y + '">' + t + "</text>");
  }
  if (!state.unit)
    for (let i = -6; i <= 6; i++) {
      line(cx - r, cy + i * k, cx + r, cy + i * k, "#233a54");
      line(cx + i * k, cy - r, cx + i * k, cy + r, "#233a54");
      if (i && i % 2 === 0) {
        text(cx + i * k, cy + r + 24, i);
        text(cx - r - 24, cy - i * k + 4, i);
      }
    }
  parts.push(
    '<circle cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      (state.unit ? r : k * 2) +
      '" fill="none" stroke="' +
      (state.unit ? "#af97ff" : "#315370") +
      '" stroke-dasharray="4 4"/>',
  );
  line(cx - r, cy, cx + r, cy, "#5d819c");
  line(cx, cy - r, cx, cy + r, "#5d819c");
  text(cx, cy - r - 21, "North");
  text(cx + r + 34, cy + 4, "East");
  const vectors = state.unit ? units : state.p;
  if (angle !== null) {
    const radius = state.unit
      ? r * 0.38
      : Math.min(
          k * 1.65,
          k * Math.min(...state.p.map((v) => Math.hypot(...v))) * 0.6,
        );
    const [[ax, ay], [bx, by]] = units;
    const first = [cx + ax * radius, cy - ay * radius],
      last = [cx + bx * radius, cy - by * radius];
    const sweep = ax * by - ay * bx < 0 ? 1 : 0;
    if (angle > 0)
      parts.push(
        '<path d="M' +
          cx +
          " " +
          cy +
          "L" +
          first.join(" ") +
          "A" +
          radius +
          " " +
          radius +
          " 0 0 " +
          sweep +
          " " +
          last.join(" ") +
          'Z" fill="#ab87fc40" stroke="#b49aff"/>',
      );
  }
  if (!state.unit)
    line(...xy(vectors[0]), ...xy(vectors[1]), "#98a5c1", 1.6, "4 4");
  const overlap =
    vectors[0] &&
    vectors[1] &&
    Math.hypot(vectors[0][0] - vectors[1][0], vectors[0][1] - vectors[1][1]) *
      k <
      25;
  put(
    "overlap",
    overlap
      ? "The tips overlap in this view. Use the table to inspect or edit each pass."
      : "",
  );
  const order = [0, 1].sort(
    (a, b) => Math.hypot(...state.p[b]) - Math.hypot(...state.p[a]),
  );
  for (const i of order) {
    const v = vectors[i],
      tip = tips[i];
    tip.disabled = state.unit;
    tip.hidden = !v;
    if (!v) continue;
    const [x, y] = xy(v),
      color = i ? "#ffbf59" : "#68e4fa";
    Object.assign(tip.style, { left: x + "px", top: y + "px" });
    tip.setAttribute(
      "aria-label",
      "Pass " +
        names[i] +
        " " +
        pair(v) +
        (state.unit ? " unit vector" : " metres. Use arrows to move."),
    );
    line(cx, cy, x, y, color, 3);
    if (Math.hypot(x - cx, y - cy) > 38)
      parts.push(
        '<path d="M-7 -5L5 0L-7 5Z" fill="' +
          color +
          '" transform="translate(' +
          (cx + 0.64 * (x - cx)) +
          " " +
          (cy + 0.64 * (y - cy)) +
          ") rotate(" +
          (Math.atan2(y - cy, x - cx) * 180) / Math.PI +
          ')"/>',
      );
  }
  parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="white"/>');
  $("pitch").innerHTML = parts.join("");
}
function change(p, label) {
  compare(p);
  if (String(state.p) === String(p)) return;
  state.history.push({ label, before: state.p, after: p });
  state.p = p;
  render();
}
tips.forEach((tip, i) => {
  const row = $("passes").insertRow();
  const th = document.createElement("th");
  th.textContent = names[i];
  row.append(th);
  const move = (x, y) => {
    const p = structuredClone(state.p);
    p[i] = [x, y].map((n) => Math.max(-6, Math.min(6, n)));
    change(p, "Move " + names[i]);
  };
  for (let j = 0; j < 2; j++) {
    const input = document.createElement("input"),
      label = names[i] + (j ? " north" : " east");
    Object.assign(input, { type: "number", min: -6, max: 6, required: true });
    input.setAttribute("aria-label", label + " in metres");
    input.oninput = () => {
      if (!input.validity.valid)
        return put(
          "error",
          "Use a whole number from −6 to 6. The plot keeps the last valid pass.",
        );
      put("error", "");
      const p = structuredClone(state.p);
      p[i][j] = input.valueAsNumber;
      change(p, label);
    };
    input.onblur = () => {
      if (!input.validity.valid) {
        input.value = state.p[i][j];
        put("error", "");
      }
    };
    row.insertCell().append(input);
    inputs.push({ i, j, input });
  }
  row.insertCell().id = "size" + i;
  let drag;
  tip.onpointerdown = (e) => {
    if (!e.isPrimary || state.unit) return;
    tip.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, v: state.p[i] };
  };
  tip.onlostpointercapture = () => (drag = null);
  tip.onpointermove = (e) => {
    if (!drag || !e.isPrimary || state.unit) return;
    move(
      drag.v[0] + Math.round((e.clientX - drag.x) / scale()),
      drag.v[1] - Math.round((e.clientY - drag.y) / scale()),
    );
  };
  tip.onkeydown = (e) => {
    const delta = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[e.key];
    if (!delta) return;
    e.preventDefault();
    move(state.p[i][0] + delta[0], state.p[i][1] + delta[1]);
  };
});
const presets = Array.from($("presets").children);
presets.forEach(
  (b, i) =>
    (b.onclick = () => {
      const [a] = state.p,
        [x, y] = a;
      const factor = Math.max(...a.map(Math.abs)) <= 3 ? 2 : 1;
      change(
        [
          a,
          [
            [factor * x, factor * y],
            [-y, x],
            [-x, -y],
            [0, 0],
          ][i],
        ],
        b.textContent,
      );
    }),
);
$("reset").onclick = () => {
  state.unit = false;
  change(original, "Reset");
  render();
};
function mode(unit) {
  state.unit = unit;
  $("unit").setAttribute("aria-pressed", String(unit));
  $("raw").setAttribute("aria-pressed", String(!unit));
  put(
    "guide",
    unit
      ? "The circle has radius one. Edit the raw metres in the table. Matching directions overlap here. Missing directions have no unit arrow."
      : "Drag a tip or focus it and use arrow keys. Each square spans one metre. The dashed circle marks 2 m. Overlapping tips can be edited in the table.",
  );
  draw();
  save();
}
$("raw").onclick = () => mode(false);
$("unit").onclick = () => mode(true);
function history() {
  function describe(p) {
    const { score, gap } = compare(p);
    return (
      p.map(pair).join(" vs ") +
      " · cosine " +
      display(score) +
      " · gap " +
      display(gap) +
      " m"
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
  const [a, b] = state.p,
    { lengths, products, dot, score, angle, gap, units, squares, divisor } =
      compare(state.p);
  inputs.forEach(({ i, j, input }) => (input.value = state.p[i][j]));
  put("error", "");
  lengths.forEach((n, i) => put("size" + i, display(n) + " m"));
  presets.slice(0, 3).forEach((button) => (button.disabled = !lengths[0]));
  put("angle", angle === null ? "Undefined" : display(angle) + "°");
  put("gap", display(gap) + " m");
  put("score", display(score));
  put(
    "meaning",
    score === null
      ? "A zero pass has no direction. The end gap still exists. Enter a nonzero pass to compare headings."
      : score === 1
        ? "Same heading. The endpoints " +
          (gap ? "differ, so the lengths differ too." : "coincide too.")
        : score === -1
          ? "Exactly opposite headings. Both lengths are positive."
          : score === 0
            ? "The passes meet at a right angle. Their component products sum to zero."
            : score > 0
              ? "Less than a quarter turn apart. A positive score measures directional agreement."
              : "More than a quarter turn apart. The score is negative.",
  );
  $("comparison").innerHTML = state.p
    .map(
      (p, i) =>
        "<tr><th>" +
        names[i] +
        "</th><td>" +
        pair(original[i]) +
        "</td><td>" +
        pair(p) +
        "</td><td>" +
        pair(units[i]) +
        "</td></tr>",
    )
    .join("");
  put(
    "unitDot",
    score === null
      ? "A unit direction is missing."
      : pair(units[0]) + " · " + pair(units[1]) + " → " + display(score),
  );
  const diff = b.map((n, i) => n - a[i]);
  put(
    "separation",
    "B − A = " +
      pair(diff) +
      " m\nGap = √(" +
      diff.map((x) => "(" + x + ")²").join(" + ") +
      ") → " +
      display(gap) +
      " m",
  );
  put(
    "products",
    products
      .map(
        (v, i) =>
          (i ? "North" : "East") + " · " + a[i] + " × (" + b[i] + ") = " + v,
      )
      .join("\n") +
      "\nA · B = " +
      products[0] +
      " + (" +
      products[1] +
      ") = " +
      dot +
      " m²",
  );
  put(
    "normal",
    state.p
      .map(
        (v, i) =>
          "‖" +
          names[i] +
          "‖ = √" +
          squares[i] +
          " → " +
          display(lengths[i]) +
          " m\n" +
          (units[i]
            ? pair(v) + " ÷ √" + squares[i] + " → " + pair(units[i])
            : "No unit vector"),
      )
      .join("\n\n"),
  );
  put(
    "formula",
    "cos(θ) = (A · B) / (‖A‖ × ‖B‖)\n" +
      dot +
      " ÷ (√" +
      squares[0] +
      " × √" +
      squares[1] +
      ")\n" +
      (divisor
        ? "Cosine → " + display(score) + "\nAngle → " + display(angle) + "°"
        : "Undefined · denominator is zero"),
  );
  $("example").selectedIndex = state.example;
  show(-1);
  mode(state.unit);
  if ($("changes").parentElement.open) history();
}
new ResizeObserver(draw).observe(field);
render();
practice();
logbook();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => put("message", "Offline cache unavailable."));
