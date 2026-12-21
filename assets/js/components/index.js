---
layout: null
---
{%- assign asset_v = site.time | date: '%s' %}
// Carrega todos os componentes. Cada arquivo registra a própria tag.
// Criou um componente novo? Adicione o import aqui.
import "./ref-image.js?v={{ asset_v }}";
import "./site-nav.js?v={{ asset_v }}";
import "./faq-item.js?v={{ asset_v }}";
import "./photo-gallery.js?v={{ asset_v }}";
import "./photo-slider.js?v={{ asset_v }}";
