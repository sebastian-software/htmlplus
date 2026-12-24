// Generated from src/date-input.wc.tsx by npm run compile:components (sha256: 919dd67b88dee3c6dd78102bd1885b24a64f4421814e9b3da828812173c0fbf6).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import {
  formField,
  presentValidity,
  submitValue,
  saveState,
  validateField,
  resetField,
  restoreField
} from "./naos-form.js";
import { dateInputStyle } from "./date-input-style.js";
var __naosComponentStyles = __naosLazySheet([dateInputStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var DateInputElement = class _DateInputElement extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #h;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate(),
    syncFormValue: (kernel, dirty) => kernel.element.#syncFormValue(dirty)
  };
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(-1) };
    const hasDeclarativeRoot = Boolean(this.shadowRoot);
    if (!hasDeclarativeRoot) this.attachShadow({ mode: "open", delegatesFocus: true });
    const kernel = __naosCreateKernel(this, _DateInputElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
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
  #syncFormValue(dirty) {
    this.#internals.setFormValue(formField(this.#host().element)[submitValue](), formField(this.#host().element)[saveState]());
    this.#validateForm();
  }
  #validateForm() {
    const __naosAnchor = ((internals) => formField(this.#host().element)[validateField](internals))(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    ((internals) => formField(this.#host().element)[presentValidity](internals))(this.#internals);
  }
  formResetCallback() {
    (() => {
      formField(this.#host().element)[resetField]();
    })();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    ((state, mode) => {
      formField(this.#host().element)[restoreField](state, mode);
    })(__naosSavedState, __naosRestoreMode);
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formDisabledCallback(disabled) {
    __naosFlushSync(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("div");
    node0.setAttribute("part", "control");
    node0.setAttribute("role", "group");
    const node1 = document.createElement("div");
    node1.setAttribute("part", "segments");
    node0.append(node1);
    const node2 = document.createElement("template");
    const node3 = document.createElement("span");
    node3.setAttribute("class", "segment");
    const node4 = document.createElement("input");
    node4.setAttribute("type", "text");
    node4.setAttribute("inputmode", "numeric");
    node4.setAttribute("role", "spinbutton");
    node4.setAttribute("data-segment", "");
    node4.setAttribute("autocomplete", "off");
    node4.setAttribute("spellcheck", "false");
    node3.append(node4);
    node2.content.append(node3);
    node0.append(node2);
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
  #host() {
    return (this.#h ??= __naosHostApi(this[__naosKernel]))();
  }
};
var stdin_default = DateInputElement;
export {
  DateInputElement as DateInput,
  stdin_default as default
};
