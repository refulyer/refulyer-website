---
permalink: /projetos/
title: Projetos
heading: Tudo o que acontece na sede, de graça
label: Projetos
i18n_prefix: projects_page
i18n_title: titles.projects
lead: >-
  As turmas funcionam ao longo de toda a semana, com vagas abertas no início de
  cada semestre. A inscrição é feita presencialmente, na secretaria, com
  documento de identidade e comprovante de residência.
---

{% include projects.html %}

{%- comment -%}
  Lista em Markdown. O feature.html converte para HTML com markdownify.
{%- endcomment %}
{% capture enrolment_text %}
1. Passe na sede de segunda a sexta, das 9h às 17h.
2. Leve documento de identidade e comprovante de residência.
3. Para menores de 18 anos, a inscrição é feita pelo responsável.
4. Se a turma estiver cheia, o nome entra na lista de espera.
{% endcapture %}

{% include feature.html
   variant="alt"
   i18n_prefix="projects_page.enrolment"
   label="Inscrições"
   title="Como entrar em uma turma"
   text=enrolment_text
   button_label="Falar com a secretaria"
   button_url="/contato/"
   image="/assets/images/projects-enrolment.jpg"
   image_alt="Alunos com os certificados recebidos no 1º Encontro Cultural da Consciência Negra" %}

<section class="section">
<div class="container container--narrow">
<div class="reveal">

<span class="section__label" data-i18n="projects_page.faq_label">Dúvidas frequentes</span>

<h2 data-i18n="projects_page.faq_title">Perguntas que sempre chegam</h2>

</div>

{% include faq.html group="projects" %}
</div>
</section>
