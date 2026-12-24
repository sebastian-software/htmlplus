// Generated from src/choice.wc.tsx by npm run compile:components (sha256: f4a2b6b3eeee182a693b2870b798cedbdf3bfa484efaeca84cdd00babb4e22ab).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, attrChanged as __naosAttrChanged, markStateDirty as __naosMarkStateDirty, hostApi as __naosHostApi, listen as __naosListen, createRowRef as __naosCreateRowRef, reconcileKeyedList as __naosReconcileKeyedList, childText as __naosChildText, hydrationMarkers as __naosHydrationMarkers, hydrationElement as __naosHydrationElement, createTemplate as __naosCreateTemplate, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, flushPropChange as __naosFlushPropChange, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import {
  formField,
  submitValue,
  saveState,
  presentValidity,
  validateField,
  resetField,
  restoreField
} from "./naos-form.js";
import { renderChoiceRows } from "./choice-rows.js";
import { choiceStyle } from "./choice-style.js";
var __naosComponentStyles = __naosLazySheet([choiceStyle]);
var __naosStatic0;
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var __naosFor9Row;
function __naosCreateFor9Row() {
  if (__naosFor9Row === void 0) {
    const for9Node0 = document.createElement("div");
    for9Node0.setAttribute("role", "option");
    const for9Node1 = document.createElement("span");
    for9Node1.setAttribute("part", "option-label");
    const for9Text2 = document.createTextNode("");
    for9Node1.append(for9Text2);
    for9Node0.append(for9Node1);
    const for9Node3 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for9Node3.setAttribute("part", "option-indicator");
    for9Node3.setAttribute("aria-hidden", "true");
    for9Node3.setAttribute("viewBox", "0 0 24 24");
    for9Node3.setAttribute("fill", "none");
    for9Node3.setAttribute("stroke", "currentColor");
    for9Node3.setAttribute("stroke-width", "2");
    for9Node3.setAttribute("stroke-linecap", "round");
    for9Node3.setAttribute("stroke-linejoin", "round");
    const for9Node4 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    for9Node4.setAttribute("d", "m5 12 4 4L19 6");
    for9Node3.append(for9Node4);
    for9Node0.append(for9Node3);
    __naosFor9Row = for9Node0;
  }
  return __naosFor9Row.cloneNode(true);
}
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
  #s0;
  #h;
  #node9;
  #node9Records = [];
  static #kernelSpec = {
    ...__naosComponentSpec,
    initState: (kernel) => kernel.element.#initializeState(),
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate(),
    update: (kernel, dirty) => kernel.element.#update(dirty),
    syncFormValue: (kernel, dirty) => kernel.element.#syncFormValue(dirty),
    connected: (kernel) => kernel.element.#runConnectedCallbacks(),
    disconnected: (kernel) => kernel.element.#runDisconnectedCallbacks()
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
  #runConnectedCallbacks() {
    (() => {
      const field = this.#host().element;
      field[renderChoiceRows] = (next) => {
        this.#setS0(next);
        this.#host().flushSync();
      };
    })();
  }
  #runDisconnectedCallbacks() {
    (() => {
      delete this.#host().element[renderChoiceRows];
    })();
  }
  #initializeState() {
    this.#s0 = [];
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
    (() => this.#host().element[presentValidity]())(this.#internals);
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
    node0.append((__naosStatic0 ??= __naosCreateTemplate`<div part="root"><div part="control"><input part="input"><button part="trigger" type="button"><span part="value-text"></span></button><button part="clear-button" type="button"></button></div></div>`).content.cloneNode(true));
    const node7 = document.createElement("div");
    node7.setAttribute("part", "positioner");
    node7.setAttribute("popover", "manual");
    node7.setAttribute("hidden", "");
    const node8 = document.createElement("div");
    node8.setAttribute("part", "content");
    const node9 = document.createElement("span");
    node9.style.display = "contents";
    node9.setAttribute("data-naos-control", "for");
    this.#node9 = node9;
    node8.append(node9);
    const node10 = document.createElement("div");
    node10.setAttribute("part", "empty");
    node10.setAttribute("role", "status");
    const text0 = document.createTextNode("No options found.");
    node10.append(text0);
    node8.append(node10);
    node7.append(node8);
    node0.append(node7);
    const node11 = document.createElement("span");
    node11.setAttribute("data-live-announcer", "");
    node11.setAttribute("role", "status");
    node0.append(node11);
    this.#root.append(node0);
  }
  #hydrate() {
    try {
      const markers = __naosHydrationMarkers(this.#root);
      this.#node9 = __naosHydrationElement(markers, "node9");
    } catch {
      this.#remount();
    }
  }
  #remount() {
    this.#root.replaceChildren();
    this.#mount();
  }
  #setS0(v) {
    if (Object.is(this.#s0, v)) return;
    this.#s0 = v;
    __naosMarkStateDirty(this[__naosKernel], 1);
  }
  #host() {
    return (this.#h ??= __naosHostApi(this[__naosKernel]))();
  }
  #update(dirty) {
    if (!(dirty & 1)) return;
    if (dirty & 1) {
      const node9Source = this.#s0 ?? [];
      const node9Items = Array.isArray(node9Source) ? node9Source : Array.from(node9Source);
      this.#node9Records = __naosReconcileKeyedList(this.#node9, this.#node9Records, node9Items, (row, index) => row.value, (node9Value, node9Index, node9Key) => this.#node9CreateRecord(node9Value, node9Index, node9Key), (node9Record, node9Value, node9Index) => this.#node9PatchRecord(node9Record, node9Value, node9Index), (node9StaleRecord) => {
        node9StaleRecord.for9Node0Ref();
        node9StaleRecord.for9Node0ListenerpointermoveDispose();
        node9StaleRecord.for9Node0ListenerclickDispose();
      });
      for (const node9Record of this.#node9Records) {
        const row = node9Record.value;
        const index = node9Record.index;
        node9Record.for9Node0Ref(row.visible && !row.disabled ? row.bind : void 0);
      }
    }
  }
  #node9CreateRecord(node9Value, node9Index, node9Key) {
    const for9Node0 = __naosCreateFor9Row();
    const for9Node1 = for9Node0.firstChild;
    const for9Text2 = for9Node1.firstChild;
    const node9Record = { key: node9Key, node: for9Node0, value: node9Value, index: node9Index, for9Node0Ref: __naosCreateRowRef(this[__naosKernel], for9Node0), for9Node0, for9Value0: void 0, for9Value1: void 0, for9Value2: void 0, for9Value3: void 0, for9Value4: void 0, for9Value5: void 0, for9Value6: void 0, for9Value7: void 0, for9Node0ListenerpointermoveDispose: null, for9Node0ListenerclickDispose: null, for9Text2, for9Value8: void 0 };
    const row = node9Record.value;
    const index = node9Record.index;
    node9Record.for9Node0ListenerpointermoveDispose = __naosListen(this[__naosKernel], for9Node0, "pointermove", (__naosEvent, __naosEventSignal) => {
      const row2 = node9Record.value;
      const index2 = node9Record.index;
      row2.highlight(__naosEvent, __naosEventSignal);
    }, void 0);
    node9Record.for9Node0ListenerclickDispose = __naosListen(this[__naosKernel], for9Node0, "click", (__naosEvent, __naosEventSignal) => {
      const row2 = node9Record.value;
      const index2 = node9Record.index;
      row2.choose(__naosEvent, __naosEventSignal);
    }, void 0);
    const for9Value0Raw = row.id;
    const for9Value0 = for9Value0Raw == null || for9Value0Raw === false ? null : String(for9Value0Raw);
    node9Record.for9Value0 = for9Value0;
    if (for9Value0 !== null) node9Record.for9Node0.setAttribute("id", for9Value0);
    const for9Value1Raw = row.selected ? "option selected-option" : "option";
    const for9Value1 = for9Value1Raw == null || for9Value1Raw === false ? null : String(for9Value1Raw);
    node9Record.for9Value1 = for9Value1;
    if (for9Value1 !== null) node9Record.for9Node0.setAttribute("part", for9Value1);
    const for9Value2Raw = row.value;
    const for9Value2 = for9Value2Raw == null || for9Value2Raw === false ? null : String(for9Value2Raw);
    node9Record.for9Value2 = for9Value2;
    if (for9Value2 !== null) node9Record.for9Node0.setAttribute("data-value", for9Value2);
    const for9Value3Raw = row.disabled ? "" : void 0;
    const for9Value3 = for9Value3Raw == null || for9Value3Raw === false ? null : String(for9Value3Raw);
    node9Record.for9Value3 = for9Value3;
    if (for9Value3 !== null) node9Record.for9Node0.setAttribute("data-disabled", for9Value3);
    const for9Value4Raw = row.highlighted ? "" : void 0;
    const for9Value4 = for9Value4Raw == null || for9Value4Raw === false ? null : String(for9Value4Raw);
    node9Record.for9Value4 = for9Value4;
    if (for9Value4 !== null) node9Record.for9Node0.setAttribute("data-highlighted", for9Value4);
    const for9Value5Raw = String(row.selected);
    const for9Value5 = for9Value5Raw == null ? null : String(for9Value5Raw);
    node9Record.for9Value5 = for9Value5;
    if (for9Value5 !== null) node9Record.for9Node0.setAttribute("aria-selected", for9Value5);
    const for9Value6Raw = String(row.disabled);
    const for9Value6 = for9Value6Raw == null ? null : String(for9Value6Raw);
    node9Record.for9Value6 = for9Value6;
    if (for9Value6 !== null) node9Record.for9Node0.setAttribute("aria-disabled", for9Value6);
    const for9Value7Raw = !row.visible;
    const for9Value7 = for9Value7Raw == null || for9Value7Raw === false ? null : String(for9Value7Raw);
    node9Record.for9Value7 = for9Value7;
    if (for9Value7 !== null) node9Record.for9Node0.setAttribute("hidden", for9Value7);
    const for9Value8 = __naosChildText(row.label);
    node9Record.for9Value8 = for9Value8;
    if (for9Value8 !== "") node9Record.for9Text2.data = for9Value8;
    return node9Record;
  }
  #node9PatchRecord(node9Record, row, node9Index) {
    node9Record.value = row;
    node9Record.index = node9Index;
    const for9Value0Raw = row.id;
    const for9Value0 = for9Value0Raw == null || for9Value0Raw === false ? null : String(for9Value0Raw);
    if (for9Value0 !== node9Record.for9Value0) {
      node9Record.for9Value0 = for9Value0;
      if (for9Value0 === null) node9Record.for9Node0.removeAttribute("id");
      else node9Record.for9Node0.setAttribute("id", for9Value0);
    }
    const for9Value1Raw = row.selected ? "option selected-option" : "option";
    const for9Value1 = for9Value1Raw == null || for9Value1Raw === false ? null : String(for9Value1Raw);
    if (for9Value1 !== node9Record.for9Value1) {
      node9Record.for9Value1 = for9Value1;
      if (for9Value1 === null) node9Record.for9Node0.removeAttribute("part");
      else node9Record.for9Node0.setAttribute("part", for9Value1);
    }
    const for9Value2Raw = row.value;
    const for9Value2 = for9Value2Raw == null || for9Value2Raw === false ? null : String(for9Value2Raw);
    if (for9Value2 !== node9Record.for9Value2) {
      node9Record.for9Value2 = for9Value2;
      if (for9Value2 === null) node9Record.for9Node0.removeAttribute("data-value");
      else node9Record.for9Node0.setAttribute("data-value", for9Value2);
    }
    const for9Value3Raw = row.disabled ? "" : void 0;
    const for9Value3 = for9Value3Raw == null || for9Value3Raw === false ? null : String(for9Value3Raw);
    if (for9Value3 !== node9Record.for9Value3) {
      node9Record.for9Value3 = for9Value3;
      if (for9Value3 === null) node9Record.for9Node0.removeAttribute("data-disabled");
      else node9Record.for9Node0.setAttribute("data-disabled", for9Value3);
    }
    const for9Value4Raw = row.highlighted ? "" : void 0;
    const for9Value4 = for9Value4Raw == null || for9Value4Raw === false ? null : String(for9Value4Raw);
    if (for9Value4 !== node9Record.for9Value4) {
      node9Record.for9Value4 = for9Value4;
      if (for9Value4 === null) node9Record.for9Node0.removeAttribute("data-highlighted");
      else node9Record.for9Node0.setAttribute("data-highlighted", for9Value4);
    }
    const for9Value5Raw = String(row.selected);
    const for9Value5 = for9Value5Raw == null ? null : String(for9Value5Raw);
    if (for9Value5 !== node9Record.for9Value5) {
      node9Record.for9Value5 = for9Value5;
      if (for9Value5 === null) node9Record.for9Node0.removeAttribute("aria-selected");
      else node9Record.for9Node0.setAttribute("aria-selected", for9Value5);
    }
    const for9Value6Raw = String(row.disabled);
    const for9Value6 = for9Value6Raw == null ? null : String(for9Value6Raw);
    if (for9Value6 !== node9Record.for9Value6) {
      node9Record.for9Value6 = for9Value6;
      if (for9Value6 === null) node9Record.for9Node0.removeAttribute("aria-disabled");
      else node9Record.for9Node0.setAttribute("aria-disabled", for9Value6);
    }
    const for9Value7Raw = !row.visible;
    const for9Value7 = for9Value7Raw == null || for9Value7Raw === false ? null : String(for9Value7Raw);
    if (for9Value7 !== node9Record.for9Value7) {
      node9Record.for9Value7 = for9Value7;
      if (for9Value7 === null) node9Record.for9Node0.removeAttribute("hidden");
      else node9Record.for9Node0.setAttribute("hidden", for9Value7);
    }
    const for9Value8 = __naosChildText(row.label);
    if (for9Value8 !== node9Record.for9Value8) {
      node9Record.for9Value8 = for9Value8;
      node9Record.for9Text2.data = for9Value8;
    }
  }
};
var stdin_default = ChoiceElement;
export {
  ChoiceElement as Choice,
  stdin_default as default
};
