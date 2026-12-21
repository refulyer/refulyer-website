---
permalink: /como-ajudar/
title: Como ajudar
heading: Toda ajuda vira aula, merenda ou material
label: Como ajudar
i18n_prefix: support
i18n_title: titles.support
lead: >-
  O Refulyer se mantém com doações, parcerias e trabalho voluntário. Não há
  verba fixa: cada turma que abre depende de gente que decidiu contribuir.
# Esta página já é o convite para ajudar, então não repete a chamada final.
cta: false
---

<section class="section section--compact">
<div class="container grid reveal">

<div class="card">
  <h3 data-i18n="support.financial_title">Doação financeira</h3>
  <p data-i18n="support.financial_body">Contribuições pontuais ou mensais custeiam material, transporte de alunos e manutenção da sede.</p>
  <p>
    <strong>{{ site.organization.legal_name }}</strong><br>
    <strong>Pix (CNPJ):</strong> {{ site.organization.cnpj }}<br>
    <span data-i18n="support.financial_bank_label">Banco:</span> {{ site.organization.bank }}<br>
    <span data-i18n="support.financial_branch_label">Agência:</span> {{ site.organization.bank_branch }}<br>
    <span data-i18n="support.financial_account_label">Conta corrente:</span> {{ site.organization.bank_account }}
  </p>
</div>

<div class="card">
  <h3 data-i18n="support.materials_title">Doação de materiais</h3>
  <ul data-i18n-html="support.materials_list">
    <li>Material escolar e de artesanato</li>
    <li>Computadores e periféricos em uso</li>
    <li>Alimentos não perecíveis e higiene</li>
    <li>Roupas e calçados em bom estado</li>
  </ul>
</div>

<div class="card">
  <h3 data-i18n="support.volunteer_title">Voluntariado</h3>
  <p data-i18n="support.volunteer_body">Dar oficina, ajudar na secretaria, apoiar campanhas ou cuidar da comunicação. A partir de duas horas por semana já faz diferença.</p>
  <p><a href="{{ '/contato/' | relative_url }}" data-i18n="support.volunteer_link">Fale com a coordenação</a></p>
</div>

<div class="card">
  <h3 data-i18n="support.partners_title">Empresas e parcerias</h3>
  <p data-i18n="support.partners_body">Patrocínio de turmas, cessão de espaço, transporte ou serviços. Emitimos recibo e prestamos contas do uso de cada recurso.</p>
</div>

</div>
</section>

{% capture delivery_text %}
Doações de materiais podem ser entregues na sede, de segunda a sexta, das 9h às
17h. Para volumes grandes, avise antes e combinamos a retirada.

{{ site.organization.street }}, {{ site.organization.district }}, {{ site.organization.city }}/{{ site.organization.state }}<br>
WhatsApp: {{ site.organization.phone }}
{% endcapture %}

{% include feature.html
   i18n_prefix="support.delivery"
   label="Onde entregar"
   title="Receba um recibo na hora"
   text=delivery_text
   button_label="Combinar uma entrega"
   button_url="/contato/"
   image="/assets/images/support-donations.jpg"
   image_alt="Crianças na festa da comunidade, com brinquedo inflável e a fachada da sede" %}
