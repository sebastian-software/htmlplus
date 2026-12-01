// Generated from src/switch.wc.tsx by npm run compile:components (sha256: f7e40b79dbb32e7074cc9ceff0bbf6ff2adcea1c4a4a17f2f3ab5d02b7aa86f7).
import { createStaticShadow as __naosCreateStaticShadow, prepareShadow as __naosPrepareShadow, lazySheet as __naosLazySheet, reportElementError as __naosReportElementError } from "./naos-static-shadow.generated.js";
import { presentValidity } from "./naos-form.js";
import { switchStyle } from "./switch-style.js";
var __naosComponentStyles = __naosLazySheet([switchStyle]);
var SwitchElement = class extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  static get observedAttributes() {
    return ["checked"];
  }
  #root;
  #currentValue;
  #customError = "";
  #internals;
  #mounted = false;
  #retryForm = false;
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(null), isValueDirty: () => this.#currentValue !== void 0 };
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
    this.#root = __naosCreateStaticShadow(this, __naosComponentStyles, false, () => this.#mount(), 2, import.meta.env?.DEV ?? true);
  }
  connectedCallback() {
    __naosPrepareShadow(this);
    this.#mounted = true;
    this.#flushForm(true);
  }
  disconnectedCallback() {
  }
  #flushForm(full) {
    if (!this.#mounted) return;
    const refresh = full || this.#retryForm;
    this.#retryForm = false;
    try {
      this.#syncFormValue(refresh ? null : false);
    } catch (error) {
      this.#retryForm = true;
      __naosReportElementError(this, error);
    }
  }
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "checked") {
      if (oldValue !== newValue && this.#currentValue === void 0) this.#syncModel();
      return;
    }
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
    if (this.#mounted) this.#flushForm(true);
    else this.#syncFormValue(null);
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
    const host = () => ({ element: this });
    if (dirtySources === null) {
      this.#internals.setFormValue((() => {
        const field = host().element;
        return field.checked ? field.value : null;
      })(), (() => {
        const field = host().element;
        return field.checked ? "checked" : "unchecked";
      })());
    }
    this.#validateForm();
  }
  #validateForm() {
    const host = () => ({ element: this });
    const __naosAnchor = ((internals) => {
      const field = host().element;
      if (field.required && !field.checked)
        internals.setValidity({ valueMissing: true }, "Turn on this option to continue.");
      else internals.setValidity({});
    })(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    (() => host().element[presentValidity]())(this.#internals);
  }
  formResetCallback() {
    this.#currentValue = void 0;
    const host = () => ({ element: this });
    (() => host().element.removeAttribute("data-touched"))();
    this.#syncModel();
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    const host = () => ({ element: this });
    ((state, _mode) => {
      const field = host().element;
      field.checked = state === "checked";
    })(__naosSavedState, __naosRestoreMode);
    this.#flushForm(true);
  }
  formDisabledCallback(disabled) {
    this.#flushForm(false);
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
};
var stdin_default = SwitchElement;
export {
  SwitchElement as Switch,
  stdin_default as default
};
