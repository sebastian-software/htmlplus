import { hostStyles } from "./styles.js";
import { theme, radius, surfaceShadow } from "./theme.js";

export const fileUploadStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [hidden] { display: none !important; }
  [part=root] { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: .5rem; min-width: 0; }
  [part=dropzone] { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .5rem .75rem; align-self: stretch; min-height: 6rem; padding: 1rem; border: 1px dashed ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; text-align: center; cursor: pointer; }
  [part=dropzone][data-dragging] { border-style: solid; border-color: ${theme("ring")}; background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  [part=message] { color: ${theme("muted-foreground")}; overflow-wrap: anywhere; }
  [data-dragging] [part=message] { color: inherit; }
  button { margin: 0; font: inherit; cursor: pointer; }
  button:disabled { cursor: default; }
  button:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  [part=trigger], [part=clear-button] { border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; color: ${theme("foreground")}; box-shadow: ${surfaceShadow("raised")}; }
  [part=trigger] { min-height: 2.25rem; padding: .375rem .75rem; font-weight: 500; }
  [part=clear-button] { min-height: 2rem; padding: .375rem .5rem; font-size: .75rem; line-height: 1rem; }
  :is([part=trigger], [part=clear-button], [part=remove-button]):hover:not(:disabled) { background-color: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  [part=list] { display: grid; gap: .375rem; align-self: stretch; min-width: 0; margin: 0; padding: 0; list-style: none; }
  [part=item] { display: flex; align-items: center; gap: .75rem; min-width: 0; padding: .25rem .25rem .25rem .75rem; border: 1px solid ${theme("border")}; border-radius: ${radius("md")}; }
  [part=item-name] { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  [part=item-size] { flex: none; color: ${theme("muted-foreground")}; font-size: .75rem; font-variant-numeric: tabular-nums; }
  [part=remove-button] { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 2rem; height: 2rem; padding: .5rem; border: 0; border-radius: ${radius("sm")}; background: transparent; color: inherit; }
  [part=remove-icon] { display: block; width: 100%; height: 100%; pointer-events: none; }
  [part=status] { font-size: .75rem; line-height: 1.125rem; }
  [part=rejection] { display: block; color: ${theme("destructive")}; overflow-wrap: anywhere; }
  [part=label], .announcement { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  :host(:disabled) [part=root] { opacity: .5; }
  :host(:disabled) [part=dropzone] { cursor: default; }
  :host([data-touched]:invalid) [part=dropzone] { border-color: ${theme("destructive")}; }
  @media (forced-colors: active) { [part=dropzone][data-dragging] { border: 2px solid Highlight; } }
`;
