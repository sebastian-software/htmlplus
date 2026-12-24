// Generated from src/choice.wc.tsx by npm run compile:components (sha256: e85d1f8c6e659450453b30c6f480303f3299507e128a635ce720bba7422011ec).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, attrChanged as __naosAttrChanged, hostApi as __naosHostApi, createTemplate as __naosCreateTemplate, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, flushPropChange as __naosFlushPropChange, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import {
  formField,
  submitValue,
  saveState,
  presentValidity,
  validateField,
  resetField,
  restoreField
} from "./naos-form.js";
import { choiceStyle } from "./choice-style.js";
var __naosComponentStyles = __naosLazySheet([choiceStyle]);
var __naosStatic0;
var __naosStatic1;
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var ChoiceElement = class _ChoiceElement extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  static get observedAttributes() {
    return ["value"];
  }
  #root;
  #currentValue;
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
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(-1), isValueDirty: () => this.#currentValue !== void 0 };
    if (Object.hasOwn(this, "defaultValue")) {
      const value = this.defaultValue;
      delete this.defaultValue;
      this.setAttribute("value", String(value));
    }
    if (Object.hasOwn(this, "value")) {
      const value = this.value;
      delete this.value;
      this.#currentValue = String(value ?? "");
    }
    const hasDeclarativeRoot = Boolean(this.shadowRoot);
    if (!hasDeclarativeRoot) this.attachShadow({ mode: "open", delegatesFocus: true });
    const kernel = __naosCreateKernel(this, _ChoiceElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
    this.#root = kernel.root;
    this[__naosKernel] = kernel;
  }
  connectedCallback() {
    __naosConnect(this[__naosKernel]);
  }
  disconnectedCallback() {
    __naosDisconnect(this[__naosKernel]);
  }
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "value") {
      if (oldValue !== newValue && this.#currentValue === void 0) this.#syncModel();
      return;
    }
    __naosAttrChanged(this[__naosKernel], name, oldValue, newValue);
  }
  get defaultValue() {
    return this.getAttribute("value") ?? "";
  }
  set defaultValue(value) {
    this.setAttribute("value", String(value));
  }
  get value() {
    return this.#currentValue ?? this.defaultValue;
  }
  set value(value) {
    const next = String(value ?? "");
    if (next === this.#currentValue) return;
    this.#currentValue = next;
    this.#syncModel();
  }
  #syncModel() {
    const kernel = this[__naosKernel];
    __naosMarkAllDirty(kernel);
    if (kernel.mounted) __naosFlushPropChange(kernel);
    else this.#syncFormValue(-1);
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
    const __naosAnchor = ((internals) => {
      return formField(this.#host().element)[validateField](internals);
    })(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    ((internals) => formField(this.#host().element)[presentValidity](internals))(this.#internals);
  }
  formResetCallback() {
    this.#currentValue = void 0;
    (() => {
      formField(this.#host().element)[resetField]();
    })();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
    if (!this[__naosKernel].mounted) this.#syncFormValue(-1);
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
    node0.setAttribute("style", "display: contents");
    node0.append((__naosStatic0 ??= __naosCreateTemplate`<div part="root"><div part="control"><input part="input"><button part="trigger" type="button"><span part="value-text"></span></button><button part="clear-button" type="button"></button></div><span data-validation-anchor="" tabindex="-1"></span></div><div part="positioner" popover="manual" hidden><div part="content"><div data-options="" role="presentation"></div><div part="loading" aria-hidden="true" hidden></div><div part="empty" role="status"></div></div></div>`).content.cloneNode(true));
    const node13 = document.createElement("template");
    node13.setAttribute("data-option", "");
    const node14 = document.createElement("div");
    node14.setAttribute("role", "option");
    node14.setAttribute("aria-selected", "false");
    node14.append((__naosStatic1 ??= __naosCreateTemplate`<span><span part="option-label"></span><span part="option-description" aria-hidden="true"></span></span>`).content.cloneNode(true));
    const node18 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node18.setAttribute("part", "option-indicator");
    node18.setAttribute("aria-hidden", "true");
    node18.setAttribute("viewBox", "0 0 24 24");
    node18.setAttribute("fill", "none");
    node18.setAttribute("stroke", "currentColor");
    node18.setAttribute("stroke-width", "2");
    node18.setAttribute("stroke-linecap", "round");
    node18.setAttribute("stroke-linejoin", "round");
    const node19 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node19.setAttribute("d", "m5 12 4 4L19 6");
    node18.append(node19);
    node14.append(node18);
    node13.content.append(node14);
    node0.append(node13);
    const node20 = document.createElement("span");
    node20.setAttribute("data-live-announcer", "");
    node20.setAttribute("role", "status");
    node0.append(node20);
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
var stdin_default = ChoiceElement;
export {
  ChoiceElement as Choice,
  stdin_default as default
};
