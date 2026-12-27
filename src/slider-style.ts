import { hostStyles } from "./styles.js";
import { numericAccent, theme, radius, surfaceShadow } from "./theme.js";

export const sliderStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [part=root] { display: grid; gap: .25rem; min-width: 0; }
  [part=value-text] { justify-self: end; color: ${theme("muted-foreground")}; font-size: .75rem; font-variant-numeric: tabular-nums; }
  [part=control] { position:relative; height: var(--plus-control-height, 2.5rem); min-width: 0; }
  [part=track] { width: 100%; height: .375rem; top: calc(50% - .1875rem); border-radius: ${radius("sm")}; background: ${theme("muted")}; box-shadow: ${surfaceShadow("inset")}; }
  [part=range] { height: 100%; border-radius: inherit; background: ${numericAccent()}; }
  [part~=thumb] { top: calc(50% - .75rem); width: 1.5rem; height: 1.5rem; border: 2px solid ${numericAccent()}; border-radius: 50%; background: ${theme("background")}; box-shadow: ${surfaceShadow("thumb")}; cursor: grab; touch-action: none; }
  [part~=thumb][data-dragging] { cursor: grabbing; }
  [part~=thumb]:focus-within { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  [data-disabled][part=root] { opacity: .5; }
  [data-disabled] [part~=thumb], [data-readonly] [part~=thumb] { cursor: default; }
  :host([data-touched]:invalid) [part=track] { outline: 1px solid ${theme("destructive")}; outline-offset: 2px; }
  [data-orientation=vertical][part=root] { width: fit-content; }
  [data-orientation=vertical][part=control] { position:relative; height: 12rem; width: 2.5rem; }
  [data-orientation=vertical][part=track] { top: 0; left: calc(50% - .1875rem); width: .375rem; height: 100%; }
  [data-orientation=vertical][part=range] { width: 100%; height: auto; }
  [data-orientation=vertical][part~=thumb] { top: auto; left: calc(50% - .75rem); }
  @media (forced-colors: active) { [part=track] { background: GrayText; } [part=range] { background: Highlight; } [part~=thumb] { border-color: Highlight; background: Canvas; } }
`;
