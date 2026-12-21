import "./components/index.js";
import { setupI18n } from "./i18n.js";
import { setupRouter } from "./router.js";

function setupRevealOnScroll(root = document) {
  const targets = root.querySelectorAll(".reveal");
  if (!targets.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  targets.forEach((element) => observer.observe(element));
}

setupRevealOnScroll();
setupI18n();
setupRouter({ onNavigate: setupRevealOnScroll });
