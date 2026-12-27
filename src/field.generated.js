// Generated from src/field.wc.tsx by npm run compile:components (sha256: 5a829eecd33a18bb17740d8dcea6f49618f863a67329278acc40322182a6af3d).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { fieldStyle } from "./field-style.js";
var __naosComponentStyles = __naosLazySheet([fieldStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  hostId: false,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var FieldElement = class _FieldElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _FieldElement.#kernelSpec);
    this.#root = kernel.root;
    this[__naosKernel] = kernel;
  }
  connectedCallback() {
    __naosConnect(this[__naosKernel]);
  }
  disconnectedCallback() {
    __naosDisconnect(this[__naosKernel]);
  }
  connectedMoveCallback() {
    __naosConnectedMove(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("slot");
    this.#root.append(node0);
  }
  #hydrate() {
    try {
    } catch {
      this.#remount();
    }
  }
  #remount() {
    this.#root.replaceChildren();
    this.#mount();
  }
};
var stdin_default = FieldElement;
export {
  FieldElement as Field,
  stdin_default as default
};
