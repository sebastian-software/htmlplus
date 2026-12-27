import { hostStyles } from "./styles.js";
import { numericAccent, theme, radius, surfaceShadow } from "./theme.js";

export const progressStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [part=root] { display: grid; gap: .25rem; min-width: 0; }
  [part=value-text] { justify-self: end; color: ${theme("muted-foreground")}; font-size: .75rem; font-variant-numeric: tabular-nums; }
  [part=value-text][hidden] { display: none; }
  [part=track] { position: relative; overflow: hidden; width: 100%; height: .5rem; border-radius: ${radius("sm")}; background: ${theme("muted")}; box-shadow: ${surfaceShadow("inset")}; }
  [part=range] { position: absolute; inset-block: 0; inset-inline-start: 0; width: var(--_hp-progress); border-radius: inherit; background: ${numericAccent()}; transition: none; }
  [part=range][data-state=indeterminate] { width: 100%; opacity: .5; }
  @keyframes hp-progress { from { inset-inline-start: -40%; } to { inset-inline-start: 100%; } }
  :host([orientation=vertical]) { width: fit-content; }
  [data-orientation=vertical][part=root] { justify-items: center; }
  [data-orientation=vertical][part=value-text] { justify-self: center; }
  [data-orientation=vertical][part=track] { width: .5rem; height: 12rem; }
  [data-orientation=vertical][part=range] { inset: auto 0 0; width: auto; height: var(--_hp-progress); }
  [data-orientation=vertical][part=range][data-state=indeterminate] { height: 100%; }
  @keyframes hp-progress-vertical { from { inset-block-end: -40%; } to { inset-block-end: 100%; } }
  @media (prefers-reduced-motion: no-preference) {
    [part=range] { transition: width .2s, height .2s; }
    [part=range][data-state=indeterminate] { width: 40%; opacity: 1; animation: hp-progress 1.4s ease-in-out infinite; }
    [data-orientation=vertical][part=range][data-state=indeterminate] { width: auto; height: 40%; animation-name: hp-progress-vertical; }
  }
  @media (forced-colors: active) { [part=track] { outline: 1px solid CanvasText; } [part=range] { background: Highlight; forced-color-adjust: none; } }
`;
