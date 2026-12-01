---
layout: interactive-post
title: "Steering a flow toward what we want"
description: "A slider, eight clusters, and the idea behind On the Guidance of Flow Matching."
date: 2026-11-30 10:00:00 -0800
permalink: /blog/guidance-of-flow-matching/
personal_site: true
demo: guidance
---

<div class="post-intro">
<p>Flow matching turns a simple cloud of points into something more interesting. But what if we want some outcomes more than others? Our paper studies how to steer that flow toward the outcomes we prefer, using a guidance signal.</p>
<p>Drag the slider: the same starting points spread into eight clusters on the left, while guidance sends more of them toward the preferred clusters on the right.</p>
</div>

<section class="paper-demo" data-demo="guidance" aria-label="Interactive flow guidance illustration">
  <p class="demo-kicker">On the Guidance of Flow Matching</p>
  <h2>Same starting points. Different destinations.</h2>
  <p class="demo-status" role="status">Preparing the flow…</p>
  <div class="demo-panels">
    <div class="demo-panel">
      <h3>Without guidance</h3>
      <svg id="base-plot" role="img" aria-label="Unguided particles and velocity field"></svg>
      <p class="panel-caption">All eight clusters are equally likely.</p>
    </div>
    <div class="demo-panel">
      <h3>With guidance</h3>
      <svg id="guided-plot" role="img" aria-label="Guided particles and velocity field"></svg>
      <p class="panel-caption">The preference favors the southwest and west clusters.</p>
    </div>
  </div>
  <div class="demo-controls">
    <label class="time-label" for="flow-time"><span>Flow time · noise to samples</span><output for="flow-time">t = 0.00</output></label>
    <input type="range" id="flow-time" min="0" max="100" step="1" value="0" aria-label="Flow time">
    <div class="control-row">
      <button class="previous-frame" type="button">Previous</button>
      <button class="play-toggle" type="button" aria-pressed="false">Play</button>
      <button class="next-frame" type="button">Next</button>
      <span class="frame-readout">Frame 1 / 101</span>
    </div>
  </div>
  <p class="demo-note">Dots are samples; trails show their recent paths. Arrows show the local velocity, with lengths capped for readability. This is the paper’s uniform-to-eight-Gaussians toy, visualized with the ideal guidance field computed numerically.</p>
  <noscript><p>Enable JavaScript to explore the flow with the time slider.</p></noscript>
</section>

<nav class="post-links" aria-label="Paper resources">
  <a href="https://proceedings.mlr.press/v267/feng25s.html">Read the paper · ICML 2025</a>
  <a href="https://github.com/AI4Science-WestlakeU/flow_guidance">Code</a>
  <a href="/blog/belief-flow-filter/">Explore BFF</a>
</nav>

<details>
  <summary>What is this demo showing?</summary>
  <p>The base distribution is uniform on [−1, 1]². The target has eight Gaussian components on the unit circle, each with standard deviation 0.1. Guidance reweights the target density by exp(−J), using the angular-sector preference J from the released code.</p>
  <p>The animation follows the marginal velocity of the independent straight flow path. Endpoint integrals use a 512 × 512 quadrature grid, and trajectories use 800 RK4 steps. Both panels share the same 200 stratified starting points and seed 20261201. This illustrates the ideal framework; it is not a replay or performance comparison of the trained neural-network methods.</p>
  <p><a href="https://github.com/AI4Science-WestlakeU/flow_guidance/blob/b47872e9f72c0b8360c6232fa8ae45f64159bdae/synthetic/guided_flow/distributions/gaussian.py">Toy distribution and preference in the original code</a></p>
</details>
