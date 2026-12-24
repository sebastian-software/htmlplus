// Generated from src/tags.wc.tsx by npm run compile:components (sha256: d1c834664b99841cb99770c3c274f6c724e4878b249c7ae282bf74f9cbb9ccbf).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, attrChanged as __naosAttrChanged, defineProps as __naosDefineProps, hostApi as __naosHostApi, runEffect as __naosRunEffect, delegateRows as __naosDelegateRows, ROW as __naosRow, reconcileKeyedList as __naosReconcileKeyedList, setAttr as __naosSetAttr, childText as __naosChildText, hydrationMarkers as __naosHydrationMarkers, hydrationElement as __naosHydrationElement, flushSync as __naosFlushSync, markAllDirty as __naosMarkAllDirty, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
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
  tagsText,
  validateTags
} from "./tags-behavior.js";
import { tagsStyle } from "./tags-style.js";
import { fillText, i18nText } from "./i18n.js";
var __naosComponentStyles = __naosLazySheet([tagsStyle]);
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  defaults: {
    value: [],
    name: "",
    disabled: false,
    required: false,
    readOnly: false,
    i18n: {}
  },
  props: {
    value: { source: "value", attribute: "value", bit: 1, coerce: (value) => value },
    name: { source: "name", attribute: "name", bit: 2, coerce: (value) => value == null ? "" : String(value), reflect: true },
    disabled: { source: "disabled", attribute: "disabled", bit: 4, coerce: (value) => Boolean(value), reflect: true },
    required: { source: "required", attribute: "required", bit: 8, coerce: (value) => Boolean(value), reflect: true },
    readOnly: { source: "readOnly", attribute: "read-only", bit: 16, coerce: (value) => Boolean(value) },
    i18n: { source: "i18n", attribute: "i18n", bit: 32, coerce: (value) => value }
  },
  attrs: {
    "name": { prop: "name", bit: 2, parse: (value) => value ?? "" },
    "disabled": { prop: "disabled", bit: 4, parse: (value) => value !== null && value !== "false" },
    "required": { prop: "required", bit: 8, parse: (value) => value !== null && value !== "false" },
    "read-only": { prop: "readOnly", bit: 16, parse: (value) => value !== null && value !== "false" }
  },
  styles: __naosComponentStyles
};
var __naosFor2Row;
function __naosCreateFor2Row() {
  if (__naosFor2Row === void 0) {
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
    __naosFor2Row = for2Node0;
  }
  return __naosFor2Row.cloneNode(true);
}
var TagsElement = class _TagsElement extends (globalThis.HTMLElement ?? class {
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
    readOnly: false,
    i18n: {}
  };
  #h;
  #node1;
  #node2;
  #node3;
  #node2Records = [];
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate(),
    update: (kernel, dirty) => kernel.element.#update(dirty),
    effects: (kernel, dirty) => kernel.element.#runEffects(dirty),
    syncFormValue: (kernel, dirty) => kernel.element.#syncFormValue(dirty)
  };
  constructor() {
    super();
    this.#internals = this.attachInternals();
    this[Symbol.for("naos.formControl")] = { formAssociated: true, internals: this.#internals, sync: () => this.#syncFormValue(-1) };
    const hasDeclarativeRoot = Boolean(this.shadowRoot);
    if (!hasDeclarativeRoot) this.attachShadow({ mode: "open", delegatesFocus: true });
    const kernel = __naosCreateKernel(this, _TagsElement.#kernelSpec, this.#props, void 0, hasDeclarativeRoot);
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
  #syncFormValue(dirty) {
    this.#internals.setFormValue(tagEntries(this.#props.name, this.#props.value), JSON.stringify(this.#props.value));
    this.#validateForm();
  }
  #validateForm() {
    const __naosAnchor = ((internals) => tagField(this.#host().element)[validateTags](internals, this.#props.required, this.#props.disabled || this.#formDisabled))(this.#internals);
    if (this.#customError) this.#internals.setValidity({ customError: true }, this.#customError, __naosAnchor?.nodeType === 1 ? __naosAnchor : void 0);
    (() => tagField(this.#host().element)[presentValidity]())(this.#internals);
  }
  formResetCallback() {
    (() => {
      tagField(this.#host().element)[resetTags]();
    })();
    __naosMarkAllDirty(this[__naosKernel]);
    __naosFlushSync(this[__naosKernel]);
  }
  formStateRestoreCallback(__naosSavedState, __naosRestoreMode) {
    ((state, _mode) => {
      const restored = typeof state === "string" ? parseTags(state) : null;
      if (restored) tagField(this.#host().element).value = restored;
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
    node0.setAttribute("part", "control");
    const node1 = document.createElement("div");
    this.#node1 = node1;
    node1.setAttribute("part", "tokens");
    this.#node2 = node1;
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
      const markers = __naosHydrationMarkers(this.#root);
      this.#node1 = __naosHydrationElement(markers, "node1");
      this.#node2 = this.#node1;
      this.#node3 = __naosHydrationElement(markers, "node3");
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
    __naosDelegateRows(this.#node2, "click", {
      for2Node3: (__naosEvent, node2Record) => {
        const tag = node2Record.value;
        const index = node2Record.index;
        (() => {
          removeTag(tagField(this.#host().element), tag);
        })(__naosEvent);
      }
    });
    this.#node3.addEventListener("keydown", (__naosEvent) => {
      ((event) => {
        handleTagKey(tagField(this.#host().element), event);
      })(__naosEvent);
    });
    this.#node3.addEventListener("blur", (__naosEvent) => {
      ((event) => {
        commitDraft(tagField(this.#host().element), event.currentTarget);
      })(__naosEvent);
    });
    this.#node3.addEventListener("input", (__naosEvent) => {
      ((event) => {
        event.stopPropagation();
      })(__naosEvent);
    });
    this.#node3.addEventListener("change", (__naosEvent) => {
      ((event) => {
        event.stopPropagation();
      })(__naosEvent);
    });
  }
  #host() {
    return (this.#h ??= __naosHostApi(this[__naosKernel]))();
  }
  #runEffects(dirty) {
    __naosRunEffect(this[__naosKernel], 0, null, null, () => {
      void this.#props.value;
      addRemoveIcons(this.#host().root);
    });
  }
  #update(dirty) {
    {
      const node2Source = this.#props.value ?? [];
      const node2Items = Array.isArray(node2Source) ? node2Source : Array.from(node2Source);
      this.#node2Records = __naosReconcileKeyedList(this.#node2, this.#node2Records, node2Items, (tag, index) => tag, (node2Value, node2Index, node2Key) => this.#node2CreateRecord(node2Value, node2Index, node2Key), (node2Record, node2Value, node2Index) => this.#node2PatchRecord(node2Record, node2Value, node2Index, dirty));
    }
    if (dirty & 4) {
      const node3_disabled_value = this.#props.disabled || this.#formDisabled;
      __naosSetAttr(this.#node3, "disabled", Boolean(node3_disabled_value));
      this.#node3.disabled = Boolean(node3_disabled_value);
    }
    if (dirty & 16) {
      const node3_readonly_value = this.#props.readOnly;
      __naosSetAttr(this.#node3, "readonly", node3_readonly_value);
    }
  }
  #node2CreateRecord(node2Value, node2Index, node2Key) {
    const for2Node0 = __naosCreateFor2Row();
    const for2Node1 = for2Node0.firstChild;
    const for2Text2 = for2Node1.firstChild;
    const for2Node3 = for2Node1.nextSibling;
    const node2Record = { key: node2Key, node: for2Node0, value: node2Value, index: node2Index, for2Text2, for2Value0: void 0, for2Node3, for2Value1: void 0, for2Value2: void 0 };
    const tag = node2Record.value;
    const index = node2Record.index;
    for2Node0[__naosRow] = node2Record;
    const for2Value0 = __naosChildText(tag);
    node2Record.for2Value0 = for2Value0;
    if (for2Value0 !== "") node2Record.for2Text2.data = for2Value0;
    const for2Value1Raw = index;
    const for2Value1 = for2Value1Raw == null || for2Value1Raw === false ? null : String(for2Value1Raw);
    node2Record.for2Value1 = for2Value1;
    if (for2Value1 !== null) node2Record.for2Node3.setAttribute("data-index", for2Value1);
    const for2Value2Raw = fillText(i18nText(tagsText, this.#props.i18n, "remove"), tag);
    const for2Value2 = for2Value2Raw == null ? null : String(for2Value2Raw);
    node2Record.for2Value2 = for2Value2;
    if (for2Value2 !== null) node2Record.for2Node3.setAttribute("aria-label", for2Value2);
    const for2Node3_disabled_value = this.#props.disabled || this.#formDisabled || this.#props.readOnly;
    __naosSetAttr(node2Record.for2Node3, "disabled", Boolean(for2Node3_disabled_value));
    node2Record.for2Node3.disabled = Boolean(for2Node3_disabled_value);
    return node2Record;
  }
  #node2PatchRecord(node2Record, tag, node2Index, dirty) {
    node2Record.value = tag;
    node2Record.index = node2Index;
    const index = node2Index;
    if (dirty & 1) {
      const for2Value0 = __naosChildText(tag);
      if (for2Value0 !== node2Record.for2Value0) {
        node2Record.for2Value0 = for2Value0;
        node2Record.for2Text2.data = for2Value0;
      }
      const for2Value1Raw = index;
      const for2Value1 = for2Value1Raw == null || for2Value1Raw === false ? null : String(for2Value1Raw);
      if (for2Value1 !== node2Record.for2Value1) {
        node2Record.for2Value1 = for2Value1;
        if (for2Value1 === null) node2Record.for2Node3.removeAttribute("data-index");
        else node2Record.for2Node3.setAttribute("data-index", for2Value1);
      }
    }
    const for2Value2Raw = fillText(i18nText(tagsText, this.#props.i18n, "remove"), tag);
    const for2Value2 = for2Value2Raw == null ? null : String(for2Value2Raw);
    if (for2Value2 !== node2Record.for2Value2) {
      node2Record.for2Value2 = for2Value2;
      if (for2Value2 === null) node2Record.for2Node3.removeAttribute("aria-label");
      else node2Record.for2Node3.setAttribute("aria-label", for2Value2);
    }
    if (dirty & 20) {
      const for2Node3_disabled_value = this.#props.disabled || this.#formDisabled || this.#props.readOnly;
      __naosSetAttr(node2Record.for2Node3, "disabled", Boolean(for2Node3_disabled_value));
      node2Record.for2Node3.disabled = Boolean(for2Node3_disabled_value);
    }
  }
};
__naosDefineProps(TagsElement, __naosComponentSpec);
var stdin_default = TagsElement;
export {
  TagsElement as Tags,
  stdin_default as default
};
