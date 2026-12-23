---
permalink: /equipe/
title: Equipe
heading: Quem faz o Refulyer acontecer
label: Equipe
i18n_prefix: team
i18n_title: titles.team
i18n_cta_title: about.cta_title
i18n_cta_text: about.cta_text
lead: >-
  A diretoria, o conselho fiscal e os voluntários do Núcleo Social e Cultural
  Refulyer. Ninguém na diretoria ou no conselho recebe salário.
cta_title: Seu tempo também conta
cta_text: >-
  Professores, oficineiros, gente para a secretaria e para as campanhas: há
  sempre vaga para quem quer somar.
---

<section class="section section--compact">
<div class="container">
<h2 data-i18n="team.board_title">Diretoria</h2>
<p class="section__intro" data-i18n="team.board_intro">Aprovada em assembleia geral em 3 de março de 2023.</p>
{% include team.html group="board" %}
</div>
</section>

<section class="section section--compact section--alt">
<div class="container">
<h2 data-i18n="team.council_title">Conselho fiscal</h2>
{% include team.html group="council" %}
</div>
</section>

<section class="section section--compact">
<div class="container">
<h2 data-i18n="team.volunteers_title">Voluntários e colaboradores</h2>
{% include team.html group="volunteers" %}
</div>
</section>
