---
layout: default
title: About
permalink: /
personal_site: true
description: Ruiqi Feng, PhD student at Westlake University and intern at UniforceAI. Research at the intersection of artificial intelligence and physics.
announcements:
  enabled: true
  scrollable: false
  limit: 5
---

<div class="personal-site personal-home">
  <section class="home-hero" aria-labelledby="home-name">
    <div>
      <h1 class="home-name" id="home-name">Ruiqi Feng</h1>
      <p class="home-tagline">Machine learning for the physical world.</p>
      <div class="home-bio">
        <p>I am a PhD student at <a href="https://en-soe.westlake.edu.cn/">Westlake University</a>, advised by <a href="https://tailin.org/">Prof. Tailin Wu</a> in the <a href="https://ai4s.lab.westlake.edu.cn/">AI for Scientific Simulation and Discovery Lab</a>. I am also an intern at <a href="https://www.uniforceai.com/">UniforceAI (原力引擎)</a>.</p>
        <p>My research interests lie at the intersection of artificial intelligence and physics, spanning scientific machine learning, generative modeling, and AI for PDEs and fluid dynamics.</p>
      </div>
      <ul class="home-topics" aria-label="Research interests">
        <li>Scientific machine learning</li>
        <li>Generative modeling</li>
        <li>AI for PDEs &amp; fluids</li>
      </ul>
      <nav class="home-social-links" aria-label="Profile links">
        <a href="https://scholar.google.com/citations?user=7yE7WQQAAAAJ&amp;hl=en" aria-label="Google Scholar" title="Google Scholar"><i class="ai ai-google-scholar" aria-hidden="true"></i></a>
        <a href="https://github.com/weenming" aria-label="GitHub" title="GitHub"><i class="fa-brands fa-github" aria-hidden="true"></i></a>
        <a href="mailto:fengruiqi@westlake.edu.cn" aria-label="Email" title="Email"><i class="fa-solid fa-envelope" aria-hidden="true"></i></a>
      </nav>
    </div>
    <aside class="home-sidebar" aria-label="Profile photograph">
      <div class="home-portrait-block">
        {% include figure.liquid path="assets/img/prof_pic.jpg" loading="eager" sizes="(max-width: 480px) 120px, (max-width: 760px) 180px, 284px" class="home-portrait" alt="Ruiqi Feng sitting on a beach" cache_bust=true %}
      </div>
      <p class="home-location">Westlake University<br>Hangzhou, China</p>
    </aside>
  </section>

  <section class="home-section" aria-labelledby="selected-heading">
    <div class="home-section-heading">
      <h2 id="selected-heading">Selected publications</h2>
      <a href="{{ '/publications/' | relative_url }}">All publications</a>
    </div>
    <p class="home-authorship-note">* Equal contribution · † Corresponding author</p>
    {% include selected_papers.liquid %}
  </section>

  <section class="home-section" aria-labelledby="demos-heading">
    <div class="home-section-heading">
      <h2 id="demos-heading">Interactive demos</h2>
      <a href="{{ '/demos/' | relative_url }}">All demos</a>
    </div>
    <p><a href="{{ '/demos/guidance-of-flow-matching/' | relative_url }}">Flow Matching Guidance</a> · <a href="{{ '/demos/belief-flow-filter/' | relative_url }}">Belief Flow Filter</a> · <a href="{{ '/demos/invariant-measure-generator/' | relative_url }}">Invariant Measure Generator</a></p>
  </section>

  <section class="home-section" aria-labelledby="news-heading">
    <div class="home-section-heading">
      <h2 id="news-heading">News</h2>
      <a href="{{ '/news/' | relative_url }}">All updates</a>
    </div>
    {% include news.liquid limit=true %}
  </section>

  <section class="home-section" aria-labelledby="service-heading">
    <div class="home-section-heading">
      <h2 id="service-heading">Academic service</h2>
    </div>
    <p><strong>Co-organizer</strong>, <a href="https://realpdecompetition.github.io/">NeurIPS 2026 RealPDE Competition</a><br>Contributed to the evaluation pipeline and baseline methods for scientific machine learning on real-world physical systems.</p>
  </section>

  <section class="home-section home-background" aria-labelledby="background-heading">
    <h2 id="background-heading">Background</h2>
    <p>In the spring of 2023, I was an exchange student at NC State University, advised by <a href="https://sites.google.com/ncsu.edu/xiaorui/">Prof. Xiaorui Liu</a>. Previously, I was an undergraduate in the physics department at Fudan University, mentored by <a href="https://scholar.google.es/citations?user=Tm6iemoAAAAJ&amp;hl=es">Prof. Lei Shi</a>.</p>
  </section>

  <section class="home-contact" aria-label="Contact">
    <p>For research discussions and collaborations</p>
    <a href="mailto:fengruiqi@westlake.edu.cn">fengruiqi@westlake.edu.cn</a>
  </section>
</div>
