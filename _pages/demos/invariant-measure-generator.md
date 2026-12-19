---
layout: interactive-demo
title: "Invariant Measure Generator"
description: "Replay 20,000 training steps and compare a Lorenz-63 generator with its own physical evolution."
permalink: /demos/invariant-measure-generator/
personal_site: true
interactive_demo: true
demo_order: 3
demo: img
---

<div class="demo-intro">
  <p>Individual Lorenz trajectories keep moving. An invariant distribution stays the same. Can a generator learn that distribution using only short simulations?</p>
  <p>The replay opens at the <strong>final checkpoint</strong>. Press <strong>Replay</strong> to start from Gaussian noise, or drag the slider to compare checkpoints. Change Δt to see where the same samples move under the Lorenz equations.</p>
</div>

<section class="paper-demo" data-demo="img" data-source="{{ '/assets/json/img-lorenz.json' | relative_url | bust_file_cache }}" aria-label="Lorenz-63 training replay">
  <p class="demo-kicker">Lorenz-63 · ICLR 2027</p>
  <h2>What changes when we advance the samples?</h2>
  <p class="demo-status" role="status">Loading 21 training checkpoints…</p>
  <div class="demo-controls">
    <label class="time-label" for="img-step"><span>Training progress</span><output for="img-step">Step 20,000 of 20,000</output></label>
    <input id="img-step" type="range" min="0" max="20" step="1" value="20" aria-label="Training checkpoint">
    <div class="control-row">
      <button class="previous-frame" type="button">Previous</button>
      <button class="play-toggle" type="button" aria-pressed="false" data-replay="Replay">Replay</button>
      <button class="next-frame" type="button">Next</button>
      <span class="frame-readout">Frame 21 / 21</span>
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
      <p class="panel-caption">4,096 samples drawn from this checkpoint.</p>
    </div>
    <div class="demo-panel">
      <h3>Pushforward · P<sub>Δt</sub> p<sub>θ</sub></h3>
      <canvas id="img-push" role="img" aria-label="The same states after physical evolution"></canvas>
      <p class="panel-caption">The same samples after <span id="img-time">0.10</span> time units.</p>
    </div>
    <div class="demo-panel">
      <h3>Change · P<sub>Δt</sub> p<sub>θ</sub> − p<sub>θ</sub></h3>
      <canvas id="img-change" role="img" aria-label="Signed change in projected probability mass"></canvas>
      <div class="legend"><span style="--key-color:var(--demo-primary)">Mass lost</span><span style="--key-color:var(--demo-coral)">Mass gained</span></div>
    </div>
    <div class="demo-panel">
      <h3>Reference · μ</h3>
      <canvas id="img-reference" role="img" aria-label="Samples from long Lorenz simulations"></canvas>
      <p class="panel-caption">Long simulations estimate the invariant measure. These samples only enter evaluation.</p>
    </div>
  </div>
  <div class="img-history">
    <h3>Two distances during training</h3>
    <div class="legend">
      <span style="--key-color:var(--demo-primary)">Model to reference <strong id="img-fit"></strong></span>
      <span style="--key-color:var(--demo-coral)">Model to pushforward <strong id="img-gap"></strong></span>
    </div>
    <svg id="img-chart" role="img" aria-label="Three-dimensional sliced Wasserstein distances by training step"></svg>
    <p class="panel-caption">Solid compares the model with the reference. Dashed compares it with its own evolution. Both distances use all three coordinates, regardless of the view. Lower is closer.</p>
  </div>
  <noscript><p>Enable JavaScript to replay this training run.</p></noscript>
</section>

<nav class="demo-links" aria-label="Paper resources">
  <a href="https://openreview.net/pdf?id=w4h1cDcMpT">PDF</a>
  <a href="https://openreview.net/forum?id=w4h1cDcMpT">OpenReview</a>
  <a href="{{ '/assets/json/img-lorenz.json' | relative_url }}">Replay data</a>
  <a href="https://github.com/weenming/weenming.github.io/blob/main/_scripts/img_lorenz.py">Verify the curves</a>
</nav>

<div class="demo-intro">
  <p><strong>Try Δt = 0.</strong> The change map goes blank, even at step zero. Try Δt = 0.10 at the start and end of training. The initial cloud spreads into two wings. At the final checkpoint the distribution changes much less, even though individual states still move.</p>
  <p><strong>How IMG learns.</strong> The generator draws states from p<sub>θ</sub> (q<sub>θ</sub> in the paper). A short physics simulation advances each state. The resulting states become fixed targets for a flow matching update from fresh noise. Repeating this process changes the generator itself.</p>
</div>

<details>
  <summary>Which checkpoints and measurements are shown?</summary>
  <p>This replay uses all 21 saved checkpoints from the Lorenz-63 study for <a href="https://openreview.net/forum?id=w4h1cDcMpT">Learning Invariant Measures with Physics Supervision</a> (exp474, seed 0). It shows one 20,000-step run, separate from the paper’s 2,000-step comparison. Each frame uses the actual model at that step, with no interpolation or physical relaxation before plotting.</p>
  <p>The model is a width-64 residual network with three blocks. Training used batches of 256 and a fixed physical horizon of 1. The diagnostic Δt above changes only the pushforward. The deterministic Lorenz equations use σ = 10.75, ρ = 35 and β = 8/3, with fourth-order Runge–Kutta steps of 0.01.</p>
  <p>The original sampler uses 20 midpoint steps and the same 4,096 Gaussian inputs at each checkpoint. The reference is a fixed sample from 256 long simulations, using times 100 through 300. Coordinates are rounded to 0.01 for the web. Training used no reference samples.</p>
  <p>The change map subtracts projected histograms on a shared 36 × 36 grid with a triangular filter. Color saturates at ±0.3 percentage points per cell. The curves include points outside the plot and show sliced Wasserstein-2 distance (SW₂) along 32 fixed directions. Small distances at a few lags do not prove invariance. These sample estimates can fluctuate as training progresses.</p>
</details>
