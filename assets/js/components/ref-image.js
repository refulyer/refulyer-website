import { BaseElement, define } from "./base-element.js";

class RefImage extends BaseElement {
  static styles = `
    figure { margin: 0; }

    .frame {
      position: relative;
      aspect-ratio: var(--ratio, 4 / 3);
      background: var(--color-bg-alt);
      border: 1px dashed var(--color-border);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      border-radius: inherit;
    }

    .notice {
      position: absolute;
      inset: 0;
      display: grid;
      place-content: center;
      gap: var(--space-2);
      padding: var(--space-4);
      text-align: center;
      color: var(--color-ink-soft);
      font-size: var(--text-xs);
    }
    .notice strong {
      display: block;
      font-family: var(--font-heading);
      font-size: var(--text-sm);
      color: var(--color-ink);
    }
    .notice code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      background: rgba(0, 0, 0, 0.05);
      padding: 2px 6px;
      border-radius: var(--radius-sm);
      word-break: break-all;
    }

    figcaption {
      margin-top: var(--space-2);
      font-size: var(--text-xs);
      color: var(--color-ink-soft);
    }
  `;

  template() {
    const src = this.attr("src");
    const caption = this.attr("caption");
    const ratio = this.attr("ratio", "4/3");

    return `
      <figure style="--ratio: ${ratio};">
        <div class="frame">
          <p class="notice">
            <strong>Espaço reservado para foto</strong>
            <span>Coloque o arquivo em</span>
            <code>${src}</code>
          </p>
        </div>
        ${caption ? `<figcaption>${caption}</figcaption>` : ""}
      </figure>
    `;
  }

  afterRender() {
    const src = this.attr("src");
    if (!src) return;

    const image = new Image();
    image.src = src;

    image.addEventListener("load", () => {
      image.alt = this.attr("alt", "");
      image.loading = "lazy";
      image.decoding = "async";
      this.$(".notice")?.remove();
      this.$(".frame").style.border = "none";
      this.$(".frame").append(image);
    });
  }
}

define("ref-image", RefImage);
