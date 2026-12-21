// CSS que todo componente com shadow DOM recebe.
// O CSS da página não entra no shadow DOM, então o básico é repetido aqui.
// ":host" é a própria tag do componente vista de dentro (ex.: <faq-item>).
export const sharedStyles = `
  :host { display: block; }
  :host([hidden]) { display: none; }

  * { box-sizing: border-box; }

  p { margin: 0 0 var(--space-3); line-height: 1.65; }

  :focus-visible {
    outline: 3px solid var(--color-support);
    outline-offset: 3px;
    border-radius: var(--radius-sm);
  }
`;
