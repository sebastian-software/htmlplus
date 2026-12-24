// Generated from src/date-range-picker.wc.tsx by npm run compile:components (sha256: 588abe634ae36fcbcd6722b1a54329c7d5ef34185a23b10c517e67ef23b81483).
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
import { calendarStyle, dateRangeStyle } from "./calendar-style.js";
import { toggleCalendar } from "./calendar.js";
var __naosComponentStyles = __naosLazySheet([calendarStyle, dateRangeStyle]);
var __naosStatic0;
var __naosStatic1;
var __naosStatic2;
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var DateRangePickerElement = class _DateRangePickerElement extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #h;
  #node9;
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
    const kernel = __naosCreateKernel(this, _DateRangePickerElement.#kernelSpec, void 0, void 0, hasDeclarativeRoot);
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
    node2.append((__naosStatic0 ??= __naosCreateTemplate`<div part="start-field"><label part="start-label"></label><input part="input start-input" type="text" autocomplete="off" spellcheck="false"></div><div part="end-field"><label part="end-label"></label><input part="input end-input" type="text" autocomplete="off" spellcheck="false"></div>`).content.cloneNode(true));
    const node9 = document.createElement("button");
    this.#node9 = node9;
    node9.setAttribute("type", "button");
    node9.setAttribute("part", "trigger");
    node2.append(node9);
    const node10 = document.createElement("button");
    node10.setAttribute("type", "button");
    node10.setAttribute("part", "clear-button");
    node2.append(node10);
    node1.append(node2);
    node0.append(node1);
    const node11 = document.createElement("div");
    node11.setAttribute("part", "positioner");
    node11.setAttribute("popover", "manual");
    node11.setAttribute("hidden", "");
    const node12 = document.createElement("div");
    node12.setAttribute("part", "content");
    node12.append((__naosStatic1 ??= __naosCreateTemplate`<div part="navigation"><button type="button" part="prev-button"></button><button type="button" part="view-button"></button><button type="button" part="next-button"></button></div>`).content.cloneNode(true));
    const node17 = document.createElement("template");
    node17.setAttribute("data-weekday", "");
    const node18 = document.createElement("th");
    node18.setAttribute("part", "weekday");
    node18.setAttribute("scope", "col");
    node17.content.append(node18);
    node12.append(node17);
    const node19 = document.createElement("template");
    node19.setAttribute("data-cell", "");
    const node20 = document.createElement("td");
    const node21 = document.createElement("button");
    node21.setAttribute("type", "button");
    node20.append(node21);
    node19.content.append(node20);
    node12.append(node19);
    node12.append((__naosStatic2 ??= __naosCreateTemplate`<div part="view"><table part="grid" role="grid"><thead></thead><tbody></tbody></table></div>`).content.cloneNode(true));
    node11.append(node12);
    node0.append(node11);
    this.#root.append(node0);
    this.#installEventListeners();
  }
  #hydrate() {
    try {
      const markers = __naosHydrationMarkers(this.#root);
      this.#node9 = __naosHydrationElement(markers, "node9");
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
    this.#node9.addEventListener("click", (__naosEvent) => {
      (() => toggleCalendar(this.#host().element))(__naosEvent);
    });
  }
  #host() {
    return (this.#h ??= __naosHostApi(this[__naosKernel]))();
  }
};
var stdin_default = DateRangePickerElement;
export {
  DateRangePickerElement as DateRangePicker,
  stdin_default as default
};
