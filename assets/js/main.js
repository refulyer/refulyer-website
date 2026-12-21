---
layout: null
---
{%- assign asset_v = site.time | date: '%s' %}
import "./components/index.js?v={{ asset_v }}";
import { setupI18n } from "./i18n.js?v={{ asset_v }}";
import { setupRouter } from "./router.js?v={{ asset_v }}";

let revealObserver = null;

function setupRevealOnScroll(root = document) {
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

  // Only animate elements that start below the fold; above-the-fold content
  // stays immediately visible so it never fades/slides twice on load or
  // during client-side view transitions.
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
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  belowFold.forEach((element) => revealObserver.observe(element));
}

setupRevealOnScroll();
setupI18n();
setupRouter({ onNavigate: setupRevealOnScroll });
