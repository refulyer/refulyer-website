import { define } from "./base-element.js";

// Light-DOM slider: the <img> children stay in the page (crawlable, styled by
// layout.css); this element only adds the controls and cycles `is-active`.
class PhotoSlider extends HTMLElement {
  static INTERVAL = 5000;

  connectedCallback() {
    if (this._initialized) {
      this.play();
      return;
    }
    this._initialized = true;
    this.slides = [...this.querySelectorAll(".photo-slider__slide")];
    if (this.slides.length < 2) return;

    this.index = 0;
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

    this.addEventListener("pointerdown", (event) => (this.startX = event.clientX));
    this.addEventListener("pointerup", (event) => {
      const delta = event.clientX - (this.startX ?? event.clientX);
      if (Math.abs(delta) > 40) this.step(delta < 0 ? 1 : -1);
      this.startX = null;
    });

    this.addEventListener("mouseenter", () => this.stop());
    this.addEventListener("mouseleave", () => this.play());
    this.addEventListener("focusin", () => this.stop());
    this.addEventListener("focusout", () => this.play());

    this.show(0);
    this.play();
  }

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

    // Warm the next photo so the fade never waits on the network.
    const next = this.slides[(index + 1) % this.slides.length];
    if (next.loading === "lazy") next.loading = "eager";
  }

  step(direction) {
    this.show((this.index + direction + this.slides.length) % this.slides.length);
  }

  play() {
    if (this.reducedMotion) return;
    this.stop();
    this.timer = setInterval(() => this.step(1), PhotoSlider.INTERVAL);
  }

  stop() {
    clearInterval(this.timer);
  }
}

define("photo-slider", PhotoSlider);
