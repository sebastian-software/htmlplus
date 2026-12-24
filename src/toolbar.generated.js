// Generated from src/toolbar.wc.tsx by npm run compile:components (sha256: 84bbaeacd9d14f23398a7762386a9fdf743fc8787aeee1891952d8a5c1b1f652).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { toolbarStyle } from "./toolbar-style.js";
var __naosComponentStyles = __naosLazySheet([toolbarStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  hostId: false,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var ToolbarViewElement = class _ToolbarViewElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _ToolbarViewElement.#kernelSpec);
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
    const node0 = document.createElement("div");
    node0.setAttribute("part", "root");
    node0.setAttribute("role", "toolbar");
    const node1 = document.createElement("slot");
    node0.append(node1);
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
var stdin_default = ToolbarViewElement;
export {
  ToolbarViewElement as ToolbarView,
  stdin_default as default
};
