export const sharedStyles = `
  :host { display: block; }
  :host([hidden]) { display: none; }

  * { box-sizing: border-box; }

  h2, h3, h4 {
    font-family: var(--font-heading);
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.015em;
    margin: 0 0 var(--space-3);
  }

  p { margin: 0 0 var(--space-3); line-height: 1.65; }

  a {
    color: var(--color-accent);
    text-underline-offset: 3px;
    transition: color var(--transition);
  }
  a:hover { color: var(--color-accent-dark); }

  :focus-visible {
    outline: 3px solid var(--color-support);
    outline-offset: 3px;
    border-radius: var(--radius-sm);
  }

  .button {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: 0.8rem 1.5rem;
    border: 1px solid transparent;
    border-radius: 999px;
    font-family: var(--font-body);
    font-size: var(--text-sm);
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: background var(--transition), color var(--transition),
                border-color var(--transition), transform var(--transition);
  }
  .button:hover { transform: translateY(-1px); }
  .button--primary { background: var(--color-accent); color: #fff; }
  .button--primary:hover { background: var(--color-accent-dark); }
`;
