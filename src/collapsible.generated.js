// Generated from src/collapsible.wc.tsx by npm run compile:components (sha256: f48d181e521f4c01b7dfc976ff14ae1dc16e80f74aa1aaa13bbf6669ea0bf083).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, createTemplate as __naosCreateTemplate, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { collapsibleStyle } from "./collapsible-style.js";
var __naosComponentStyles = __naosLazySheet([collapsibleStyle]);
var __naosStatic0;
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  hostId: false,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var CollapsibleViewElement = class _CollapsibleViewElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _CollapsibleViewElement.#kernelSpec);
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
    this.#root.append((__naosStatic0 ??= __naosCreateTemplate`<div part="root"><button type="button" part="trigger" aria-controls="content"><span part="label"><slot name="trigger"></slot></span></button><div part="content" id="content"><slot></slot></div></div>`).content.cloneNode(true));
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
var stdin_default = CollapsibleViewElement;
export {
  CollapsibleViewElement as CollapsibleView,
  stdin_default as default
};
