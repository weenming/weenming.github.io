/* Numerical ideal flow for the paper's Uniform -> 8-Gaussian example.
 * No trained neural network, Monte Carlo guidance benchmark, or synthetic training.
 * Independent straight path; exact angular energy from the released distribution.
 * Endpoint integrals use cellwise-constant midpoint quadrature, with exact partial
 * cell mass and first moments. Particle trajectories follow the marginal ODE.
 */
(function (root) {
  "use strict";
  const SQRT_HALF = Math.SQRT1_2;
  const centers = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [SQRT_HALF, SQRT_HALF],
    [SQRT_HALF, -SQRT_HALF],
    [-SQRT_HALF, SQRT_HALF],
    [-SQRT_HALF, -SQRT_HALF],
  ];
  function energy(x, y) {
    const a = Math.atan2(x, y),
      first = -Math.PI + Math.PI / 8;
    return a < first ? 7 : Math.min(7, Math.floor((a - first) / (Math.PI / 4)));
  }
  function makeTable(n = 512, guided = false) {
    const lo = -1.6,
      hi = 1.6,
      h = (hi - lo) / n,
      stride = n + 1,
      length = stride * stride;
    const mass = new Float64Array(length),
      mx = new Float64Array(length),
      my = new Float64Array(length);
    for (let iy = 0; iy < n; iy++) {
      const y = lo + (iy + 0.5) * h;
      let sm = 0,
        sx = 0,
        sy = 0;
      for (let ix = 0; ix < n; ix++) {
        const x = lo + (ix + 0.5) * h;
        let d = 0;
        for (const c of centers) d += Math.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / 0.02) / (8 * 0.02 * Math.PI);
        if (guided) d *= Math.exp(-energy(x, y));
        const cell = d * h * h;
        sm += cell;
        sx += x * cell;
        sy += y * cell;
        const i = (iy + 1) * stride + ix + 1,
          above = iy * stride + ix + 1;
        mass[i] = mass[above] + sm;
        mx[i] = mx[above] + sx;
        my[i] = my[above] + sy;
      }
    }
    const total = mass[length - 1],
      mean = [mx[length - 1] / total, my[length - 1] / total];
    function cdf(x, y) {
      const gx = Math.max(0, Math.min(n, (x - lo) / h)),
        gy = Math.max(0, Math.min(n, (y - lo) / h));
      const ix = Math.min(n - 1, Math.floor(gx)),
        iy = Math.min(n - 1, Math.floor(gy)),
        fx = gx - ix,
        fy = gy - iy;
      const a = iy * stride + ix,
        b = a + 1,
        c = a + stride,
        d = c + 1;
      const lin = (p) => (1 - fy) * ((1 - fx) * p[a] + fx * p[b]) + fy * ((1 - fx) * p[c] + fx * p[d]);
      const col = (1 - fy) * (mass[b] - mass[a]) + fy * (mass[d] - mass[c]);
      const row = (1 - fx) * (mass[c] - mass[a]) + fx * (mass[d] - mass[b]);
      return [lin(mass), lin(mx) + 0.5 * h * fx * (fx - 1) * col, lin(my) + 0.5 * h * fy * (fy - 1) * row];
    }
    function rectangle(x0, y0, x1, y1) {
      const a = cdf(x1, y1),
        b = cdf(x0, y1),
        c = cdf(x1, y0),
        d = cdf(x0, y0);
      return [a[0] - b[0] - c[0] + d[0], a[1] - b[1] - c[1] + d[1], a[2] - b[2] - c[2] + d[2]];
    }
    // CDF derivative of the same cellwise-constant quadrature density.
    // No smoothing or derivative of the discontinuous endpoint energy is used.
    function massCdf(x, y) {
      const gx = Math.max(0, Math.min(n, (x - lo) / h)),
        gy = Math.max(0, Math.min(n, (y - lo) / h));
      const ix = Math.min(n - 1, Math.floor(gx)),
        iy = Math.min(n - 1, Math.floor(gy));
      const fx = gx - ix,
        fy = gy - iy,
        a = iy * stride + ix,
        b = a + 1,
        c = a + stride,
        d = c + 1;
      const m = (1 - fy) * ((1 - fx) * mass[a] + fx * mass[b]) + fy * ((1 - fx) * mass[c] + fx * mass[d]);
      const dx = x > lo && x < hi ? ((1 - fy) * (mass[b] - mass[a]) + fy * (mass[d] - mass[c])) / h : 0;
      const dy = y > lo && y < hi ? ((1 - fx) * (mass[c] - mass[a]) + fx * (mass[d] - mass[b])) / h : 0;
      return [m, dx, dy];
    }
    function massRectangle(x0, y0, x1, y1) {
      const a = massCdf(x1, y1),
        b = massCdf(x0, y1),
        c = massCdf(x1, y0),
        d = massCdf(x0, y0);
      return [a[0] - b[0] - c[0] + d[0], a[1] - b[1] - c[1] + d[1], a[2] - b[2] - c[2] + d[2]];
    }
    function velocity(t, x, y) {
      if (t <= 1e-8) return [mean[0] - x, mean[1] - y, Math.abs(x) <= 1 && Math.abs(y) <= 1 ? 0.25 : 0];
      if (t >= 1 - 1e-8) {
        let density = 0;
        for (const c of centers) density += Math.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / 0.02) / (8 * 0.02 * Math.PI);
        if (guided) density *= Math.exp(-energy(x, y));
        return [x, y, density / total];
      }
      const r = (1 - t) / t,
        cx = x / t,
        cy = y / t;
      const q = rectangle(cx - r, cy - r, cx + r, cy + r);
      if (q[0] < 1e-13 * total) return [0, 0, 0];
      return [(q[1] / q[0] - x) / (1 - t), (q[2] / q[0] - y) / (1 - t), q[0] / (4 * (1 - t) ** 2) / total];
    }
    return { n, total, mean, velocity, rectangle, massRectangle };
  }
  function makeCEGField(base, guided, options = {}) {
    const clip = options.cegClip === undefined ? 1 : options.cegClip;
    const cutoff = options.cegEndTime === undefined ? 0.95 : options.cegEndTime;
    const finiteDifference = options.cegGradient === "finite-difference";
    const fdStep = options.cegFDStep || 0.001;
    function posteriorMass(table, t, x, y) {
      const r = (1 - t) / t,
        cx = x / t,
        cy = y / t;
      return table.massRectangle(cx - r, cy - r, cx + r, cy + r);
    }
    function logZ(t, x, y) {
      if (t <= 1e-8) return Math.log(guided.total / base.total);
      const p = posteriorMass(base, t, x, y),
        q = posteriorMass(guided, t, x, y);
      return p[0] > 1e-12 * base.total && q[0] > 1e-12 * guided.total ? Math.log(q[0] / p[0]) : NaN;
    }
    function gradient(t, x, y) {
      if (t <= 1e-8) return [0, 0];
      const p = posteriorMass(base, t, x, y),
        q = posteriorMass(guided, t, x, y);
      if (p[0] <= 1e-12 * base.total || q[0] <= 1e-12 * guided.total) return [0, 0];
      if (finiteDifference) {
        const a = logZ(t, x + fdStep, y),
          b = logZ(t, x - fdStep, y),
          c = logZ(t, x, y + fdStep),
          d = logZ(t, x, y - fdStep);
        return [
          Number.isFinite(a) && Number.isFinite(b) ? (a - b) / (2 * fdStep) : 0,
          Number.isFinite(c) && Number.isFinite(d) ? (c - d) / (2 * fdStep) : 0,
        ];
      }
      return [(q[1] / q[0] - p[1] / p[0]) / t, (q[2] / q[0] - p[2] / p[0]) / t];
    }
    function velocity(t, x, y) {
      const v = base.velocity(Math.min(t, cutoff), x, y);
      if (t > cutoff + 1e-10) return [0, 0, v[2]];
      const g = gradient(t, x, y),
        clamp = (u) => Math.max(-clip, Math.min(clip, u));
      return [v[0] + clamp(g[0]), v[1] + clamp(g[1]), v[2]];
    }
    return { velocity, gradient, logZ, cutoff, clip, gradientMode: finiteDifference ? "finite-difference" : "exact derivative of quadrature" };
  }
  function rng(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rk4(points, t, dt, field) {
    for (let p = 0; p < points.length; p += 2) {
      const x = points[p],
        y = points[p + 1];
      const a = field(t, x, y),
        b = field(t + dt / 2, x + (dt * a[0]) / 2, y + (dt * a[1]) / 2),
        c = field(t + dt / 2, x + (dt * b[0]) / 2, y + (dt * b[1]) / 2),
        d = field(t + dt, x + dt * c[0], y + dt * c[1]);
      points[p] = x + (dt * (a[0] + 2 * b[0] + 2 * c[0] + d[0])) / 6;
      points[p + 1] = y + (dt * (a[1] + 2 * b[1] + 2 * c[1] + d[1])) / 6;
    }
  }
  function buildGuidanceDemo(options = {}) {
    const n = options.gridSize || 512,
      particleCount = options.particleCount || 200,
      steps = options.steps || 800,
      frameCount = options.frameCount || 101,
      vectorSide = options.vectorSide || 17;
    if (steps % (frameCount - 1)) throw new Error("steps must be divisible by frameCount - 1");
    const base = makeTable(n, false),
      guided = makeTable(n, true),
      random = rng(options.seed === undefined ? 20261201 : options.seed);
    const ceg = makeCEGField(base, guided, options);
    const a = new Float64Array(particleCount * 2);
    // Stratified source sample reduces demo sampling noise without choosing outcomes.
    let rows = Math.floor(Math.sqrt(particleCount));
    while (particleCount % rows) rows--;
    const cols = particleCount / rows;
    for (let k = 0; k < particleCount; k++) {
      a[2 * k] = -1 + (2 * ((k % cols) + random())) / cols;
      a[2 * k + 1] = -1 + (2 * (Math.floor(k / cols) + random())) / rows;
    }
    const c = a.slice();
    const b = a.slice(),
      frames = [],
      every = steps / (frameCount - 1),
      dt = 1 / steps;
    const round = (x) => Math.round(x * 1e5) / 1e5;
    function vectorFrame(table, t) {
      const result = [];
      for (let j = 0; j < vectorSide; j++)
        for (let i = 0; i < vectorSide; i++) {
          const x = -1.3 + (2.6 * i) / (vectorSide - 1),
            y = -1.3 + (2.6 * j) / (vectorSide - 1),
            v = table.velocity(t, x, y);
          result.push([round(x), round(y), round(v[0]), round(v[1]), round(v[2])]);
        }
      return result;
    }
    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      if (step % every === 0)
        frames.push({
          t: round(t),
          base: Array.from(a, round),
          guided: Array.from(b, round),
          ceg: Array.from(c, round),
          cegTime: round(Math.min(t, ceg.cutoff)),
          baseField: vectorFrame(base, t),
          guidedField: vectorFrame(guided, t),
          cegField: vectorFrame(ceg, t),
          meanEnergy: { base: meanEnergy(a), ceg: meanEnergy(c), guided: meanEnergy(b) },
        });
      if (step < steps) {
        rk4(a, t, dt, base.velocity);
        rk4(b, t, dt, guided.velocity);
        // Stop exactly at the published CEG cutoff; subsequent display frames hold.
        if (t < ceg.cutoff - 1e-10) {
          const cegDt = Math.min(dt, ceg.cutoff - t);
          rk4(c, t, cegDt, ceg.velocity);
        }
      }
    }
    function meanEnergy(points) {
      let total = 0;
      for (let i = 0; i < points.length; i += 2) total += energy(points[i], points[i + 1]);
      return total / (points.length / 2);
    }
    function modes(points) {
      const counts = Array(8).fill(0);
      for (let i = 0; i < points.length; i += 2) {
        let best = 0,
          dist = Infinity;
        centers.forEach((c, k) => {
          const d = (points[i] - c[0]) ** 2 + (points[i + 1] - c[1]) ** 2;
          if (d < dist) {
            dist = d;
            best = k;
          }
        });
        counts[best]++;
      }
      return counts.map((v) => v / particleCount);
    }
    const energyWeights = centers.map((c) => Math.exp(-energy(c[0], c[1]))),
      sumWeights = energyWeights.reduce((s, w) => s + w, 0);
    return {
      metadata: {
        sourceCode: "https://github.com/AI4Science-WestlakeU/flow_guidance/tree/b47872e9f72c0b8360c6232fa8ae45f64159bdae",
        paper: "https://proceedings.mlr.press/v267/feng25s.html",
        label: "Numerical illustration of ideal guidance, not a replay of the trained MLP benchmark.",
        expectedModeFractions: { base: centers.map(() => 1 / 8), guided: energyWeights.map((w) => w / sumWeights) },
        kind: "ideal-guidance-quadrature",
        gridSize: n,
        steps,
        particleCount,
        seed: options.seed === undefined ? 20261201 : options.seed,
        domain: [-1.6, 1.6],
        source: "Uniform([-1,1]^2)",
        target: "Eight equally weighted Gaussian components; standard deviation 0.1",
        energy: "Angular sector J in {0,...,7}, as released code",
        normalizer: guided.total,
        baseMean: base.mean,
        guidedMean: guided.mean,
        centers,
        endpointModeFractions: { base: modes(a), guided: modes(b), ceg: modes(c) },
        ceg: {
          label: "Oracle CEG-form baseline: exact quadrature Z, not a trained CEG checkpoint replay.",
          scale: 1,
          componentClip: ceg.clip,
          endTime: ceg.cutoff,
          gradient: ceg.gradientMode,
          fdStep: options.cegFDStep || 0.001,
          densityMask: "Unguided reference density; actual transported CEG density is not analytically computed.",
        },
      },
      frames,
    };
  }
  const api = { energy, centers, makeTable, makeCEGField, buildGuidanceDemo };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.GuidanceMath = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
