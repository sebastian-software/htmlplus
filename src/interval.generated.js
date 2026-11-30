// Generated from src/interval.wc.tsx by npm run compile:components (sha256: b951d2c80cae0f44250e069a9673b6b48372fbb89cc6a3d1cdafdb8eb7e0be75).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import {
  formField,
  presentValidity,
  submitValue,
  saveState,
  validateField,
  resetField,
  restoreField
} from "./naos-form.js";
import { hostStyles, inputStyles } from "./styles.js";
import { intervalStyle } from "./interval-style.js";
var __naosComponentStyles = __naosLazySheet([hostStyles, inputStyles, intervalStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var IntervalElement = class extends (globalThis.HTMLElement ?? class {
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
  #text0;
  #text1;
  #text2;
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
    if (__naosShouldUpdate(null, dirtySources)) {
      this.#internals.setFormValue(formField(host().element)[submitValue](), formField(host().element)[saveState]());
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
    node0.setAttribute("part", "control");
    const node1 = document.createElement("label");
    this.#node1 = node1;
    const node2 = document.createElement("span");
    this.#node2 = node2;
    node2.setAttribute("part", "lower-label");
    const text0 = document.createTextNode("");
    this.#text0 = text0;
    node2.append(text0);
    node1.append(node2);
    const node3 = document.createElement("input");
    this.#node3 = node3;
    node3.setAttribute("part", "input lower-input");
    node3.setAttribute("type", "number");
    node1.append(node3);
    node0.append(node1);
    const node4 = document.createElement("span");
    this.#node4 = node4;
    node4.setAttribute("part", "separator");
    node4.setAttribute("aria-hidden", "true");
    const text1 = document.createTextNode("");
    this.#text1 = text1;
    node4.append(text1);
    node0.append(node4);
    const node5 = document.createElement("label");
    this.#node5 = node5;
    const node6 = document.createElement("span");
    this.#node6 = node6;
    node6.setAttribute("part", "upper-label");
    const text2 = document.createTextNode("");
    this.#text2 = text2;
    node6.append(text2);
    node5.append(node6);
    const node7 = document.createElement("input");
    this.#node7 = node7;
    node7.setAttribute("part", "input upper-input");
    node7.setAttribute("type", "number");
    node5.append(node7);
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
      this.#text0 = this.#requiredHydrationText("text0");
      this.#text1 = this.#requiredHydrationText("text1");
      this.#text2 = this.#requiredHydrationText("text2");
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
      this.#text0.data = "From";
    }
    if (__naosShouldUpdate([], dirtySources)) {
      this.#text1.data = " \u2013 ";
    }
    if (__naosShouldUpdate([], dirtySources)) {
      this.#text2.data = "To";
    }
  }
};
var stdin_default = IntervalElement;
export {
  IntervalElement as Interval,
  stdin_default as default
};
