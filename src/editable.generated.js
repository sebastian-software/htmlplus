// Generated from src/editable.wc.tsx by npm run compile:components (sha256: 98c351f510138ec757090f14687c6d6086639fde190dd3b1e64265253e5f2bcd).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { formField, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { editableStyle } from "./editable-style.js";
var __naosComponentStyles = __naosLazySheet([editableStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var EditableElement = class _EditableElement extends (globalThis.HTMLElement ?? class {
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
    const kernel = __naosCreateKernel(this, _EditableElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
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
    this.#internals.setFormValue(this.#host().element.value, formField(this.#host().element)[saveState]());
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
    const node1 = document.createElement("button");
    node1.setAttribute("part", "preview");
    node1.setAttribute("type", "button");
    const node2 = document.createElement("span");
    node2.setAttribute("part", "preview-text");
    node1.append(node2);
    const node3 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node3.setAttribute("part", "edit-icon");
    node3.setAttribute("aria-hidden", "true");
    node3.setAttribute("viewBox", "0 0 24 24");
    const node4 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node4.setAttribute("d", "M4 20h4L19 9l-4-4L4 16zM13 7l4 4");
    node3.append(node4);
    node1.append(node3);
    node0.append(node1);
    const node5 = document.createElement("input");
    node5.setAttribute("part", "input");
    node5.setAttribute("type", "text");
    node5.setAttribute("hidden", "");
    node0.append(node5);
    const node6 = document.createElement("span");
    node6.setAttribute("part", "actions");
    node6.setAttribute("hidden", "");
    const node7 = document.createElement("button");
    node7.setAttribute("part", "save-button");
    node7.setAttribute("type", "button");
    const node8 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node8.setAttribute("aria-hidden", "true");
    node8.setAttribute("viewBox", "0 0 24 24");
    const node9 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node9.setAttribute("d", "m5 12 4 4L19 6");
    node8.append(node9);
    node7.append(node8);
    node6.append(node7);
    const node10 = document.createElement("button");
    node10.setAttribute("part", "cancel-button");
    node10.setAttribute("type", "button");
    const node11 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node11.setAttribute("aria-hidden", "true");
    node11.setAttribute("viewBox", "0 0 24 24");
    const node12 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node12.setAttribute("d", "M6 6l12 12M18 6 6 18");
    node11.append(node12);
    node10.append(node11);
    node6.append(node10);
    node0.append(node6);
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
var stdin_default = EditableElement;
export {
  EditableElement as Editable,
  stdin_default as default
};
