import { theme, radius, surfaceShadow } from "./theme.js";
import { atomIconSize } from "./atom-style.js";
import { dividerSpace } from "./toolbar-style.js";
import { nativeFieldStyles } from "./native-field-styles.js";

/** Squares the corners between neighbors and overlaps their borders. A toggle's button sits behind its part. */
function joinedButtons(orientation: string, axis: "inline" | "block", trailing: string[], leading: string[]): string {
  const group = `.hp-button-group${orientation}`;
  const square = (corners: string[]) => corners.map((corner) => `border-${corner}-radius: 0;`).join(" ");
  return `  ${group} > .hp-button:not(:last-child), ${group} > hplus-toggle:not(:last-child)::part(button) { ${square(trailing)} }
  ${group} > .hp-button:not(:first-child), ${group} > hplus-toggle:not(:first-child)::part(button) { ${square(leading)} }
  ${group} > :is(.hp-button, hplus-toggle):not(:first-child) { margin-${axis}-start: -1px; }
  ${group} > .hp-button:is(:not([data-variant]), [data-variant=destructive]):not(:first-child) { border-${axis}-start-color: color-mix(in srgb, currentColor 35%, transparent); }`;
}

/** Optional styling for native elements; browser semantics remain intact. */
export const nativeStyles = `
@layer hp-native {
  hplus-field { display: block; min-width: 0; }
  hplus-field[hidden] { display: none; }
  ${nativeFieldStyles(false)}
  /* Document resets outrank ::slotted(). Restore only the affected slot geometry. */
  :where(hplus-toolbar:defined) > hr { margin: 0 ${dividerSpace}; }
  :where(hplus-toolbar:defined[orientation=vertical]) > hr { margin: ${dividerSpace} 0; }
  :where(hplus-atom:defined) > img[slot=icon] { block-size: ${atomIconSize}; }
  .hp-button {
    box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
    min-height: var(--plus-control-height, 2.5rem); padding: .5rem .75rem;
    border: 1px solid transparent; border-radius: ${radius("md")};
    background: ${theme("primary")}; color: ${theme("primary-foreground")};
    font-family: var(--plus-font-family, ui-sans-serif, system-ui, sans-serif); font-size: var(--plus-font-size, .875rem);
    line-height: var(--plus-line-height, 1.25rem); font-weight: 500; text-decoration: none; cursor: pointer;
    box-shadow: ${surfaceShadow("raised")};
  }
  .hp-button[data-variant=secondary] { background: ${theme("secondary")}; color: ${theme("secondary-foreground")}; border-color: ${theme("input")}; }
  .hp-button[data-variant=outline] { background: ${theme("background")}; color: ${theme("foreground")}; border-color: ${theme("input")}; }
  .hp-button[data-variant=ghost] { background: transparent; color: ${theme("foreground")}; box-shadow: none; }
  .hp-button[data-variant=destructive] { background: light-dark(${theme("destructive")}, color-mix(in srgb, ${theme("destructive")} 70%, #000)); color: white; }
  .hp-button:hover:not(:disabled):not([aria-disabled=true]) { filter: brightness(.94); text-decoration: none; }
  .hp-button[data-variant=ghost]:hover:not(:disabled) { background: ${theme("accent")}; color: ${theme("accent-foreground")}; filter: none; }
  .hp-button:active:not(:disabled) { box-shadow: ${surfaceShadow("pressed")}; }
  .hp-button:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  .hp-button:disabled { opacity: .5; cursor: default; box-shadow: none; }
  .hp-button[data-size=sm] { min-height: 2rem; padding: .25rem .625rem; }
  .hp-button[data-size=lg] { min-height: 3rem; padding: .75rem 1rem; }
  .hp-button[data-size=icon] { width: var(--plus-control-height, 2.5rem); padding: .5rem; }
  .hp-button svg { width: 1rem; height: 1rem; flex: none; }
  .hp-button[aria-busy=true]::before { content: ""; width: .875rem; height: .875rem; flex: none; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; }
  .hp-button-group { display: inline-flex; isolation: isolate; vertical-align: middle; }
  .hp-button-group[data-orientation=vertical] { flex-direction: column; }
  .hp-button-group > :is(.hp-button, hplus-toggle) { position: relative; }
  .hp-button-group > hplus-toggle::part(button) { flex: 1; }
  .hp-button-group > hplus-toggle:state(pressed), .hp-button-group > :is(.hp-button, hplus-toggle):hover { z-index: 1; }
  .hp-button-group > .hp-button:focus-visible, .hp-button-group > hplus-toggle:focus-within { z-index: 2; }
${joinedButtons(":not([data-orientation=vertical])", "inline", ["start-end", "end-end"], ["start-start", "end-start"])}
${joinedButtons("[data-orientation=vertical]", "block", ["end-start", "end-end"], ["start-start", "start-end"])}
  @keyframes hp-spin { to { transform: rotate(1turn); } }
  @media (prefers-reduced-motion: no-preference) { .hp-button[aria-busy=true]::before { animation: hp-spin .8s linear infinite; } }
  @media (forced-colors: active) { .hp-button { box-shadow: none; border: 1px solid ButtonText; } .hp-button:disabled { color: GrayText; border-color: GrayText; } }
}
`;
