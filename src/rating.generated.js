// Generated from src/rating.wc.tsx by npm run compile:components (sha256: 456b76086f7ec247bb0bea8edd4f5d1bf4bacb350e12f6a3e429752050fa0896).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { formField, presentValidity, validateField, resetField, restoreField } from "./naos-form.js";
import { ratingStyle } from "./rating-style.js";
var __naosComponentStyles = __naosLazySheet([ratingStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var RatingElement = class extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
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
  #text0;
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(null) };
    const hasDeclarativeRoot = Boolean(this.shadowRoot);
    if (!hasDeclarativeRoot) this.attachShadow({ mode: "open", delegatesFocus: true });
    const kernel = __naosCreateKernel(this, {
      usesDeclarativeRoot: hasDeclarativeRoot,
      ...__naosComponentSpec,
      mount: () => this.#mount(),
      hydrate: () => this.#hydrate(),
      update: (_kernel, dirtySources) => this.#update(dirtySources),
      syncFormValue: (_kernel, dirtySources) => this.#syncFormValue(dirtySources)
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
  get form() {
    return this.#internals.form;
  }
  get labels() {
    return this.#internals.labels;
  }
  get validity() {
    return this.#internals.validity;
  }
  get validationMessage() {
    return this.#internals.validationMessage;
  }
  get willValidate() {
    return this.#internals.willValidate;
  }
  checkValidity() {
    return this.#internals.checkValidity();
  }
  reportValidity() {
    return this.#internals.reportValidity();
  }
  setCustomValidity(message) {
    const next = String(message);
    if (!next && this.#customError) this.#internals.setValidity({});
    this.#customError = next;
    this.#validateForm();
  }
  #syncFormValue(dirtySources) {
    const { form, host } = this.#createBindings();
    if (__naosShouldUpdate([], dirtySources)) {
      this.#internals.setFormValue((() => {
        const field = host().element;
        return field.value === null ? null : String(field.value);
      })(), (() => {
        const field = host().element;
        return field.value === null ? "" : String(field.value);
      })());
    }
    this.#validateForm();
  }
  #validateForm() {
    const { form, host } = this.#createBindings();
    const __naosAnchor = ((internals) => formField(host().element)[validateField](internals))(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    ((internals) => formField(host().element)[presentValidity](internals))(this.#internals);
  }
  formResetCallback() {
    const { form, host } = this.#createBindings();
    (() => {
      formField(host().element)[resetField]();
    })();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    const { form, host } = this.#createBindings();
    ((state, mode) => {
      formField(host().element)[restoreField](state, mode);
    })(__naosSavedState, __naosRestoreMode);
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formDisabledCallback(disabled) {
    __naosFlushSync(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("div");
    this.#node0 = node0;
    node0.setAttribute("part", "root");
    const node1 = document.createElement("span");
    this.#node1 = node1;
    node1.setAttribute("part", "label");
    node0.append(node1);
    const node2 = document.createElement("div");
    this.#node2 = node2;
    node2.setAttribute("part", "control");
    node0.append(node2);
    const node3 = document.createElement("button");
    this.#node3 = node3;
    node3.setAttribute("part", "clear-button");
    node3.setAttribute("type", "button");
    const text0 = document.createTextNode("");
    this.#text0 = text0;
    node3.append(text0);
    node0.append(node3);
    const node4 = document.createElement("span");
    this.#node4 = node4;
    node4.setAttribute("part", "value-text");
    node4.setAttribute("aria-hidden", "true");
    node0.append(node4);
    const node5 = document.createElement("template");
    this.#node5 = node5;
    const node6 = document.createElement("button");
    this.#node6 = node6;
    node6.setAttribute("type", "button");
    node6.setAttribute("part", "item");
    const node7 = document.createElement("span");
    this.#node7 = node7;
    node7.setAttribute("style", "display: contents");
    const node8 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.#node8 = node8;
    node8.setAttribute("part", "icon");
    node8.setAttribute("viewBox", "0 0 24 24");
    node8.setAttribute("aria-hidden", "true");
    const node9 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    this.#node9 = node9;
    node9.setAttribute("d", "m12 3 2.78 5.63L21 9.54l-4.5 4.39 1.06 6.2L12 17.2l-5.56 2.93 1.06-6.2L3 9.54l6.22-.91z");
    node8.append(node9);
    node7.append(node8);
    node6.append(node7);
    node5.content.append(node6);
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
      this.#node9 = this.#requiredHydrationElement("node9");
      this.#text0 = this.#requiredHydrationText("text0");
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
  #createBindings() {
    const form = this[Symbol.for("naos.formControl")];
    const host = __naosHostApi(this[__naosKernel]);
    return { form, host };
  }
  #update(dirtySources) {
    const { form, host } = this.#createBindings();
    if (__naosShouldUpdate([], dirtySources)) {
      this.#text0.data = " Clear ";
    }
  }
};
var stdin_default = RatingElement;
export {
  RatingElement as Rating,
  stdin_default as default
};
