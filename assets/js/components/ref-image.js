// <ref-image src="..." alt="..." ratio="4/3">: imagem com proporção fixa.
// Reservar o espaço antes de a foto carregar evita que a página "pule".
// Se a foto não carregar, mostra um aviso com o endereço esperado.
import { BaseElement, define } from "./base-element.js";

class RefImage extends BaseElement {
  static styles = `
    figure { margin: 0; }

    .frame {
      position: relative;
      aspect-ratio: var(--ratio, 4 / 3);
      background: var(--color-bg-alt);
      border-radius: var(--radius-md);
      overflow: hidden;
    }

    .frame.is-missing {
      border: 1px dashed var(--color-border);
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
    const alt = this.attr("alt");
    const caption = this.attr("caption");
    const ratio = this.attr("ratio", "4/3");

    return `
      <figure style="--ratio: ${ratio};">
        <div class="frame">
          <img src="${src}" alt="${alt}" decoding="async">
        </div>
        ${caption ? `<figcaption>${caption}</figcaption>` : ""}
      </figure>
    `;
  }

  afterRender() {
    this.$("img").addEventListener("error", () => this.showMissingNotice());
  }

  // Troca a foto que falhou por um aviso, para ficar claro qual arquivo falta.
  showMissingNotice() {
    const frame = this.$(".frame");
    frame.classList.add("is-missing");
    frame.innerHTML = `
      <p class="notice">
        <strong>Espaço reservado para foto</strong>
        <span>Coloque o arquivo em</span>
        <code>${this.attr("src")}</code>
      </p>
    `;
  }
}

define("ref-image", RefImage);
