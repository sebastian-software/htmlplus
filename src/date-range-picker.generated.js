// Generated from src/date-range-picker.wc.tsx by npm run compile:components (sha256: 588abe634ae36fcbcd6722b1a54329c7d5ef34185a23b10c517e67ef23b81483).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, listen as __naosListen, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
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
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var DateRangePickerElement = class extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #node0;
  #node1;
  #node2;
  #node3;
  #node4;
  #node5;
  #node6;
  #node7;
  #node8;
  #node9;
  #node10;
  #node11;
  #node12;
  #node13;
  #node14;
  #node15;
  #node16;
  #node17;
  #node18;
  #node19;
  #node20;
  #node21;
  #node22;
  #node23;
  #node24;
  #node25;
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(null) };
    const hasDeclarativeRoot = Boolean(this.shadowRoot);
    if (!hasDeclarativeRoot) this.attachShadow({ mode: "open", delegatesFocus: true });
    const kernel = __naosCreateKernel(this, {
      usesDeclarativeRoot: hasDeclarativeRoot,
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
    if (__naosShouldUpdate(null, dirtySources)) {
      this.#internals.setFormValue(formField(host().element)[submitValue](), formField(host().element)[saveState]());
    }
    this.#validateForm();
  }
  #validateForm() {
    const { form, host } = this.#createBindings();
    const __naosAnchor = ((internals) => formField(host().element)[validateField](internals))(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    ((internals) => formField(host().element)[presentValidity](internals))(this.#internals);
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
    ((state, mode) => {
      formField(host().element)[restoreField](state, mode);
    })(__naosSavedState, __naosRestoreMode);
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formDisabledCallback(disabled) {
    __naosFlushSync(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("div");
    this.#node0 = node0;
    node0.setAttribute("style", "display: contents");
    const node1 = document.createElement("div");
    this.#node1 = node1;
    node1.setAttribute("part", "root");
    const node2 = document.createElement("div");
    this.#node2 = node2;
    node2.setAttribute("part", "control");
    const node3 = document.createElement("div");
    this.#node3 = node3;
    node3.setAttribute("part", "start-field");
    const node4 = document.createElement("label");
    this.#node4 = node4;
    node4.setAttribute("part", "start-label");
    node3.append(node4);
    const node5 = document.createElement("input");
    this.#node5 = node5;
    node5.setAttribute("part", "input start-input");
    node5.setAttribute("type", "text");
    node5.setAttribute("autocomplete", "off");
    node5.setAttribute("spellcheck", "false");
    node3.append(node5);
    node2.append(node3);
    const node6 = document.createElement("div");
    this.#node6 = node6;
    node6.setAttribute("part", "end-field");
    const node7 = document.createElement("label");
    this.#node7 = node7;
    node7.setAttribute("part", "end-label");
    node6.append(node7);
    const node8 = document.createElement("input");
    this.#node8 = node8;
    node8.setAttribute("part", "input end-input");
    node8.setAttribute("type", "text");
    node8.setAttribute("autocomplete", "off");
    node8.setAttribute("spellcheck", "false");
    node6.append(node8);
    node2.append(node6);
    const node9 = document.createElement("button");
    this.#node9 = node9;
    node9.setAttribute("type", "button");
    node9.setAttribute("part", "trigger");
    node2.append(node9);
    const node10 = document.createElement("button");
    this.#node10 = node10;
    node10.setAttribute("type", "button");
    node10.setAttribute("part", "clear-button");
    node2.append(node10);
    node1.append(node2);
    node0.append(node1);
    const node11 = document.createElement("div");
    this.#node11 = node11;
    node11.setAttribute("part", "positioner");
    node11.setAttribute("popover", "manual");
    node11.setAttribute("hidden", "");
    const node12 = document.createElement("div");
    this.#node12 = node12;
    node12.setAttribute("part", "content");
    const node13 = document.createElement("div");
    this.#node13 = node13;
    node13.setAttribute("part", "navigation");
    const node14 = document.createElement("button");
    this.#node14 = node14;
    node14.setAttribute("type", "button");
    node14.setAttribute("part", "prev-button");
    node13.append(node14);
    const node15 = document.createElement("button");
    this.#node15 = node15;
    node15.setAttribute("type", "button");
    node15.setAttribute("part", "view-button");
    node13.append(node15);
    const node16 = document.createElement("button");
    this.#node16 = node16;
    node16.setAttribute("type", "button");
    node16.setAttribute("part", "next-button");
    node13.append(node16);
    node12.append(node13);
    const node17 = document.createElement("template");
    this.#node17 = node17;
    node17.setAttribute("data-weekday", "");
    const node18 = document.createElement("th");
    this.#node18 = node18;
    node18.setAttribute("part", "weekday");
    node18.setAttribute("scope", "col");
    node17.content.append(node18);
    node12.append(node17);
    const node19 = document.createElement("template");
    this.#node19 = node19;
    node19.setAttribute("data-cell", "");
    const node20 = document.createElement("td");
    this.#node20 = node20;
    const node21 = document.createElement("button");
    this.#node21 = node21;
    node21.setAttribute("type", "button");
    node20.append(node21);
    node19.content.append(node20);
    node12.append(node19);
    const node22 = document.createElement("div");
    this.#node22 = node22;
    node22.setAttribute("part", "view");
    const node23 = document.createElement("table");
    this.#node23 = node23;
    node23.setAttribute("part", "grid");
    node23.setAttribute("role", "grid");
    const node24 = document.createElement("thead");
    this.#node24 = node24;
    node23.append(node24);
    const node25 = document.createElement("tbody");
    this.#node25 = node25;
    node23.append(node25);
    node22.append(node23);
    node12.append(node22);
    node11.append(node12);
    node0.append(node11);
    this.#root.append(node0);
    this.#installEventListeners();
  }
  #hydrate() {
    try {
      this.#node0 = this.#requiredHydrationElement("node0");
      this.#node1 = this.#requiredHydrationElement("node1");
      this.#node2 = this.#requiredHydrationElement("node2");
      this.#node3 = this.#requiredHydrationElement("node3");
      this.#node4 = this.#requiredHydrationElement("node4");
      this.#node5 = this.#requiredHydrationElement("node5");
      this.#node6 = this.#requiredHydrationElement("node6");
      this.#node7 = this.#requiredHydrationElement("node7");
      this.#node8 = this.#requiredHydrationElement("node8");
      this.#node9 = this.#requiredHydrationElement("node9");
      this.#node10 = this.#requiredHydrationElement("node10");
      this.#node11 = this.#requiredHydrationElement("node11");
      this.#node12 = this.#requiredHydrationElement("node12");
      this.#node13 = this.#requiredHydrationElement("node13");
      this.#node14 = this.#requiredHydrationElement("node14");
      this.#node15 = this.#requiredHydrationElement("node15");
      this.#node16 = this.#requiredHydrationElement("node16");
      this.#node17 = this.#requiredHydrationElement("node17");
      this.#node18 = this.#requiredHydrationElement("node18");
      this.#node19 = this.#requiredHydrationElement("node19");
      this.#node20 = this.#requiredHydrationElement("node20");
      this.#node21 = this.#requiredHydrationElement("node21");
      this.#node22 = this.#requiredHydrationElement("node22");
      this.#node23 = this.#requiredHydrationElement("node23");
      this.#node24 = this.#requiredHydrationElement("node24");
      this.#node25 = this.#requiredHydrationElement("node25");
      this.#installEventListeners();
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
  #installEventListeners() {
    __naosListen(this[__naosKernel], this.#node9, "click", (event, __naosEventSignal) => {
      const { form, host } = this.#createBindings();
      (() => toggleCalendar(host().element))(event, __naosEventSignal);
    });
  }
  #createBindings() {
    const form = this[Symbol.for("naos.formControl")];
    const host = __naosHostApi(this[__naosKernel]);
    return { form, host };
  }
};
var stdin_default = DateRangePickerElement;
export {
  DateRangePickerElement as DateRangePicker,
  stdin_default as default
};
