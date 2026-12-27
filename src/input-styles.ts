import { theme, radius, surfaceShadow } from "./theme.js";
/** Separate from the host styles, so elements without a text editor do not ship these rules. */
export const inputStyles = `
  input {
    display: block;
    width: 100%;
    min-width: 0;
    height: var(--plus-control-height, 2.5rem);
    padding: .5rem .75rem;
    border: 1px solid ${theme("input")};
    border-radius: ${radius("md")};
    background: ${theme("background")};
    color: ${theme("foreground")};
    font: inherit;
    font-size: var(--plus-font-size, .875rem);
    line-height: var(--plus-line-height, 1.25rem);
    box-shadow: ${surfaceShadow("inset")};
    outline: none;
  }
  input::placeholder { color: ${theme("muted-foreground")}; opacity: 1; }
  input:focus { border-color: ${theme("ring")}; }
  input:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 2px; }
  input:disabled { opacity: .5; cursor: not-allowed; }
  :host([data-touched]:invalid) input { border-color: ${theme("destructive")}; }
`;
