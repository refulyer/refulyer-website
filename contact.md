---
permalink: /contato/
title: Contato
heading: Fale com a gente
label: Contato
i18n_prefix: contact
i18n_title: titles.contact
---

{%- assign org = site.organization %}

<section class="section section--compact">
<div class="container split split--top">

<div class="reveal">

<h2 data-i18n="contact.where_title">Onde nos encontrar</h2>

<ul class="contact-list stack-top">
  <li>
    <strong data-i18n="contact.address_label">Endereço</strong>
    <span>{{ org.street }}, {{ org.district }}<br>{{ org.city }}/{{ org.state }}</span>
  </li>
  <li>
    <strong data-i18n="contact.whatsapp_label">WhatsApp</strong>
    <a href="https://wa.me/{{ org.phone_e164 | remove: '+' }}" target="_blank" rel="noopener">{{ org.phone }}</a>
  </li>
  <li>
    <strong data-i18n="contact.email_label">E-mail</strong>
    <a href="mailto:{{ org.email }}">{{ org.email }}</a>
  </li>
  <li>
    <strong data-i18n="contact.hours_label">Horário</strong>
    <span data-i18n="contact.hours_value">{{ org.hours }}</span>
  </li>
  <li>
    <strong data-i18n="contact.social_label">Redes sociais</strong>
    <span>
      <a href="{{ org.instagram }}" target="_blank" rel="noopener">Instagram</a> ·
      <a href="{{ org.facebook }}" target="_blank" rel="noopener">Facebook</a>
    </span>
  </li>
</ul>

</div>

<div class="reveal">
  {%- comment -%}
    url_encode troca espaços e acentos por códigos que podem ir em um endereço.
  {%- endcomment %}
  {%- capture map_query %}{{ org.street }}, {{ org.district }}, {{ org.city }} - {{ org.state }}{% endcapture %}
  <iframe class="map"
    src="https://maps.google.com/maps?q={{ map_query | url_encode }}&z=16&output=embed"
    title="Mapa com a localização da sede do Refulyer"
    loading="lazy"
    referrerpolicy="no-referrer-when-downgrade"></iframe>
  <p class="map__link"><a href="https://www.google.com/maps/search/?api=1&query={{ map_query | url_encode }}" target="_blank" rel="noopener" data-i18n="contact.open_maps">Abrir no Google Maps</a></p>
</div>

</div>
</section>
