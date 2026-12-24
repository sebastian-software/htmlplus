import { hostStyles } from "./styles.js";
import { numericAccent, theme, radius, surfaceShadow } from "./theme.js";

export const ratingStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [part=root] { position: relative; display: flex; align-items: center; flex-wrap: wrap; gap: .5rem .75rem; }
  [part=control] { display: flex; flex-wrap: wrap; gap: .125rem; }
  [part~=item] { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 2.25rem; height: 2.25rem; padding: .375rem; border: 1px solid transparent; font: inherit; border-radius: ${radius("sm")}; background: transparent; color: ${theme("muted-foreground")}; cursor: pointer; }
  [part~=item]:has([data-filled]) { color: ${numericAccent()}; }
  [part~=icon] { display: block; width: 100%; height: 100%; fill: transparent; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; pointer-events: none; }
  [data-filled] [part~=icon] { fill: currentColor; }
  [part~=item]:focus-visible, [part=clear-button]:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=clear-button] { border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; color: ${theme("foreground")}; font: inherit; font-size: .75rem; line-height: 1rem; min-height: 2rem; padding: .375rem .5rem; cursor: pointer; box-shadow: ${surfaceShadow("raised")}; }
  [part=clear-button]:hover:not(:disabled) { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  [part=clear-button]:disabled { opacity: .5; cursor: default; }
  [part=value-text] { color: ${theme("muted-foreground")}; font-size: .75rem; font-variant-numeric: tabular-nums; }
  [data-disabled] [part=control] { opacity: .5; }
  [data-readonly] [part~=item], [data-disabled] [part~=item] { cursor: default; }
  :host([data-touched]:invalid) [part=control] { outline: 1px solid ${theme("destructive")}; outline-offset: 3px; border-radius: ${radius("md")}; }
  [part=label] { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (forced-colors: active) { [part~=item][data-checked] { outline: 2px solid Highlight; } [part~=item]:has([data-filled]) { color: Highlight; } }
`;
