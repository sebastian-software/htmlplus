// Generated from @naos-ui/runtime (Apache-2.0).
import { K } from "./naos-shadow.generated.js";
import { prepareShadow, lazySheet, reportElementError } from "./naos-shadow.generated.js";
function createStaticShadow(element, styles, delegatesFocus, mount, nodeCount, development) {
  const existing = element.shadowRoot;
  const root = existing ?? element.attachShadow({ mode: "open", delegatesFocus });
  let prepared = false;
  element[K] = {
    root,
    prepare() {
      if (prepared) return;
      if (styles) root.adoptedStyleSheets = [styles()];
      if (existing) {
        for (let i = 0; i < nodeCount; i++) {
          const marker = `[data-naos-node="node${i}"]`;
          if (root.querySelector(marker)) continue;
          if (development)
            throw new Error(
              `Naos hydration mismatch for <${element.localName}>: missing ${marker}.`
            );
          root.replaceChildren();
          mount();
          break;
        }
      } else {
        mount();
      }
      prepared = true;
    }
  };
  return root;
}
export {
  createStaticShadow,
  lazySheet,
  prepareShadow,
  reportElementError
};
