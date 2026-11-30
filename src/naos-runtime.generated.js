// Generated from @naos-ui/runtime (Apache-2.0).
var templateHtmlPolicy;
function createTemplate(html) {
  const template = document.createElement("template");
  try {
    template.innerHTML = templateHtmlPolicy?.createHTML(html) ?? html;
  } catch (error) {
    throw new Error(
      "Naos could not initialize a template. If this application enforces Trusted Types, call configureTemplateHtmlPolicy() with an application-owned policy before connecting template-backend components.",
      { cause: error }
    );
  }
  return template;
}
function createNaosEvent(name, detail, options = {}) {
  return new CustomEvent(name, {
    bubbles: options.bubbles ?? true,
    cancelable: options.cancelable ?? false,
    composed: options.composed ?? true,
    detail
  });
}
function scheduleNaosUpdate(callback) {
  if (typeof queueMicrotask === "function") {
    queueMicrotask(callback);
    return;
  }
  Promise.resolve().then(callback);
}
var K = Symbol("naos.kernel");
function findHydrationMarker(root, selector) {
  const match = root.querySelector(selector);
  if (match) return match;
  for (const template of root.querySelectorAll("template")) {
    if (!template.content) continue;
    const nested = findHydrationMarker(template.content, selector);
    if (nested) return nested;
  }
  return null;
}
function resolveTemplateHoles(fragment, paths, textHoleIndexes) {
  const holes = paths.map((path) => {
    let node = fragment;
    for (const index of path) {
      const child = node.childNodes[index];
      if (!child) {
        throw new Error(`Naos template hole is missing at child path ${path.join(".")}.`);
      }
      node = child;
    }
    return node;
  });
  for (const index of textHoleIndexes) {
    const placeholder = holes[index];
    if (!(placeholder instanceof Comment)) {
      throw new Error(`Naos template text hole ${index} is not a comment placeholder.`);
    }
    const text = document.createTextNode("");
    placeholder.replaceWith(text);
    holes[index] = text;
  }
  return holes.map((hole, index) => {
    if (hole instanceof Element || hole instanceof Text) {
      return hole;
    }
    throw new Error(`Naos template hole ${index} is not an Element or Text node.`);
  });
}
var metadataKey = Symbol.for("naos.component.metadata");
var keyedBindingsKey = Symbol("naos.keyed.bindings");
var registrationWarningEmitted = false;
function createKernel(element, spec) {
  const existingRoot = element.shadowRoot;
  const usesShadowRoot = spec.shadow ?? true;
  const root = usesShadowRoot ? existingRoot ?? element.attachShadow({ mode: "open" }) : element;
  return {
    element,
    spec,
    root,
    usesDeclarativeRoot: spec.usesDeclarativeRoot ?? Boolean(existingRoot),
    mounted: false,
    dirty: /* @__PURE__ */ new Set(),
    needsFullUpdate: true,
    flushScheduled: false,
    props: { ...spec.defaults },
    state: {},
    nodes: {},
    refs: {},
    computed: /* @__PURE__ */ new Map(),
    hostId: "",
    lifecycleAbort: new AbortController(),
    updateAbort: new AbortController(),
    pendingUpdateResolvers: [],
    queuedHostTasks: [],
    eventAbortControllers: /* @__PURE__ */ new Set(),
    effectsConnected: false,
    effectCleanups: [],
    stylesAdopted: false,
    keyedBindings: /* @__PURE__ */ new Map()
  };
}
function defineProps(elementConstructor, spec) {
  for (const [name, definition] of Object.entries(spec.props ?? {})) {
    Object.defineProperty(elementConstructor.prototype, name, {
      configurable: true,
      get() {
        return requiredKernel(this).props[name];
      },
      set(value) {
        setProp(requiredKernel(this), definition.source ?? name, definition, value);
      }
    });
  }
}
function setProp(kernel, name, definition, value) {
  const nextValue = definition.coerce(value);
  kernel.props[name] = nextValue;
  markDirty(kernel, name);
  if (definition.reflect && definition.attribute) {
    reflectProp(kernel.element, definition.attribute, nextValue);
  }
  flushSync(kernel);
}
function attrChanged(kernel, name, oldValue, newValue) {
  if (oldValue === newValue) return;
  const definition = kernel.spec.attrs?.[name];
  if (!definition) return;
  kernel.props[definition.prop] = definition.parse(newValue);
  markDirty(kernel, definition.prop);
  flushSync(kernel);
}
function prepareDom(kernel) {
  if (kernel.domPrepared) return;
  if (!kernel.stylesAdopted) {
    adoptStyles(kernel);
    kernel.stylesAdopted = true;
  }
  kernel.spec.initState?.(kernel);
  if (kernel.usesDeclarativeRoot) {
    kernel.spec.hydrate?.(kernel);
  } else {
    kernel.spec.mount?.(kernel);
  }
  kernel.spec.initFormActions?.(kernel);
  kernel.domPrepared = true;
}
function prepareShadow(element) {
  const kernel = requiredKernel(element);
  if (!(kernel.root instanceof ShadowRoot)) throw new Error("Expected a compiled shadow component.");
  prepareDom(kernel);
  return kernel.root;
}
function connect(kernel) {
  if (!kernel.mounted) {
    ensureHostId(kernel);
    prepareDom(kernel);
    kernel.mounted = true;
  } else {
    markAllDirty(kernel);
  }
  kernel.effectsConnected = true;
  const signal = kernel.lifecycleAbort.signal;
  for (const enhance of kernel.formEnhancements ?? []) {
    if (signal.aborted) break;
    const cleanup = enhance();
    if (signal.aborted) cleanup();
    else signal.addEventListener("abort", cleanup, { once: true });
  }
  kernel.spec.connected?.(kernel);
  flushSync(kernel);
}
function registerFormEnhancement(kernel, enhance) {
  const enhancements = kernel.formEnhancements ??= [];
  enhancements.push(enhance);
}
function disconnect(kernel) {
  kernel.effectsConnected = false;
  kernel.flushScheduled = false;
  kernel.spec.disconnected?.(kernel);
  abortEventHandlers(kernel);
  kernel.lifecycleAbort.abort();
  abortHostUpdateScope(kernel);
  cleanupEffects(kernel);
  kernel.lifecycleAbort = new AbortController();
}
function markDirty(kernel, source) {
  kernel.dirty.add(source);
  kernel.computed.clear();
}
function markAllDirty(kernel) {
  kernel.needsFullUpdate = true;
  kernel.dirty.clear();
  kernel.computed.clear();
}
function scheduleFlush(kernel) {
  if (kernel.flushScheduled) return;
  kernel.flushScheduled = true;
  scheduleNaosUpdate(() => {
    if (!kernel.flushScheduled) return;
    kernel.flushScheduled = false;
    flush(kernel);
  });
}
function flushSync(kernel) {
  kernel.flushScheduled = false;
  flush(kernel);
}
function flush(kernel) {
  if (!kernel.mounted) return;
  let flushError;
  let didFail = false;
  beginHostUpdateScope(kernel);
  try {
    const dirty = consumeDirtySources(kernel);
    kernel.computed.clear();
    kernel.spec.update?.(kernel, dirty);
    runKeyedBindings(kernel, dirty);
    kernel.spec.syncFormValue?.(kernel, dirty);
    if (kernel.effectsConnected) {
      kernel.spec.effects?.(kernel, dirty);
    }
  } catch (error) {
    flushError = error;
    didFail = true;
    markAllDirty(kernel);
  } finally {
    finishHostUpdateScope(kernel);
  }
  if (didFail) reportError(kernel, flushError);
}
function shouldUpdate(dependencies, dirty) {
  if (dirty === null || dependencies === null) return true;
  return dependencies.some((source) => dirty.has(source));
}
function stateAccessor(kernel, name) {
  const read = (() => kernel.state[name]);
  read.set = (value) => {
    if (Object.is(kernel.state[name], value)) return;
    const previousValue = kernel.state[name];
    kernel.state[name] = value;
    markDirty(kernel, name);
    markKeyedSelectorsDirty(kernel, name, previousValue, value);
    scheduleFlush(kernel);
  };
  read.update = (updater) => {
    read.set(updater(read()));
  };
  return read;
}
function computedAccessor(kernel, name, compute) {
  return () => {
    if (!kernel.computed.has(name)) {
      kernel.computed.set(name, compute());
    }
    return kernel.computed.get(name);
  };
}
function emitter(kernel, name) {
  return {
    emit(detail) {
      kernel.element.dispatchEvent(createNaosEvent(name, detail));
    }
  };
}
function hostApi(kernel) {
  return () => ({
    id: kernel.hostId,
    element: kernel.element,
    root: kernel.root,
    props: kernel.props,
    signal: kernel.lifecycleAbort.signal,
    update: () => new Promise((resolve) => {
      kernel.pendingUpdateResolvers.push(resolve);
      markAllDirty(kernel);
      scheduleFlush(kernel);
    }),
    queueTask: (task) => {
      kernel.queuedHostTasks.push(task);
      scheduleFlush(kernel);
    },
    flushSync: () => flushSync(kernel)
  });
}
function listen(kernel, node, type, handler, options) {
  let controller;
  const listener = (event) => {
    controller?.abort();
    const nextController = new AbortController();
    controller = nextController;
    kernel.eventAbortControllers.add(nextController);
    const signal = nextController.signal;
    signal.addEventListener("abort", () => kernel.eventAbortControllers.delete(nextController), {
      once: true
    });
    handler(event, signal);
  };
  node.addEventListener(type, listener, options);
  return () => {
    controller?.abort();
    node.removeEventListener(
      type,
      listener,
      typeof options === "boolean" ? options : options?.capture
    );
  };
}
function runEffect(kernel, index, dirty, dependencies, body) {
  if (!shouldUpdate(dependencies, dirty)) return;
  cleanupEffect(kernel, index);
  const cleanup = body();
  if (typeof cleanup === "function") {
    kernel.effectCleanups[index] = cleanup;
  }
}
function setAttr(element, name, value, removeFalse = true) {
  if (value == null || removeFalse && value === false) {
    element.removeAttribute(name);
    return;
  }
  element.setAttribute(name, String(value));
}
function clx(...inputs) {
  const classes = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === "string" || typeof input === "number") {
      classes.push(String(input));
      continue;
    }
    if (Array.isArray(input)) {
      const nested = clx(...input);
      if (nested) classes.push(nested);
      continue;
    }
    if (typeof input === "object") {
      for (const [name, active] of Object.entries(input)) {
        if (active) classes.push(name);
      }
    }
  }
  return classes.join(" ");
}
function applyStyleValue(target, cache, value) {
  if (value !== null && typeof value === "object") {
    if (cache.raw) {
      target.removeAttribute("style");
      cache.raw = false;
    }
    applySpreadStyles(target, cache, value);
    return;
  }
  cache.styles.clear();
  if (value == null || value === false) {
    target.removeAttribute("style");
    cache.raw = false;
    return;
  }
  target.setAttribute("style", String(value));
  cache.raw = true;
}
function applySpreadAttributes(target, cache, values) {
  const next = values ?? {};
  const seen = /* @__PURE__ */ new Set();
  for (const [name, value] of Object.entries(next)) {
    seen.add(name);
    applySpreadValue(target, cache, name, value);
  }
  for (const name of Array.from(cache.names)) {
    if (!seen.has(name)) removeSpreadValue(target, cache, name);
  }
  cache.names = seen;
}
function applySpreadValue(target, cache, name, value) {
  const eventName = eventNameFromSpreadKey(name);
  if (eventName) {
    const previous = cache.listeners.get(name);
    if (previous) target.removeEventListener(eventName, previous);
    if (typeof value === "function") {
      const listener = value;
      target.addEventListener(eventName, listener);
      cache.listeners.set(name, listener);
    } else {
      cache.listeners.delete(name);
    }
    return;
  }
  if (name === "style") {
    applyStyleValue(target, cache, value);
    return;
  }
  const attributeName = attributeNameFromSpreadKey(name);
  if (value == null || value === false && !attributeName.startsWith("aria-")) {
    target.removeAttribute(attributeName);
  } else {
    const attributeValue = attributeName.startsWith("aria-") ? String(value) : value === true ? "" : String(value);
    target.setAttribute(attributeName, attributeValue);
  }
  if (name in target && !attributeName.startsWith("aria-") && !attributeName.startsWith("data-")) {
    try {
      ;
      target[name] = value == null ? "" : value;
    } catch {
    }
  }
}
function removeSpreadValue(target, cache, name) {
  const eventName = eventNameFromSpreadKey(name);
  if (eventName) {
    const previous = cache.listeners.get(name);
    if (previous) target.removeEventListener(eventName, previous);
    cache.listeners.delete(name);
    return;
  }
  if (name === "style") {
    applyStyleValue(target, cache, null);
    return;
  }
  const attributeName = attributeNameFromSpreadKey(name);
  target.removeAttribute(attributeName);
  if (name in target && !attributeName.startsWith("aria-") && !attributeName.startsWith("data-")) {
    try {
      ;
      target[name] = false;
    } catch {
    }
  }
}
function applySpreadStyles(target, cache, styles) {
  const seen = /* @__PURE__ */ new Set();
  for (const [property, value] of Object.entries(styles)) {
    if (value == null || value === false) continue;
    seen.add(property);
    setStyleProperty(target, property, String(value));
  }
  for (const property of Array.from(cache.styles)) {
    if (!seen.has(property)) setStyleProperty(target, property, null);
  }
  cache.styles = seen;
}
function setStyleProperty(target, property, value) {
  if (property.startsWith("--")) {
    if (value == null) target.style.removeProperty(property);
    else target.style.setProperty(property, value);
    return;
  }
  ;
  target.style[property] = value ?? "";
}
function attributeNameFromSpreadKey(name) {
  if (name === "className") return "class";
  if (name === "htmlFor") return "for";
  return name;
}
var compoundDomEvents = /* @__PURE__ */ new Set([
  "animation-cancel",
  "animation-end",
  "animation-iteration",
  "animation-start",
  "aux-click",
  "before-input",
  "before-match",
  "before-toggle",
  "can-play",
  "can-play-through",
  "composition-end",
  "composition-start",
  "composition-update",
  "context-lost",
  "context-menu",
  "context-restored",
  "cue-change",
  "dbl-click",
  "drag-end",
  "drag-enter",
  "drag-exit",
  "drag-leave",
  "drag-over",
  "drag-start",
  "duration-change",
  "focus-in",
  "focus-out",
  "form-data",
  "fullscreen-change",
  "fullscreen-error",
  "got-pointer-capture",
  "key-down",
  "key-press",
  "key-up",
  "loaded-data",
  "loaded-metadata",
  "load-start",
  "lost-pointer-capture",
  "mouse-down",
  "mouse-enter",
  "mouse-leave",
  "mouse-move",
  "mouse-out",
  "mouse-over",
  "mouse-up",
  "pointer-cancel",
  "pointer-down",
  "pointer-enter",
  "pointer-leave",
  "pointer-move",
  "pointer-out",
  "pointer-over",
  "pointer-raw-update",
  "pointer-up",
  "rate-change",
  "scroll-end",
  "security-policy-violation",
  "selection-change",
  "select-start",
  "slot-change",
  "time-update",
  "touch-cancel",
  "touch-end",
  "touch-move",
  "touch-start",
  "transition-cancel",
  "transition-end",
  "transition-run",
  "transition-start",
  "volume-change",
  "webkit-animation-end",
  "webkit-animation-iteration",
  "webkit-animation-start",
  "webkit-transition-end"
]);
function eventNameFromSpreadKey(name) {
  if (!/^on[A-Z]/.test(name)) return null;
  const eventName = name.slice(2).replace(/([A-Z])/g, "-$1").replace(/^-/, "").toLowerCase();
  return compoundDomEvents.has(eventName) ? eventName.replaceAll("-", "") : eventName;
}
function lazySheet(sources) {
  let sheet;
  return () => {
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(sources.join("\n"));
    }
    return sheet;
  };
}
function createRowRef(kernel, node) {
  let active;
  function release() {
    const binding = active;
    if (!binding) return;
    active = void 0;
    binding.signal.removeEventListener("abort", release);
    if (typeof binding.cleanup === "function") binding.cleanup();
  }
  return (callback) => {
    if (!callback || !kernel.effectsConnected) {
      release();
      return;
    }
    if (active?.callback === callback) return;
    release();
    if (active || !kernel.effectsConnected) return;
    const binding = { callback, signal: kernel.lifecycleAbort.signal };
    active = binding;
    binding.signal.addEventListener("abort", release, { once: true });
    try {
      const cleanup = callback(node);
      if (active === binding) binding.cleanup = cleanup;
      else if (typeof cleanup === "function") cleanup();
    } catch (error) {
      if (active === binding) release();
      throw error;
    }
  };
}
function reconcileKeyed(container, recordsOrNodes, items, keyOf, build, patch, dispose) {
  if (Array.isArray(recordsOrNodes)) {
    reconcileKeyedNodes(container, recordsOrNodes);
    return;
  }
  const records = recordsOrNodes;
  const nextRecords = /* @__PURE__ */ new Map();
  const nodes = [];
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const key = keyOf(item, index);
    const record = records.get(key) ?? build(item, index);
    patch(record, item, index);
    nextRecords.set(key, record);
    nodes.push(record.node);
  }
  reconcileKeyedNodes(container, nodes);
  if (dispose) {
    for (const [key, record] of records) {
      if (!nextRecords.has(key)) dispose(record);
    }
  }
  return nextRecords;
}
function reconcileKeyedNodes(container, nodes) {
  let cursor = container.firstChild;
  for (const node of nodes) {
    if (cursor === node) {
      cursor = cursor.nextSibling;
    } else {
      container.insertBefore(node, cursor);
    }
  }
  while (cursor) {
    const next = cursor.nextSibling;
    container.removeChild(cursor);
    cursor = next;
  }
}
function registerKeyedBinding(kernel, selector, key, record, bindingName, update) {
  const token = keyedSelectorToken(selector, key);
  const bindingsByName = record[keyedBindingsKey] ??= /* @__PURE__ */ new Map();
  const previousToken = bindingsByName.get(bindingName);
  if (previousToken && previousToken !== token) {
    unregisterKeyedBindingToken(kernel, previousToken, record, bindingName);
  }
  const registry = keyedRegistry(kernel);
  let records = registry.get(token);
  if (!records) {
    records = /* @__PURE__ */ new Map();
    registry.set(token, records);
  }
  let bindings = records.get(record);
  if (!bindings) {
    bindings = /* @__PURE__ */ new Map();
    records.set(record, bindings);
  }
  bindings.set(bindingName, update);
  bindingsByName.set(bindingName, token);
}
function unregisterKeyedBindings(kernel, record) {
  const bindingsByName = record[keyedBindingsKey];
  if (!bindingsByName) return;
  for (const [bindingName, token] of bindingsByName) {
    unregisterKeyedBindingToken(kernel, token, record, bindingName);
  }
  bindingsByName.clear();
}
function defineComponent(tagName, elementConstructor, metadata) {
  Object.defineProperty(elementConstructor, metadataKey, {
    configurable: true,
    value: Object.freeze(metadata)
  });
  const registry = globalThis.customElements;
  if (!registry) return;
  const registered = registry.get(tagName);
  if (!registered) {
    registry.define(tagName, elementConstructor);
    return;
  }
  if (registered === elementConstructor) return;
  const registeredMetadata = registered[metadataKey];
  if (registeredMetadata?.packageName === metadata.packageName && registeredMetadata?.packageVersion === metadata.packageVersion) {
    return;
  }
  if (registrationWarningEmitted) return;
  registrationWarningEmitted = true;
  const registeredOwner = registeredMetadata?.packageName && registeredMetadata.packageVersion ? `${registeredMetadata.packageName}@${registeredMetadata.packageVersion}` : "unknown";
  const attemptedOwner = metadata.packageVersion ? `${metadata.packageName}@${metadata.packageVersion}` : `${metadata.packageName}@unknown`;
  console.warn(
    `naos-ui: <${metadata.tagName}> is already registered by ${registeredOwner} (attempted: ${attemptedOwner}). Running two versions of the same package on one page is not supported; the first registration wins.`
  );
}
function resetRegistrationWarningForTesting() {
  registrationWarningEmitted = false;
}
function requiredKernel(element) {
  const kernel = element[K];
  if (!kernel) {
    throw new Error("Naos property accessed before its kernel was created.");
  }
  return kernel;
}
function reflectProp(element, name, value) {
  if (typeof value === "boolean") {
    if (value) element.setAttribute(name, "");
    else element.removeAttribute(name);
    return;
  }
  const next = String(value);
  if (element.getAttribute(name) !== next) element.setAttribute(name, next);
}
function adoptStyles(kernel) {
  const styles = kernel.spec.styles;
  if (!styles) return;
  const sheet = styles();
  if (kernel.root instanceof ShadowRoot) {
    kernel.root.adoptedStyleSheets = [sheet];
    return;
  }
  const root = kernel.element.getRootNode();
  if ("adoptedStyleSheets" in root) {
    const styleRoot = root;
    if (!styleRoot.adoptedStyleSheets.includes(sheet)) {
      styleRoot.adoptedStyleSheets = [...styleRoot.adoptedStyleSheets, sheet];
    }
  }
}
function consumeDirtySources(kernel) {
  if (kernel.needsFullUpdate) {
    kernel.needsFullUpdate = false;
    kernel.dirty.clear();
    return null;
  }
  const dirty = kernel.dirty;
  kernel.dirty = /* @__PURE__ */ new Set();
  return dirty;
}
function beginHostUpdateScope(kernel) {
  kernel.updateAbort.abort();
  kernel.updateAbort = new AbortController();
}
function finishHostUpdateScope(kernel) {
  const signal = kernel.updateAbort.signal;
  const resolvers = kernel.pendingUpdateResolvers;
  kernel.pendingUpdateResolvers = [];
  for (const resolve of resolvers) resolve(signal);
  const tasks = kernel.queuedHostTasks;
  kernel.queuedHostTasks = [];
  for (const task of tasks) {
    try {
      task();
    } catch (error) {
      reportError(kernel, error);
    }
  }
}
function abortHostUpdateScope(kernel) {
  kernel.updateAbort.abort();
  const signal = kernel.updateAbort.signal;
  const resolvers = kernel.pendingUpdateResolvers;
  kernel.pendingUpdateResolvers = [];
  for (const resolve of resolvers) resolve(signal);
  kernel.queuedHostTasks = [];
  kernel.updateAbort = new AbortController();
}
function abortEventHandlers(kernel) {
  for (const controller of Array.from(kernel.eventAbortControllers)) controller.abort();
  kernel.eventAbortControllers.clear();
}
function cleanupEffects(kernel) {
  for (let index = 0; index < kernel.effectCleanups.length; index += 1) {
    cleanupEffect(kernel, index);
  }
}
function cleanupEffect(kernel, index) {
  const cleanup = kernel.effectCleanups[index];
  if (typeof cleanup === "function") cleanup();
  kernel.effectCleanups[index] = void 0;
}
function reportError(kernel, error) {
  kernel.element.dispatchEvent(createNaosEvent("naos-error", { error }));
  const reporter = globalThis.reportError;
  if (typeof reporter === "function") {
    reporter.call(globalThis, error);
    return;
  }
  setTimeout(() => {
    throw error;
  }, 0);
}
function ensureHostId(kernel) {
  if (kernel.hostId) return;
  if (kernel.element.id) {
    kernel.hostId = kernel.element.id;
    return;
  }
  const root = kernel.element.getRootNode();
  const siblings = typeof root.querySelectorAll === "function" ? Array.from(root.querySelectorAll(kernel.element.localName)) : [];
  const index = siblings.indexOf(kernel.element);
  kernel.hostId = `${kernel.element.localName}-${index < 0 ? 1 : index + 1}`;
}
function markKeyedSelectorsDirty(kernel, source, previousValue, nextValue) {
  if (Object.is(previousValue, nextValue)) return;
  const selectors = kernel.spec.keyedSelectors?.[source];
  if (!selectors || kernel.keyedBindings.size === 0) return;
  for (const selector of selectors) {
    kernel.dirty.add(keyedSelectorToken(selector, previousValue));
    kernel.dirty.add(keyedSelectorToken(selector, nextValue));
  }
}
function keyedSelectorToken(selector, key) {
  const type = key === null ? "null" : typeof key;
  return `@naos-ui:keyed:${selector}:${type}:${String(key)}`;
}
function keyedRegistry(kernel) {
  return kernel.keyedBindings;
}
function unregisterKeyedBindingToken(kernel, token, record, bindingName) {
  const records = keyedRegistry(kernel).get(token);
  if (!records) return;
  const bindings = records.get(record);
  if (!bindings) return;
  bindings.delete(bindingName);
  if (bindings.size === 0) records.delete(record);
  if (records.size === 0) keyedRegistry(kernel).delete(token);
}
function runKeyedBindings(kernel, dirty) {
  if (dirty === null) return;
  const registry = keyedRegistry(kernel);
  for (const source of dirty) {
    const records = registry.get(source);
    if (!records) continue;
    for (const bindings of Array.from(records.values())) {
      for (const update of Array.from(bindings.values())) update();
    }
  }
}
export {
  K,
  applySpreadAttributes,
  applyStyleValue,
  attrChanged,
  clx,
  computedAccessor,
  connect,
  createKernel,
  createRowRef,
  createTemplate,
  defineComponent,
  defineProps,
  disconnect,
  emitter,
  ensureHostId,
  findHydrationMarker,
  flush,
  flushSync,
  hostApi,
  lazySheet,
  listen,
  markAllDirty,
  markDirty,
  prepareShadow,
  reconcileKeyed,
  registerFormEnhancement,
  registerKeyedBinding,
  reportError,
  resetRegistrationWarningForTesting,
  resolveTemplateHoles,
  runEffect,
  scheduleFlush,
  setAttr,
  setProp,
  shouldUpdate,
  stateAccessor,
  unregisterKeyedBindings
};
