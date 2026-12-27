import { hostStyles } from "./styles.js";
import { inputStyles } from "./input-styles.js";
import { theme, radius } from "./theme.js";

export const editableStyle = `
  ${hostStyles}
  ${inputStyles}
  :host { min-width: 0; }
  [hidden] { display: none !important; }
  [part=control] { position: relative; }
  [part=control], [part=actions] { display: flex; align-items: center; gap: .25rem; min-width: 0; }
  input { flex: 1; width: 0; }
  button { margin: 0; border: 1px solid transparent; border-radius: ${radius("md")}; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  button:hover:not(:disabled, [aria-disabled=true]) { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  button:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  button:disabled { opacity: .5; }
  button:is(:disabled, [aria-disabled=true]) { cursor: default; }
  /* The preview keeps the editor's box, so switching does not move the page. */
  [part=preview] { display: flex; align-items: center; gap: .5rem; flex: 1; min-width: 0; min-height: var(--plus-control-height, 2.5rem); padding: .5rem .75rem; text-align: start; touch-action: manipulation; }
  [part=preview-text] { min-width: 0; overflow-wrap: anywhere; }
  [data-empty] [part=preview-text] { color: ${theme("muted-foreground")}; }
  [part=actions] { flex: none; }
  [part=save-button], [part=cancel-button] { display: inline-flex; align-items: center; justify-content: center; width: 2rem; height: 2rem; padding: .375rem; border-radius: ${radius("sm")}; color: ${theme("muted-foreground")}; }
  svg { display: block; width: 1rem; height: 1rem; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
  [part=edit-icon] { width: .875rem; height: .875rem; color: ${theme("muted-foreground")}; }
  button:is(:disabled, [aria-disabled=true]) [part=edit-icon] { display: none; }
  :host([data-touched]:invalid) [part=preview] { border-color: ${theme("destructive")}; }
`;
