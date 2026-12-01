// Generated from src/field.wc.tsx by npm run compile:components (sha256: 775335502ee8b9252c40d5ecc6ca62f7e4d27c661decf1de5c3aa8d2aa6ead75).
import { createStaticShadow as __naosCreateStaticShadow, prepareShadow as __naosPrepareShadow, lazySheet as __naosLazySheet } from "./naos-static-shadow.generated.js";
import { fieldStyle } from "./field-style.js";
var __naosComponentStyles = __naosLazySheet([fieldStyle]);
var FieldElement = class extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  constructor() {
    super();
    this.#root = __naosCreateStaticShadow(this, __naosComponentStyles, false, () => this.#mount(), 1, import.meta.env?.DEV ?? true);
  }
  connectedCallback() {
    __naosPrepareShadow(this);
  }
  disconnectedCallback() {
  }
  #mount() {
    const node0 = document.createElement("slot");
    this.#root.append(node0);
  }
};
var stdin_default = FieldElement;
export {
  FieldElement as Field,
  stdin_default as default
};
