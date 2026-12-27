import { theme, radius } from "./theme.js";
import { hostStyles } from "./styles.js";
import { inactiveSectionStyles } from "./sections.js";

export const collapsibleStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [part=trigger] { display: flex; align-items: center; justify-content: space-between; gap: 1rem; width: 100%; min-height: var(--plus-control-height, 2.5rem); padding: .5rem 0; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 500; text-align: start; cursor: pointer; }
  [part=trigger]:hover:not(:disabled) [part=label] { text-decoration: underline; text-underline-offset: .25rem; }
  [part=trigger]:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 3px; border-radius: ${radius("sm")}; }
  [part=trigger]:disabled { opacity: .5; cursor: not-allowed; }
  [part=label] { min-width: 0; overflow-wrap: anywhere; }
  [part=indicator] { width: 1rem; height: 1rem; flex: none; transition: none; }
  [part=indicator][data-state=open] { transform: rotate(180deg); }
  [part=content] { padding-block: .25rem .5rem; }
  ${inactiveSectionStyles}
  @media (prefers-reduced-motion: no-preference) { [part=indicator] { transition: transform .15s; } }
`;
