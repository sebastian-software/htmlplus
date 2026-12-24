// Generated from src/date-picker.wc.tsx by npm run compile:components (sha256: 825b4b0577a1f4e82879a3767a0db100e94501f6f67db12fd13f1262dc0ae7a3).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, hydrationMarkers as __naosHydrationMarkers, hydrationElement as __naosHydrationElement, createTemplate as __naosCreateTemplate, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import {
  formField,
  presentValidity,
  submitValue,
  saveState,
  validateField,
  resetField,
  restoreField
} from "./naos-form.js";
import { calendarStyle } from "./calendar-style.js";
import { toggleCalendar } from "./calendar.js";
var __naosComponentStyles = __naosLazySheet([calendarStyle]);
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
var DatePickerElement = class _DatePickerElement extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #h;
  #node4;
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
    const kernel = __naosCreateKernel(this, _DatePickerElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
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
    node0.setAttribute("style", "display: contents");
    const node1 = document.createElement("div");
    node1.setAttribute("part", "root");
    const node2 = document.createElement("div");
    node2.setAttribute("part", "control");
    const node3 = document.createElement("input");
    node3.setAttribute("part", "input");
    node3.setAttribute("type", "text");
    node3.setAttribute("autocomplete", "off");
    node3.setAttribute("spellcheck", "false");
    node2.append(node3);
    const node4 = document.createElement("button");
    this.#node4 = node4;
    node4.setAttribute("type", "button");
    node4.setAttribute("part", "trigger");
    node2.append(node4);
    const node5 = document.createElement("button");
    node5.setAttribute("type", "button");
    node5.setAttribute("part", "clear-button");
    node2.append(node5);
    node1.append(node2);
    node0.append(node1);
    const node6 = document.createElement("div");
    node6.setAttribute("part", "positioner");
    node6.setAttribute("popover", "manual");
    node6.setAttribute("hidden", "");
    const node7 = document.createElement("div");
    node7.setAttribute("part", "content");
    node7.append((__naosStatic0 ??= __naosCreateTemplate`<div part="navigation"><button type="button" part="prev-button"></button><button type="button" part="view-button"></button><button type="button" part="next-button"></button></div>`).content.cloneNode(true));
    const node12 = document.createElement("template");
    node12.setAttribute("data-weekday", "");
    const node13 = document.createElement("th");
    node13.setAttribute("part", "weekday");
    node13.setAttribute("scope", "col");
    node12.content.append(node13);
    node7.append(node12);
    const node14 = document.createElement("template");
    node14.setAttribute("data-cell", "");
    const node15 = document.createElement("td");
    const node16 = document.createElement("button");
    node16.setAttribute("type", "button");
    node15.append(node16);
    node14.content.append(node15);
    node7.append(node14);
    node7.append((__naosStatic1 ??= __naosCreateTemplate`<div part="view"><table part="grid" role="grid"><thead></thead><tbody></tbody></table></div>`).content.cloneNode(true));
    node6.append(node7);
    node0.append(node6);
    this.#root.append(node0);
    this.#installEventListeners();
  }
  #hydrate() {
    try {
      const markers = __naosHydrationMarkers(this.#root);
      this.#node4 = __naosHydrationElement(markers, "node4");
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
    this.#node4.addEventListener("click", (__naosEvent) => {
      (() => toggleCalendar(this.#host().element))(__naosEvent);
    });
  }
  #host() {
    return (this.#h ??= __naosHostApi(this[__naosKernel]))();
  }
};
var stdin_default = DatePickerElement;
export {
  DatePickerElement as DatePicker,
  stdin_default as default
};
