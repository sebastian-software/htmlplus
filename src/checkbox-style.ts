import { hostStyles } from "./styles.js";
import { theme, radius, surfaceShadow } from "./theme.js";

export const checkboxStyle = `${hostStyles}
  :host { display: inline-flex; vertical-align: middle; }
  [part=root] { position: relative; display: inline-flex; align-items: center; gap: .5rem; min-height: 1.5rem; cursor: pointer; }
  [part=control] { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 1rem; height: 1rem; border: 1px solid ${theme("input")}; border-radius: calc(${radius("sm")} / 2); background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; }
  [part=control]:not([data-state=unchecked]) { background: ${theme("primary")}; border-color: ${theme("primary")}; color: ${theme("primary-foreground")}; box-shadow: none; }
  [part=indicator] { width: .75rem; height: .75rem; fill: none; stroke: currentColor; stroke-width: 2; }
  input:focus-visible + [part=control] { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  [part=root][data-disabled] { opacity: .5; cursor: default; }
  :host([data-touched]:invalid) [part=control] { border-color: ${theme("destructive")}; }
  [part=label] { cursor: inherit; }
  @media (forced-colors: active) { [part=control]:not([data-state=unchecked]) { background: Highlight; color: HighlightText; border-color: Highlight; } }
`;
