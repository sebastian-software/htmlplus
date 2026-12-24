// Generated from src/checkbox.wc.tsx by npm run compile:components (sha256: 94a25d29eaac1308d1bb5fc6fccb63e0964484a38aca1f5c2a3998c074a008a5).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, hydrationMarkers as __naosHydrationMarkers, hydrationElement as __naosHydrationElement, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { formField, presentValidity, validateField, resetField, restoreField } from "./naos-form.js";
import { checkboxStyle } from "./checkbox-style.js";
var __naosComponentStyles = __naosLazySheet([checkboxStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var CheckboxElement = class _CheckboxElement extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #h;
  #node1;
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
    const kernel = __naosCreateKernel(this, _CheckboxElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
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
    if (dirty === -1) {
      this.#internals.setFormValue((() => {
        const field = this.#host().element;
        return field.checked ? field.value : null;
      })(), (() => {
        const field = this.#host().element;
        return JSON.stringify({ checked: field.checked, indeterminate: field.indeterminate });
      })());
    }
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
    const node0 = document.createElement("label");
    node0.setAttribute("part", "root");
    const node1 = document.createElement("input");
    this.#node1 = node1;
    node1.setAttribute("type", "checkbox");
    node1.setAttribute("part", "input");
    node0.append(node1);
    const node2 = document.createElement("span");
    node2.setAttribute("part", "control");
    node2.setAttribute("aria-hidden", "true");
    const node3 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node3.setAttribute("aria-hidden", "true");
    node3.setAttribute("part", "indicator");
    node3.setAttribute("viewBox", "0 0 16 16");
    const node4 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node3.append(node4);
    node2.append(node3);
    node0.append(node2);
    const node5 = document.createElement("span");
    node5.setAttribute("part", "label");
    const node6 = document.createElement("slot");
    node5.append(node6);
    node0.append(node5);
    this.#root.append(node0);
    this.#installEventListeners();
  }
  #hydrate() {
    try {
      const markers = __naosHydrationMarkers(this.#root);
      this.#node1 = __naosHydrationElement(markers, "node1");
      this.#installEventListeners();
    } catch {
      this.#remount();
    }
  }
  #remount() {
    this.#root.replaceChildren();
    this.#mount();
  }
  #installEventListeners() {
    this.#node1.addEventListener("input", (__naosEvent) => {
      ((event) => {
        event.stopPropagation();
      })(__naosEvent);
    });
    this.#node1.addEventListener("change", (__naosEvent) => {
      ((event) => {
        event.stopPropagation();
      })(__naosEvent);
    });
  }
  #host() {
    return (this.#h ??= __naosHostApi(this[__naosKernel]))();
  }
};
var stdin_default = CheckboxElement;
export {
  CheckboxElement as Checkbox,
  stdin_default as default
};
