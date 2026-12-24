// Generated from src/switch.wc.tsx by npm run compile:components (sha256: f7e40b79dbb32e7074cc9ceff0bbf6ff2adcea1c4a4a17f2f3ab5d02b7aa86f7).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, attrChanged as __naosAttrChanged, hostApi as __naosHostApi, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, flushPropChange as __naosFlushPropChange, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { presentValidity } from "./naos-form.js";
import { switchStyle } from "./switch-style.js";
var __naosComponentStyles = __naosLazySheet([switchStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var SwitchElement = class _SwitchElement extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  static get observedAttributes() {
    return ["checked"];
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
    if (Object.hasOwn(this, "defaultChecked")) {
      const value = this.defaultChecked;
      delete this.defaultChecked;
      this.toggleAttribute("checked", Boolean(value));
    }
    if (Object.hasOwn(this, "checked")) {
      const value = this.checked;
      delete this.checked;
      this.#currentValue = Boolean(value);
    }
    const kernel = __naosCreateKernel(this, _SwitchElement.#kernelSpec);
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
    if (name === "checked") {
      if (oldValue !== newValue && this.#currentValue === void 0) this.#syncModel();
      return;
    }
    __naosAttrChanged(this[__naosKernel], name, oldValue, newValue);
  }
  get defaultChecked() {
    return this.hasAttribute("checked");
  }
  set defaultChecked(value) {
    this.toggleAttribute("checked", Boolean(value));
  }
  get checked() {
    return this.#currentValue ?? this.defaultChecked;
  }
  set checked(value) {
    const next = Boolean(value);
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
    if (dirty === -1) {
      this.#internals.setFormValue((() => {
        const field = this.#host().element;
        return field.checked ? field.value : null;
      })(), (() => {
        const field = this.#host().element;
        return field.checked ? "checked" : "unchecked";
      })());
    }
    this.#validateForm();
  }
  #validateForm() {
    const __naosAnchor = ((internals) => {
      const field = this.#host().element;
      if (field.required && !field.checked)
        internals.setValidity({ valueMissing: true }, "Turn on this option to continue.");
      else internals.setValidity({});
    })(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    (() => this.#host().element[presentValidity]())(this.#internals);
  }
  formResetCallback() {
    this.#currentValue = void 0;
    (() => this.#host().element.removeAttribute("data-touched"))();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
    if (!this[__naosKernel].mounted) this.#syncFormValue(-1);
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    ((state, _mode) => {
      const field = this.#host().element;
      field.checked = state === "checked";
    })(__naosSavedState, __naosRestoreMode);
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formDisabledCallback(disabled) {
    __naosFlushSync(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("span");
    node0.setAttribute("part", "track");
    node0.setAttribute("aria-hidden", "true");
    const node1 = document.createElement("span");
    node1.setAttribute("part", "thumb");
    node0.append(node1);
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
var stdin_default = SwitchElement;
export {
  SwitchElement as Switch,
  stdin_default as default
};
