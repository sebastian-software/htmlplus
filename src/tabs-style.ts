import { theme, radius, surfaceShadow } from "./theme.js";
import { hostStyles } from "./styles.js";
import { inactiveSectionStyles } from "./sections.js";

export const tabsStyle = `
  ${hostStyles}
  :host { min-width: 0; }
  [part=root] { display: grid; gap: 1rem; min-width: 0; }
  [part=list] { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem; width: fit-content; max-width: 100%; min-height: var(--plus-control-height, 2.5rem); padding: .25rem; border-radius: ${radius("lg")}; background: ${theme("muted")}; box-shadow: ${surfaceShadow("inset")}; }
  [part~=tab] { display: inline-flex; align-items: center; justify-content: center; min-height: 2rem; min-width: 0; padding: .25rem .75rem; border: 1px solid transparent; border-radius: ${radius("sm")}; background: transparent; color: ${theme("foreground")}; font: inherit; font-weight: 500; overflow-wrap: anywhere; cursor: pointer; }
  [part~=tab][data-selected] { background: ${theme("background")}; color: ${theme("foreground")}; box-shadow: ${surfaceShadow("raised")}; }
  [part~=tab]:focus-visible, [part=panel]:focus-visible { outline: 2px solid ${theme("ring")}; outline-offset: 3px; }
  [part~=tab]:disabled { opacity: .5; cursor: not-allowed; }
  [part=panels], [part=panel] { min-width: 0; }
  [part=root][data-orientation=vertical] { grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); align-items: start; }
  [data-orientation=vertical][part=list] { flex-direction: column; align-items: stretch; width: 100%; }
  ${inactiveSectionStyles}
  ::slotted(section) { margin: 0; min-width: 0; }
  @media (forced-colors: active) { [part~=tab][data-selected] { border-color: Highlight; } }
`;
