// Generated from src/tags.wc.tsx by npm run compile:components (sha256: 790047c3916974fcb78fb94a644e30ef6e2ec3eefbec63dbcb7904fdb94449a8).
import { K as __naosKernel, connect as __naosConnect, findHydrationMarker as __naosFindHydrationMarker, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, attrChanged as __naosAttrChanged, defineProps as __naosDefineProps, hostApi as __naosHostApi, shouldUpdate as __naosShouldUpdate, runEffect as __naosRunEffect, listen as __naosListen, reconcileKeyed as __naosReconcileKeyed, setAttr as __naosSetAttr, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { presentValidity } from "./naos-form.js";
import {
  addRemoveIcons,
  commitDraft,
  handleTagKey,
  parseTags,
  removeTag,
  resetTags,
  tagEntries,
  tagField,
  validateTags
} from "./tags-behavior.js";
import { tagsStyle } from "./tags-style.js";
var __naosComponentStyles = __naosLazySheet([tagsStyle]);
var __naosComponentSpec = {
  shadow: true,
  defaults: {
    value: [],
    name: "",
    disabled: false,
    required: false,
    readOnly: false
  },
  props: {
    value: { source: "value", attribute: "value", coerce: (value) => value, reflect: false },
    name: { source: "name", attribute: "name", coerce: (value) => value == null ? "" : String(value), reflect: true },
    disabled: { source: "disabled", attribute: "disabled", coerce: (value) => Boolean(value), reflect: true },
    required: { source: "required", attribute: "required", coerce: (value) => Boolean(value), reflect: true },
    readOnly: { source: "readOnly", attribute: "read-only", coerce: (value) => Boolean(value), reflect: true }
  },
  attrs: {
    "name": { prop: "name", parse: (value) => value ?? "" },
    "disabled": { prop: "disabled", parse: (value) => value !== null },
    "required": { prop: "required", parse: (value) => value !== null },
    "read-only": { prop: "readOnly", parse: (value) => value !== null }
  },
  styles: __naosComponentStyles
};
var TagsElement = class extends (globalThis.HTMLElement ?? class {
}) {
  static formAssociated = true;
  static get observedAttributes() {
    return ["name", "disabled", "required", "read-only"];
  }
  #root;
  #customError = "";
  #internals;
  #formDisabled = false;
  #props = {
    value: [],
    name: "",
    disabled: false,
    required: false,
    readOnly: false
  };
  #node0;
  #node1;
  #node2;
  #node3;
  #node2Records = /* @__PURE__ */ new Map();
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
      update: (_kernel, dirtySources) => this.#update(dirtySources),
      effects: (_kernel, dirtySources) => this.#runEffects(dirtySources),
      syncFormValue: (_kernel, dirtySources) => this.#syncFormValue(dirtySources)
    });
    this.#root = kernel.root;
    kernel.props = this.#props;
    this[__naosKernel] = kernel;
  }
  connectedCallback() {
    __naosConnect(this[__naosKernel]);
  }
  disconnectedCallback() {
    __naosDisconnect(this[__naosKernel]);
  }
  attributeChangedCallback(name, oldValue, newValue) {
    __naosAttrChanged(this[__naosKernel], name, oldValue, newValue);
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
    const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
    if (__naosShouldUpdate(null, dirtySources)) {
      this.#internals.setFormValue(tagEntries(name, value), JSON.stringify(value));
    }
    this.#validateForm();
  }
  #validateForm() {
    const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
    const __naosAnchor = ((internals) => tagField(host().element)[validateTags](internals, required, disabled))(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    (() => tagField(host().element)[presentValidity]())(this.#internals);
  }
  formResetCallback() {
    const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
    (() => {
      tagField(host().element)[resetTags]();
    })();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
    ((state, _mode) => {
      const restored = typeof state === "string" ? parseTags(state) : null;
      if (restored) tagField(host().element).value = restored;
    })(__naosSavedState, __naosRestoreMode);
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formDisabledCallback(disabled) {
    this.#formDisabled = disabled;
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  #mount() {
    const node0 = document.createElement("div");
    this.#node0 = node0;
    node0.setAttribute("part", "control");
    const node1 = document.createElement("div");
    this.#node1 = node1;
    node1.setAttribute("part", "tokens");
    const node2 = document.createElement("span");
    node2.style.display = "contents";
    node2.setAttribute("data-naos-control", "for");
    this.#node2 = node2;
    node1.append(node2);
    node0.append(node1);
    const node3 = document.createElement("input");
    this.#node3 = node3;
    node3.setAttribute("part", "input");
    node3.setAttribute("type", "text");
    node3.setAttribute("autocomplete", "off");
    node3.setAttribute("placeholder", "Add a tag\u2026");
    node0.append(node3);
    this.#root.append(node0);
    this.#installEventListeners();
  }
  #hydrate() {
    try {
      this.#node0 = this.#requiredHydrationElement("node0");
      this.#node1 = this.#requiredHydrationElement("node1");
      this.#node2 = this.#requiredHydrationElement("node2");
      this.#node3 = this.#requiredHydrationElement("node3");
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
    __naosListen(this[__naosKernel], this.#node3, "keydown", (event, __naosEventSignal) => {
      const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
      ((event2) => {
        handleTagKey(tagField(host().element), event2);
      })(event, __naosEventSignal);
    });
    __naosListen(this[__naosKernel], this.#node3, "blur", (event, __naosEventSignal) => {
      const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
      ((event2) => {
        commitDraft(tagField(host().element), event2.currentTarget);
      })(event, __naosEventSignal);
    });
    __naosListen(this[__naosKernel], this.#node3, "input", (event, __naosEventSignal) => {
      const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
      ((event2) => {
        event2.stopPropagation();
      })(event, __naosEventSignal);
    });
    __naosListen(this[__naosKernel], this.#node3, "change", (event, __naosEventSignal) => {
      const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
      ((event2) => {
        event2.stopPropagation();
      })(event, __naosEventSignal);
    });
  }
  #createBindings() {
    const value = this.#props.value;
    const name = this.#props.name;
    const disabled = this.#props.disabled || this.#formDisabled;
    const required = this.#props.required;
    const readOnly = this.#props.readOnly;
    const form = this[Symbol.for("naos.formControl")];
    const host = __naosHostApi(this[__naosKernel]);
    return { value, name, disabled, required, readOnly, form, host };
  }
  #runEffects(dirtySources) {
    const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
    __naosRunEffect(this[__naosKernel], 0, dirtySources, ["value"], () => {
      void value;
      addRemoveIcons(host().root);
    });
  }
  #update(dirtySources) {
    const { value, name, disabled, required, readOnly, form, host } = this.#createBindings();
    if (__naosShouldUpdate(null, dirtySources)) {
      const node2Items = Array.from(value ?? []);
      const node2NextRecords = /* @__PURE__ */ new Map();
      const node2Nodes = [];
      for (let node2Index = 0; node2Index < node2Items.length; node2Index += 1) {
        const index = node2Index;
        const tag = node2Items[node2Index];
        const for2Key = tag;
        let node2Record = this.#node2Records.get(for2Key);
        if (!node2Record) {
          const for2Node0 = document.createElement("span");
          for2Node0.setAttribute("part", "tag");
          const for2Node1 = document.createElement("span");
          for2Node1.setAttribute("part", "tag-label");
          const for2Text2 = document.createTextNode("");
          for2Node1.append(for2Text2);
          for2Node0.append(for2Node1);
          const for2Node3 = document.createElement("button");
          for2Node3.setAttribute("type", "button");
          for2Node3.setAttribute("part", "remove-button");
          for2Node0.append(for2Node3);
          node2Record = { node: for2Node0, for2Node0, for2Node1, for2Text2, for2Node3, for2Node3ListenerclickDispose: null };
        }
        node2Record.value = tag;
        node2Record.index = node2Index;
        node2Record.for2Text2.data = String(tag);
        const for2Node3_data_index_value = index;
        __naosSetAttr(node2Record.for2Node3, "data-index", for2Node3_data_index_value);
        const for2Node3_aria_label_value = `Remove ${tag}`;
        __naosSetAttr(node2Record.for2Node3, "aria-label", for2Node3_aria_label_value, false);
        const for2Node3_disabled_value = disabled || readOnly;
        __naosSetAttr(node2Record.for2Node3, "disabled", Boolean(for2Node3_disabled_value));
        node2Record.for2Node3.disabled = Boolean(for2Node3_disabled_value);
        node2Record.for2Node3ListenerclickDispose?.();
        node2Record.for2Node3ListenerclickDispose = __naosListen(this[__naosKernel], node2Record.for2Node3, "click", (event, __naosEventSignal) => {
          (() => {
            removeTag(tagField(host().element), tag);
          })(event, __naosEventSignal);
        }, void 0);
        node2NextRecords.set(for2Key, node2Record);
        node2Nodes.push(node2Record.node);
      }
      const node2RetainedRecords = new Set(node2NextRecords.values());
      for (const node2StaleRecord of this.#node2Records.values()) {
        if (!node2RetainedRecords.has(node2StaleRecord)) {
          node2StaleRecord.for2Node3ListenerclickDispose?.();
        }
      }
      this.#node2Records = node2NextRecords;
      __naosReconcileKeyed(this.#node2, node2Nodes);
    }
    if (__naosShouldUpdate(["disabled"], dirtySources)) {
      const node3_disabled_value = disabled;
      __naosSetAttr(this.#node3, "disabled", Boolean(node3_disabled_value));
      this.#node3.disabled = Boolean(node3_disabled_value);
    }
    if (__naosShouldUpdate(["readOnly"], dirtySources)) {
      const node3_readonly_value = readOnly;
      __naosSetAttr(this.#node3, "readonly", node3_readonly_value);
    }
  }
};
__naosDefineProps(TagsElement, __naosComponentSpec);
var stdin_default = TagsElement;
export {
  TagsElement as Tags,
  stdin_default as default
};
