// Generated from src/choice.wc.tsx by npm run compile:components (sha256: f4a2b6b3eeee182a693b2870b798cedbdf3bfa484efaeca84cdd00babb4e22ab).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, attrChanged as __naosAttrChanged, stateAccessor as __naosStateAccessor, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, listen as __naosListen, createRowRef as __naosCreateRowRef, reconcileKeyed as __naosReconcileKeyed, setAttr as __naosSetAttr, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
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
var __naosComponentSpec = {
  shadow: true,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var ChoiceElement = class extends (globalThis.HTMLElement ?? class {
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
  #state = {};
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
  #node9Records = /* @__PURE__ */ new Map();
  #text0;
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(null), isValueDirty: () => this.#currentValue !== void 0 };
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
    const kernel = __naosCreateKernel(this, {
      usesDeclarativeRoot: hasDeclarativeRoot,
      ...__naosComponentSpec,
      initState: () => this.#initializeState(),
      mount: () => this.#mount(),
      hydrate: () => this.#hydrate(),
      update: (_kernel, dirtySources) => this.#update(dirtySources),
      syncFormValue: (_kernel, dirtySources) => this.#syncFormValue(dirtySources),
      connected: () => this.#runConnectedCallbacks(),
      disconnected: () => {
        this.#runDisconnectedCallbacks();
      }
    });
    this.#root = kernel.root;
    kernel.state = this.#state;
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
    const { rows, form, host } = this.#createBindings();
    const field = host().element;
    field[renderChoiceRows] = (next) => {
      rows.set(next);
      host().flushSync();
    };
  }
  #runDisconnectedCallbacks() {
    const { rows, form, host } = this.#createBindings();
    delete host().element[renderChoiceRows];
  }
  #initializeState() {
    this.#state.rows = [];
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
    if (kernel.mounted) __naosFlushSync(kernel);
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
    const { rows, form, host } = this.#createBindings();
    if (__naosShouldUpdate(null, dirtySources)) {
      this.#internals.setFormValue(formField(host().element)[submitValue](), formField(host().element)[saveState]());
    }
    this.#validateForm();
  }
  #validateForm() {
    const { rows, form, host } = this.#createBindings();
    const __naosAnchor = ((internals) => {
      return formField(host().element)[validateField](internals);
    })(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    (() => host().element[presentValidity]())(this.#internals);
  }
  formResetCallback() {
    this.#currentValue = void 0;
    const { rows, form, host } = this.#createBindings();
    (() => {
      formField(host().element)[resetField]();
    })();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
    if (!this[__naosKernel].mounted) this.#syncFormValue(null);
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    const { rows, form, host } = this.#createBindings();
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
    const node3 = document.createElement("input");
    this.#node3 = node3;
    node3.setAttribute("part", "input");
    node2.append(node3);
    const node4 = document.createElement("button");
    this.#node4 = node4;
    node4.setAttribute("part", "trigger");
    node4.setAttribute("type", "button");
    const node5 = document.createElement("span");
    this.#node5 = node5;
    node5.setAttribute("part", "value-text");
    node4.append(node5);
    node2.append(node4);
    const node6 = document.createElement("button");
    this.#node6 = node6;
    node6.setAttribute("part", "clear-button");
    node6.setAttribute("type", "button");
    node2.append(node6);
    node1.append(node2);
    node0.append(node1);
    const node7 = document.createElement("div");
    this.#node7 = node7;
    node7.setAttribute("part", "positioner");
    node7.setAttribute("popover", "manual");
    node7.setAttribute("hidden", "");
    const node8 = document.createElement("div");
    this.#node8 = node8;
    node8.setAttribute("part", "content");
    const node9 = document.createElement("span");
    node9.style.display = "contents";
    node9.setAttribute("data-naos-control", "for");
    this.#node9 = node9;
    node8.append(node9);
    const node10 = document.createElement("div");
    this.#node10 = node10;
    node10.setAttribute("part", "empty");
    node10.setAttribute("role", "status");
    const text0 = document.createTextNode("");
    this.#text0 = text0;
    node10.append(text0);
    node8.append(node10);
    node7.append(node8);
    node0.append(node7);
    const node11 = document.createElement("span");
    this.#node11 = node11;
    node11.setAttribute("data-live-announcer", "");
    node11.setAttribute("role", "status");
    node0.append(node11);
    this.#root.append(node0);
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
      this.#text0 = this.#requiredHydrationText("text0");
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
    const rows = __naosStateAccessor(this[__naosKernel], "rows");
    const host = __naosHostApi(this[__naosKernel]);
    return { rows, form, host };
  }
  #update(dirtySources) {
    const { rows, form, host } = this.#createBindings();
    if (__naosShouldUpdate(["rows"], dirtySources)) {
      const node9Items = Array.from(rows() ?? []);
      const node9NextRecords = /* @__PURE__ */ new Map();
      const node9Nodes = [];
      for (let node9Index = 0; node9Index < node9Items.length; node9Index += 1) {
        const index = node9Index;
        const row = node9Items[node9Index];
        const for9Key = row.value;
        let node9Record = this.#node9Records.get(for9Key);
        if (!node9Record) {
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
          node9Record = { node: for9Node0, for9Node0, for9Node0Ref: __naosCreateRowRef(this[__naosKernel], for9Node0), for9Node0ListenerpointermoveDispose: null, for9Node0ListenerclickDispose: null, for9Node1, for9Text2, for9Node3, for9Node4 };
        }
        node9Record.value = row;
        node9Record.index = node9Index;
        const for9Node0_id_value = row.id;
        __naosSetAttr(node9Record.for9Node0, "id", for9Node0_id_value);
        const for9Node0_part_value = row.selected ? "option selected-option" : "option";
        __naosSetAttr(node9Record.for9Node0, "part", for9Node0_part_value);
        const for9Node0_data_value_value = row.value;
        __naosSetAttr(node9Record.for9Node0, "data-value", for9Node0_data_value_value);
        const for9Node0_data_disabled_value = row.disabled ? "" : void 0;
        __naosSetAttr(node9Record.for9Node0, "data-disabled", for9Node0_data_disabled_value);
        const for9Node0_data_highlighted_value = row.highlighted ? "" : void 0;
        __naosSetAttr(node9Record.for9Node0, "data-highlighted", for9Node0_data_highlighted_value);
        const for9Node0_aria_selected_value = String(row.selected);
        __naosSetAttr(node9Record.for9Node0, "aria-selected", for9Node0_aria_selected_value, false);
        const for9Node0_aria_disabled_value = String(row.disabled);
        __naosSetAttr(node9Record.for9Node0, "aria-disabled", for9Node0_aria_disabled_value, false);
        const for9Node0_hidden_value = !row.visible;
        __naosSetAttr(node9Record.for9Node0, "hidden", for9Node0_hidden_value);
        node9Record.for9Node0ListenerpointermoveDispose?.();
        node9Record.for9Node0ListenerpointermoveDispose = __naosListen(this[__naosKernel], node9Record.for9Node0, "pointermove", (event, __naosEventSignal) => {
          row.highlight(event, __naosEventSignal);
        }, void 0);
        node9Record.for9Node0ListenerclickDispose?.();
        node9Record.for9Node0ListenerclickDispose = __naosListen(this[__naosKernel], node9Record.for9Node0, "click", (event, __naosEventSignal) => {
          row.choose(event, __naosEventSignal);
        }, void 0);
        node9Record.for9Text2.data = String(row.label);
        node9NextRecords.set(for9Key, node9Record);
        node9Nodes.push(node9Record.node);
      }
      const node9RetainedRecords = new Set(node9NextRecords.values());
      for (const node9StaleRecord of this.#node9Records.values()) {
        if (!node9RetainedRecords.has(node9StaleRecord)) {
          node9StaleRecord.for9Node0Ref();
          node9StaleRecord.for9Node0ListenerpointermoveDispose?.();
          node9StaleRecord.for9Node0ListenerclickDispose?.();
        }
      }
      this.#node9Records = node9NextRecords;
      __naosReconcileKeyed(this.#node9, node9Nodes);
      for (const node9Record of node9NextRecords.values()) {
        const row = node9Record.value;
        const index = node9Record.index;
        node9Record.for9Node0Ref(row.visible && !row.disabled ? row.bind : void 0);
      }
    }
    if (__naosShouldUpdate([], dirtySources)) {
      this.#text0.data = " No options found. ";
    }
  }
};
var stdin_default = ChoiceElement;
export {
  ChoiceElement as Choice,
  stdin_default as default
};
