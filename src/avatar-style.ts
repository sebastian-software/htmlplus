import { theme } from "./theme.js";
import { hostStyles } from "./styles.js";

// A lazy image needs a layout box to start loading, so it is stacked over the fallback instead of using display: none.
export const avatarStyle = `
  ${hostStyles}
  :host { display: inline-block; flex: none; width: 2.5rem; height: 2.5rem; border-radius: 50%; vertical-align: middle; }
  [part=root] { display: grid; width: 100%; height: 100%; overflow: hidden; border-radius: inherit; background: ${theme("muted")}; }
  [part=root] > * { grid-area: 1 / 1; min-width: 0; min-height: 0; width: 100%; height: 100%; }
  [part=image] { display: block; object-fit: cover; }
  [part=image]:not([data-state=loaded]) { visibility: hidden; }
  [part=fallback] { display: flex; align-items: center; justify-content: center; color: ${theme("foreground")}; font-weight: 500; text-align: center; }
  [part=fallback][data-state=loaded] { visibility: hidden; }
  ::slotted(svg) { width: 60%; height: 60%; }
  @media (forced-colors: active) { [part=root] { border: 1px solid CanvasText; } }
`;
