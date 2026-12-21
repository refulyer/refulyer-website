---
permalink: /blog/
title: Blog
heading: O arquivo do Refulyer
label: Blog
i18n_prefix: blog
i18n_title: titles.blog
noindex: true
sitemap: false
---

<section class="section section--compact">
<div class="container">
  {%- comment -%}
    Agrupa os posts por ano. Cada grupo tem name (o ano) e items (os posts).
  {%- endcomment %}
  {%- assign posts_by_year = site.posts | group_by_exp: "post", "post.date | date: '%Y'" %}
  {%- for year in posts_by_year %}
  <section class="archive-year">
    <h2>{{ year.name }}</h2>
    <div class="grid grid--cards">
      {%- for post in year.items %}
      <a class="post-card" href="{{ post.url | relative_url }}">
        {%- if post.gallery %}
        <img class="post-card__image" src="{{ post.gallery[0] | replace_first: '/assets/images/blog/', site.blog_photos_url }}" alt="" loading="lazy" decoding="async">
        {%- endif %}
        <div class="post-card__body">
          <time class="post-card__date" datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%d/%m/%Y" }}</time>
          <h3>{{ post.title }}</h3>
          {%- if post.excerpt and post.excerpt != "" %}
          <p>{{ post.excerpt | strip_html | truncate: 140 }}</p>
          {%- endif %}
          {%- if post.gallery %}
          <span class="post-card__count" data-i18n="blog.photos_count" data-i18n-count="{{ post.gallery | size }}">{{ post.gallery | size }} {% if post.gallery.size == 1 %}foto{% else %}fotos{% endif %}</span>
          {%- endif %}
        </div>
      </a>
      {%- endfor %}
    </div>
  </section>
  {%- endfor %}
</div>
</section>
