// Generated from src/choice-group.wc.tsx by npm run compile:components (sha256: 8346d5a84600c3e399f8140faf1155ac6fdee5dfca748fd4eff8d5572db7e216).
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
import { choiceGroupStyle } from "./choice-group-style.js";
var __naosComponentStyles = __naosLazySheet([choiceGroupStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var ChoiceGroupElement = class extends (globalThis.HTMLElement ?? class {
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
  #node10;
  #node11;
  #node12;
  #node13;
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
    node0.setAttribute("style", "display: contents");
    const node1 = document.createElement("div");
    this.#node1 = node1;
    node1.setAttribute("part", "root");
    node0.append(node1);
    const node2 = document.createElement("template");
    this.#node2 = node2;
    node2.setAttribute("data-option", "radio");
    const node3 = document.createElement("label");
    this.#node3 = node3;
    node3.setAttribute("part", "option");
    const node4 = document.createElement("input");
    this.#node4 = node4;
    node4.setAttribute("type", "radio");
    node4.setAttribute("part", "input");
    node3.append(node4);
    const node5 = document.createElement("span");
    this.#node5 = node5;
    node5.setAttribute("part", "control");
    node3.append(node5);
    const node6 = document.createElement("span");
    this.#node6 = node6;
    const node7 = document.createElement("span");
    this.#node7 = node7;
    node7.setAttribute("part", "label");
    node6.append(node7);
    const node8 = document.createElement("span");
    this.#node8 = node8;
    node8.setAttribute("part", "description");
    node6.append(node8);
    node3.append(node6);
    node2.content.append(node3);
    node0.append(node2);
    const node9 = document.createElement("template");
    this.#node9 = node9;
    node9.setAttribute("data-option", "toggle");
    const node10 = document.createElement("button");
    this.#node10 = node10;
    node10.setAttribute("type", "button");
    node10.setAttribute("part", "option");
    const node11 = document.createElement("span");
    this.#node11 = node11;
    const node12 = document.createElement("span");
    this.#node12 = node12;
    node12.setAttribute("part", "label");
    node11.append(node12);
    const node13 = document.createElement("span");
    this.#node13 = node13;
    node13.setAttribute("part", "description");
    node11.append(node13);
    node10.append(node11);
    node9.content.append(node10);
    node0.append(node9);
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
      this.#node10 = this.#requiredHydrationElement("node10");
      this.#node11 = this.#requiredHydrationElement("node11");
      this.#node12 = this.#requiredHydrationElement("node12");
      this.#node13 = this.#requiredHydrationElement("node13");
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
};
var stdin_default = ChoiceGroupElement;
export {
  ChoiceGroupElement as ChoiceGroup,
  stdin_default as default
};
