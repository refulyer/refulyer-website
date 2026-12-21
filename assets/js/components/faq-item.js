import { BaseElement, define } from "./base-element.js";

class FaqItem extends BaseElement {
  static observedAttributes = ["question"];

  static styles = `
    details {
      border-bottom: 1px solid var(--color-border);
      padding-block: var(--space-4);
    }
    summary {
      cursor: pointer;
      list-style: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-4);
      font-family: var(--font-heading);
      font-size: var(--text-md);
      color: var(--color-ink);
    }
    summary::-webkit-details-marker { display: none; }
    .marker {
      flex: none;
      width: 22px;
      height: 22px;
      display: grid;
      place-items: center;
      border: 1px solid var(--color-border);
      border-radius: 50%;
      font-size: 1rem;
      line-height: 1;
      transition: transform var(--transition);
    }
    details[open] .marker { transform: rotate(45deg); }
    .answer {
      padding-top: var(--space-3);
      color: var(--color-ink-soft);
      max-width: var(--measure);
    }
  `;

  template() {
    return `
      <details>
        <summary>
          <span class="question-text">${this.attr("question")}</span>
          <span class="marker" aria-hidden="true">+</span>
        </summary>
        <div class="answer"><slot></slot></div>
      </details>
    `;
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (name !== "question" || !this.shadowRoot.innerHTML) return;
    const el = this.$(".question-text");
    if (el) el.textContent = newValue ?? "";
  }
}

define("faq-item", FaqItem);
