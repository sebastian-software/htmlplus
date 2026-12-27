import { hostStyles } from "./styles.js";
import { theme, radius, surfaceShadow } from "./theme.js";

export const choiceGroupStyle = `${hostStyles}
  [part=root] { position: relative; display: flex; flex-direction: column; gap: .5rem; }
  [part=root][data-orientation=horizontal] { flex-direction: row; flex-wrap: wrap; }
  [part~=option] { position: relative; display: flex; align-items: flex-start; gap: .625rem; padding: .375rem 0; cursor: pointer; }
  input { position:absolute; inset:0; width:100%; height:100%; opacity:0; margin:0; cursor:inherit; }
  [part=control] { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 1rem; height: 1rem; margin-top: .125rem; border: 1px solid ${theme("input")}; border-radius: 50%; background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; }
  [part=control][data-state=checked] { border-color: ${theme("primary")}; }
  [part=control][data-state=checked]::after { content: ""; width: .5rem; height: .5rem; border-radius: 50%; background: ${theme("primary")}; }
  input:focus-visible + [part=control], button:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  [part=label] { display: block; font-weight: 500; }
  [part=description] { display: block; color: ${theme("muted-foreground")}; font-size: .75rem; line-height: 1.125rem; }
  [part=description]:empty { display: none; }
  [part~=option][data-disabled] { opacity: .5; cursor: default; }
  button[part~=option] { align-items: center; justify-content: center; min-height: var(--plus-control-height, 2.5rem); padding: .5rem .75rem; border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; color: inherit; font: inherit; box-shadow: ${surfaceShadow("raised")}; }
  button:hover:not(:disabled) { background: ${theme("accent")}; color: ${theme("accent-foreground")}; }
  button[data-state=on] { background: ${theme("primary")}; border-color: ${theme("primary")}; color: ${theme("primary-foreground")}; }
  button:active:not(:disabled) { box-shadow: ${surfaceShadow("pressed")}; }
  button [part=description] { color: inherit; }
  :host([data-touched]:invalid) [part=control], :host([data-touched]:invalid) button { border-color: ${theme("destructive")}; }
  @media (forced-colors: active) { [part=control][data-state=checked]::after { background: Highlight; } button[data-state=on] { outline: 2px solid Highlight; } }
`;
