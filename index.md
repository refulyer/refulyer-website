---
# Este bloco entre "---" é o front matter: dados da página em YAML.
# O _includes/hero.html usa estes dados para montar o topo.
permalink: /
heading: Cultura e educação gratuitas na nossa cidade
label: Guapimirim/RJ · desde 2002
i18n_prefix: home
i18n_title: titles.home
lead: >-
  O Núcleo Social e Cultural Refulyer atende mais de 900 famílias do Parque
  Santa Eugênia e de toda Guapimirim com aulas de capoeira, muay thai, ballet e
  desenho, sempre sem custo nenhum.
hero_slider: true
actions:
  - label: Ver os projetos
    url: /projetos/
    style: primary
    i18n: home.action_projects
  - label: Como ajudar
    url: /como-ajudar/
    i18n: home.action_support
---

{% include stats.html %}

{%- comment -%}
  capture guarda um trecho em uma variável. Usamos aqui porque um parâmetro de
  include não aceita outra expressão do Liquid dentro das aspas.
{%- endcomment %}
{% capture about_text %}
{{ site.about }}
{% endcapture %}

{% include feature.html
   i18n_prefix="home.about"
   label="Quem somos"
   title="Uma associação de bairro que virou escola de oportunidades"
   text=about_text
   button_label="Conheça nossa história"
   button_url="/sobre/" %}

{% include projects.html
   variant="alt"
   i18n_prefix="home.projects"
   label="O que fazemos"
   title="Projetos em andamento"
   intro="Todas as turmas são gratuitas. As inscrições são feitas presencialmente na sede."
   button_label="Ver todos os projetos"
   button_url="/projetos/" %}

{% include news-preview.html
   variant="alt"
   i18n_prefix="home.blog"
   label="Blog"
   title="O que já aconteceu por aqui" %}
