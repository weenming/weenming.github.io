---
layout: default
permalink: /blog/
title: Blog
nav: true
nav_order: 2
personal_site: true
description: "Plain-language research notes with interactive illustrations."
---

<link rel="stylesheet" href="{{ '/assets/css/paper-demo.css' | relative_url | bust_file_cache }}">
<div class="personal-site research-blog">
  <h1>Notes on research</h1>
  <p class="blog-intro">A few words about the ideas. A little room to play with them.</p>
  {% for post in site.posts %}
    <a class="blog-item" href="{{ post.url | relative_url }}">
      <span class="blog-kind">Interactive paper note</span>
      <h2>{{ post.title }}</h2>
      <p>{{ post.description }}</p>
    </a>
  {% endfor %}
</div>
