import { anchoredPopupStyles } from "./interaction.js";
import { hostStyles } from "./styles.js";
import { radius, theme, surfaceShadow } from "./theme.js";

export const choiceStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [hidden] { display: none !important; }
  [part=root] { position: relative; }
  [data-validation-anchor] { position: absolute; inset: 0; outline: none; pointer-events: none; }
  button, input { font: inherit; color: inherit; }
  button { cursor: pointer; }
  [part=control] { display: flex; align-items: center; min-height: var(--hp-control-height, 2.5rem); border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; }
  :host(hplus-select) [part=control] { box-shadow: ${surfaceShadow("raised")}; }
  [part=control]:focus-within { border-color: ${theme("ring")}; }
  [part=trigger], [part=input] { min-width: 0; border: 0; border-radius: inherit; background: transparent; outline: none; }
  [part=trigger] { display: flex; align-items: center; gap: .5rem; justify-content: space-between; flex: 1; min-height: calc(var(--hp-control-height, 2.5rem) - 2px); padding: .5rem .75rem; text-align: start; }
  [part=value-text] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part=trigger][data-placeholder-shown] [part=value-text], input::placeholder { color: ${theme("muted-foreground")}; opacity: 1; }
  [part=input] { flex: 1; width: 100%; height: calc(var(--hp-control-height, 2.5rem) - 2px); padding: .5rem .75rem; }
  [part=trigger].input-trigger, [part=clear-button] { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 2rem; height: 2rem; min-height: 0; padding: .375rem; margin-inline-end: .1875rem; border: 1px solid transparent; border-radius: ${radius("sm")}; background: transparent; color: ${theme("muted-foreground")}; }
  [part=trigger].input-trigger:hover, [part=clear-button]:hover { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  button:focus-visible, input:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=control]:has([part=input]:focus-visible, [part=trigger]:focus-visible) { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=input]:focus-visible, [part=trigger]:focus-visible { outline: none; }
  svg { display: block; flex: 0 0 auto; width: 1rem; height: 1rem; }
  [part=control] > [part=value-text] { flex: 0 1 auto; max-width: 50%; padding-inline-start: .75rem; }
  [part=indicator] { color: ${theme("muted-foreground")}; }
  [part=control][data-disabled] { opacity: .5; cursor: not-allowed; }
  button:disabled { cursor: not-allowed; }
  :host([data-touched]:invalid) [part=control] { border-color: ${theme("destructive")}; }
${anchoredPopupStyles}
  [part=positioner] { width: anchor-size(width); padding: 0; border: 0; overflow: visible; background: transparent; color: inherit; max-width: calc(100vw - 1rem); }
  [part=content] { width: 100%; min-width: 0; max-height: 18rem; margin: 0; padding: .25rem; overflow: auto; overscroll-behavior: contain; list-style: none; outline: none; border: 1px solid ${theme("border")}; border-radius: ${radius("md")}; background: ${theme("popover")}; color: ${theme("popover-foreground")}; box-shadow: ${surfaceShadow("popover")}; }
  [part~=option] { display: flex; align-items: center; gap: .5rem; min-height: 2.25rem; padding: .5rem .625rem; border-radius: ${radius("sm")}; cursor: default; overflow-wrap: anywhere; }
  [part~=option][data-highlighted] { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  [part~=option][data-disabled] { opacity: .5; }
  [part~=option] > span { flex: 1; min-width: 0; }
  [part=option-label], [part=option-description] { display: block; }
  [part=option-description] { color: ${theme("muted-foreground")}; font-size: .75rem; line-height: 1.125rem; }
  [part=option-description]:empty { display: none; }
  [part~=option][data-highlighted] [part=option-description] { color: inherit; }
  [part=option-indicator] { visibility: hidden; }
  [part~=selected-option] [part=option-indicator] { visibility: visible; }
  [data-live-announcer] { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  [part=empty], [part=loading] { padding: .75rem; color: ${theme("muted-foreground")}; }
  :host(hplus-listbox) [part=content] { background: ${theme("background")}; color: inherit; border-color: ${theme("input")}; box-shadow: ${surfaceShadow("inset")}; overscroll-behavior: auto; }
  [part=content]:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=content][data-disabled] { opacity: .5; }
  [part=content][aria-orientation=horizontal] { overflow: auto hidden; }
  [aria-orientation=horizontal] > [data-options] { display: flex; width: max-content; }
  [aria-orientation=horizontal] [part~=option] { flex: none; }
  /* The highlight follows focus and the pointer. A list without either shows only its selection. */
  :host(hplus-listbox) [part=content]:not(:focus, :hover) [part~=option][data-highlighted] { background: none; color: inherit; }
  :host([data-touched]:invalid) [part=root] > [part=content] { border-color: ${theme("destructive")}; }
  @media (forced-colors: active) { [part~=selected-option] { outline: 1px solid Highlight; outline-offset: -1px; } [part~=option][data-highlighted] { background: Highlight; color: HighlightText; } }
`;
