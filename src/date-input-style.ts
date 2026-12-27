import { theme, radius, surfaceShadow } from "./theme.js";
import { hostStyles } from "./styles.js";

export const dateInputStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  :host([hidden]) { display: none; }
  [part=control] { display: flex; align-items: center; min-height: var(--plus-control-height, 2.5rem); padding: .25rem .625rem; border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; cursor: text; }
  [part=control]:focus-within { border-color: ${theme("ring")}; outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=control][data-disabled] { opacity: .5; cursor: not-allowed; }
  :host([data-touched]:invalid) [part=control] { border-color: ${theme("destructive")}; }
  [part=segments] { display: flex; align-items: center; min-width: 0; font-variant-numeric: tabular-nums; }
  [part=literal] { white-space: pre; color: ${theme("muted-foreground")}; }
  /* The hidden copy sizes each editor to its text, so proportional fonts leave no loose gaps. */
  .segment { position: relative; padding: .125rem; }
  .segment::after { content: attr(data-text); visibility: hidden; white-space: pre; }
  input { position: absolute; inset: 0; width: 100%; margin: 0; padding: 0; border: 0; border-radius: ${radius("sm")}; outline: none; background: transparent; color: inherit; font: inherit; font-variant-numeric: inherit; letter-spacing: inherit; text-align: center; cursor: inherit; }
  input::placeholder { color: ${theme("muted-foreground")}; opacity: 1; }
  input:focus { background: ${theme("primary")}; color: ${theme("primary-foreground")}; caret-color: transparent; }
  input:focus::placeholder { color: inherit; }
  input::selection { background: transparent; color: inherit; }
  @media (forced-colors: active) { input:focus { outline: 2px solid Highlight; } }
`;
