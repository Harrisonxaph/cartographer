export const colors = [
  "#68e4fa",
  "#b49aff",
  "#ff907b",
  "#7ee4ae",
  "#f4acdc",
  "#b5cbff",
  "#e1df80",
  "#ffb253",
];
export function displayPlots(parent, plots, selected, onPick, camera) {
  parent.classList.toggle("multi", plots.length > 1);
  const items = plots.map((plot) => {
    const fig = document.createElement("figure"),
      box = document.createElement("div"),
      c = document.createElement("canvas"),
      cap = document.createElement("figcaption");
    box.className = "surface";
    box.append(c);
    fig.append(box, cap);
    cap.textContent = plot.caption;
    c.setAttribute("role", "img");
    c.setAttribute(
      "aria-label",
      plot.caption + ". Use the point inspector below for values.",
    );
    if (plot.space) {
      c.className = "space";
      c.tabIndex = 0;
      c.setAttribute(
        "aria-label",
        plot.caption +
          ". Arrow keys orbit. Shift and arrows pan. Plus and minus zoom. Home resets.",
      );
      c.onkeydown = (e) => {
        const x =
            Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"),
          y = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
        if (x || y) {
          if (e.shiftKey) {
            camera.x += x * 16;
            camera.y += y * 16;
          } else {
            camera.yaw += x * 0.2;
            camera.pitch = Math.max(
              -1.5,
              Math.min(1.5, camera.pitch - y * 0.2),
            );
          }
          queue();
        } else if (["+", "=", "-", "Home"].includes(e.key))
          document
            .getElementById(
              e.key === "Home" ? "home" : e.key === "-" ? "out" : "zoom",
            )
            .click();
        else return;
        e.preventDefault();
      };
    }
    let pixels = [],
      moved = false;
    function draw() {
      const w = c.clientWidth,
        h = c.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(devicePixelRatio, 2);
      c.width = w * ratio;
      c.height = h * ratio;
      const g = c.getContext("2d");
      if (!g) return;
      g.scale(ratio, ratio);
      const points = plot.points,
        mini = w < 225,
        pad = mini ? 15 : 36;
      const extent =
        plot.bounds ??
        [0, 1].map((j) => {
          const values = points.map((v) => v[j] ?? 0);
          return [Math.min(...values), Math.max(...values)];
        });
      const origin = extent.map(([a, b]) => (a + b) / 2);
      let scale = Math.min(
        ...extent.map(([a, b], j) => ((j ? h : w) - 2 * pad) / (b - a || 1)),
      );
      if (plot.space) {
        const radius = Math.max(1e-10, ...points.map((v) => Math.hypot(...v)));
        scale = ((Math.min(w, h) - 2 * pad) / (radius * 2)) * camera.zoom;
      }
      const pos = (v) => {
        let [x, y = 0, z = 0] = v;
        if (plot.space) {
          const a = camera.yaw,
            b = camera.pitch,
            u = x * Math.cos(a) - y * Math.sin(a),
            f = x * Math.sin(a) + y * Math.cos(a);
          return [
            w / 2 + camera.x + scale * u,
            h / 2 + camera.y - scale * (f * Math.sin(b) + z * Math.cos(b)),
          ];
        }
        return [
          w / 2 + (x - origin[0]) * scale,
          h / 2 - (y - origin[1]) * scale,
        ];
      };
      pixels = points.map(pos);
      const line = (a, b, color, width = 1) => {
        g.beginPath();
        g.strokeStyle = color;
        g.lineWidth = width;
        g.moveTo(...a);
        g.lineTo(...b);
        g.stroke();
      };
      const text = (s, x, y, color = "#aec3e4") => {
        g.fillStyle = color;
        g.font = "12px monospace";
        g.textAlign = "center";
        g.fillText(s, x, y);
      };
      if (!plot.space) {
        for (let j = 0; j < 2; j++) {
          const [a, b] = extent[j],
            step = plot.tick || 10 ** Math.floor(Math.log10((b - a || 1) / 2));
          if (Math.abs(a / step) > 1e14 || (b - a) / step > 30) continue;
          for (let t = Math.ceil(a / step); t <= Math.floor(b / step); t++) {
            const v = t * step;
            const [x, y] = pos([v, v]);
            line(
              j ? [pad / 2, y] : [x, pad / 2],
              j ? [w - pad / 2, y] : [x, h - pad / 2],
              t ? "#213955" : "#437590",
            );
            if (!mini && step * scale > 26)
              text(+v.toPrecision(3), j ? 18 : x, j ? y + 4 : h - 8);
          }
        }
      } else {
        const r = (Math.min(w, h) - 2 * pad) / (scale * 2);
        for (let j = 0; j < 3; j++) {
          const v = [0, 0, 0];
          v[j] = r;
          line(pos(v.map((x) => -x)), pos(v), "#406078");
          const [x, y] = pos(v);
          text("" + (j + 1), x, y);
        }
      }
      for (const [a, b, color] of plot.lines || [])
        line(pos(a), pos(b), color || "#69dced88", 1.6);
      const circle = (xy, r, color, fill) => {
        g.beginPath();
        g.arc(...xy, r, 0, 2 * Math.PI);
        g.lineWidth = 1.6;
        g.strokeStyle = color;
        g.fillStyle = color;
        fill ? g.fill() : g.stroke();
      };
      if (plot.radius)
        circle(pixels[selected], plot.radius * scale, "#ffd18188");
      const size = points.length > 200 ? 2.7 : points.length > 24 ? 4 : 6;
      pixels.forEach((v, i) => {
        const group = plot.groups?.[i] ?? 0;
        circle(
          v,
          size,
          group < 0 ? "#99a5bc" : colors[group % colors.length],
          true,
        );
        if (plot.labels && !mini && points.length <= 14)
          text(plot.labels[i], v[0], v[1] - 13);
      });
      for (const [i, v] of (plot.centers || []).entries()) {
        const [x, y] = pos(v);
        g.strokeStyle = colors[i % colors.length];
        g.lineWidth = 3;
        g.strokeRect(x - 9, y - 9, 18, 18);
      }
      if (pixels[selected]) circle(pixels[selected], size + 5, "#ffbf59");
    }
    const pointers = new Map();
    function gesture() {
      const [a, b] = pointers.values();
      return b
        ? [
            (a[0] + b[0]) / 2,
            (a[1] + b[1]) / 2,
            Math.hypot(a[0] - b[0], a[1] - b[1]),
          ]
        : [...a, 0];
    }
    c.onpointerdown = (e) => {
      moved = false;
      if (!plot.space) return;
      c.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
    };
    c.onlostpointercapture =
      c.onpointerup =
      c.onpointercancel =
        (e) => pointers.delete(e.pointerId);
    c.onpointermove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      const [x, y, d] = gesture();
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      const [u, v, r] = gesture();
      if (Math.abs(x - u) + Math.abs(y - v) > 1) moved = true;
      if (d) {
        camera.x += u - x;
        camera.y += v - y;
        camera.zoom = Math.max(0.35, Math.min(5, (camera.zoom * r) / d));
      } else {
        camera.yaw += (u - x) / 100;
        camera.pitch = Math.max(
          -1.5,
          Math.min(1.5, camera.pitch + (y - v) / 100),
        );
      }
      queue();
    };
    c.onclick = (e) => {
      if (moved) return;
      const box = c.getBoundingClientRect();
      let best = 19,
        index = -1;
      pixels.forEach(([x, y], i) => {
        const d = Math.hypot(e.clientX - box.left - x, e.clientY - box.top - y);
        if (d < best) {
          best = d;
          index = i;
        }
      });
      if (index >= 0) onPick(index);
    };
    let frame;
    function queue() {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = null;
          draw();
        });
    }
    c.oncontextrestored = queue;
    return { fig, draw, queue };
  });
  parent.replaceChildren(...items.map((i) => i.fig));
  const observer = new ResizeObserver(() => items.forEach((i) => i.queue()));
  observer.observe(parent);
  items.forEach((i) => i.draw());
  return {
    destroy: () => observer.disconnect(),
    draw: () => items.forEach((i) => i.queue()),
  };
}
