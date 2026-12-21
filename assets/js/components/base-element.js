// Classe base dos componentes do site (web components).
//
// Um web component é uma tag HTML criada por nós, como <site-nav>. O navegador
// chama connectedCallback() quando a tag entra na página, e aí desenhamos o
// conteúdo dela.
//
// O conteúdo fica no shadow DOM: uma área isolada, em que o CSS da página não
// entra e o CSS do componente não vaza. As variáveis CSS (--color-ink etc.)
// são a exceção: elas atravessam essa barreira.
//
// Para criar um componente: estenda BaseElement, escreva template() e, se
// precisar de eventos, afterRender().
import { sharedStyles } from "./shared-styles.js";

export class BaseElement extends HTMLElement {
  static styles = "";

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
    // "?." só chama afterRender() se o componente tiver esse método.
    this.afterRender?.();
  }

  template() {
    return "";
  }

  render() {
    // this.constructor é a classe do componente (FaqItem, por exemplo).
    // É assim que lemos o "static styles" de cada um.
    const ownStyles = this.constructor.styles || "";
    this.shadowRoot.innerHTML = `<style>${sharedStyles}${ownStyles}</style>${this.template()}`;
  }

  // Lê um atributo da tag. O texto vai para dentro de innerHTML, então trocamos
  // os caracteres especiais: sem isso, aspas no texto quebrariam o HTML.
  attr(name, fallback = "") {
    const value = this.getAttribute(name) ?? fallback;
    return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  }

  // Atalho para procurar dentro do shadow DOM. O document.querySelector() não
  // enxerga o que está lá dentro.
  $(selector) {
    return this.shadowRoot.querySelector(selector);
  }
}

export function define(tagName, ElementClass) {
  // Registrar a mesma tag duas vezes gera erro, por isso a verificação.
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ElementClass);
  }
}
