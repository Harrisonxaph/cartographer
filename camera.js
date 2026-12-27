const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const initial = () => ({
  yaw: 48,
  pitch: 29,
  zoom: 1,
  px: 0,
  py: 0,
  perspective: false,
});
const rad = Math.PI / 180;
// Rotate into the camera's right, screen-up and depth axes before projection.
export function projector(points, w, h, camera) {
  const spatial = points[0].length === 3;
  const yaw = spatial ? camera.yaw * rad : 0,
    pitch = spatial ? camera.pitch * rad : Math.PI / 2;
  const radius = Math.ceil(Math.max(2, ...points.map((p) => Math.hypot(...p))));
  const eye = radius * 4;
  const scale =
    (Math.min(w - 94, h - 84) / (2 * radius)) * (spatial ? camera.zoom : 1);
  return ([x, y, z = 0]) => {
    const right = x * Math.cos(yaw) - y * Math.sin(yaw);
    const forward = x * Math.sin(yaw) + y * Math.cos(yaw);
    const up = forward * Math.sin(pitch) + z * Math.cos(pitch);
    const depth = forward * Math.cos(pitch) - z * Math.sin(pitch);
    const factor =
      scale * (spatial && camera.perspective ? eye / (eye + depth) : 1);
    return [
      w / 2 + (spatial ? camera.px : 0) + right * factor,
      h / 2 + (spatial ? camera.py : 0) - up * factor,
    ];
  };
}
export function cameraView(select) {
  const $ = (id) => document.getElementById(id),
    scene = $("scene"),
    world = $("world");
  const pins = ["home", "turn", "finish"].map($);
  pins.forEach((pin, i) => (pin.onclick = () => select(i)));
  let camera = initial(),
    points,
    selected,
    spatial,
    queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  }
  function draw() {
    if (!points) return;
    const w = scene.clientWidth,
      h = scene.clientHeight;
    const project = projector(points, w, h, camera);
    const n = Math.ceil(Math.max(2, ...points.map((p) => Math.hypot(...p))));
    const cyan = "#68e4fa",
      purple = "#b49aff",
      gold = "#ffbf59";
    const svg = [];
    const segment = (a, b, color, width = 1, dash = "") => {
      const [x, y] = project(a),
        [u, v] = project(b);
      svg.push(
        '<path d="M' +
          x +
          " " +
          y +
          " L" +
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
    };
    const label = (p, t, dx, dy, color = cyan) => {
      const [x, y] = project(p);
      svg.push(
        '<text x="' +
          (x + dx) +
          '" y="' +
          (y + dy) +
          '" text-anchor="middle" fill="' +
          color +
          '">' +
          t +
          "</text>",
      );
    };
    for (let i = -n; i <= n; i++) {
      segment([i, -n], [i, n], "#203951");
      segment([-n, i], [n, i], "#203951");
    }
    const o = points[0];
    for (let j = 0; j < points[0].length; j++) {
      const pos = o.map((_, k) => (j === k ? n : 0)),
        neg = pos.map((x) => -x);
      segment(neg, pos, "#47889e", 1.3);
      const [x, y] = project(pos),
        [u, v] = project(o);
      label(
        pos,
        ["East", "North", "Up"][j],
        Math.sign(x - u) * 18,
        Math.sign(y - v) * 17 + 4,
      );
    }
    if (!spatial) {
      for (let i = -n; i <= n; i++)
        if (i && (n <= 5 || !(i % 2))) {
          label([i, -n], i, 0, 15, "#afc1d9");
          label([-n, i], i, -14, 4, "#afc1d9");
        }
    }
    if (spatial)
      for (const p of points.slice(1))
        segment(p, [p[0], p[1], 0], "#8aacc6", 1, "3 4");
    function arrow(a, b, color, dash = "") {
      const [x, y] = project(a),
        [u, v] = project(b);
      const length = Math.hypot(u - x, v - y);
      if (length < 1) return;
      segment(a, b, color, 2.6, dash);
      if (length > 36) {
        const angle = Math.atan2(v - y, u - x) / rad;
        svg.push(
          '<path d="M-7 -5L5 0L-7 5Z" fill="' +
            color +
            '" transform="translate(' +
            (x + 0.62 * (u - x)) +
            " " +
            (y + 0.62 * (v - y)) +
            ") rotate(" +
            angle +
            ')"/>',
        );
      }
    }
    arrow(o, points[1], purple);
    arrow(points[1], points[2], cyan);
    arrow(o, points[2], gold, "6 5");
    world.innerHTML = svg.join("");
    pins.forEach((pin, i) => {
      const [x, y] = project(points[i]);
      pin.style.left = x + "px";
      pin.style.top = y + "px";
      pin.style.zIndex = selected === i ? 3 : 1;
      pin.setAttribute("aria-pressed", String(selected === i));
      pin.setAttribute(
        "aria-label",
        ["Home", "Turn", "Finish"][i] +
          " at " +
          points[i].join(", ") +
          " metres",
      );
    });
    $("lens").textContent = camera.perspective
      ? "Use orthographic"
      : "Use perspective";
    $("cameraStatus").textContent =
      (camera.perspective ? "Perspective" : "Orthographic") +
      " · " +
      Math.round(camera.zoom * 100) +
      "% · horizontal " +
      Math.round(camera.yaw) +
      "° · elevation " +
      Math.round(camera.pitch) +
      "°";
  }
  function change(dx, dy, pan = false, zoom = 1) {
    if (!spatial) return;
    if (pan) {
      camera.px = clamp(camera.px + dx, -scene.clientWidth, scene.clientWidth);
      camera.py = clamp(
        camera.py + dy,
        -scene.clientHeight,
        scene.clientHeight,
      );
    } else {
      camera.yaw = (camera.yaw + dx) % 360;
      camera.pitch = clamp(camera.pitch + dy, -85, 85);
    }
    camera.zoom = clamp(camera.zoom * zoom, 0.45, 3);
    schedule();
  }
  const arrows = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  for (const pan of [false, true]) {
    const row = document.createElement("div");
    row.className = "controls";
    row.textContent = pan ? "Pan" : "Orbit";
    for (const [key, [x, y]] of Object.entries(arrows)) {
      const b = document.createElement("button");
      b.textContent = key.slice(5);
      b.setAttribute(
        "aria-label",
        row.firstChild.textContent + " " + b.textContent,
      );
      b.onclick = () => change(x * (pan ? 24 : 12), y * (pan ? 24 : -12), pan);
      row.append(b);
    }
    $("directions").append(row);
  }
  $("restore").onclick = () => {
    camera = initial();
    schedule();
  };
  $("lens").onclick = () => {
    camera.perspective = !camera.perspective;
    schedule();
  };
  $("closer").onclick = () => change(0, 0, false, 1.2);
  $("farther").onclick = () => change(0, 0, false, 1 / 1.2);
  scene.onkeydown = (e) => {
    if (!spatial) return;
    if (arrows[e.key]) {
      const [x, y] = arrows[e.key];
      change(
        x * (e.shiftKey ? 24 : 12),
        y * (e.shiftKey ? 24 : -12),
        e.shiftKey,
      );
    } else if (["+", "=", "-", "Home"].includes(e.key))
      $(
        e.key === "Home" ? "restore" : e.key === "-" ? "farther" : "closer",
      ).click();
    else return;
    e.preventDefault();
  };
  const pointers = new Map();
  const gesture = () => {
    const [a, b] = pointers.values();
    return b
      ? [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.hypot(a[0] - b[0], a[1] - b[1]),
        ]
      : [...a, 0];
  };
  scene.onpointerdown = (e) => {
    if (!spatial || pointers.size >= 2) return;
    e.target.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  scene.onlostpointercapture =
    scene.onpointercancel =
    scene.onpointerup =
      (e) => pointers.delete(e.pointerId);
  scene.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const [x, y, d] = gesture();
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    const [u, v, r] = gesture();
    if (pointers.size === 2) change(u - x, v - y, true, d > 1 ? r / d : 1);
    else change((u - x) * 0.5, (y - v) * 0.5);
  };
  new ResizeObserver(schedule).observe(scene);
  window.addEventListener("pageshow", schedule);
  return (rows, id) => {
    points = rows;
    selected = id;
    spatial = rows[0].length === 3;
    scene.classList.toggle("orbit", spatial);
    $("camera").hidden = !spatial;
    draw();
  };
}
