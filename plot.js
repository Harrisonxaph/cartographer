export function plot(sky, chart, names, get, choose, move) {
  let drag;
  chart.onclick = (e) => {
    if (e.target.dataset.id !== undefined) choose(+e.target.dataset.id);
  };
  const dots = names.map((name, i) => {
    const b = document.createElement("button");
    b.className = "dot";
    sky.append(b);
    b.onclick = () => choose(i);
    b.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      b.setPointerCapture(e.pointerId);
      const rect = b.getBoundingClientRect();
      drag = {
        i,
        x: e.clientX,
        y: e.clientY,
        dx: rect.left + rect.width / 2 - e.clientX,
        dy: rect.top + rect.height / 2 - e.clientY,
      };
      choose(i);
    };
    b.onlostpointercapture = () => (drag = null);
    b.onpointermove = (e) => {
      if (
        drag?.i !== i ||
        !e.isPrimary ||
        (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4 && !drag.moved)
      )
        return;
      drag.moved = true;
      const r = sky.getBoundingClientRect(),
        clamp = (x) => Math.max(0, Math.min(60, Math.round(60 * x)));
      move([
        clamp((e.clientX + drag.dx - r.left - 42) / (r.width - 76)),
        get().two
          ? clamp((r.bottom - 48 - e.clientY - drag.dy) / (r.height - 92))
          : get().rows[i][1],
      ]);
    };
    b.onkeydown = (e) => {
      let delta = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
      }[e.key];
      if (!delta || (delta[1] && !get().two)) return;
      e.preventDefault();
      choose(i);
      move(
        get().rows[i].map((x, j) => Math.max(0, Math.min(60, x + delta[j]))),
      );
    };
    return b;
  });
  function draw(focus = -1) {
    const { rows, two, id } = get(),
      w = sky.clientWidth,
      h = sky.clientHeight;
    const X = (x) => 42 + ((w - 76) * x) / 60,
      Y = (y) => (two ? h - 48 - ((h - 92) * y) / 60 : h * 0.56);
    let svg = "";
    function line(x, y, a, b, color = "#213451", dash = "") {
      svg +=
        '<line x1="' +
        x +
        '" y1="' +
        y +
        '" x2="' +
        a +
        '" y2="' +
        b +
        '" stroke="' +
        color +
        '" stroke-dasharray="' +
        dash +
        '"/>';
    }
    function label(x, y, t, c = "#9fb4d0", size = 12, id) {
      svg +=
        "<text " +
        (id === undefined
          ? ""
          : 'style="cursor:pointer" data-id="' + id + '"') +
        ' x="' +
        x +
        '" y="' +
        y +
        '" text-anchor="middle" fill="' +
        c +
        '" font-size="' +
        size +
        '">' +
        t +
        "</text>";
    }
    const cyan = "#66def5",
      gold = "#ffc05f",
      base = Y(0);
    for (let n = 0; n <= 60; n += 5) {
      line(
        X(n),
        two ? 44 : base - 28,
        X(n),
        base + 6,
        n % 10 ? "#15213a" : "#273b55",
      );
      if (two) line(37, Y(n), w - 34, Y(n));
      if (n % 10 === 0) {
        label(X(n), base + 22, n);
        if (two) label(20, Y(n) + 4, n);
      }
    }
    line(42, base, w - 27, base, cyan);
    label(w / 2, base + 42, "Weight (kg)", focus === 0 ? gold : cyan, 14);
    if (two) {
      line(42, 37, 42, base, cyan);
      label(70, 20, "Height (cm)", focus === 1 ? gold : cyan, 14);
    }
    let boxes = [];
    for (let i of [id, ...names.map((_, j) => j).filter((j) => j !== id)]) {
      const [a, b] = rows[i],
        x = X(a),
        y = Y(b),
        active = id === i;
      const dot = dots[i];
      dot.classList.toggle("active", active);
      Object.assign(dot.style, {
        left: x + "px",
        top: y + "px",
        zIndex: active ? 3 : 1,
      });
      dot.setAttribute(
        "aria-label",
        names[i] + " " + a + " kg" + (two ? ", " + b + " cm" : ""),
      );
      if (active && two) {
        line(x, y, x, base, gold, "4 4");
        line(42, y, x, y, gold, "4 4");
      }
      const text =
        names[i] +
        (active ? "  " + (two ? "(" + a + ", " + b + ")" : a + " kg") : "");
      const half = text.length * 3.9 + 5,
        cx = Math.min(w - half - 4, Math.max(half + (two ? 34 : 4), x));
      let cy = [-25, 32, -51, 56, -77, 80, -103]
        .map((d) => y + d)
        .find(
          (k) =>
            k > 14 &&
            k < base - (two ? 4 : 0) &&
            !(two && cx - half < 115 && k < 32) &&
            boxes.every(
              ([u, v, r]) =>
                Math.abs(k - v) > 19 || Math.abs(cx - u) > half + r,
            ) &&
            rows.every(
              ([m, n]) =>
                Math.abs(k - Y(n)) > 18 || Math.abs(cx - X(m)) > half + 10,
            ),
        );
      if (cy !== undefined) {
        boxes.push([cx, cy, half]);
        line(x, y, cx, cy + 5, active ? gold : "#7563a8");
        label(cx, cy, text, active ? gold : "#dbd6ff", 13, i);
      }
    }
    chart.innerHTML = svg;
  }
  new ResizeObserver(() => draw(get().focus)).observe(sky);
  return draw;
}
