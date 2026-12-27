import { theme, radius } from "./theme.js";
import { hostStyles } from "./styles.js";
import { inactiveSectionStyles } from "./sections.js";

export const accordionStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [part=item] { border-bottom: 1px solid ${theme("border")}; }
  [part=heading] { margin: 0; font: inherit; }
  [part=trigger] { display: flex; align-items: center; justify-content: space-between; gap: 1rem; width: 100%; min-height: 3rem; padding: .875rem 0; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 500; text-align: start; cursor: pointer; }
  [part=trigger]:hover [part=label] { text-decoration: underline; text-underline-offset: .25rem; }
  [part=trigger]:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 3px; border-radius: ${radius("sm")}; }
  [part=trigger]:disabled { opacity: .5; cursor: not-allowed; }
  [part=label] { min-width: 0; overflow-wrap: anywhere; }
  [part=indicator] { width: 1rem; height: 1rem; flex: none; transition: none; }
  [aria-expanded=true] [part=indicator] { transform: rotate(180deg); }
  [part=content] { padding-bottom: 1rem; }
  ${inactiveSectionStyles}
  ::slotted(section) { margin: 0; min-width: 0; }
  @media (prefers-reduced-motion: no-preference) { [part=indicator] { transition: transform .15s; } }
`;
