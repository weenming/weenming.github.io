---
layout: default
permalink: /publications/
title: Publications
personal_site: true
description: Publications and preprints by Ruiqi Feng.
nav: true
nav_order: 2
---

<div class="personal-site personal-publications">
  <header class="personal-page-header">
    <p class="home-eyebrow">Research</p>
    <h1 class="personal-page-title">Publications</h1>
    <p class="personal-page-description">Research at the intersection of machine learning and physical systems. Conference papers, journal articles, and preprints are listed with their respective venues.</p>
    <nav class="home-links" aria-label="Publication links">
      <a class="home-link-primary" href="https://scholar.google.com/citations?user=7yE7WQQAAAAJ&amp;hl=en">Google Scholar</a>
      <a href="{{ '/' | relative_url }}">About me</a>
    </nav>
  </header>

  <p class="personal-page-description">* Equal contribution · † Corresponding author</p>

{% include bib_search.liquid %}

  <div class="publications">
    {% bibliography %}
  </div>
</div>
