import { theme } from "./theme.js";
/** Shared visual primitives; defaults stay inside each component's shadow root. */
export const hostStyles = `
  :host {
    display: block;
    color: ${theme("foreground")};
    font-family: var(--plus-font-family, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--plus-font-size, .875rem);
    font-weight: 400;
    line-height: var(--plus-line-height, 1.25rem);
    letter-spacing: normal;
  }
  *, *::before, *::after { box-sizing: border-box; }
  @media (forced-colors: active) { *, *::before, *::after { box-shadow: none !important; } }
`;
