import { theme } from "./theme.js";

export const intervalStyle = `
  [part=control] { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); gap: .5rem; align-items: end; }
  label { min-width: 0; display: grid; gap: .375rem; font-size: .75rem; line-height: 1rem; color: ${theme("muted-foreground")}; }
  [part=separator] { align-self: end; display: grid; place-items: center; height: var(--plus-control-height, 2.5rem); color: ${theme("muted-foreground")}; }
`;
