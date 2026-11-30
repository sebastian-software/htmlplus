// Generated from src/checkbox.wc.tsx by npm run compile:components (sha256: 94a25d29eaac1308d1bb5fc6fccb63e0964484a38aca1f5c2a3998c074a008a5).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, listen as __naosListen, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { formField, presentValidity, validateField, resetField, restoreField } from "./naos-form.js";
import { checkboxStyle } from "./checkbox-style.js";
var __naosComponentStyles = __naosLazySheet([checkboxStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var CheckboxElement = class extends (globalThis.HTMLElement ?? class {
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
    if (__naosShouldUpdate([], dirtySources)) {
      this.#internals.setFormValue((() => {
        const field = host().element;
        return field.checked ? field.value : null;
      })(), (() => {
        const field = host().element;
        return JSON.stringify({ checked: field.checked, indeterminate: field.indeterminate });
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
    const node0 = document.createElement("label");
    this.#node0 = node0;
    node0.setAttribute("part", "root");
    const node1 = document.createElement("input");
    this.#node1 = node1;
    node1.setAttribute("type", "checkbox");
    node1.setAttribute("part", "input");
    node0.append(node1);
    const node2 = document.createElement("span");
    this.#node2 = node2;
    node2.setAttribute("part", "control");
    node2.setAttribute("aria-hidden", "true");
    const node3 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.#node3 = node3;
    node3.setAttribute("aria-hidden", "true");
    node3.setAttribute("part", "indicator");
    node3.setAttribute("viewBox", "0 0 16 16");
    const node4 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    this.#node4 = node4;
    node3.append(node4);
    node2.append(node3);
    node0.append(node2);
    const node5 = document.createElement("span");
    this.#node5 = node5;
    node5.setAttribute("part", "label");
    const node6 = document.createElement("slot");
    this.#node6 = node6;
    node5.append(node6);
    node0.append(node5);
    this.#root.append(node0);
    this.#installEventListeners();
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
      this.#installEventListeners();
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
  #installEventListeners() {
    __naosListen(this[__naosKernel], this.#node1, "input", (event, __naosEventSignal) => {
      const { form, host } = this.#createBindings();
      ((event2) => {
        event2.stopPropagation();
      })(event, __naosEventSignal);
    });
    __naosListen(this[__naosKernel], this.#node1, "change", (event, __naosEventSignal) => {
      const { form, host } = this.#createBindings();
      ((event2) => {
        event2.stopPropagation();
      })(event, __naosEventSignal);
    });
  }
  #createBindings() {
    const form = this[Symbol.for("naos.formControl")];
    const host = __naosHostApi(this[__naosKernel]);
    return { form, host };
  }
};
var stdin_default = CheckboxElement;
export {
  CheckboxElement as Checkbox,
  stdin_default as default
};
