import { sharedStyles } from "./shared-styles.js";

export class BaseElement extends HTMLElement {
  static styles = "";

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
    this.afterRender?.();
  }

  template() {
    return "";
  }

  render() {
    const ownStyles = this.constructor.styles || "";
    this.shadowRoot.innerHTML = `<style>${sharedStyles}${ownStyles}</style>${this.template()}`;
  }

  attr(name, fallback = "") {
    return this.getAttribute(name) ?? fallback;
  }

  $(selector) {
    return this.shadowRoot.querySelector(selector);
  }
}

export function define(tagName, ElementClass) {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ElementClass);
  }
}
