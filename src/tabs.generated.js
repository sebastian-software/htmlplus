// Generated from src/tabs.wc.tsx by npm run compile:components (sha256: 0d948a7239b4a2d06d9fe7c3d9a09296158aafb52391b91f457b85241fc2b461).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, createTemplate as __naosCreateTemplate, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { tabsStyle } from "./tabs-style.js";
var __naosComponentStyles = __naosLazySheet([tabsStyle]);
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
var TabsViewElement = class _TabsViewElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _TabsViewElement.#kernelSpec);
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
    node0.append((__naosStatic0 ??= __naosCreateTemplate`<div part="root"><div part="list"></div><div part="panels"></div></div><slot></slot>`).content.cloneNode(true));
    const node5 = document.createElement("template");
    const node6 = document.createElement("button");
    node6.setAttribute("type", "button");
    node6.setAttribute("part", "tab");
    node5.content.append(node6);
    const node7 = document.createElement("div");
    node7.setAttribute("part", "panel");
    const node8 = document.createElement("slot");
    node7.append(node8);
    node5.content.append(node7);
    node0.append(node5);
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
var stdin_default = TabsViewElement;
export {
  TabsViewElement as TabsView,
  stdin_default as default
};
