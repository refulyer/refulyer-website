---
permalink: /sobre/
title: Quem somos
heading: Vinte anos construindo oportunidade dentro da nossa cidade
label: Quem somos
i18n_prefix: about
i18n_title: titles.about
i18n_cta_title: about.cta_title
i18n_cta_text: about.cta_text
# Mesmo texto de "about" em _config.yml. O front matter não lê variáveis, então
# mude nos dois lugares.
lead: >-
  O Núcleo Social e Cultural Refulyer é uma ONG em atividade em Guapimirim desde
  setembro de 2002 e que hoje atende a mais de 900 famílias de vários bairros de
  Guapimirim com cursos e atividades gratuitas.
cta_title: Seu tempo também conta
cta_text: >-
  Professores, oficineiros, gente para a secretaria e para as campanhas: há
  sempre vaga para quem quer somar.
---

{%- comment -%}
  O HTML não tem recuo de propósito: no Markdown, quatro espaços viram bloco de código.
{%- endcomment %}
<section class="section section--compact">
<div class="container grid reveal">

<div class="card">
  <h3 data-i18n="about.mission_title">Missão</h3>
  <p data-i18n="about.mission_body">Promover cultura, educação e formação profissional gratuitas, fortalecendo as famílias de Guapimirim e ampliando o acesso a direitos.</p>
</div>

<div class="card">
  <h3 data-i18n="about.vision_title">Visão</h3>
  <p data-i18n="about.vision_body">Ser referência em ação socioeducativa na região serrana do Rio de Janeiro, com atividades permanentes e portas sempre abertas.</p>
</div>

<div class="card">
  <h3 data-i18n="about.values_title">Valores</h3>
  <ul data-i18n-html="about.values_list">
    <li>Gratuidade e acesso sem seleção</li>
    <li>Respeito ao saber da comunidade</li>
    <li>Transparência no uso dos recursos</li>
    <li>Trabalho voluntário e em rede</li>
  </ul>
</div>

</div>
</section>

<section class="section section--compact section--alt" id="equipe">
<div class="container reveal">
<h2 data-i18n="team.title">Equipe</h2>
<div class="grid">

<div>
<h3 data-i18n="team.board_title">Diretoria</h3>
{% include team.html group="board" %}
</div>

<div>
<h3 data-i18n="team.council_title">Conselho fiscal</h3>
{% include team.html group="council" %}
</div>

<div>
<h3 data-i18n="team.volunteers_title">Voluntários e colaboradores</h3>
{% include team.html group="volunteers" %}
</div>

</div>
</div>
</section>
