// Generated from src/number-input.wc.tsx by npm run compile:components (sha256: 41aa5b6c4889b9a4aa4f6314a8629e4ddd55600413b77893c9b41644d48b7b7b).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { formField, presentValidity, saveState, validateField, resetField, restoreField } from "./naos-form.js";
import { hostStyles } from "./styles.js";
import { inputStyles } from "./input-styles.js";
import { compoundStyle } from "./compound-style.js";
var __naosComponentStyles = __naosLazySheet([hostStyles, inputStyles, compoundStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var NumberEditorElement = class _NumberEditorElement extends (globalThis.HTMLElement ?? class {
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
    const kernel = __naosCreateKernel(this, _NumberEditorElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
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
    const node1 = document.createElement("input");
    node1.setAttribute("part", "input");
    node1.setAttribute("type", "text");
    node1.setAttribute("spellcheck", "false");
    node0.append(node1);
    const node2 = document.createElement("button");
    node2.setAttribute("part", "decrement-trigger");
    node2.setAttribute("type", "button");
    node2.setAttribute("aria-label", "Decrease value");
    const node3 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node3.setAttribute("aria-hidden", "true");
    node3.setAttribute("viewBox", "0 0 24 24");
    const node4 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node4.setAttribute("d", "M5 12h14");
    node3.append(node4);
    node2.append(node3);
    node0.append(node2);
    const node5 = document.createElement("button");
    node5.setAttribute("part", "increment-trigger");
    node5.setAttribute("type", "button");
    node5.setAttribute("aria-label", "Increase value");
    const node6 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node6.setAttribute("aria-hidden", "true");
    node6.setAttribute("viewBox", "0 0 24 24");
    const node7 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node7.setAttribute("d", "M5 12h14M12 5v14");
    node6.append(node7);
    node5.append(node6);
    node0.append(node5);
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
var stdin_default = NumberEditorElement;
export {
  NumberEditorElement as NumberEditor,
  stdin_default as default
};
