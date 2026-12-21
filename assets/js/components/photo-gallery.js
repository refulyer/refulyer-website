import { define } from "./base-element.js";

class PhotoGallery extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;
    this.dialog = document.createElement("dialog");
    this.dialog.className = "lightbox";
    this.dialog.innerHTML = `
      <button class="lightbox__close" type="button" aria-label="Fechar">×</button>
      <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Foto anterior">‹</button>
      <img class="lightbox__image" alt="">
      <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Próxima foto">›</button>
    `;
    this.append(this.dialog);

    this.image = this.dialog.querySelector(".lightbox__image");
    this.links = [...this.querySelectorAll("a[data-full]")];
    this.index = 0;

    this.links.forEach((link, index) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        this.open(index);
      });
    });

    this.dialog.querySelector(".lightbox__close").addEventListener("click", () => this.dialog.close());
    this.dialog.querySelector(".lightbox__nav--prev").addEventListener("click", () => this.step(-1));
    this.dialog.querySelector(".lightbox__nav--next").addEventListener("click", () => this.step(1));
    this.dialog.addEventListener("click", (event) => {
      if (event.target === this.dialog) this.dialog.close();
    });
    this.dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") this.step(1);
      if (event.key === "ArrowLeft") this.step(-1);
    });
  }

  open(index) {
    this.index = index;
    this.image.src = this.links[index].dataset.full;
    this.image.alt = this.links[index].querySelector("img")?.alt || "";
    if (!this.dialog.open) this.dialog.showModal();
  }

  step(direction) {
    this.open((this.index + direction + this.links.length) % this.links.length);
  }
}

define("photo-gallery", PhotoGallery);
