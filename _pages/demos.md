---
layout: default
permalink: /demos/
title: Demos
nav: true
nav_order: 2
personal_site: true
description: "Interactive demonstrations of ideas from my research."
---

<link rel="stylesheet" href="{{ '/assets/css/paper-demo.css' | relative_url | bust_file_cache }}">
<div class="personal-site research-demos">
  <h1>Interactive demos</h1>
  <p class="demo-index-intro">Explore the ideas behind my papers.</p>
  {% assign demos = site.pages | where: 'interactive_demo', true | sort: 'demo_order' %}
  {% for demo in demos %}
    <a class="demo-index-item" href="{{ demo.url | relative_url }}">
      <span class="demo-index-kind">Interactive paper demo</span>
      <h2>{{ demo.title }}</h2>
      <p>{{ demo.description }}</p>
    </a>
  {% endfor %}
</div>
