---
layout: interactive-demo
title: "Belief Flow Filter"
description: "Follow Lorenz-63 beliefs, weight-space PCA, and real model updates."
permalink: /demos/belief-flow-filter/
personal_site: true
interactive_demo: true
demo_order: 2
demo: bff
---

<div class="demo-intro">
<p>Imagine trying to follow a chaotic system while seeing only one noisy measurement at a time. BFF keeps a whole range of possible states inside a flow model’s weights, then updates those weights whenever a new measurement arrives.</p>
<p>Move through time below: the cloud shows what the model thinks is possible, and the moving point traces how all six layers of weights change in PCA space. The heatmap alongside it shows the individual weights. This replays an existing Lorenz-63 checkpoint, with no new pretraining.</p>
</div>

<section class="paper-demo" data-demo="bff" data-source="/assets/json/bff-lorenz-stepwise.json" data-pca-source="/assets/json/bff-lorenz-pca.json" aria-label="Interactive BFF checkpoint replay">
  <p class="demo-kicker">Belief Flow Filter</p>
  <h2>New observation. Updated weights. Updated belief.</h2>
  <p class="demo-status" role="status">Loading the checkpoint replay…</p>
  <div class="demo-panels">
    <div class="demo-panel">
      <h3>The belief · Lorenz-63</h3>
      <svg id="belief-plot" role="img" aria-label="Posterior samples and true Lorenz state in the x z plane"></svg>
      <div class="legend"><span style="--key-color: var(--demo-primary)">Posterior samples</span><span style="--key-color: var(--demo-coral)">True state</span></div>
      <p class="panel-caption">Only noisy z measurements enter the filter. The true state is shown for comparison.</p>
    </div>
    <div class="demo-panel">
      <h3>The memory · weight space</h3>
      <div class="pca-view">
        <svg id="pca-plot" role="img" aria-label="PCA trajectory of all six actual TTT weight matrices"></svg>
        <p class="panel-caption pca-description"></p>
        <div class="weight-options">
          <label for="pca-axes">PCA plane<select id="pca-axes"><option value="0,1">PC1 and PC2</option><option value="0,2">PC1 and PC3</option><option value="1,2">PC2 and PC3</option></select></label>
        </div>
      </div>
    </div>
    <div class="demo-panel">
      <h3>The weights · matrix entries</h3>
      <div class="matrix-view">
      <svg id="weight-plot" role="img" aria-label="Selected actual test-time weight matrix entries"></svg>
      <div class="weight-key"><span class="weight-min"></span><span class="weight-gradient" aria-hidden="true"></span><span class="weight-max"></span></div>
      <p class="panel-caption weight-state">Change since initialization · fixed color scale across time</p>
      <div class="weight-options">
        <label for="weight-layer">Update layer<select id="weight-layer"></select></label>
        <label for="weight-mode">Show<select id="weight-mode"><option value="delta">Weight change ΔW</option><option value="absolute">Current weights W</option></select></label>
      </div>
      <p class="panel-caption">16 × 16 fixed sampled entries. Hover a cell for its value.</p>
      </div>

    </div>

  </div>
  <div class="demo-controls">
    <label class="time-label" for="filter-time"><span>Filtering time · one model update per frame</span><output for="filter-time">time = 0.00</output></label>
    <input type="range" id="filter-time" min="0" max="500" step="1" value="0" aria-label="Filtering time">
    <div class="control-row">
      <button class="previous-frame" type="button">Previous</button>
      <button class="play-toggle" type="button" aria-pressed="false">Play</button>
      <button class="next-frame" type="button">Next</button>
      <span class="frame-readout">Frame 1 / 501</span>
    </div>
  </div>
  <div class="observation-plot">
    <h3 class="observation-count">1 observation received</h3>
    <svg id="observation-plot" role="img" aria-label="Noisy z observations and true z versus physical time"></svg>
    <div class="legend"><span style="--key-color: var(--demo-blue)">Noisy observation</span><span style="--key-color: var(--demo-coral)">True z</span></div>
  </div>
  <p class="demo-note">This slider advances physical filtering time (dimensionless Lorenz time), not the flow time in the other post. The belief, PCA trajectory, and matrix heatmap stay synchronized. PCA uses one fixed basis across the whole replay.</p>
  <noscript><p>Enable JavaScript to explore the saved checkpoint replay.</p></noscript>
</section>

<nav class="demo-links" aria-label="Paper resources">
  <a href="https://openreview.net/pdf?id=z5Wm4zp04O">PDF</a>
  <a href="https://openreview.net/forum?id=z5Wm4zp04O">OpenReview</a>
  <a href="https://arxiv.org/abs/2609.23383">arXiv</a>
  <a href="/demos/guidance-of-flow-matching/">Explore flow guidance</a>
</nav>

<details>
  <summary>Which checkpoint and weights are shown?</summary>
  <p>This is the existing Lorenz-63 model <code>ttt_lorenz63_v3_l2_square/model_final.pt</code>, saved after 20,000 pretraining steps. The pretrained backbone and update rule stay fixed. Its normal filtering procedure updates the TTT matrices W as observations arrive; that update is the algorithm’s inference, not a new pretraining run.</p>
  <p>The first held-out trajectory is used, with no selection by result. The replay covers its first 501 states (physical time 0–10), with Δt = 0.02, noisy z observations with standard deviation 2, and observation seed 42. Each slider step is exactly one model filtering update: all six TTT layers consume the next observation. Frame index k is after observations 0 through k, so the first frame already includes the first observation. The 40 internal flow-solver points decode each belief; they are a different time axis from these filtering updates.</p>
  <p>PCA is fitted once to the concatenated full W matrices from all six layers (393,216 parameters), centered over all 501 displayed times. No per-layer normalization or whitening is applied. The axes use separate, fixed scales to reveal the trajectory; changing PCA planes preserves the current filtering time. All three views remain visible together.</p>
  <p>Each heatmap uses the same 16 evenly spaced rows and columns of a TTT matrix, with a fixed color scale per layer and display mode over the entire replay. ΔW is relative to the learned initial W. The cloud contains 64 samples, generated with the same base noise at every frame (seed 1729), using 40 Euler time points. It is a small illustration, not a benchmark or a complete representation of the posterior.</p>
  <p>This legacy Lorenz checkpoint uses the direct observation-reconstruction inner loss. It illustrates weight-space belief updates; it does not demonstrate the newer two-head surrogate formulation. <a href="/assets/json/bff-lorenz-stepwise.json">Losslessly compressed replay and exact provenance</a></p>
</details>
