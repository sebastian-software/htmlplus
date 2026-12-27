import { theme, radius, surfaceShadow } from "./theme.js";
import { hostStyles } from "./styles.js";

export const toggleStyle = `
  ${hostStyles}
  :host { position: relative; display: inline-flex; vertical-align: middle; }
  button { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: var(--plus-control-height, 2.5rem); padding: .5rem .75rem; border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; color: inherit; font: inherit; font-weight: 500; cursor: pointer; box-shadow: ${surfaceShadow("raised")}; }
  button:hover { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  button[data-pressed] { background: ${theme("primary")}; border-color: ${theme("primary")}; color: ${theme("primary-foreground")}; }
  button:active:not(:disabled) { box-shadow: ${surfaceShadow("pressed")}; }
  button:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  button:disabled { box-shadow: none; opacity: .5; cursor: not-allowed; }
  :host([data-touched]:invalid) button { border-color: ${theme("destructive")}; }
  ::slotted(svg) { width: 1rem; height: 1rem; flex: none; }
  @media (forced-colors: active) { button[data-pressed] { outline: 2px solid Highlight; } }
`;
