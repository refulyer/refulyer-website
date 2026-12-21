// <site-nav>: o cabeçalho do site, com logo, menu e botões de idioma.
// Os links vêm prontos do HTML (_includes/header.html) e entram pelos <slot>.
// Este arquivo cuida só da aparência e do botão "Menu" do celular.
import { BaseElement, define } from "./base-element.js";

class SiteNav extends BaseElement {
  static observedAttributes = ["menu-label", "nav-label"];

  static styles = `
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: color-mix(in srgb, var(--color-bg) 88%, transparent);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--color-border);
    }

    .bar {
      width: min(100% - 2 * var(--space-5), var(--content-width));
      margin-inline: auto;
      display: flex;
      align-items: center;
      gap: var(--space-5);
      padding-block: var(--space-4);
    }

    nav {
      margin-inline-start: auto;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex-shrink: 0;
    }

    .toggle {
      display: none;
      background: none;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-sm);
      padding: var(--space-2) var(--space-3);
      font-family: var(--font-body);
      font-size: var(--text-sm);
      cursor: pointer;
      color: var(--color-ink);
    }

    @media (max-width: 860px) {
      .toggle { display: block; }
      .bar { flex-wrap: wrap; justify-content: space-between; gap: var(--space-3); }
      .actions { order: 2; margin-inline-start: auto; }
      nav {
        order: 3;
        margin-inline-start: 0;
        display: none;
        width: 100%;
        border-top: 1px solid var(--color-border);
        padding-block: var(--space-4);
      }
      nav[data-open="true"] { display: block; }
    }
  `;

  template() {
    return `
      <header>
        <div class="bar">
          <slot name="brand"></slot>
          <nav id="menu" aria-label="${this.attr("nav-label", "Navegação principal")}">
            <slot name="links"></slot>
          </nav>
          <div class="actions">
            <slot name="actions"></slot>
            <button class="toggle" type="button" aria-expanded="false" aria-controls="menu">
              ${this.attr("menu-label", "Menu")}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.shadowRoot.innerHTML) return;
    if (name === "menu-label") {
      const toggle = this.$(".toggle");
      if (toggle) toggle.textContent = newValue || "Menu";
    }
    if (name === "nav-label") {
      const nav = this.$("nav");
      if (nav) nav.setAttribute("aria-label", newValue || "Navegação principal");
    }
  }

  afterRender() {
    const toggle = this.$(".toggle");
    const nav = this.$("nav");

    toggle.addEventListener("click", () => {
      // data-open controla o CSS; aria-expanded avisa os leitores de tela.
      // Os dois precisam mudar juntos.
      const isOpen = nav.dataset.open === "true";
      nav.dataset.open = String(!isOpen);
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });
  }

  // Chamado pelo router.js: ao trocar de página o cabeçalho continua na tela,
  // então precisamos fechar o menu do celular aqui.
  close() {
    const toggle = this.$(".toggle");
    const nav = this.$("nav");
    if (!nav || !toggle) return;
    nav.dataset.open = "false";
    toggle.setAttribute("aria-expanded", "false");
  }
}

define("site-nav", SiteNav);
