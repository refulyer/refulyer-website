import { define } from "./base-element.js";

// <photo-slider>: o carrossel de fotos da página inicial.
// Não usa shadow DOM: as <img> ficam no HTML normal, visíveis para buscadores e
// estilizadas pelo layout.css. Aqui só criamos os botões e trocamos a classe
// "is-active" de uma foto para outra.
class PhotoSlider extends HTMLElement {
  static AUTOPLAY_MS = 5000;
  static MIN_SWIPE_PX = 40;

  connectedCallback() {
    if (this._initialized) {
      this.play();
      return;
    }
    this._initialized = true;
    this.slides = [...this.querySelectorAll(".photo-slider__slide")];
    if (this.slides.length < 2) return;

    this.index = 0;
    this.swipeStartX = null;
    // Algumas pessoas passam mal com animações e pedem, no sistema, para
    // reduzi-las. Nesse caso o carrossel não anda sozinho.
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.insertAdjacentHTML(
      "beforeend",
      `
      <button class="photo-slider__nav photo-slider__nav--prev" type="button" aria-label="Foto anterior">‹</button>
      <button class="photo-slider__nav photo-slider__nav--next" type="button" aria-label="Próxima foto">›</button>
      <div class="photo-slider__dots">
        ${this.slides
          .map((_, i) => `<button type="button" aria-label="Foto ${i + 1} de ${this.slides.length}"></button>`)
          .join("")}
      </div>
    `
    );

    this.dots = [...this.querySelectorAll(".photo-slider__dots button")];
    this.dots.forEach((dot, i) => dot.addEventListener("click", () => this.show(i)));
    this.querySelector(".photo-slider__nav--prev").addEventListener("click", () => this.step(-1));
    this.querySelector(".photo-slider__nav--next").addEventListener("click", () => this.step(1));

    this.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") this.step(1);
      if (event.key === "ArrowLeft") this.step(-1);
    });

    // Arrastar com o dedo: guarda onde o toque começou e compara no final.
    // Movimentos curtos são ignorados, pois podem ser só um toque.
    this.addEventListener("pointerdown", (event) => {
      this.swipeStartX = event.clientX;
    });
    this.addEventListener("pointerup", (event) => {
      if (this.swipeStartX === null) return;
      const distance = event.clientX - this.swipeStartX;
      this.swipeStartX = null;
      if (Math.abs(distance) <= PhotoSlider.MIN_SWIPE_PX) return;
      this.step(distance < 0 ? 1 : -1);
    });

    this.addEventListener("mouseenter", () => this.stop());
    this.addEventListener("mouseleave", () => this.play());
    this.addEventListener("focusin", () => this.stop());
    this.addEventListener("focusout", () => this.play());

    this.show(0);
    this.play();
  }

  // Roda quando a tag sai da página. Sem parar o setInterval, ele continuaria
  // rodando para sempre, mesmo sem ninguém ver o carrossel.
  disconnectedCallback() {
    this.stop();
  }

  show(index) {
    this.index = index;
    this.slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === index);
      slide.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    this.dots.forEach((dot, i) => dot.setAttribute("aria-current", i === index ? "true" : "false"));

    // Já baixa a próxima foto, para a troca não esperar a internet.
    const next = this.slides[(index + 1) % this.slides.length];
    if (next.loading === "lazy") next.loading = "eager";
  }

  step(direction) {
    this.show((this.index + direction + this.slides.length) % this.slides.length);
  }

  // Para antes de começar, senão teríamos dois timers. Também não começa
  // enquanto o mouse ou o foco do teclado estiver no carrossel.
  play() {
    this.stop();
    if (this.reducedMotion || this.matches(":hover, :focus-within")) return;
    this.timer = setInterval(() => this.step(1), PhotoSlider.AUTOPLAY_MS);
  }

  stop() {
    clearInterval(this.timer);
  }
}

define("photo-slider", PhotoSlider);
