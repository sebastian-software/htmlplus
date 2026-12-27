import { anchoredPopupStyles } from "./interaction.js";
import { hostStyles } from "./styles.js";
import { theme, radius, surfaceShadow } from "./theme.js";

export const calendarStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [hidden] { display: none !important; }
  button, input { font: inherit; color: inherit; }
  button { border: 1px solid transparent; background: transparent; cursor: pointer; }
  [part=control] { display: flex; align-items: center; min-height: var(--plus-control-height, 2.5rem); border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; }
  [part~=input] { flex: 1; min-width: 0; width: 100%; height: calc(var(--plus-control-height, 2.5rem) - 2px); padding: .5rem .75rem; border: 0; border-radius: inherit; outline: none; background: transparent; font-variant-numeric: tabular-nums; }
  input::placeholder { color: ${theme("muted-foreground")}; opacity: 1; }
  [part=trigger], [part=clear-button], [part=prev-button], [part=next-button] { display: inline-flex; flex: 0 0 auto; align-items: center; justify-content: center; width: 2rem; height: 2rem; padding: .375rem; border-radius: ${radius("sm")}; }
  [part=trigger], [part=clear-button] { margin-inline-end: .1875rem; color: ${theme("muted-foreground")}; }
  svg { display: block; width: 1rem; height: 1rem; flex: 0 0 auto; }
  :host(:dir(rtl)) [part=prev-button] svg, :host(:dir(rtl)) [part=next-button] svg { transform: rotate(180deg); }
  button:hover:not(:disabled):not([data-disabled]) { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  button:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=control]:focus-within { border-color: ${theme("ring")}; }
  [part=control]:has(input:focus-visible, [part=trigger]:focus-visible) { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=trigger]:focus-visible { outline: none; }
  [part=control][data-disabled] { opacity: .5; }
  button:disabled { cursor: not-allowed; }
  :host([data-touched]:invalid) [part=control] { border-color: ${theme("destructive")}; }
${anchoredPopupStyles}
  [part=positioner] { padding: 0; border: 0; max-width: calc(100vw - 1rem); overflow: visible; background: transparent; color: inherit; }
  [part=content] { width: min(20rem, calc(100vw - 1rem)); padding: .75rem; overflow: auto; overscroll-behavior: contain; border: 1px solid ${theme("border")}; border-radius: ${radius("lg")}; background: ${theme("popover")}; color: ${theme("popover-foreground")}; box-shadow: ${surfaceShadow("popover")}; outline: none; }
  [part=navigation] { display: grid; grid-template-columns: 2rem minmax(0, 1fr) 2rem; align-items: center; gap: .25rem; margin-bottom: .5rem; }
  [part=view-button] { min-width: 0; min-height: 2rem; padding: .25rem; border-radius: ${radius("sm")}; font-weight: 500; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  [part=grid] { width: 100%; border-collapse: separate; border-spacing: .125rem; table-layout: fixed; }
  [part=weekday] { height: 2rem; padding: 0; color: ${theme("muted-foreground")}; font-weight: 400; font-size: .8125rem; text-align: center; }
  td { padding: 0; text-align: center; }
  [part~=day], [part~=month], [part~=year] { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 2.25rem; padding: .25rem; border-radius: ${radius("sm")}; font-variant-numeric: tabular-nums; }
  [data-outside-range] { color: ${theme("muted-foreground")}; }
  [part=content] [data-disabled] { opacity: .4; cursor: default; }
  [part~=today]:not([data-selected]) { border-color: ${theme("input")}; background: ${theme("muted")}; }
  [part~=selected-day], [part~=month][data-selected], [part~=year][data-selected] { background: ${theme("primary")}; color: ${theme("primary-foreground")}; }
  [part~=selected-day]:hover:not([data-disabled]) { background: ${theme("primary")}; color: ${theme("primary-foreground")}; }
  @media (forced-colors: active) { [data-selected] { outline: 1px solid Highlight; outline-offset: -1px; } }
`;

export const dateRangeStyle = `
      [part=control] { min-height: 3.5rem; }
      [part=start-field], [part=end-field] { flex: 1; min-width: 0; }
      [part=start-field] { border-inline-end: 1px solid ${theme("input")}; }
      [part=start-label], [part=end-label] { display: block; padding: .375rem .75rem 0; font-size: .75rem; line-height: 1rem; color: ${theme("muted-foreground")}; }
      [part~=input] { display: block; height: 2rem; padding: .125rem .75rem .375rem; }
      [part~=in-range]:not([data-selected]) { background: ${theme("accent")}; color: ${theme("accent-foreground")}; border-radius: 0; }
      [part~=preview-day]:not([data-selected]) { outline: 1px dashed ${theme("ring")}; outline-offset: -2px; }
      @media (forced-colors: active) { [part~=in-range] { outline: 1px solid Highlight; outline-offset: -2px; } }
    `;
