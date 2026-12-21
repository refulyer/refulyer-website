---
layout: null
---
{%- assign asset_v = site.time | date: '%s' %}
// Ponto de partida do JavaScript. As linhas entre "---" no topo fazem o Jekyll
// processar este arquivo antes de publicar.
//
// O "?v=" muda a cada publicação. Para o navegador é um endereço novo, então
// ele baixa a versão atual em vez de usar a cópia guardada (cache).
import "./components/index.js?v={{ asset_v }}";
import { setupI18n } from "./i18n.js?v={{ asset_v }}";
import { setupRouter } from "./router.js?v={{ asset_v }}";

let revealObserver = null;

// Faz os blocos com a classe "reveal" surgirem quando a rolagem chega neles.
// O IntersectionObserver avisa quando um elemento entra na tela, sem
// precisarmos calcular a posição a cada rolagem.
function setupRevealOnScroll(root = document) {
  // Ao trocar de página, os elementos antigos somem: solta o observador deles.
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const targets = [...root.querySelectorAll(".reveal")];
  if (!targets.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    return;
  }

  // Só anima o que começa fora da tela. O que já está visível fica como está,
  // para não piscar ao abrir ou trocar de página.
  const viewportHeight = window.innerHeight;
  const belowFold = [];
  for (const element of targets) {
    if (element.getBoundingClientRect().top >= viewportHeight) {
      element.classList.add("reveal--pending");
      belowFold.push(element);
    }
  }

  if (!belowFold.length) return;

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("reveal--pending");
        entry.target.classList.add("is-visible");
        revealObserver?.unobserve(entry.target);
      });
    },
    // Dispara com 12% do elemento visível, contando 40px acima do fim da tela.
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  belowFold.forEach((element) => revealObserver.observe(element));
}

setupRevealOnScroll();
// Sem "await" aqui: a página já funciona em português enquanto o dicionário em
// inglês é baixado.
setupI18n();
setupRouter({ onNavigate: setupRevealOnScroll });
