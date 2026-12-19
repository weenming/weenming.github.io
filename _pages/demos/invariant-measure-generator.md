---
layout: interactive-demo
title: "Invariant Measure Generator"
description: "Watch a flow model learn the long-run distribution of Lorenz-63 from short simulations."
permalink: /demos/invariant-measure-generator/
personal_site: true
interactive_demo: true
demo_order: 3
demo: img
---

<div class="demo-intro">
  <p>A single Lorenz trajectory keeps moving between two wings. Yet the fraction of time it spends in each region settles into a pattern. Can a generator learn that pattern from short simulations alone?</p>
  <p>Press <strong>Play</strong> to follow training. Then hold a checkpoint fixed and change the physical time Δt. The first two panels show the same samples before and after the physics acts on them.</p>
</div>

<section class="paper-demo" data-demo="img" data-source="{{ '/assets/json/img-lorenz.json' | relative_url | bust_file_cache }}" aria-label="Lorenz-63 training replay">
  <p class="demo-kicker">Lorenz-63 · ICLR 2027</p>
  <h2>What changes when we advance the samples?</h2>
  <p class="demo-status" role="status">Loading 41 training snapshots…</p>
  <div class="demo-controls">
    <label class="time-label" for="img-step"><span>Training progress</span><output for="img-step">Step 0 of 2,000</output></label>
    <input id="img-step" type="range" min="0" max="40" step="1" value="0" aria-label="Training checkpoint">
    <div class="control-row">
      <button class="previous-frame" type="button">Previous</button>
      <button class="play-toggle" type="button" aria-pressed="false">Play</button>
      <button class="next-frame" type="button">Next</button>
      <span class="frame-readout">Frame 1 / 41</span>
      <label>Physical time Δt
        <select id="img-lag">
          <option value="0">0.00</option>
          <option value="1">0.01</option>
          <option value="5">0.05</option>
          <option value="10" selected>0.10</option>
          <option value="25">0.25</option>
          <option value="50">0.50</option>
          <option value="100">1.00</option>
        </select>
      </label>
      <label>Projection
        <select id="img-plane">
          <option value="02">x–z</option>
          <option value="01">x–y</option>
          <option value="12">y–z</option>
        </select>
      </label>
    </div>
  </div>
  <div class="demo-panels img-clouds">
    <div class="demo-panel">
      <h3>Model · p<sub>θ</sub></h3>
      <canvas id="img-model" role="img" aria-label="Generated states"></canvas>
      <p class="panel-caption">2,048 draws from the current generator.</p>
    </div>
    <div class="demo-panel">
      <h3>Pushforward · P<sub>Δt</sub> p<sub>θ</sub></h3>
      <canvas id="img-push" role="img" aria-label="The same states after physical evolution"></canvas>
      <p class="panel-caption">Each draw follows the noisy Lorenz equations for <span id="img-time">0.10</span> time units.</p>
    </div>
    <div class="demo-panel">
      <h3>Change · P<sub>Δt</sub> p<sub>θ</sub> − p<sub>θ</sub></h3>
      <canvas id="img-change" role="img" aria-label="Signed change in projected probability mass"></canvas>
      <div class="legend"><span style="--key-color:var(--demo-primary)">Mass lost</span><span style="--key-color:var(--demo-coral)">Mass gained</span></div>
    </div>
    <div class="demo-panel">
      <h3>Reference · μ</h3>
      <canvas id="img-reference" role="img" aria-label="Fixed samples from long, independent simulations"></canvas>
      <p class="panel-caption">Long simulations estimate the invariant measure. Training never sees these samples.</p>
    </div>
  </div>
  <div class="img-history">
    <h3>Two distances during training</h3>
    <div class="legend">
      <span style="--key-color:var(--demo-primary)">Model to reference <strong id="img-fit"></strong></span>
      <span style="--key-color:var(--demo-coral)">Model to pushforward <strong id="img-gap"></strong></span>
    </div>
    <svg id="img-chart" role="img" aria-label="Three-dimensional sliced Wasserstein distances by training step"></svg>
    <p class="panel-caption">Both curves use the full three-dimensional states. Lower means closer. The dashed line compares the model with its own physical evolution.</p>
  </div>
  <noscript><p>Enable JavaScript to replay this training run.</p></noscript>
</section>

<nav class="demo-links" aria-label="Paper resources">
  <a href="https://openreview.net/pdf?id=w4h1cDcMpT">PDF</a>
  <a href="https://openreview.net/forum?id=w4h1cDcMpT">OpenReview</a>
  <a href="https://github.com/weenming/weenming.github.io/blob/c13c6b448d20cffce46378e13de82df6b0b42df1/_scripts/img_lorenz.py">Training script</a>
  <a href="{{ '/assets/json/img-lorenz.json' | relative_url }}">Sample data</a>
</nav>

<div class="demo-intro">
  <p><strong>Try Δt = 0.</strong> The change map goes blank at every checkpoint. Even the initial Gaussian passes this test. At a positive lag, the physics redistributes its mass, and the two wings begin to appear. An invariant measure μ satisfies P<sub>t</sub> μ = μ for every t, even as individual states move.</p>
  <p><strong>How IMG learns.</strong> The generator draws a batch of states from p<sub>θ</sub> (called q<sub>θ</sub> in the paper). We advance each state for a random duration, freeze the resulting targets and train a flow to generate them from fresh noise. Repeating this process updates the distribution itself.</p>
</div>

<details>
  <summary>What was trained and how are the plots computed?</summary>
  <p>This is an independent teaching run following <a href="https://openreview.net/forum?id=w4h1cDcMpT">Learning Invariant Measures with Physics Supervision</a>, Appendices C.1 and D. It uses its own initialization and numerical implementation. The curves show this run only. The paper reports a different metric, full 3D Wasserstein-2, across three seeds.</p>
  <p>We train a width-64 residual velocity network for 2,000 Adam updates, with 256 samples per batch, random physical durations uniform on [0, 1], and 20 midpoint steps per generative flow. The replay uses the same 2,048 Gaussian inputs every 50 updates. Coordinates are rounded to 0.01 for storage. No frames are interpolated.</p>
  <p>The stochastic Lorenz system uses σ = 10.75, ρ = 35, β = 8/3 and D = 0.1. Each physical step combines RK4 drift with independent Gaussian increments of variance 2D h per coordinate, with h = 0.01. The reference consists of 2,048 independent simulations at t = 50. The browser reuses the same noise across checkpoints so a change in weights is easier to see. The selector fixes one diagnostic lag for all samples.</p>
  <p>The change map subtracts two projected histograms on the same 36 × 36 grid, smoothed with a three-cell triangular kernel along each axis. Color saturates at ±0.3 percentage points per cell. A few samples may fall outside the fixed plot limits. The distances include every sample and use the root mean square of one-dimensional Wasserstein-2 distances along 32 fixed directions. Finite sampling and projection both limit the comparison.</p>
</details>
