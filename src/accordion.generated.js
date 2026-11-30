// Generated from src/accordion.wc.tsx by npm run compile:components (sha256: 9c1e4f31acc149c1a15adaeac7451daee9861da7a44d33d4039588de01e8da78).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { accordionStyle } from "./accordion-style.js";
var __naosComponentStyles = __naosLazySheet([accordionStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var AccordionViewElement = class extends (globalThis.HTMLElement ?? class {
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
  #node9;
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
    node0.append(node1);
    const node2 = document.createElement("slot");
    this.#node2 = node2;
    node0.append(node2);
    const node3 = document.createElement("template");
    this.#node3 = node3;
    const node4 = document.createElement("div");
    this.#node4 = node4;
    node4.setAttribute("part", "item");
    const node5 = document.createElement("h3");
    this.#node5 = node5;
    node5.setAttribute("part", "heading");
    const node6 = document.createElement("button");
    this.#node6 = node6;
    node6.setAttribute("type", "button");
    node6.setAttribute("part", "trigger");
    const node7 = document.createElement("span");
    this.#node7 = node7;
    node7.setAttribute("part", "label");
    node6.append(node7);
    node5.append(node6);
    node4.append(node5);
    const node8 = document.createElement("div");
    this.#node8 = node8;
    node8.setAttribute("part", "content");
    const node9 = document.createElement("slot");
    this.#node9 = node9;
    node8.append(node9);
    node4.append(node8);
    node3.content.append(node4);
    node0.append(node3);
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
      this.#node9 = this.#requiredHydrationElement("node9");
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
var stdin_default = AccordionViewElement;
export {
  AccordionViewElement as AccordionView,
  stdin_default as default
};
