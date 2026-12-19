/* SVG views and accessible, paused-by-default time controls for paper demos. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const mint = "var(--demo-primary)",
    blue = "var(--demo-blue)",
    coral = "var(--demo-coral)";
  const $ = (root, selector) => root.querySelector(selector);
  function el(tag, attrs = {}, parent) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (parent) parent.append(node);
    return node;
  }
  function text(parent, value, x, y, attrs = {}) {
    const node = el("text", { x, y, ...attrs }, parent);
    node.textContent = value;
    return node;
  }
  function plot(svg, domain, ticks, labels = ["x", "y"], height = 360, width = 400) {
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const left = 44,
      right = width - 30,
      top = 20,
      bottom = height - 38;
    const sx = (v) => left + ((v - domain[0]) / (domain[1] - domain[0])) * (right - left);
    const sy = (v) => bottom - ((v - domain[2]) / (domain[3] - domain[2])) * (bottom - top);
    ticks[0].forEach((v) => {
      el("line", { x1: sx(v), x2: sx(v), y1: top, y2: bottom, class: "plot-grid" }, svg);
      text(svg, v, sx(v), bottom + 21, { "text-anchor": "middle" });
    });
    ticks[1].forEach((v) => {
      el("line", { x1: left, x2: right, y1: sy(v), y2: sy(v), class: "plot-grid" }, svg);
      text(svg, v, left - 9, sy(v) + 4, { "text-anchor": "end" });
    });
    el("rect", { x: left, y: top, width: right - left, height: bottom - top, class: "plot-border" }, svg);
    text(svg, labels[0], (left + right) / 2, height - 3, { "text-anchor": "middle" });
    text(svg, labels[1], left - 2, 12);
    const clipId = `plot-clip-${svg.id}`;
    el("rect", { x: left, y: top, width: right - left, height: bottom - top }, el("clipPath", { id: clipId }, el("defs", {}, svg)));
    const layer = el("g", { "clip-path": `url(#${clipId})` }, svg);
    return { sx, sy, layer };
  }
  const path = (points, sx, sy) => points.map((p, i) => `${i ? "L" : "M"}${sx(p[0]).toFixed(2)},${sy(p[1]).toFixed(2)}`).join(" ");

  function controls(root, frames, render, timeLabel, milliseconds = 100) {
    root.querySelectorAll("button, input, select").forEach((control) => {
      control.disabled = false;
    });
    const slider = $(root, "input[type=range]");
    const play = $(root, ".play-toggle"),
      previous = $(root, ".previous-frame"),
      next = $(root, ".next-frame");
    let current = 0,
      timer = null;
    slider.max = frames.length - 1;
    function pause() {
      window.clearInterval(timer);
      timer = null;
      play.textContent = "Play";
      play.setAttribute("aria-pressed", "false");
    }
    function show(index) {
      current = Math.max(0, Math.min(frames.length - 1, index));
      slider.value = current;
      $(root, "output").textContent = timeLabel(frames[current]);
      slider.setAttribute("aria-valuetext", timeLabel(frames[current]));
      $(root, ".frame-readout").textContent = `Frame ${current + 1} / ${frames.length}`;
      previous.disabled = current === 0;
      next.disabled = current === frames.length - 1;
      render(current);
      if (current === frames.length - 1) pause();
    }
    slider.addEventListener("input", () => {
      pause();
      show(Number(slider.value));
    });
    previous.addEventListener("click", () => {
      pause();
      show(current - 1);
    });
    next.addEventListener("click", () => {
      pause();
      show(current + 1);
    });
    play.addEventListener("click", () => {
      if (timer) {
        pause();
        return;
      }
      if (current === frames.length - 1) show(0);
      play.textContent = "Pause";
      play.setAttribute("aria-pressed", "true");
      timer = window.setInterval(() => show(current + 1), milliseconds);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
    });
    window.addEventListener("pagehide", pause);
    show(0);
    return { redraw: () => show(current), pause };
  }

  function energyLandscape(root, data) {
    const p = plot(
      $(root, "#energy-plot"),
      [-1.4, 1.4, -1.4, 1.4],
      [
        [-1, 0, 1],
        [-1, 0, 1],
      ],
      ["x", "y"],
      300
    );
    const first = -Math.PI + Math.PI / 8;
    for (let k = 0; k < 8; k++) {
      const a = first + (k * Math.PI) / 4,
        b = a + Math.PI / 4;
      const points = [
        [0, 0],
        [5 * Math.sin(a), 5 * Math.cos(a)],
        [5 * Math.sin(b), 5 * Math.cos(b)],
      ];
      const polygon = el(
        "path",
        { d: path(points, p.sx, p.sy) + " Z", fill: `color-mix(in srgb, var(--demo-energy-low) ${100 - (k / 7) * 100}%, var(--demo-energy-high))` },
        p.layer
      );
      el("title", {}, polygon).textContent = `J = ${k}; ${k === 0 ? "most preferred" : k === 7 ? "least preferred" : "lower is preferred"}`;
    }
    data.metadata.centers.forEach(([x, y]) => {
      el("circle", { cx: p.sx(x), cy: p.sy(y), r: 13, fill: "var(--demo-plot)", opacity: 0.82 }, p.layer);
      text(p.layer, window.GuidanceMath.energy(x, y), p.sx(x), p.sy(y) + 5, { "text-anchor": "middle", class: "sector-label" });
    });
  }

  function energyHistory(root, data, methods) {
    const p = plot(
      $(root, "#energy-history-plot"),
      [0, 1, 0, 7],
      [
        [0, 0.25, 0.5, 0.75, 1],
        [0, 2, 4, 6],
      ],
      ["flow time", "mean J"],
      300
    );
    const targetMean =
      Array.from({ length: 8 }, (_, k) => k * Math.exp(-k)).reduce((a, b) => a + b, 0) /
      Array.from({ length: 8 }, (_, k) => Math.exp(-k)).reduce((a, b) => a + b, 0);
    el(
      "line",
      {
        x1: p.sx(0),
        x2: p.sx(1),
        y1: p.sy(targetMean),
        y2: p.sy(targetMean),
        stroke: "var(--demo-muted)",
        "stroke-dasharray": "4 4",
        "stroke-width": 1,
        opacity: 0.7,
      },
      p.layer
    );
    text(p.layer, "Target mean (endpoint)", p.sx(0.98), p.sy(targetMean) - 7, { "text-anchor": "end", class: "energy-target-label" });
    const curves = methods.map(({ name, color }) => {
      const frames = name === "ceg" ? data.frames.filter((f) => f.t <= data.metadata.ceg.endTime) : data.frames;
      const points = frames.map((f) => [f.t, f.meanEnergy[name]]);
      el("path", { d: path(points, p.sx, p.sy), stroke: color, "stroke-width": 1.5, opacity: 0.15, fill: "none" }, p.layer);
      const past = el("path", { stroke: color, "stroke-width": 2, fill: "none" }, p.layer);
      const marker = el("circle", { r: 3.5, fill: color, stroke: "var(--demo-plot)", "stroke-width": 1 }, p.layer);
      return { name, past, marker };
    });
    const cursor = el("line", { y1: 20, y2: 262, stroke: "var(--demo-primary)", "stroke-width": 1.3, opacity: 0.7 }, p.layer);
    return (index) => {
      const frame = data.frames[index];
      curves.forEach(({ name, past, marker }) => {
        const frames = data.frames.slice(0, index + 1).filter((f) => name !== "ceg" || f.t <= data.metadata.ceg.endTime);
        past.setAttribute(
          "d",
          path(
            frames.map((f) => [f.t, f.meanEnergy[name]]),
            p.sx,
            p.sy
          )
        );
        const t = name === "ceg" ? frame.cegTime : frame.t;
        marker.setAttribute("cx", p.sx(t));
        marker.setAttribute("cy", p.sy(frame.meanEnergy[name]));
        $(root, `[data-energy="${name}"]`).textContent = frame.meanEnergy[name].toFixed(3);
      });
      cursor.setAttribute("x1", p.sx(frame.t));
      cursor.setAttribute("x2", p.sx(frame.t));
    };
  }

  function guidance(root) {
    const data = window.GuidanceMath.buildGuidanceDemo();
    const methods = [
      { name: "base", color: blue },
      { name: "ceg", color: coral },
      { name: "guided", color: mint },
    ];
    energyLandscape(root, data);
    const showEnergy = energyHistory(root, data, methods);
    const views = methods.map(({ name, color }) => {
      const p = plot(
        $(root, `#${name}-plot`),
        [-1.4, 1.4, -1.4, 1.4],
        [
          [-1, 0, 1],
          [-1, 0, 1],
        ]
      );
      data.metadata.centers.forEach(([x, y], k) => {
        const preference = name === "base" ? 0.125 : data.metadata.expectedModeFractions.guided[k];
        el("circle", { cx: p.sx(x), cy: p.sy(y), r: 12, fill: color, opacity: 0.06 + (0.22 * preference) / 0.64 }, p.layer);
        el(
          "circle",
          {
            cx: p.sx(x),
            cy: p.sy(y),
            r: 24,
            stroke: color,
            "stroke-opacity": 0.12 + (0.3 * preference) / 0.64,
            fill: "none",
            "stroke-dasharray": "3 5",
          },
          p.layer
        );
      });
      const trails = Array.from({ length: data.metadata.particleCount }, () =>
        el("path", { stroke: color, "stroke-width": 0.65, "stroke-opacity": 0.22, fill: "none" }, p.layer)
      );
      const arrows = Array.from({ length: data.frames[0][`${name}Field`].length }, () =>
        el("path", { stroke: color, "stroke-width": 0.95, fill: "none" }, p.layer)
      );
      const dots = Array.from({ length: data.metadata.particleCount }, () => el("circle", { r: 2.25, fill: color, opacity: 0.95 }, p.layer));
      return { name, p, dots, arrows, trails };
    });
    controls(
      root,
      data.frames,
      (index) => {
        const frame = data.frames[index];
        showEnergy(index);
        for (const v of views) {
          $(root, `[data-clock="${v.name}"]`).textContent = `t = ${(v.name === "ceg" ? frame.cegTime : frame.t).toFixed(2)}`;
          const points = frame[v.name];
          v.dots.forEach((dot, k) => {
            dot.setAttribute("cx", v.p.sx(points[k * 2]));
            dot.setAttribute("cy", v.p.sy(points[k * 2 + 1]));
            const tail = data.frames.slice(Math.max(0, index - 16), index + 1).map((f) => [f[v.name][k * 2], f[v.name][k * 2 + 1]]);
            v.trails[k].setAttribute("d", path(tail, v.p.sx, v.p.sy));
          });
          frame[`${v.name}Field`].forEach(([x, y, vx, vy, density], k) => {
            const speed = Math.hypot(vx, vy),
              arrow = v.arrows[k];
            if (density < 0.008 || speed < 0.01) {
              arrow.setAttribute("opacity", "0");
              return;
            }
            const length = Math.min(13, speed * 10),
              dx = (vx / speed) * length,
              dy = (-vy / speed) * length;
            const ax = v.p.sx(x) - dx / 2,
              ay = v.p.sy(y) - dy / 2,
              bx = ax + dx,
              by = ay + dy;
            const ux = dx / length,
              uy = dy / length;
            arrow.setAttribute(
              "d",
              `M${ax},${ay} L${bx},${by} M${bx - 3 * ux + 2 * uy},${by - 3 * uy - 2 * ux} L${bx},${by} L${bx - 3 * ux - 2 * uy},${
                by - 3 * uy + 2 * ux
              }`
            );
            arrow.setAttribute("opacity", Math.min(0.55, 0.15 + density * 0.4));
          });
        }
      },
      (frame) => `t = ${frame.t.toFixed(2)}`
    );
    $(root, ".demo-status").hidden = true;
  }

  function diverging(value, maximum) {
    const u = Math.min(1, Math.abs(value) / (maximum || 1));
    const side = value < 0 ? "var(--demo-weight-negative)" : "var(--demo-weight-positive)";
    return `color-mix(in srgb, var(--demo-weight-neutral) ${100 - u * 100}%, ${side})`;
  }
  function pcaView(root, data) {
    const svg = $(root, "#pca-plot"),
      axes = $(root, "#pca-axes");
    let projection, paths, marker, halo, plane;
    const ratio = data.pca.explained_variance_ratio;
    const name = (k) => `PC${k + 1} (${(ratio[k] * 100).toFixed(1)}%)`;
    const color = (k) => {
      const u = k / (data.frames.length - 1);
      return `color-mix(in srgb, var(--demo-blue) ${100 - u * 100}%, var(--demo-coral))`;
    };
    function draw(index) {
      if (plane !== axes.value) {
        plane = axes.value;
        svg.replaceChildren();
        const [a, b] = plane.split(",").map(Number);
        const scores = data.pca.scores.map((v) => [v[a], v[b]]);
        const rx = Math.max(...scores.map((v) => Math.abs(v[0]))) * 1.12;
        const ry = Math.max(...scores.map((v) => Math.abs(v[1]))) * 1.12;
        const tick = (v) => Number(v.toPrecision(2));
        projection = plot(
          svg,
          [-rx, rx, -ry, ry],
          [
            [tick(-rx * 0.7), 0, tick(rx * 0.7)],
            [tick(-ry * 0.7), 0, tick(ry * 0.7)],
          ],
          [name(a), name(b)]
        );
        paths = [];
        for (let k = 1; k < scores.length; k++) {
          paths.push(
            el(
              "path",
              { d: path([scores[k - 1], scores[k]], projection.sx, projection.sy), stroke: color(k), "stroke-width": 2, fill: "none" },
              projection.layer
            )
          );
        }
        halo = el("circle", { r: 10, fill: mint, opacity: 0.15 }, projection.layer);
        marker = el("circle", { r: 4.5, fill: mint, stroke: "var(--demo-plot)", "stroke-width": 1.5 }, projection.layer);
        $(root, ".pca-description").textContent = `${name(a)} + ${name(b)} · all 393,216 weights. Each axis has its own fixed scale.`;
      }
      const [a, b] = plane.split(",").map(Number),
        score = data.pca.scores[index];
      paths.forEach((p, k) => p.setAttribute("opacity", k < index ? ".9" : ".13"));
      [marker, halo].forEach((p) => {
        p.setAttribute("cx", projection.sx(score[a]));
        p.setAttribute("cy", projection.sy(score[b]));
      });
      marker.setAttribute("fill", color(index));
    }
    return draw;
  }

  async function decodeReplay(response) {
    const wrapper = await response.json();
    if (wrapper.encoding !== "gzip-base64") return wrapper;
    const compressed = Uint8Array.from(atob(wrapper.payload), (char) => char.charCodeAt(0));
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
    const data = await new Response(stream).json();
    if (data.delta_encoding) {
      const spec = data.delta_encoding;
      data.frames.forEach((frame) => {
        frame.weights = Array.from({ length: spec.weight_layers }, () => Array(spec.weight_entries));
        frame.samples = Array.from({ length: spec.sample_count }, () => Array(spec.sample_dimensions));
      });
      data.weight_deltas.forEach((columns, layer) =>
        columns.forEach((column, entry) => {
          let value = 0;
          column.forEach((delta, index) => {
            value += delta;
            data.frames[index].weights[layer][entry] = value / spec.weights_scale;
          });
        })
      );
      data.sample_deltas.forEach((column, coordinate) => {
        let value = 0;
        column.forEach((delta, index) => {
          value += delta;
          data.frames[index].samples[Math.floor(coordinate / spec.sample_dimensions)][coordinate % spec.sample_dimensions] =
            value / spec.samples_scale;
        });
      });
      delete data.weight_deltas;
      delete data.sample_deltas;
    }
    return data;
  }
  // Lorenz-63. Draw one common noise path per sample to isolate changes across
  // training checkpoints. A shorter diagnostic lag uses a prefix of that path.
  function lorenzNoise(count) {
    let seed = 37;
    const uniform = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed + 0.5) / 4294967296;
    };
    const noise = new Float64Array(100 * count * 3);
    for (let i = 0; i < noise.length; i += 2) {
      const radius = Math.sqrt(-0.004 * Math.log(uniform()));
      const angle = 2 * Math.PI * uniform();
      noise[i] = radius * Math.cos(angle);
      noise[i + 1] = radius * Math.sin(angle);
    }
    return noise;
  }

  function pushLorenz(source, steps, noise) {
    const u = source.slice();
    const h = 0.01,
      sigma = 10.75,
      beta = 8 / 3;
    let n = 0;
    for (let step = 0; step < steps; step++) {
      for (let i = 0; i < u.length; i += 3) {
        const x = u[i],
          y = u[i + 1],
          z = u[i + 2];
        const a = sigma * (y - x),
          b = x * (35 - z) - y,
          c = x * y - beta * z;
        const x2 = x + (h * a) / 2,
          y2 = y + (h * b) / 2,
          z2 = z + (h * c) / 2;
        const d = sigma * (y2 - x2),
          e = x2 * (35 - z2) - y2,
          f = x2 * y2 - beta * z2;
        const x3 = x + (h * d) / 2,
          y3 = y + (h * e) / 2,
          z3 = z + (h * f) / 2;
        const g = sigma * (y3 - x3),
          j = x3 * (35 - z3) - y3,
          k = x3 * y3 - beta * z3;
        const x4 = x + h * g,
          y4 = y + h * j,
          z4 = z + h * k;
        u[i] = x + (h * (a + 2 * d + 2 * g + sigma * (y4 - x4))) / 6 + noise[n++];
        u[i + 1] = y + (h * (b + 2 * e + 2 * j + x4 * (35 - z4) - y4)) / 6 + noise[n++];
        u[i + 2] = z + (h * (c + 2 * f + 2 * k + x4 * y4 - beta * z4)) / 6 + noise[n++];
      }
    }
    return u;
  }

  // Equal-size empirical measures have an exact one-dimensional coupling
  // after sorting. Antipodal projections have the same distance.
  function projectLorenz(points) {
    return Array.from({ length: 32 }, (_, index) => {
      const z = (index + 0.5) / 32,
        radius = Math.sqrt(1 - z * z),
        angle = index * Math.PI * (3 - Math.sqrt(5));
      const x = radius * Math.cos(angle),
        y = radius * Math.sin(angle);
      const slice = new Float64Array(points.length / 3);
      for (let i = 0; i < slice.length; i++) slice[i] = x * points[3 * i] + y * points[3 * i + 1] + z * points[3 * i + 2];
      return slice.sort();
    });
  }

  function slicedDistance(a, b) {
    let total = 0;
    for (let k = 0; k < a.length; k++) for (let i = 0; i < a[k].length; i++) total += (a[k][i] - b[k][i]) ** 2;
    return Math.sqrt(total / (a.length * a[0].length));
  }

  async function invariantMeasure(root) {
    const response = await fetch(root.dataset.source);
    if (!response.ok) throw Error("Missing Lorenz-63 sample data.");
    const { frames, reference, count } = await response.json();
    function unpack(encoded) {
      const bytes = Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
      if (bytes.length !== count * 6) throw Error("Unexpected sample count.");
      const view = new DataView(bytes.buffer);
      return Float64Array.from({ length: count * 3 }, (_, i) => view.getInt16(2 * i, true) / 100);
    }
    const dns = unpack(reference),
      dnsSlices = projectLorenz(dns),
      noise = lorenzNoise(count);
    const lag = $(root, "#img-lag"),
      plane = $(root, "#img-plane"),
      chart = $(root, "#img-chart");
    const title = $(root, ".demo-status");
    const formatStep = (s) => s.toLocaleString("en-US");
    let index = 0,
      job,
      graph;
    const color = (key) =>
      getComputedStyle(root)
        .getPropertyValue("--demo-" + key)
        .trim();
    for (const f of frames) f.points = unpack(f.xyz);
    function compute(f) {
      if (!f.slices) {
        f.slices = projectLorenz(f.points);
        f.fit = slicedDistance(f.slices, dnsSlices);
      }
      const steps = Number(lag.value);
      if (f.lag !== steps) {
        f.advanced = pushLorenz(f.points, steps, noise);
        f.gap = steps === 0 ? 0 : slicedDistance(f.slices, projectLorenz(f.advanced));
        f.lag = steps;
      }
    }

    function drawField(id, data, paint, baseline) {
      const canvas = $(root, "#img-" + id);
      const size = Math.max(165, canvas.clientWidth),
        scale = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = canvas.height = Math.round(size * scale);
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      const [a, b] = Array.from(plane.value, Number);
      const left = 28,
        side = size - 39,
        top = 11;
      const xMin = -36,
        yMin = b === 2 ? -6 : -36;
      const px = (x) => left + ((x - xMin) * side) / 72,
        py = (y) => top + side - ((y - yMin) * side) / 72;
      ctx.font = "11px system-ui";
      ctx.textAlign = "center";
      ctx.strokeStyle = color("grid");
      ctx.fillStyle = color("muted");
      ctx.lineWidth = 0.7;
      for (const x of [-30, 0, 30]) {
        ctx.beginPath();
        ctx.moveTo(px(x), top);
        ctx.lineTo(px(x), top + side);
        ctx.stroke();
        ctx.fillText(x, px(x), top + side + 13);
      }
      for (const y of b === 2 ? [0, 30, 60] : [-30, 0, 30]) {
        ctx.beginPath();
        ctx.moveTo(left, py(y));
        ctx.lineTo(left + side, py(y));
        ctx.stroke();
        ctx.fillText(y, 12, py(y) + 3);
      }
      ctx.fillText("xyz"[a], left + side / 2, size - 2);
      ctx.fillText("xyz"[b], 12, top);
      ctx.strokeStyle = color("border");
      ctx.strokeRect(left, top, side, side);
      ctx.beginPath();
      ctx.rect(left, top, side, side);
      ctx.clip();
      if (!baseline) {
        ctx.fillStyle = color(paint);
        ctx.globalAlpha = 0.42;
        const r = Math.max(1.45, side / 90);
        for (let i = 0; i < data.length; i += 3) ctx.fillRect(px(data[i + a]) - r / 2, py(data[i + b]) - r / 2, r, r);
      } else {
        const bins = 36,
          grid = new Float64Array(bins * bins);
        function deposit(points, sign) {
          for (let i = 0; i < points.length; i += 3) {
            const col = Math.floor((points[i + a] - xMin) / 2),
              row = Math.floor((points[i + b] - yMin) / 2);
            for (let dx = -1; dx <= 1; dx++)
              for (let dy = -1; dy <= 1; dy++) {
                const x = col + dx,
                  y = row + dy;
                if (x >= 0 && x < bins && y >= 0 && y < bins) grid[x + y * bins] += sign * (2 - Math.abs(dx)) * (2 - Math.abs(dy));
              }
          }
        }
        deposit(data, 1);
        deposit(baseline, -1);
        const pos = color("coral"),
          neg = color("primary");
        grid.forEach((v, k) => {
          if (!v) return;
          ctx.fillStyle = v > 0 ? pos : neg;
          ctx.globalAlpha = Math.min(1, Math.abs(v) / (16 * count * 0.003));
          ctx.fillRect(
            left + ((k % bins) * side) / bins,
            top + ((bins - 1 - Math.floor(k / bins)) * side) / bins,
            side / bins + 0.2,
            side / bins + 0.2
          );
        });
      }
    }

    function initChart() {
      chart.replaceChildren();
      const width = Math.max(290, chart.clientWidth);
      graph = plot(
        chart,
        [0, 2000, 0, 8],
        [width < 480 ? [0, 1000, 2000] : [0, 500, 1000, 1500, 2000], [0, 2, 4, 6, 8]],
        ["Training step", "SW₂"],
        190,
        width
      );
    }
    function drawChart() {
      const { sx, sy, layer } = graph;
      layer.replaceChildren();
      for (const [name, stroke] of [
        ["fit", mint],
        ["gap", coral],
      ]) {
        let d = "",
          move = "M";
        for (const f of frames) {
          if (f[name] == null || (name === "gap" && f.lag !== Number(lag.value))) {
            move = "M";
            continue;
          }
          d += move + sx(f.step) + "," + sy(f[name]);
          move = "L";
        }
        el("path", { d, stroke, fill: "none", "stroke-width": 2.2, "stroke-dasharray": name === "gap" ? "6 4" : "none" }, layer);
      }
      const f = frames[index],
        cx = sx(f.step);
      el("line", { x1: cx, x2: cx, y1: sy(0), y2: sy(8), stroke: "var(--demo-muted)", "stroke-opacity": 0.6 }, layer);
      for (const [v, fill] of [
        [f.fit, mint],
        [f.gap, coral],
      ])
        el("circle", { cx, cy: sy(v), r: 4.5, fill, stroke: "var(--demo-plot)" }, layer);
    }
    function render(i) {
      index = i;
      const f = frames[i];
      compute(f);
      drawField("model", f.points, "primary");
      drawField("push", f.advanced, "coral");
      drawField("change", f.advanced, null, f.points);
      drawField("reference", dns, "primary");
      $(root, "#img-fit").textContent = f.fit.toFixed(2);
      $(root, "#img-gap").textContent = f.gap.toFixed(2);
      $(root, "#img-time").textContent = (f.lag / 100).toFixed(2);
      drawChart();
    }

    // Give the current frame priority. Fill in the remainder between paints.
    function buildSeries() {
      cancelAnimationFrame(job);
      let cursor = 0;
      function tick() {
        const start = performance.now();
        do {
          compute(frames[cursor++]);
        } while (cursor < frames.length && performance.now() - start < 9);
        drawChart();
        if (cursor < frames.length) job = requestAnimationFrame(tick);
      }
      job = requestAnimationFrame(tick);
    }
    initChart();
    const ctl = controls(root, frames, render, (f) => "Step " + formatStep(f.step) + " of 2,000", 350);
    title.hidden = true;
    buildSeries();
    lag.addEventListener("change", () => {
      ctl.pause();
      ctl.redraw();
      buildSeries();
    });
    plane.addEventListener("change", () => {
      ctl.pause();
      ctl.redraw();
    });
    new ResizeObserver(() => {
      initChart();
      ctl.redraw();
    }).observe(root);
    new MutationObserver(() => ctl.redraw()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  async function bff(root) {
    const response = await fetch(root.dataset.source);
    if (!response.ok) throw new Error(`Could not load the replay (${response.status}).`);
    const data = await decodeReplay(response),
      frames = data.frames;
    const pcaResponse = await fetch(root.dataset.pcaSource);
    if (!pcaResponse.ok) throw new Error(`Could not load PCA (${pcaResponse.status}).`);
    data.pca = await pcaResponse.json();
    const drawPCA = pcaView(root, data);
    const phase = plot(
      $(root, "#belief-plot"),
      [-28, 28, 0, 56],
      [
        [-20, 0, 20],
        [0, 20, 40],
      ],
      ["x", "z"]
    );
    el(
      "path",
      {
        d: path(
          data.truth.map((s) => [s[0], s[2]]),
          phase.sx,
          phase.sy
        ),
        stroke: "var(--demo-context)",
        "stroke-opacity": 0.13,
        "stroke-width": 0.8,
        fill: "none",
      },
      phase.layer
    );
    const trace = el("path", { stroke: coral, "stroke-opacity": 0.7, "stroke-width": 1.2, fill: "none" }, phase.layer);
    const dots = Array.from({ length: data.provenance.samples_per_frame }, () => el("circle", { r: 2.7, fill: mint, opacity: 0.8 }, phase.layer));
    const truth = el("circle", { r: 4.4, fill: coral, stroke: "var(--demo-bg)", "stroke-width": 1.5 }, phase.layer);
    const svg = $(root, "#weight-plot");
    svg.setAttribute("viewBox", "0 0 400 360");
    const cells = [];
    for (let row = 0; row < 16; row++)
      for (let col = 0; col < 16; col++) {
        const cell = el("rect", { x: 58 + col * 19, y: 20 + row * 19, width: 18.6, height: 18.6 }, svg);
        const title = el("title", {}, cell);
        cells.push({ cell, title, row, col });
      }
    text(svg, "sampled columns of W", 210, 347, { "text-anchor": "middle" });
    text(svg, "rows", 15, 180, { transform: "rotate(-90 15 180)", "text-anchor": "middle" });
    const layerSelect = $(root, "#weight-layer"),
      modeSelect = $(root, "#weight-mode");
    data.provenance.layer_indices.forEach((v, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = `Layer ${v + 1}`;
      layerSelect.append(option);
    });
    const scales = data.initial_weights.map((initial, layer) => {
      let absolute = 0,
        delta = 0;
      frames.forEach((f) =>
        f.weights[layer].forEach((v, k) => {
          absolute = Math.max(absolute, Math.abs(v));
          delta = Math.max(delta, Math.abs(v - initial[k]));
        })
      );
      return { absolute, delta };
    });
    const observation = plot(
      $(root, "#observation-plot"),
      [0, frames.at(-1).time, 0, 56],
      [
        [0, frames.at(-1).time / 4, frames.at(-1).time / 2, (frames.at(-1).time * 3) / 4, frames.at(-1).time],
        [0, 20, 40],
      ],
      ["time", "z"],
      145,
      root.clientWidth < 600 ? 400 : 800
    );
    const clean = el("path", { stroke: coral, "stroke-width": 1.1, fill: "none" }, observation.layer);
    const noisy = el("path", { stroke: blue, "stroke-width": 0.65, "stroke-opacity": 0.55, fill: "none" }, observation.layer);
    const cursor = el("line", { y1: 20, y2: 107, stroke: mint, "stroke-width": 1.5 }, observation.layer);
    const ctl = controls(
      root,
      frames,
      (index) => {
        drawPCA(index);
        const frame = frames[index],
          layer = Number(layerSelect.value),
          mode = modeSelect.value;
        frame.samples.forEach((s, k) => {
          dots[k].setAttribute("cx", phase.sx(s[0]));
          dots[k].setAttribute("cy", phase.sy(s[2]));
        });
        const target = data.truth[frame.step];
        truth.setAttribute("cx", phase.sx(target[0]));
        truth.setAttribute("cy", phase.sy(target[2]));
        trace.setAttribute(
          "d",
          path(
            data.truth.slice(Math.max(0, frame.step - 100), frame.step + 1).map((s) => [s[0], s[2]]),
            phase.sx,
            phase.sy
          )
        );
        const scale = scales[layer][mode];
        cells.forEach(({ cell, title, row, col }, k) => {
          const weight = frame.weights[layer][k],
            delta = weight - data.initial_weights[layer][k];
          const value = mode === "delta" ? delta : weight;
          cell.setAttribute("fill", diverging(value, scale));
          title.textContent = `W[${data.provenance.weight_indices[row]},${data.provenance.weight_indices[col]}] = ${weight.toFixed(
            6
          )}; change = ${delta.toFixed(6)}`;
        });
        $(root, ".weight-min").textContent = `−${scale.toPrecision(2)}`;
        $(root, ".weight-max").textContent = `+${scale.toPrecision(2)}`;
        $(root, ".weight-state").textContent = `${
          mode === "delta" ? "Change since initialization" : "Current weights"
        } · fixed color scale across time`;
        clean.setAttribute(
          "d",
          path(
            data.truth.slice(0, frame.step + 1).map((s, k) => [k * data.provenance.dt, s[2]]),
            observation.sx,
            observation.sy
          )
        );
        noisy.setAttribute(
          "d",
          path(
            data.observations.slice(0, frame.step + 1).map((z, k) => [k * data.provenance.dt, z]),
            observation.sx,
            observation.sy
          )
        );
        cursor.setAttribute("x1", observation.sx(frame.time));
        cursor.setAttribute("x2", observation.sx(frame.time));
        $(root, ".observation-count").textContent = `${frame.observations_seen} observation${frame.observations_seen === 1 ? "" : "s"} received`;
      },
      (frame) => `time = ${frame.time.toFixed(2)} · update ${frame.observations_seen}`,
      20
    );
    [layerSelect, modeSelect, $(root, "#pca-axes")].forEach((select) =>
      select.addEventListener("change", () => {
        ctl.pause();
        ctl.redraw();
      })
    );
    $(root, ".demo-status").hidden = true;
  }
  document.querySelectorAll(".paper-demo").forEach((root) => {
    root.querySelectorAll("button, input, select").forEach((control) => {
      control.disabled = true;
    });
    Promise.resolve()
      .then(() => ({ guidance, bff, img: invariantMeasure })[root.dataset.demo](root))
      .catch((error) => {
        const status = $(root, ".demo-status");
        status.hidden = false;
        status.textContent = `The interactive view could not load. Please reload this page. ${error.message}`;
        root.querySelectorAll("button, input, select").forEach((control) => {
          control.disabled = true;
        });
      });
  });
})();
