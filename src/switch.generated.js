// Generated from src/switch.wc.tsx by npm run compile:components (sha256: 2ac6dd05c1cd59898c7f97607ee2446f7263fc8c8af0f5f5e57c0dc3acca6762).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { formField, resetField } from "./naos-form.js";
import { switchStyle } from "./switch-style.js";
var __naosComponentStyles = __naosLazySheet([switchStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var SwitchElement = class extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #node0;
  #node1;
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(null) };
    const kernel = __naosCreateKernel(this, {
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
        return field.checked ? "checked" : "unchecked";
      })());
    }
    this.#validateForm();
  }
  #validateForm() {
    const { form, host } = this.#createBindings();
    const __naosAnchor = ((internals) => {
      const field = host().element;
      if (field.required && !field.checked)
        internals.setValidity({ valueMissing: true }, "Turn on this option to continue.");
      else internals.setValidity({});
    })(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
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
    ((state, _mode) => {
      const field = host().element;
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
    this.#node0 = node0;
    node0.setAttribute("part", "track");
    node0.setAttribute("aria-hidden", "true");
    const node1 = document.createElement("span");
    this.#node1 = node1;
    node1.setAttribute("part", "thumb");
    node0.append(node1);
    this.#root.append(node0);
  }
  #hydrate() {
    try {
      this.#node0 = this.#requiredHydrationElement("node0");
      this.#node1 = this.#requiredHydrationElement("node1");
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
var stdin_default = SwitchElement;
export {
  SwitchElement as Switch,
  stdin_default as default
};
