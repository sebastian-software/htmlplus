import { theme, surfaceShadow } from "./theme.js";
import { hostStyles } from "./styles.js";

export const switchStyle = `
  ${hostStyles}
  :host { position: relative; display: inline-flex; vertical-align: middle; cursor: pointer; border-radius: 99px; outline: none; -webkit-tap-highlight-color: transparent; }
  [part=track] { display: flex; align-items: center; width: 2.625rem; height: 1.5rem; padding: .125rem; border: 1px solid ${theme("input")}; border-radius: 99px; background: ${theme("input")}; box-shadow: ${surfaceShadow("inset")}; transition: none; }
  [part=thumb] { display: block; flex: none; width: 1.125rem; height: 1.125rem; border-radius: 50%; background: ${theme("primary-foreground")}; box-shadow: ${surfaceShadow("thumb")}; transition: none; }
  :host(:state(checked)) [part=track] { border-color: ${theme("primary")}; background: ${theme("primary")}; }
  :host(:state(checked)) [part=thumb] { transform: translateX(calc(1.25rem - 2px)); }
  :host(:focus-visible) { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  :host(:disabled) { opacity: .5; cursor: not-allowed; }
  :host([data-touched]:invalid) [part=track] { border-color: ${theme("destructive")}; }
  @media (prefers-reduced-motion: no-preference) {
    [part=track] { transition: background .15s; }
    [part=thumb] { transition: transform .15s; }
  }
`;
