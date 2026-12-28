import { theme, radius } from "./theme.js";
import { hostStyles } from "./styles.js";

export const dividerSpace = ".25rem";

export const toolbarStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  :host([hidden]) { display: none; }
  [part=root] { display: flex; flex-wrap: wrap; align-items: center; gap: var(--plus-toolbar-gap, .25rem); width: fit-content; max-width: 100%; padding: .25rem; border: 1px solid ${theme("border")}; border-radius: ${radius("lg")}; background: ${theme("background")}; }
  [part=root][aria-orientation=vertical] { flex-flow: column nowrap; align-items: stretch; }
  [part=root][inert] { opacity: .5; }
  ::slotted(hr) { align-self: stretch; flex: none; inline-size: 1px; block-size: auto; margin: 0 ${dividerSpace}; border: 0; background: ${theme("border")}; }
  :host([orientation=vertical]) ::slotted(hr) { inline-size: auto; block-size: 1px; margin: ${dividerSpace} 0; }
`;
