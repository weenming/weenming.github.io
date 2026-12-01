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
<p>Flow matching turns a simple cloud of points into something more interesting. But what if we want some outcomes more than others? Our paper studies how to steer that flow toward the outcomes we prefer, using an energy signal.</p>
<p>Lower energy means a more desirable outcome. Drag the slider to compare no guidance, a CEG baseline, and our ideal guidance field, all starting from the same points.</p>
</div>

<section class="paper-demo" data-demo="guidance" aria-label="Interactive energy and flow guidance comparison">
  <p class="demo-kicker">On the Guidance of Flow Matching</p>
  <h2>One starting cloud. Three ways to move it.</h2>
  <p class="demo-status" role="status">Preparing the flow…</p>
  <div class="guidance-reading">
    <p><strong>Without energy guidance:</strong> sample the original distribution. <strong>With an energy goal:</strong> favor the low-energy regions below.</p>
    <ul class="guidance-key" aria-label="Animation legend">
      <li><svg viewBox="0 0 28 20" aria-hidden="true"><circle cx="14" cy="10" r="3.5" fill="currentColor"></circle></svg>Samples</li>
      <li><svg viewBox="0 0 28 20" aria-hidden="true"><path d="M4 16 L23 4 M15 4 L23 4 L23 12" fill="none" stroke="currentColor" stroke-width="1.7"></path></svg>Velocity / vector field</li>
      <li><svg viewBox="0 0 28 20" aria-hidden="true"><path d="M2 17 Q10 17 12 10 T26 3" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.55"></path></svg>Recent sample paths</li>
      <li><svg viewBox="0 0 28 20" aria-hidden="true"><circle cx="14" cy="10" r="7" fill="none" stroke="currentColor" stroke-dasharray="2 3"></circle></svg>Target clusters</li>
    </ul>
  </div>

  <div class="guidance-context">
    <div class="demo-panel">
      <h3>Energy landscape · J(x)</h3>
      <svg id="energy-plot" role="img" aria-label="The exact eight-sector energy landscape, zero most preferred and seven least preferred"></svg>
      <div class="energy-key"><span>0 · preferred</span><span class="energy-gradient" aria-hidden="true"></span><span>7 · less preferred</span></div>
    </div>
    <div class="demo-panel">
      <h3>Mean energy of the samples</h3>
      <svg id="energy-history-plot" role="img" aria-label="Mean energy of current particles versus flow time for the three methods"></svg>
      <ul class="guidance-method-key" aria-label="Energy curve legend">
        <li class="method-base">No guidance <span data-energy="base"></span></li>
        <li class="method-ceg">CEG baseline <span data-energy="ceg"></span></li>
        <li class="method-guided">Our ideal guidance <span data-energy="guided"></span></li>
      </ul>
      <p class="panel-caption">The vertical line follows the slider. The dashed horizontal line is the reweighted target’s mean energy at the endpoint.</p>
    </div>
  </div>

  <div class="demo-panels guidance-flows">
    <div class="demo-panel">
      <div class="guidance-panel-heading"><h3>No guidance</h3><span data-clock="base">t = 0.00</span></div>
      <svg id="base-plot" role="img" aria-label="Unguided particles and velocity field without energy reweighting"></svg>
      <p class="panel-caption">No energy reweighting: all eight target clusters have equal mass.</p>
    </div>
    <div class="demo-panel">
      <div class="guidance-panel-heading"><h3>CEG baseline</h3><span data-clock="ceg">t = 0.00</span></div>
      <svg id="ceg-plot" role="img" aria-label="Oracle CEG-form baseline particles and velocity field with the same energy goal"></svg>
      <p class="panel-caption">With energy: oracle CEG-form correction. Stops at t = 0.95, as in the released example.</p>
    </div>
    <div class="demo-panel">
      <div class="guidance-panel-heading"><h3>Our guidance · ideal</h3><span data-clock="guided">t = 0.00</span></div>
      <svg id="guided-plot" role="img" aria-label="Particles and velocity field under the paper's general ideal guidance with the same energy goal"></svg>
      <p class="panel-caption">With the same energy goal: general guidance favors the southwest and west clusters.</p>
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
  <p class="demo-note">Dots are samples; arrows are local velocities, with lengths capped for readability. Faint lines show recent paths. Dashed rings mark the target clusters; their emphasis changes with the energy goal. The energy landscape is fixed, while the sample clouds, velocity fields and energy readouts follow flow time.</p>
  <noscript><p>Enable JavaScript to explore the energy and guidance comparison.</p></noscript>
</section>

<nav class="post-links" aria-label="Paper resources">
  <a href="https://proceedings.mlr.press/v267/feng25s.html">Read the paper · ICML 2025</a>
  <a href="https://github.com/AI4Science-WestlakeU/flow_guidance">Code</a>
  <a href="/blog/belief-flow-filter/">Explore BFF</a>
</nav>

<details>
  <summary>Which energy and baseline are shown?</summary>
  <p>The source is uniform on [−1, 1]². The original endpoint distribution p₁ has eight equally weighted Gaussian components on the unit circle, each with standard deviation 0.1. The energy J is the released code’s angular-sector cost, with values 0–7. Energy guidance targets p₁(x) exp(−J(x)) / Z, instead of the original p₁(x).</p>
  <p>All three panels use the same exact unguided marginal flow and the same 200 stratified starting points, seed 20261201. The ideal guided field is computed by endpoint integration on a 512 × 512 grid, with 800 RK4 steps for particle trajectories.</p>
  <p>The baseline applies the released CEG-form correction ∇ log Zₜ(x), with constant multiplier 1 and each component clipped to [−1, 1]. Here Zₜ = E[exp(−J(X₁)) | Xₜ = x] is computed by quadrature, rather than estimated by a trained CEG network. Its gradient is the analytic derivative of that quadrature; the discontinuous J is not silently smoothed. As in the released notebook, the CEG trajectory stops at flow time 0.95; its panel clock freezes and its energy curve ends there.</p>
  <p>These are numerical illustrations of the formulas, not replays or performance comparisons of trained neural networks. The mean-energy curves evaluate J at the current particle positions. They need not decrease monotonically, and they are not training losses or paper benchmark scores.</p>
  <p><a href="https://github.com/AI4Science-WestlakeU/flow_guidance/blob/b47872e9f72c0b8360c6232fa8ae45f64159bdae/synthetic/guided_flow/distributions/gaussian.py">Energy definition</a> · <a href="https://github.com/AI4Science-WestlakeU/flow_guidance/blob/b47872e9f72c0b8360c6232fa8ae45f64159bdae/synthetic/notebooks/fig.ipynb">Original comparison notebook</a> · <a href="https://github.com/AI4Science-WestlakeU/flow_guidance/blob/b47872e9f72c0b8360c6232fa8ae45f64159bdae/synthetic/guided_flow/backbone/wrapper.py">CEG implementation</a></p>
</details>
