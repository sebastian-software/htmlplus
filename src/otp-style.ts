import { theme, radius, surfaceShadow } from "./theme.js";

export const otpStyle = `
  [part=control] { position: relative; width: min(100%, calc(var(--_hp-otp-count) * var(--plus-otp-slot-size, 2.5rem) + (var(--_hp-otp-count) - 1) * var(--plus-otp-gap, .5rem))); overflow: clip; direction: ltr; }
  [part=slots] { display: grid; grid-template-columns: repeat(var(--_hp-otp-count), minmax(0, 1fr)); gap: var(--plus-otp-gap, .5rem); }
  [part~=slot] { position: relative; display: block; height: var(--plus-control-height, 2.5rem); border: 1px solid ${theme("input")}; border-radius: ${radius("md")}; background: ${theme("background")}; box-shadow: ${surfaceShadow("inset")}; }
  [part~=active-slot] { border-color: ${theme("ring")}; outline: 2px solid ${theme("ring")}; outline-offset: -2px; }
  [part~=selected-slot] { background: color-mix(in srgb, ${theme("ring")} 18%, ${theme("background")}); }
  [part~=active-slot]::after { content: ""; position: absolute; width: 1.5px; height: 1.25rem; background: ${theme("foreground")}; left: 50%; top: 50%; transform: translate(-50%, -50%); animation: hp-otp-caret 1.1s step-end infinite; }
  [part~=active-slot][data-filled]::after { left: calc(50% - .4em); }
  [part~=active-slot][data-end]::after { left: calc(50% + .4em); }
  [part=control] input { position: absolute; inset: 0 auto auto 0; width: calc(100% + 2 * var(--_hp-otp-cell, 2.5rem)); max-width: none; height: 100%; margin: 0; padding: 0 0 0 max(0px, calc((var(--_hp-otp-cell, 2.5rem) - 1ch) / 2)); border: 0; border-radius: 0; background: transparent; box-shadow: none; outline: none; font-family: ui-monospace, monospace; font-size: var(--plus-otp-font-size, 1.25rem); font-variant-numeric: tabular-nums; line-height: var(--plus-control-height, 2.5rem); letter-spacing: calc(var(--_hp-otp-pitch, 3rem) - 1ch); caret-color: transparent; text-align: start; direction: ltr; }
  [part=control] input::selection { color: ${theme("foreground")}; background: transparent; }
  [part=control] input:disabled { opacity: 1; }
  :host(:disabled) [part=control] { opacity: .5; }
  :host([data-touched]:invalid) [part~=slot] { border-color: ${theme("destructive")}; }
  [part=control][data-overflow] input { width: 100%; padding-inline: .75rem; letter-spacing: normal; caret-color: ${theme("foreground")}; }
  [part=control][data-overflow] [part=slots] { visibility: hidden; }
  [part=control][data-overflow] { border: 1px solid ${theme("destructive")}; border-radius: ${radius("md")}; background: ${theme("background")}; }
  @keyframes hp-otp-caret { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { [part~=active-slot]::after { animation: none; } }
  @media (forced-colors: active) { [part~=slot] { border-color: CanvasText; } [part~=active-slot] { outline-color: Highlight; } [part~=active-slot]::after { background: CanvasText; } [part~=selected-slot] { outline: 2px solid Highlight; outline-offset: -2px; } }
`;
