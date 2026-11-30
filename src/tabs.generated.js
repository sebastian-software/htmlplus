// Generated from src/tabs.wc.tsx by npm run compile:components (sha256: c413d4711529b610be864df460c3084c15608165327e1944a0ab768d878080d1).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { tabsStyle } from "./tabs-style.js";
var __naosComponentStyles = __naosLazySheet([tabsStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var TabsViewElement = class extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  #node0;
  #node1;
  #node2;
  #node3;
  #node4;
  #node5;
  #node6;
  #node7;
  #node8;
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, {
      ...__naosComponentSpec,
      mount: () => this.#mount(),
      hydrate: () => this.#hydrate()
    });
    this.#root = kernel.root;
    this[__naosKernel] = kernel;
  }
  connectedCallback() {
    __naosConnect(this[__naosKernel]);
  }
  disconnectedCallback() {
    __naosDisconnect(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("div");
    this.#node0 = node0;
    node0.setAttribute("style", "display: contents");
    const node1 = document.createElement("div");
    this.#node1 = node1;
    node1.setAttribute("part", "root");
    const node2 = document.createElement("div");
    this.#node2 = node2;
    node2.setAttribute("part", "list");
    node1.append(node2);
    const node3 = document.createElement("div");
    this.#node3 = node3;
    node3.setAttribute("part", "panels");
    node1.append(node3);
    node0.append(node1);
    const node4 = document.createElement("slot");
    this.#node4 = node4;
    node0.append(node4);
    const node5 = document.createElement("template");
    this.#node5 = node5;
    const node6 = document.createElement("button");
    this.#node6 = node6;
    node6.setAttribute("type", "button");
    node6.setAttribute("part", "tab");
    node5.content.append(node6);
    const node7 = document.createElement("div");
    this.#node7 = node7;
    node7.setAttribute("part", "panel");
    const node8 = document.createElement("slot");
    this.#node8 = node8;
    node7.append(node8);
    node5.content.append(node7);
    node0.append(node5);
    this.#root.append(node0);
  }
  #hydrate() {
    try {
      this.#node0 = this.#requiredHydrationElement("node0");
      this.#node1 = this.#requiredHydrationElement("node1");
      this.#node2 = this.#requiredHydrationElement("node2");
      this.#node3 = this.#requiredHydrationElement("node3");
      this.#node4 = this.#requiredHydrationElement("node4");
      this.#node5 = this.#requiredHydrationElement("node5");
      this.#node6 = this.#requiredHydrationElement("node6");
      this.#node7 = this.#requiredHydrationElement("node7");
      this.#node8 = this.#requiredHydrationElement("node8");
    } catch (error) {
      if (this.#isDevelopment()) {
        throw error;
      }
      this.#remount();
    }
  }
  #remount() {
    this.#root.replaceChildren();
    this.#mount();
  }
  #requiredHydrationElement(marker) {
    const node = __naosFindHydrationMarker(this.#root, `[data-naos-node="${marker}"]`);
    if (!(node instanceof Element)) {
      throw this.#hydrationError(`missing [data-naos-node="${marker}"]`);
    }
    return node;
  }
  #requiredHydrationText(marker) {
    const markerElement = __naosFindHydrationMarker(this.#root, `[data-naos-text="${marker}"]`);
    if (!(markerElement instanceof Element)) {
      throw this.#hydrationError(`missing [data-naos-text="${marker}"]`);
    }
    let node = markerElement.firstChild;
    if (!node) {
      node = document.createTextNode("");
      markerElement.append(node);
    }
    if (node.nodeType !== Node.TEXT_NODE) {
      throw this.#hydrationError(`expected text for [data-naos-text="${marker}"]`);
    }
    return node;
  }
  #hydrationError(reason) {
    return new Error(`Naos hydration mismatch for <${this.localName}>: ${reason}.`);
  }
  #isDevelopment() {
    return import.meta.env?.DEV ?? true;
  }
};
var stdin_default = TabsViewElement;
export {
  TabsViewElement as TabsView,
  stdin_default as default
};
