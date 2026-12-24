// Generated from src/atom.wc.tsx by npm run compile:components (sha256: ab868bba9bd6249d6a433483dfc71a89c6ca4e208ce9a607b8ad5975b3922441).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, createTemplate as __naosCreateTemplate, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { atomStyle } from "./atom-style.js";
var __naosComponentStyles = __naosLazySheet([atomStyle]);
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
var AtomViewElement = class _AtomViewElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _AtomViewElement.#kernelSpec);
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
    this.#root.append((__naosStatic0 ??= __naosCreateTemplate`<span part="root"><span part="icon"><slot name="icon"></slot></span><span part="label"><slot></slot><span data-label=""></span></span></span>`).content.cloneNode(true));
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
var stdin_default = AtomViewElement;
export {
  AtomViewElement as AtomView,
  stdin_default as default
};
