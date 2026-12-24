// Generated from src/accordion.wc.tsx by npm run compile:components (sha256: 9c1e4f31acc149c1a15adaeac7451daee9861da7a44d33d4039588de01e8da78).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, createTemplate as __naosCreateTemplate, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { accordionStyle } from "./accordion-style.js";
var __naosComponentStyles = __naosLazySheet([accordionStyle]);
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
var AccordionViewElement = class _AccordionViewElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _AccordionViewElement.#kernelSpec);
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
    node0.setAttribute("style", "display: contents");
    const node1 = document.createElement("div");
    node1.setAttribute("part", "root");
    node0.append(node1);
    const node2 = document.createElement("slot");
    node0.append(node2);
    const node3 = document.createElement("template");
    const node4 = document.createElement("div");
    node4.setAttribute("part", "item");
    node4.append((__naosStatic0 ??= __naosCreateTemplate`<h3 part="heading"><button type="button" part="trigger"><span part="label"></span></button></h3><div part="content"><slot></slot></div>`).content.cloneNode(true));
    node3.content.append(node4);
    node0.append(node3);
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
var stdin_default = AccordionViewElement;
export {
  AccordionViewElement as AccordionView,
  stdin_default as default
};
