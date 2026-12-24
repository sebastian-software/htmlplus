// Generated from @naos-ui/runtime (Apache-2.0).
var templateHtmlPolicy;
var pendingTemplateHtml;
function createTemplate(strings) {
  if (!isStaticTemplateLiteral(strings)) throw new TypeError("createTemplate() only accepts a tagged template literal without substitutions. Recompile the component with the current Naos compiler.");
  const html = strings[0];
  const template = document.createElement("template");
  pendingTemplateHtml = html;
  try {
    template.innerHTML = templateHtmlPolicy ? templateHtmlPolicy.createHTML(html) : html;
  } catch (error) {
    throw new Error("Naos could not initialize a template. If this application enforces Trusted Types, call configureTemplateHtmlPolicy() with an application-owned policy that uses verifyTemplateHtml before connecting template-backend components.", { cause: error });
  } finally {
    pendingTemplateHtml = void 0;
  }
  if (template.content && html.includes("<!--naos-hole-->")) replaceHoleComments(template.content);
  return template;
}
function replaceHoleComments(root) {
  for (let node = root.firstChild; node; ) {
    const next = node.nextSibling;
    if (node.nodeType === 8 && node.data === "naos-hole") root.replaceChild(document.createTextNode(""), node);
    else if (node.nodeType === 1) replaceHoleComments(node);
    node = next;
  }
}
function isStaticTemplateLiteral(strings) {
  if (!Array.isArray(strings) || strings.length !== 1 || typeof strings[0] !== "string") return false;
  const descriptor = Object.getOwnPropertyDescriptor(strings, "raw");
  return descriptor !== void 0 && descriptor.enumerable === false && Array.isArray(descriptor.value) && Object.isFrozen(strings) && Object.isFrozen(descriptor.value);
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
function hydrationMarkers(root) {
  const markers = /* @__PURE__ */ new Map();
  markers.root = root;
  const scopes = [root];
  for (let scope; scope = scopes.pop(); ) {
    const templates = [];
    const walker = document.createTreeWalker(scope, 129);
    for (let node; node = walker.nextNode(); ) {
      let name = null;
      if (node.nodeType === 1) {
        name = node.getAttribute("data-naos-node");
        if (node.localName === "template") {
          const content = node.content;
          if (content) templates.push(content);
        }
      } else {
        const data = node.data;
        if (data.startsWith("naos:")) name = data.slice(5);
      }
      if (name !== null && !markers.has(name)) markers.set(name, node);
    }
    scopes.push(...templates.reverse());
  }
  return markers;
}
function hydrationMismatch(markers, reason) {
  const root = markers.root;
  return /* @__PURE__ */ new Error(`Naos hydration mismatch for <${root?.localName ?? root?.host?.localName}>: ${reason}.`);
}
function hydrationElement(markers, marker) {
  const element = markers.get(marker);
  if (!element || element.nodeType !== 1) throw hydrationMismatch(markers, `missing [data-naos-node="${marker}"]`);
  return element;
}
function hydrationText(markers, marker) {
  const start = markers.get(marker);
  if (!start || start.nodeType !== 8) throw hydrationMismatch(markers, `missing <!--naos:${marker}-->`);
  let node = start.nextSibling;
  const hasText = node?.nodeType === 3;
  const end = hasText ? node.nextSibling : node;
  if (end?.nodeType !== 8 || end.data !== "/") throw hydrationMismatch(markers, `expected text for <!--naos:${marker}-->`);
  if (!hasText) start.after(node = document.createTextNode(""));
  start.remove();
  end.remove();
  return node;
}
function hydrationChildText(markers, parent) {
  let node = parent.firstChild;
  if (!node) parent.append(node = document.createTextNode(""));
  if (node.nodeType !== 3 || node.nextSibling) throw hydrationMismatch(markers, `expected one text child in <${parent.localName}>`);
  return node;
}
function resolveTemplateHoles(fragment, paths, textHoleIndexes) {
  const holes = paths.map((path) => {
    let node = fragment;
    for (const index of path) {
      const child = node.childNodes[index];
      if (!child) throw new Error(`Naos template hole is missing at child path ${path.join(".")}.`);
      node = child;
    }
    return node;
  });
  for (const index of textHoleIndexes) {
    const placeholder = holes[index];
    if (placeholder instanceof Text) continue;
    if (!(placeholder instanceof Comment)) throw new Error(`Naos template text hole ${index} is not a comment placeholder.`);
    const text = document.createTextNode("");
    placeholder.replaceWith(text);
    holes[index] = text;
  }
  return holes.map((hole, index) => {
    if (hole instanceof Element || hole instanceof Text) return hole;
    throw new Error(`Naos template hole ${index} is not an Element or Text node.`);
  });
}
var F_MOUNTED = 1;
var F_STRUCTURAL_ONLY = 2;
var F_NON_STRUCTURAL = 4;
var F_FLUSH_SCHEDULED = 8;
var F_PROP_FLUSH_QUEUED = 16;
var F_EFFECTS_CONNECTED = 32;
var F_STYLES_ADOPTED = 64;
var F_DECLARATIVE_ROOT = 128;
var F_DOM_PREPARING = 256;
var F_DOM_PREPARED = 512;
var F_IN_QUEUE = 1024;
var KERNEL_MOUNTED = F_MOUNTED;
var KERNEL_STRUCTURAL_ONLY = F_STRUCTURAL_ONLY;
var KERNEL_NON_STRUCTURAL = F_NON_STRUCTURAL;
var KERNEL_FLUSH_SCHEDULED = F_FLUSH_SCHEDULED;
var KERNEL_PROP_FLUSH_QUEUED = F_PROP_FLUSH_QUEUED;
var KERNEL_EFFECTS_CONNECTED = F_EFFECTS_CONNECTED;
var KERNEL_STYLES_ADOPTED = F_STYLES_ADOPTED;
var KERNEL_DECLARATIVE_ROOT = F_DECLARATIVE_ROOT;
var KERNEL_DOM_PREPARING = F_DOM_PREPARING;
var KERNEL_DOM_PREPARED = F_DOM_PREPARED;
var KERNEL_IN_QUEUE = F_IN_QUEUE;
var KernelCold = class {
};
var Kernel = class {
  constructor(element, spec, root, flags, props) {
    this.element = element;
    this.spec = spec;
    this.root = root;
    this.flags = flags;
    this.dirtyMask = -1;
    this.connection = 0;
    this.depth = 0;
    this.props = props;
    this.cValid = 0;
    this.cold = null;
  }
  get mounted() {
    return (this.flags & F_MOUNTED) !== 0;
  }
};
function ensureCold(kernel) {
  return kernel.cold ??= new KernelCold();
}
var metadataKey = Symbol.for("naos.component.metadata");
var emptyDirtySet = /* @__PURE__ */ new Set();
var registrationWarningEmitted = false;
var postUpgradeMountDepth = 0;
var flushQueue = [];
var flushQueueScheduled = false;
var flushQueueCurrentDepth = -1;
var flushQueueMaxDepth = -1;
var flushQueuePendingNext = false;
var flushCounts = null;
var enqueueScheduled;
var abortLifecycleHook;
var abortEventsHook;
var connectFormHook;
var beginUpdateHook;
var finishUpdateHook;
var abortUpdateHook;
var cleanupEffectsHook;
var updatePassDepth = 0;
var batchingChild = null;
var syncChildFlushes = [];
var reflectingElement = null;
function createKernel(element, spec, props, state, usesDeclarativeRoot) {
  const existingRoot = element.shadowRoot;
  const kernel = new Kernel(element, spec, spec.shadow ?? true ? existingRoot ?? element.attachShadow({ mode: "open" }) : element, usesDeclarativeRoot ?? spec.usesDeclarativeRoot ?? Boolean(existingRoot) ? F_DECLARATIVE_ROOT : 0, props ?? { ...spec.defaults });
  if (state !== void 0) ensureCold(kernel).state = state;
  applyPendingAttrRemovals(kernel);
  return kernel;
}
var pendingAttrRemovals = /* @__PURE__ */ new WeakMap();
function applyPendingAttrRemovals(kernel) {
  const names = pendingAttrRemovals.get(kernel.element);
  if (!names) return;
  pendingAttrRemovals.delete(kernel.element);
  for (const name of names) {
    const definition = kernel.spec.attrs?.[name];
    if (!definition || kernel.element.getAttribute(name) !== null) continue;
    kernel.props[definition.prop] = definition.parse(null);
  }
}
var sharedAbortReason;
var abortedLifecycle;
function abortReason() {
  if (sharedAbortReason === void 0) sharedAbortReason = typeof DOMException === "function" ? new DOMException("signal is aborted without reason", "AbortError") : Object.assign(/* @__PURE__ */ new Error("signal is aborted without reason"), { name: "AbortError" });
  return sharedAbortReason;
}
function abortLifecycle(cold) {
  cold.lifecycleAbort?.abort(abortReason());
}
function lifecycleSignal(kernel) {
  abortLifecycleHook = abortLifecycle;
  const cold = ensureCold(kernel);
  return (cold.lifecycleAbort ??= kernel.connection > 0 && kernel.connection % 2 === 0 ? ((abortedLifecycle ??= new AbortController()).abort(abortReason()), abortedLifecycle) : new AbortController()).signal;
}
function defineProps(elementConstructor, spec) {
  for (const [name, definition] of Object.entries(spec.props ?? {})) Object.defineProperty(elementConstructor.prototype, name, {
    configurable: true,
    get() {
      return requiredKernel(this).props[definition.source ?? name];
    },
    set(value) {
      setProp(requiredKernel(this), definition.source ?? name, definition, value);
    }
  });
}
function isPrimitiveProp(kernel, definition) {
  return Boolean(definition.reflect || definition.attribute !== void 0 && kernel.spec.attrs?.[definition.attribute] !== void 0);
}
function setProp(kernel, name, definition, value) {
  const primitive = isPrimitiveProp(kernel, definition);
  const nextValue = value == null && primitive ? kernel.spec.defaults?.[name] : definition.coerce(value);
  const changed = !primitive || !Object.is(kernel.props[name], nextValue);
  if (changed) {
    kernel.props[name] = nextValue;
    markDirty(kernel, definition.bit || name, definition.cMask);
  }
  if (definition.reflect && definition.attribute) reflectQuietly(kernel, definition.attribute, value == null ? null : nextValue);
  if (changed) flushPropChange(kernel);
}
function reflectQuietly(kernel, attribute, value) {
  const previous = reflectingElement;
  reflectingElement = kernel.element;
  try {
    reflectProp(kernel.element, attribute, value);
  } finally {
    reflectingElement = previous;
  }
}
function adoptUpgradeProps(kernel) {
  const props = kernel.spec.props;
  const element = kernel.element;
  for (const name in props) {
    if (!Object.hasOwn(element, name)) continue;
    const descriptor = Object.getOwnPropertyDescriptor(element, name);
    if (!descriptor || !("value" in descriptor) || !descriptor.configurable) continue;
    const definition = props[name];
    const value = descriptor.value;
    delete element[name];
    const source = definition.source ?? name;
    const primitive = isPrimitiveProp(kernel, definition);
    kernel.props[source] = value == null && primitive ? kernel.spec.defaults?.[source] : definition.coerce(value);
    if (definition.reflect && definition.attribute) (ensureCold(kernel).adoptedReflections ??= []).push(name);
  }
}
function hasLiveAccessor(element, name) {
  return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), name)?.get?.__naosLive;
}
function hasLiveProperty(kernel, name) {
  const own = Object.getOwnPropertyDescriptor(kernel.element, name);
  return own ? !("value" in own) : (kernel.flags & F_MOUNTED) !== 0 && hasLiveAccessor(kernel.element, name) === true;
}
function applyLiveWrites(kernel, cold) {
  const writes = cold.liveWrites;
  cold.liveWrites = null;
  for (const [name, value] of writes) runCallback(kernel, () => {
    kernel.element[name] = value;
  });
}
function reflectAdoptedProps(kernel, cold) {
  const names = cold.adoptedReflections;
  cold.adoptedReflections = null;
  for (const name of names) {
    if (Object.hasOwn(kernel.element, name) || hasLiveAccessor(kernel.element, name)) continue;
    const definition = kernel.spec.props[name];
    reflectQuietly(kernel, definition.attribute, kernel.props[definition.source ?? name]);
  }
}
function attrChanged(kernel, name, _oldValue, newValue) {
  if (kernel.element === reflectingElement || newValue !== kernel.element.getAttribute(name)) return;
  applyAttr(kernel, name, newValue);
}
function dropAdoptedReflection(kernel, attribute) {
  const cold = kernel.cold;
  if (cold?.adoptedReflections) cold.adoptedReflections = cold.adoptedReflections.filter((prop) => kernel.spec.props[prop].attribute !== attribute);
}
function applyAttr(kernel, name, value, restoreDefault = false) {
  const definition = kernel.spec.attrs?.[name];
  if (!definition) return;
  dropAdoptedReflection(kernel, name);
  const nextValue = restoreDefault ? freshDefault(kernel.spec.defaults?.[definition.prop]) : definition.parse(value);
  if (Object.is(kernel.props[definition.prop], nextValue)) return;
  kernel.props[definition.prop] = nextValue;
  markDirty(kernel, definition.bit || definition.prop, definition.cMask);
  flushPropChange(kernel);
}
function flushPropChange(kernel) {
  if (kernel !== batchingChild) {
    flushSync(kernel);
    return;
  }
  if (!(kernel.flags & F_MOUNTED)) return;
  if (flushQueueCurrentDepth >= 0 && kernel.depth > flushQueueCurrentDepth) {
    if (!(kernel.flags & F_FLUSH_SCHEDULED)) {
      kernel.flags |= F_FLUSH_SCHEDULED;
      enqueueScheduled(kernel);
    }
    return;
  }
  if (kernel.flags & F_PROP_FLUSH_QUEUED) return;
  kernel.flags |= F_PROP_FLUSH_QUEUED;
  syncChildFlushes.push(kernel);
}
function setChildAttr(element, name, value, removeFalse = true, prop = name) {
  const kernel = element[K];
  const spec = kernel?.spec;
  const previous = batchingChild;
  if (kernel !== void 0 && updatePassDepth > 0) batchingChild = kernel;
  try {
    if (kernel !== void 0) {
      const props = spec?.props;
      const attrEntry = spec?.attrs?.[name];
      const propDef = props ? Object.hasOwn(props, prop) ? props[prop] : attrEntry && Object.hasOwn(props, attrEntry.prop) ? props[attrEntry.prop] : void 0 : void 0;
      if (propDef !== void 0) {
        const attrName = propDef.attribute ?? name;
        const property = Object.hasOwn(props, prop) ? prop : attrEntry.prop;
        if (!spec.attrs?.[attrName]) {
          writeCustomElementProperty(element, property, value);
          return true;
        }
        const source = propDef.source ?? prop;
        const isRemoved = value == null || removeFalse && value === false;
        const nextValue = value == null ? freshDefault(spec.defaults?.[source]) : isRemoved ? spec.attrs[attrName].parse(null) : propDef.coerce(value);
        if (!(kernel.flags & F_MOUNTED) && Object.hasOwn(element, prop)) deleteOwnDataProperty(element, prop);
        dropAdoptedReflection(kernel, attrName);
        const changed = !Object.is(kernel.props[source], nextValue);
        if (changed) {
          kernel.props[source] = nextValue;
          markDirty(kernel, propDef.bit || source, propDef.cMask);
          if (name !== "value" && name !== "disabled" && kernel.flags & F_MOUNTED && hasLiveProperty(kernel, property)) (ensureCold(kernel).liveWrites ??= /* @__PURE__ */ new Map()).set(property, nextValue);
        }
        if (propDef.reflect) reflectQuietly(kernel, attrName, isRemoved ? null : nextValue);
        if (changed) flushPropChange(kernel);
        return;
      }
    } else if ((typeof value === "function" || typeof value === "object" && value !== null) && isPendingCustomElement(element)) {
      writeCustomElementProperty(element, prop, value);
      return true;
    } else if (Object.hasOwn(element, prop) && isPendingCustomElement(element)) deleteOwnDataProperty(element, prop);
    const next = value == null || removeFalse && value === false ? null : String(value);
    const restoresDefault = value == null;
    if (kernel === void 0) {
      const pending = pendingAttrRemovals.get(element);
      if (next !== null || restoresDefault) pending?.delete(name);
      else if (pending) pending.add(name);
      else pendingAttrRemovals.set(element, /* @__PURE__ */ new Set([name]));
    }
    const unchanged = kernel !== void 0 && element.getAttribute(name) === next;
    if (unchanged && next !== null) return;
    if (next !== null) element.setAttribute(name, next);
    else if (spec?.attrs?.[name] === void 0) {
      if (!unchanged) element.removeAttribute(name);
    } else {
      if (!unchanged) removeAttributeQuietly(kernel, name);
      applyAttr(kernel, name, null, restoresDefault);
    }
  } finally {
    batchingChild = previous;
  }
}
function deleteOwnDataProperty(element, name) {
  const descriptor = Object.getOwnPropertyDescriptor(element, name);
  if (descriptor && "value" in descriptor && descriptor.configurable) delete element[name];
}
function isPendingCustomElement(element) {
  const registry = element.customElementRegistry ?? element.ownerDocument?.defaultView?.customElements ?? globalThis.customElements;
  if (!registry || !element.localName.includes("-")) return false;
  const definition = registry.get(element.localName);
  return definition === void 0 || !(element instanceof definition);
}
function removeAttributeQuietly(kernel, name) {
  const previous = reflectingElement;
  reflectingElement = kernel.element;
  try {
    kernel.element.removeAttribute(name);
  } finally {
    reflectingElement = previous;
  }
}
function setChildProp(element, name, value, emptyValue) {
  const kernel = element[K];
  if (kernel?.spec.attrs?.[name] !== void 0) {
    if (value == null || !hasLiveProperty(kernel, name)) {
      if (!(kernel.flags & F_MOUNTED)) deleteOwnDataProperty(element, name);
      return;
    }
  }
  if (value == null) {
    if (kernel === void 0 && isPendingCustomElement(element)) {
      deleteOwnDataProperty(element, name);
      return;
    }
    value = emptyValue;
  }
  const previous = batchingChild;
  if (updatePassDepth > 0 && kernel !== void 0) batchingChild = kernel;
  try {
    element[name] = value;
  } finally {
    batchingChild = previous;
  }
}
function prepareDom(kernel) {
  if (kernel.flags & 768) return;
  let prepared = false;
  kernel.flags |= F_DOM_PREPARING;
  try {
    if (!(kernel.flags & F_STYLES_ADOPTED)) {
      adoptStyles(kernel);
      kernel.flags |= F_STYLES_ADOPTED;
    }
    kernel.spec.initState?.(kernel);
    if (kernel.flags & F_DECLARATIVE_ROOT) kernel.spec.hydrate?.(kernel);
    else if (kernel.spec.mount) {
      postUpgradeMountDepth += 1;
      try {
        kernel.spec.mount(kernel);
      } finally {
        postUpgradeMountDepth -= 1;
      }
    }
    kernel.spec.initFormActions?.(kernel);
    prepared = true;
  } finally {
    kernel.flags &= -257;
    if (prepared) kernel.flags |= F_DOM_PREPARED;
  }
}
function prepareShadow(element) {
  const kernel = requiredKernel(element);
  if (!(kernel.root instanceof ShadowRoot)) throw new Error("Expected a compiled shadow component.");
  prepareDom(kernel);
  return kernel.root;
}
function computeDepth(element) {
  let node = element;
  while (node = node.parentNode ?? (node.nodeType === 11 ? node.host : null)) {
    const parentKernel = node[K];
    if (parentKernel) return parentKernel.depth + 1;
  }
  return 0;
}
function connectedMove(kernel) {
  const next = computeDepth(kernel.element);
  if (next === kernel.depth) return;
  kernel.depth = next;
  kernel.flags &= -1025;
  if (kernel.flags & F_FLUSH_SCHEDULED) enqueueScheduled?.(kernel);
}
function connect(kernel) {
  connectedMove(kernel);
  const connection = ++kernel.connection;
  if (!(kernel.flags & 257)) {
    if (kernel.spec.props && postUpgradeMountDepth === 0) adoptUpgradeProps(kernel);
    prepareDom(kernel);
    kernel.flags |= F_MOUNTED;
    if (kernel.connection % 2 === 0) return;
  } else {
    const cold2 = kernel.cold;
    if (cold2?.eventAbortControllers) abortEventsHook?.(cold2);
    if (kernel.connection !== connection) return;
    if (cold2?.lifecycleAbort) abortLifecycleHook?.(cold2);
    if (kernel.connection !== connection) return;
    if (!(kernel.flags & F_MOUNTED)) return;
    markAllDirty(kernel);
  }
  const cold = kernel.cold;
  if (cold?.lifecycleAbort?.signal.aborted) cold.lifecycleAbort = null;
  kernel.flags |= F_EFFECTS_CONNECTED;
  if (cold?.formEnhancements) connectFormHook?.(kernel, cold.formEnhancements);
  runCallback(kernel, kernel.spec.connected);
  const afterCold = kernel.cold;
  if (afterCold?.adoptedReflections) reflectAdoptedProps(kernel, afterCold);
  flushSync(kernel);
}
function connectFormEnhancements(kernel, enhancements) {
  const signal = lifecycleSignal(kernel);
  for (const enhance of enhancements) {
    if (signal.aborted) break;
    const cleanup = enhance();
    if (signal.aborted) cleanup();
    else signal.addEventListener("abort", cleanup, { once: true });
  }
}
function registerFormEnhancement(kernel, enhance) {
  connectFormHook = connectFormEnhancements;
  (ensureCold(kernel).formEnhancements ??= []).push(enhance);
}
function disconnect(kernel) {
  const connection = ++kernel.connection;
  kernel.flags &= -57;
  runCallback(kernel, kernel.spec.disconnected);
  if (kernel.connection !== connection) return;
  const cold = kernel.cold;
  if (!cold) return;
  if (cold.eventAbortControllers) abortEventsHook?.(cold);
  if (kernel.connection !== connection) return;
  if (cold.lifecycleAbort) abortLifecycleHook?.(cold);
  if (kernel.connection !== connection) return;
  if (cold.updateAbort || cold.pendingUpdateResolvers || cold.queuedHostTasks) abortUpdateHook?.(cold);
  if (cold.effectCleanups) cleanupEffectsHook?.(kernel, cold, connection);
}
function runCallback(kernel, callback) {
  try {
    callback?.(kernel);
  } catch (error) {
    reportError(kernel, error);
  }
}
function markDirty(kernel, source, cMask) {
  if (kernel.dirtyMask !== -1) if (typeof source === "number") {
    if (source !== 0) kernel.dirtyMask |= source;
  } else (ensureCold(kernel).dirtyOverflow ??= /* @__PURE__ */ new Set()).add(source);
  kernel.flags = kernel.flags & -3 | F_NON_STRUCTURAL;
  if (cMask === void 0) {
    kernel.cValid = 0;
    kernel.cold?.computed?.clear();
  } else if (cMask !== 0) {
    kernel.cValid &= ~cMask;
    if (cMask < 0) kernel.cold?.computed?.clear();
  }
}
function markStateDirty(kernel, source, cMask = 0) {
  markDirty(kernel, source, cMask);
  scheduleFlush(kernel);
}
function markStateKeyedDirty(kernel, source, cMask, selectors, previousValue, nextValue) {
  markDirty(kernel, source, cMask);
  const cold = kernel.cold;
  if (cold && (cold.keyedBindings || cold.keyedLists)) {
    const pending = cold.keyedPending ??= [];
    for (const selector of selectors) pending.push(selector, previousValue, selector, nextValue);
  }
  scheduleFlush(kernel);
}
function markStructuralDirty(kernel, source) {
  if (kernel.dirtyMask === 0 && !kernel.cold?.dirtyOverflow && !(kernel.flags & F_NON_STRUCTURAL)) kernel.flags |= F_STRUCTURAL_ONLY;
  if (kernel.dirtyMask !== -1) if (typeof source === "number") {
    if (source !== 0) kernel.dirtyMask |= source;
  } else (ensureCold(kernel).dirtyOverflow ??= /* @__PURE__ */ new Set()).add(source);
}
function markAllDirty(kernel) {
  kernel.dirtyMask = -1;
  kernel.flags = kernel.flags & -3 | F_NON_STRUCTURAL;
  kernel.cValid = 0;
  const cold = kernel.cold;
  if (cold) {
    cold.dirtyOverflow = null;
    cold.computed?.clear();
  }
}
function enqueueAtDepth(kernel) {
  const depth = kernel.depth;
  if (!(kernel.flags & F_IN_QUEUE)) {
    kernel.flags |= F_IN_QUEUE;
    (flushQueue[depth] ??= []).push(kernel);
  }
  if (depth > flushQueueMaxDepth) flushQueueMaxDepth = depth;
  if (flushQueueCurrentDepth >= 0) {
    if (depth <= flushQueueCurrentDepth) flushQueuePendingNext = true;
    return;
  }
  if (!flushQueueScheduled) {
    flushQueueScheduled = true;
    scheduleNaosUpdate(drainFlushQueue);
  }
}
function drainFlushQueue() {
  flushQueueScheduled = false;
  flushQueuePendingNext = false;
  try {
    for (let depth = 0; depth <= flushQueueMaxDepth; depth += 1) {
      flushQueueCurrentDepth = depth;
      const bucket = flushQueue[depth];
      if (!bucket) continue;
      flushQueue[depth] = void 0;
      for (const queued of bucket) if (queued.depth === depth) queued.flags &= -1025;
      for (const kernel of bucket) {
        if (kernel.depth !== depth || (kernel.flags & 1032) !== F_FLUSH_SCHEDULED) continue;
        kernel.flags &= -9;
        if (flushCounts) {
          const count = (flushCounts.get(kernel) ?? 0) + 1;
          flushCounts.set(kernel, count);
          if (count > 100) {
            if (count === 101) reportError(kernel, /* @__PURE__ */ new Error("Naos: effect update loop stopped"));
            continue;
          }
        }
        flush(kernel);
      }
    }
  } finally {
    flushQueueCurrentDepth = -1;
    if (!flushQueuePendingNext) {
      flushQueueMaxDepth = -1;
      flushCounts = null;
    } else {
      flushCounts ??= /* @__PURE__ */ new Map();
      if (!flushQueueScheduled) {
        flushQueueScheduled = true;
        scheduleNaosUpdate(drainFlushQueue);
      }
    }
  }
}
function scheduleFlush(kernel) {
  enqueueScheduled = enqueueAtDepth;
  if (kernel.flags & F_FLUSH_SCHEDULED) return;
  kernel.flags |= F_FLUSH_SCHEDULED;
  enqueueAtDepth(kernel);
}
function flushSync(kernel) {
  kernel.flags &= -9;
  flush(kernel);
}
function flush(kernel) {
  kernel.flags &= -17;
  if (!(kernel.flags & F_MOUNTED)) return;
  let flushError;
  let didFail = false;
  const connection = kernel.connection;
  const cold = kernel.cold;
  if (cold?.updateAbort) beginUpdateHook?.(cold);
  try {
    const structuralOnly = (kernel.flags & F_STRUCTURAL_ONLY) !== 0 && kernel.dirtyMask !== -1;
    kernel.flags &= -7;
    const mask = kernel.dirtyMask;
    const overflow = cold?.dirtyOverflow ?? null;
    kernel.dirtyMask = 0;
    if (cold) cold.dirtyOverflow = null;
    const bitmask = kernel.spec.bitmask === true;
    if (!structuralOnly && !bitmask && cold?.computed) cold.computed.clear();
    const dirty = bitmask ? mask : mask === -1 ? null : overflow ?? emptyDirtySet;
    const extra = bitmask ? overflow : null;
    runUpdatePass(kernel, dirty, extra);
    kernel.spec.syncFormValue?.(kernel, dirty, extra);
    const effects = kernel.spec.effects;
    if (effects && kernel.flags & F_EFFECTS_CONNECTED && kernel.connection === connection) {
      const effectCold = ensureCold(kernel);
      const outerPass = effectCold.effectPass;
      effectCold.effectPass = connection;
      try {
        effects(kernel, dirty, extra);
      } finally {
        effectCold.effectPass = outerPass;
      }
    }
  } catch (error) {
    flushError = error;
    didFail = true;
    markAllDirty(kernel);
  } finally {
    const afterCold = kernel.cold;
    if (afterCold && (afterCold.pendingUpdateResolvers || afterCold.queuedHostTasks)) finishUpdateHook?.(kernel, afterCold);
  }
  if (didFail) reportError(kernel, flushError);
  const liveCold = kernel.cold;
  if (liveCold?.liveWrites) applyLiveWrites(kernel, liveCold);
}
function runUpdatePass(kernel, dirty, overflow = null) {
  const syncStart = syncChildFlushes.length;
  updatePassDepth += 1;
  try {
    kernel.spec.update?.(kernel, dirty, overflow);
    const cold = kernel.cold;
    if (cold?.keyedPending) cold.runKeyed?.(kernel);
  } finally {
    updatePassDepth -= 1;
    if (syncChildFlushes.length > syncStart) flushSyncChildren(syncStart);
  }
}
function flushSyncChildren(start) {
  try {
    for (let index = start; index < syncChildFlushes.length; index += 1) {
      const child = syncChildFlushes[index];
      if (child.flags & F_PROP_FLUSH_QUEUED) flushSync(child);
    }
  } finally {
    syncChildFlushes.length = start;
  }
}
function shouldUpdate(dependencies, dirty) {
  if (dirty === null || dependencies === null) return true;
  return dependencies.some((source) => dirty.has(source));
}
function stateAccessor(kernel, name) {
  const state = ensureCold(kernel).state ??= {};
  const read = (() => state[name]);
  read.set = (value) => {
    if (Object.is(state[name], value)) return;
    const previousValue = state[name];
    state[name] = value;
    markDirty(kernel, name);
    markKeyedSelectorsDirty(kernel, name, previousValue, value);
    scheduleFlush(kernel);
  };
  read.update = (updater) => {
    read.set(updater(read()));
  };
  return read;
}
function makeStateAccessor(get, set) {
  const read = get;
  read.set = set;
  read.update = (updater) => set(updater(read()));
  return read;
}
function computedAccessor(kernel, name, compute) {
  return () => computedGet(kernel, name, compute);
}
function computedGet(kernel, name, compute) {
  const cache = ensureCold(kernel).computed ??= /* @__PURE__ */ new Map();
  if (!cache.has(name)) cache.set(name, compute());
  return cache.get(name);
}
function dispatchEmitter(element, name, detail, options) {
  element.dispatchEvent(createNaosEvent(name, detail, options));
}
function emitter(kernel, name, options) {
  return {
    eventName: name,
    emit(detail) {
      kernel.element.dispatchEvent(createNaosEvent(name, detail, options));
    }
  };
}
function hostApi(kernel) {
  beginUpdateHook = beginHostUpdateScope;
  finishUpdateHook = finishHostUpdateScope;
  abortUpdateHook = abortHostUpdateScope;
  return () => ({
    get id() {
      return hostId(kernel);
    },
    element: kernel.element,
    root: kernel.root,
    props: kernel.props,
    signal: lifecycleSignal(kernel),
    update: () => new Promise((resolve) => {
      (ensureCold(kernel).pendingUpdateResolvers ??= []).push(resolve);
      markAllDirty(kernel);
      scheduleFlush(kernel);
    }),
    queueTask: (task) => {
      (ensureCold(kernel).queuedHostTasks ??= []).push(task);
      scheduleFlush(kernel);
    },
    flushSync: () => flushSync(kernel)
  });
}
function listen(kernel, node, type, handler, options) {
  const capture = typeof options === "boolean" ? options : options?.capture;
  if (handler.length < 2) {
    const plain = handler;
    node.addEventListener(type, plain, options);
    return () => node.removeEventListener(type, plain, capture);
  }
  let controller;
  abortEventsHook = abortEventHandlers;
  const abortCurrent = () => {
    const current = controller;
    if (!current) return;
    controller = void 0;
    kernel.cold?.eventAbortControllers?.delete(current);
    current.abort(abortReason());
  };
  const listener = (event) => {
    abortCurrent();
    const nextController = new AbortController();
    controller = nextController;
    (ensureCold(kernel).eventAbortControllers ??= /* @__PURE__ */ new Set()).add(nextController);
    handler(event, nextController.signal);
  };
  node.addEventListener(type, listener, options);
  return () => {
    abortCurrent();
    node.removeEventListener(type, listener, capture);
  };
}
var ROW = Symbol("naos.row");
function rowRecord(container, node) {
  while (node && node.parentNode !== container) node = node.parentNode;
  return node?.[ROW];
}
function delegateRows(container, type, handlers) {
  const listeners = Object.entries(handlers).map(([target, handler]) => [target, (event) => {
    const record = rowRecord(container, event.currentTarget);
    if (record) handler(event, record);
  }]);
  container.addEventListener(type, (event) => {
    const path = event.composedPath();
    let record;
    for (let index = path.indexOf(container) - 1; index >= 0; index -= 1) {
      const node = path[index];
      if (node.parentNode === container) record = rowRecord(container, node);
      if (!record) continue;
      for (const [target, listener] of listeners) if (record[target] === node) node.addEventListener(type, listener);
    }
  }, true);
}
function runEffect(kernel, index, dirty, dependencies, body) {
  const cold = kernel.cold;
  const pass = cold?.effectPass ?? kernel.connection;
  if (isStalePass(kernel, pass) || !shouldUpdate(dependencies, dirty)) return;
  if (cold?.effectCleanups) cleanupEffect(kernel, cold, index);
  if (isStalePass(kernel, pass)) return;
  let cleanup;
  try {
    cleanup = body();
  } catch (error) {
    reportError(kernel, error);
    return;
  }
  if (typeof cleanup !== "function") return;
  const cleanups = ensureCold(kernel).effectCleanups ??= [];
  cleanupEffectsHook = cleanupEffects;
  if (isStalePass(kernel, pass) || cleanups[index] !== void 0) runCallback(kernel, () => cleanup());
  else cleanups[index] = cleanup;
}
function isStalePass(kernel, pass) {
  return !(kernel.flags & F_EFFECTS_CONNECTED) || kernel.connection !== pass;
}
function childText(value) {
  return value == null || typeof value === "boolean" ? "" : String(value);
}
function setAttr(element, name, value, removeFalse = true) {
  if (value == null || removeFalse && value === false) {
    element.removeAttribute(name);
    return;
  }
  element.setAttribute(name, String(value));
}
function setAttrNS(element, namespace, name, value) {
  if (value == null || value === false) element.removeAttributeNS(namespace, name.slice(name.indexOf(":") + 1));
  else element.setAttributeNS(namespace, name, String(value));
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
      for (const [name, active] of Object.entries(input)) if (active) classes.push(name);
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
function setStyleProp(target, property, value, previous) {
  const next = value == null || value === false ? null : String(value);
  if (next !== previous) setStyleProperty(target, property, next);
  return next;
}
function applySpreadAttributes(target, cache, values) {
  const entries = Object.entries(values ?? {}).filter(([name]) => !isBlockedSpreadKey(name));
  const seen = new Set(entries.map(([name]) => name));
  for (const name of Array.from(cache.names)) if (!seen.has(name)) removeSpreadValue(target, cache, name);
  for (const [name, value] of entries) applySpreadValue(target, cache, name, value);
  cache.names = seen;
}
var blockedSpreadKeys = /* @__PURE__ */ new Set([
  "innerhtml",
  "outerhtml",
  "srcdoc",
  "__proto__",
  "constructor",
  "prototype"
]);
var spreadLiveProperties = /* @__PURE__ */ new Map([
  ["value", "string"],
  ["checked", "boolean"],
  ["selected", "boolean"],
  ["indeterminate", "boolean"],
  ["muted", "boolean"],
  ["selectedIndex", "number"],
  ["valueAsNumber", "number"],
  ["valueAsDate", "view"],
  ["volume", "number"],
  ["currentTime", "number"],
  ["playbackRate", "number"],
  ["defaultPlaybackRate", "number"],
  ["srcObject", "object"],
  ["scrollTop", "number"],
  ["scrollLeft", "number"]
]);
var spreadWarnings = /* @__PURE__ */ new Set();
function isBlockedSpreadKey(name) {
  if (/^on[A-Z]/.test(name)) return false;
  const lower = name.toLowerCase();
  if (lower.startsWith("on")) {
    warnBlockedSpreadKey("handler", `naos-ui: ignored "${name}" in a JSX spread. Spreads never set inline event handler attributes; pass a function as an onX key such as onClick.`);
    return true;
  }
  if (blockedSpreadKeys.has(lower)) {
    warnBlockedSpreadKey(lower, `naos-ui: ignored "${name}" in a JSX spread. Spreads never write innerHTML, outerHTML, srcdoc, __proto__, constructor or prototype.`);
    return true;
  }
  return false;
}
function warnBlockedSpreadKey(kind, message) {
  if (spreadWarnings.has(kind)) return;
  spreadWarnings.add(kind);
  console.warn(message);
}
function resetSpreadWarningsForTesting() {
  spreadWarnings.clear();
}
function isCustomElementProperty(target, name) {
  const member = customElementMember(target, name);
  if (!member) return false;
  return member.own ? member.descriptor.set !== void 0 || member.descriptor.writable === true : member.descriptor.set !== void 0 || member.descriptor.writable === true && typeof member.descriptor.value !== "function";
}
function customElementMember(target, name) {
  if (!target.localName.includes("-")) return null;
  const own = Object.getOwnPropertyDescriptor(target, name);
  if (own) return {
    descriptor: own,
    own: true
  };
  const base = typeof HTMLElement === "undefined" ? null : HTMLElement.prototype;
  for (let prototype = Object.getPrototypeOf(target); prototype && prototype !== base && prototype !== Object.prototype; prototype = Object.getPrototypeOf(prototype)) {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, name);
    if (descriptor) return {
      descriptor,
      own: false
    };
  }
  return null;
}
function freshDefault(value, seen = /* @__PURE__ */ new Map()) {
  if (value === null || typeof value !== "object") return value;
  const copied = seen.get(value);
  if (copied !== void 0) return copied;
  const prototype = Object.getPrototypeOf(value);
  if (prototype === Array.prototype) {
    const copy2 = [];
    seen.set(value, copy2);
    for (const item of value) copy2.push(freshDefault(item, seen));
    return copy2;
  }
  if (prototype === Date.prototype) return new Date(value.getTime());
  if (prototype === Map.prototype) {
    const copy2 = /* @__PURE__ */ new Map();
    seen.set(value, copy2);
    for (const [key, item] of value) copy2.set(key, freshDefault(item, seen));
    return copy2;
  }
  if (prototype === Set.prototype) {
    const copy2 = /* @__PURE__ */ new Set();
    seen.set(value, copy2);
    for (const item of value) copy2.add(freshDefault(item, seen));
    return copy2;
  }
  if (prototype !== Object.prototype && prototype !== null) return value;
  const copy = Object.create(prototype);
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = freshDefault(value[key], seen);
  return copy;
}
function writeCustomElementProperty(target, name, value) {
  let next = value;
  if (value == null) {
    const spec = target[K]?.spec;
    next = freshDefault(spec?.defaults?.[spec.props?.[name]?.source ?? name]);
  }
  try {
    target[name] = next;
  } catch {
  }
}
function writeSpreadLiveProperty(target, name, value, removed) {
  const type = spreadLiveProperties.get(name);
  if (!type || !(name in target) || customElementMember(target, name)) return;
  const empty = removed || value == null || value === false;
  if (type === "number" && empty || type === "view" && removed) return;
  const next = type === "string" ? empty ? "" : String(value) : type === "boolean" ? Boolean(value) : type === "number" ? Number(value) : empty ? null : value;
  const attributeName = attributeNameFromSpreadKey(name);
  const hadAttribute = target.hasAttribute(attributeName);
  try {
    target[name] = next;
  } catch {
  }
  if (type === "string" && empty && !hadAttribute && target.hasAttribute(attributeName)) target.removeAttribute(attributeName);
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
    } else cache.listeners.delete(name);
    return;
  }
  if (name === "style") {
    applyStyleValue(target, cache, value);
    return;
  }
  if (isCustomElementProperty(target, name)) {
    writeCustomElementProperty(target, name, value);
    return;
  }
  const attributeName = attributeNameFromSpreadKey(name);
  const keywords = typeof value === "boolean" ? enumeratedBooleanKeywords.get(attributeName.toLowerCase()) : void 0;
  if (keywords) target.setAttribute(attributeName, value ? keywords[0] : keywords[1]);
  else if (value == null || value === false && !attributeName.startsWith("aria-")) target.removeAttribute(attributeName);
  else {
    const attributeValue = attributeName.startsWith("aria-") ? String(value) : value === true ? "" : String(value);
    target.setAttribute(attributeName, attributeValue);
  }
  writeSpreadLiveProperty(target, name, value, false);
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
  if (isCustomElementProperty(target, name)) {
    writeCustomElementProperty(target, name, void 0);
    return;
  }
  target.removeAttribute(attributeNameFromSpreadKey(name));
  writeSpreadLiveProperty(target, name, void 0, true);
}
function applySpreadStyles(target, cache, styles) {
  const seen = /* @__PURE__ */ new Set();
  for (const [property, value] of Object.entries(styles)) {
    if (value == null || value === false) continue;
    seen.add(property);
    setStyleProperty(target, property, String(value));
  }
  for (const property of Array.from(cache.styles)) if (!seen.has(property)) setStyleProperty(target, property, null);
  cache.styles = seen;
}
function setStyleProperty(target, property, value) {
  if (property.startsWith("--")) {
    if (value == null) target.style.removeProperty(property);
    else target.style.setProperty(property, value);
    return;
  }
  target.style[property] = value ?? "";
}
var enumeratedBooleanKeywords = /* @__PURE__ */ new Map([
  ["spellcheck", ["true", "false"]],
  ["draggable", ["true", "false"]],
  ["contenteditable", ["true", "false"]],
  ["writingsuggestions", ["true", "false"]],
  ["translate", ["yes", "no"]],
  ["autocorrect", ["on", "off"]]
]);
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
  let sheets;
  return () => {
    if (!sheets) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(sources.join("\n"));
      sheets = [sheet];
    }
    return sheets;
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
    if (!callback || !(kernel.flags & F_EFFECTS_CONNECTED)) {
      release();
      return;
    }
    if (active?.callback === callback) return;
    release();
    if (active || !(kernel.flags & F_EFFECTS_CONNECTED)) return;
    const binding = {
      callback,
      signal: lifecycleSignal(kernel)
    };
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
var keyedDuplicates = /* @__PURE__ */ new WeakMap();
function reconcileKeyed(container, recordsOrNodes, items, keyOf, build, patch, dispose) {
  if (Array.isArray(recordsOrNodes)) {
    reconcileKeyedNodesByCursor(container, recordsOrNodes);
    return;
  }
  const records = recordsOrNodes;
  const nextRecords = /* @__PURE__ */ new Map();
  const nodes = [];
  let duplicates;
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const key = keyOf(item, index);
    const duplicate = nextRecords.has(key);
    const record = (duplicate ? void 0 : records.get(key)) ?? build(item, index);
    patch(record, item, index);
    if (duplicate) (duplicates ??= []).push(record);
    else nextRecords.set(key, record);
    nodes.push(record.node);
  }
  reconcileKeyedNodesByCursor(container, nodes);
  const stale = keyedDuplicates.get(container);
  if (duplicates && dispose) keyedDuplicates.set(container, duplicates);
  else keyedDuplicates.delete(container);
  if (dispose) {
    for (const [key, record] of records) if (!nextRecords.has(key)) dispose(record);
    if (stale) for (const record of stale) dispose(record);
  }
  return nextRecords;
}
var duplicateKeyWarnings = /* @__PURE__ */ new WeakSet();
function warnDuplicateKey(container, tagName, key) {
  if (duplicateKeyWarnings.has(container)) return;
  duplicateKeyWarnings.add(container);
  console.warn(`naos-ui: <${tagName}> rendered a list with the duplicate key ${String(key)}. Give every row a unique key; rows with a repeated key are recreated on every update.`);
}
var sharedInertDocument;
function inertDocument() {
  return sharedInertDocument ??= document.implementation.createHTMLDocument("");
}
function reconcileKeyedNodes(container, next, previous, retained = -1) {
  if (!previous) {
    reconcileKeyedNodesByCursor(container, next);
    return;
  }
  const previousLength = previous.length;
  const nextLength = next.length;
  if (previousLength === 0) {
    if (nextLength !== 0) insertNodes(container, next, 0, nextLength - 1, null);
    return;
  }
  if (nextLength === 0 || retained === 0) {
    removeAllNodes(container, previous);
    if (nextLength !== 0) insertNodes(container, next, 0, nextLength - 1, null);
    return;
  }
  const parent = container;
  const movable = typeof parent.moveBefore === "function" && container.isConnected;
  let previousStart = 0;
  let previousEnd = previousLength - 1;
  let nextStart = 0;
  let nextEnd = nextLength - 1;
  for (; ; ) {
    while (previousStart <= previousEnd && nextStart <= nextEnd && previous[previousStart] === next[nextStart]) {
      previousStart += 1;
      nextStart += 1;
    }
    while (previousStart <= previousEnd && nextStart <= nextEnd && previous[previousEnd] === next[nextEnd]) {
      previousEnd -= 1;
      nextEnd -= 1;
    }
    if (previousStart > previousEnd || nextStart > nextEnd) break;
    if (previous[previousStart] === next[nextEnd]) {
      moveNode(parent, movable, previous[previousStart], nodeAt(next, nextEnd + 1));
      previousStart += 1;
      nextEnd -= 1;
      continue;
    }
    if (previous[previousEnd] === next[nextStart]) {
      moveNode(parent, movable, previous[previousEnd], previous[previousStart]);
      previousEnd -= 1;
      nextStart += 1;
      continue;
    }
    break;
  }
  if (previousStart > previousEnd) {
    if (nextStart <= nextEnd) insertNodes(container, next, nextStart, nextEnd, nodeAt(next, nextEnd + 1));
    return;
  }
  if (nextStart > nextEnd) {
    for (let index = previousStart; index <= previousEnd; index += 1) container.removeChild(previous[index]);
    return;
  }
  reconcileMiddle(parent, movable, previous, previousStart, previousEnd, next, nextStart, nextEnd);
}
function reconcileMiddle(container, movable, previous, previousStart, previousEnd, next, nextStart, nextEnd) {
  const count = nextEnd - nextStart + 1;
  const positions = /* @__PURE__ */ new Map();
  for (let index = nextStart; index <= nextEnd; index += 1) positions.set(next[index], index - nextStart);
  const sources = new Int32Array(count).fill(-1);
  let moved = false;
  let lastPosition = -1;
  for (let index = previousStart; index <= previousEnd; index += 1) {
    const node = previous[index];
    const position = positions.get(node);
    if (position === void 0) {
      container.removeChild(node);
      continue;
    }
    sources[position] = index;
    if (position < lastPosition) moved = true;
    else lastPosition = position;
  }
  const keep = new Uint8Array(count);
  if (moved) markLongestIncreasingRun(sources, keep);
  else for (let index = 0; index < count; index += 1) if (sources[index] >= 0) keep[index] = 1;
  let reference = nodeAt(next, nextEnd + 1);
  for (let index = count - 1; index >= 0; index -= 1) {
    const node = next[nextStart + index];
    if (sources[index] === -1) container.insertBefore(node, reference);
    else if (keep[index] === 0) moveNode(container, movable, node, reference);
    reference = node;
  }
}
function markLongestIncreasingRun(sources, keep) {
  const count = sources.length;
  const tails = new Int32Array(count);
  const links = new Int32Array(count);
  let length = 0;
  for (let index = 0; index < count; index += 1) {
    const value = sources[index];
    if (value < 0) continue;
    let low = 0;
    let high = length;
    while (low < high) {
      const middle = low + high >> 1;
      if (sources[tails[middle]] < value) low = middle + 1;
      else high = middle;
    }
    links[index] = low > 0 ? tails[low - 1] : -1;
    tails[low] = index;
    if (low === length) length += 1;
  }
  for (let index = length > 0 ? tails[length - 1] : -1; index >= 0; index = links[index]) keep[index] = 1;
}
function nodeAt(nodes, index) {
  return index < nodes.length ? nodes[index] : null;
}
function moveNode(container, movable, node, reference) {
  if (movable) try {
    container.moveBefore(node, reference);
    return;
  } catch {
  }
  container.insertBefore(node, reference);
}
function sameKey(a, b) {
  return a === b || a !== a && b !== b;
}
function removeAllRecords(container, records) {
  if (records.length > 0 && container.firstChild === records[0].node && container.lastChild === records[records.length - 1].node) {
    container.textContent = "";
    return;
  }
  for (let index = 0; index < records.length; index += 1) container.removeChild(records[index].node);
}
function reconcileKeyedList(container, previous, items, keyOf, create, patch, dispose, warnDuplicate) {
  const prevLen = previous.length;
  const nextLen = items.length;
  if (nextLen === 0) {
    if (prevLen === 0) return previous;
    removeAllRecords(container, previous);
    if (dispose) for (let index = 0; index < prevLen; index += 1) dispose(previous[index]);
    return [];
  }
  const next = [];
  next.length = nextLen;
  if (prevLen === 0) {
    const seen = warnDuplicate ? /* @__PURE__ */ new Set() : void 0;
    postUpgradeMountDepth += 1;
    try {
      for (let index = 0; index < nextLen; index += 1) {
        const item = items[index];
        const key = keyOf(item, index);
        const record = create(item, index, key);
        if (seen) if (seen.has(key)) {
          record.dup = true;
          warnDuplicate(key);
        } else seen.add(key);
        next[index] = record;
        container.insertBefore(record.node, null);
      }
    } finally {
      postUpgradeMountDepth -= 1;
    }
    return next;
  }
  const parent = container;
  const movable = typeof parent.moveBefore === "function" && container.isConnected;
  let prevStart = 0;
  let prevEnd = prevLen - 1;
  let nextStart = 0;
  let nextEnd = nextLen - 1;
  let nextStartKey = keyOf(items[0], 0);
  let nextEndKey = nextLen > 1 ? keyOf(items[nextEnd], nextEnd) : nextStartKey;
  for (; ; ) {
    while (prevStart <= prevEnd && nextStart <= nextEnd) {
      const prev = previous[prevStart];
      if (prev.dup || !sameKey(prev.key, nextStartKey)) break;
      patch(prev, items[nextStart], nextStart);
      next[nextStart] = prev;
      prevStart += 1;
      nextStart += 1;
      if (nextStart <= nextEnd) nextStartKey = nextStart === nextEnd ? nextEndKey : keyOf(items[nextStart], nextStart);
    }
    while (prevStart <= prevEnd && nextStart <= nextEnd) {
      const prev = previous[prevEnd];
      if (prev.dup || !sameKey(prev.key, nextEndKey)) break;
      patch(prev, items[nextEnd], nextEnd);
      next[nextEnd] = prev;
      prevEnd -= 1;
      nextEnd -= 1;
      if (nextStart <= nextEnd) nextEndKey = nextEnd === nextStart ? nextStartKey : keyOf(items[nextEnd], nextEnd);
    }
    if (prevStart > prevEnd || nextStart > nextEnd) break;
    const prevFirst = previous[prevStart];
    if (!prevFirst.dup && sameKey(prevFirst.key, nextEndKey)) {
      patch(prevFirst, items[nextEnd], nextEnd);
      next[nextEnd] = prevFirst;
      moveNode(parent, movable, prevFirst.node, nextEnd + 1 < nextLen ? next[nextEnd + 1].node : null);
      prevStart += 1;
      nextEnd -= 1;
      if (nextStart <= nextEnd) nextEndKey = nextEnd === nextStart ? nextStartKey : keyOf(items[nextEnd], nextEnd);
      continue;
    }
    const prevLast = previous[prevEnd];
    if (!prevLast.dup && sameKey(prevLast.key, nextStartKey)) {
      patch(prevLast, items[nextStart], nextStart);
      next[nextStart] = prevLast;
      moveNode(parent, movable, prevLast.node, prevFirst.node);
      prevEnd -= 1;
      nextStart += 1;
      if (nextStart <= nextEnd) nextStartKey = nextStart === nextEnd ? nextEndKey : keyOf(items[nextStart], nextStart);
      continue;
    }
    break;
  }
  if (prevStart > prevEnd) {
    if (nextStart <= nextEnd) {
      const reference2 = nextEnd + 1 < nextLen ? next[nextEnd + 1].node : null;
      let seen;
      if (warnDuplicate) {
        seen = /* @__PURE__ */ new Set();
        for (let index = 0; index < nextStart; index += 1) seen.add(next[index].key);
        for (let index = nextEnd + 1; index < nextLen; index += 1) seen.add(next[index].key);
      }
      postUpgradeMountDepth += 1;
      try {
        for (let index = nextStart; index <= nextEnd; index += 1) {
          const item = items[index];
          const key = index === nextStart ? nextStartKey : index === nextEnd ? nextEndKey : keyOf(item, index);
          const record = create(item, index, key);
          if (seen) if (seen.has(key)) {
            record.dup = true;
            warnDuplicate(key);
          } else seen.add(key);
          next[index] = record;
          container.insertBefore(record.node, reference2);
        }
      } finally {
        postUpgradeMountDepth -= 1;
      }
    }
    return next;
  }
  if (nextStart > nextEnd) {
    for (let index = prevStart; index <= prevEnd; index += 1) {
      const stale = previous[index];
      container.removeChild(stale.node);
      dispose?.(stale);
    }
    return next;
  }
  const count = nextEnd - nextStart + 1;
  const nextIndexByKey = /* @__PURE__ */ new Map();
  if (warnDuplicate) {
    for (let index = 0; index < nextStart; index += 1) nextIndexByKey.set(next[index].key, -1);
    for (let index = nextEnd + 1; index < nextLen; index += 1) nextIndexByKey.set(next[index].key, -1);
  }
  const nextKeys = [];
  nextKeys.length = count;
  let isDup;
  for (let offset = 0; offset < count; offset += 1) {
    const nextIndex = nextStart + offset;
    const key = offset === 0 ? nextStartKey : offset === count - 1 ? nextEndKey : keyOf(items[nextIndex], nextIndex);
    nextKeys[offset] = key;
    if (nextIndexByKey.has(key)) {
      (isDup ??= new Uint8Array(count))[offset] = 1;
      warnDuplicate?.(key);
    } else nextIndexByKey.set(key, offset);
  }
  const sources = new Int32Array(count).fill(-1);
  let deferRemove = prevStart === 0 && prevEnd === prevLen - 1;
  let moved = false;
  let lastPosition = -1;
  for (let index = prevStart; index <= prevEnd; index += 1) {
    const prev = previous[index];
    const position = prev.dup ? void 0 : nextIndexByKey.get(prev.key);
    if (position === void 0 || position < 0 || sources[position] !== -1) {
      if (!deferRemove) {
        container.removeChild(prev.node);
        dispose?.(prev);
      }
      continue;
    }
    if (deferRemove) {
      deferRemove = false;
      for (let dropped = 0; dropped < index; dropped += 1) {
        const stale = previous[dropped];
        container.removeChild(stale.node);
        dispose?.(stale);
      }
    }
    sources[position] = index;
    patch(prev, items[nextStart + position], nextStart + position);
    next[nextStart + position] = prev;
    if (position < lastPosition) moved = true;
    else lastPosition = position;
  }
  if (deferRemove) {
    removeAllRecords(container, previous);
    if (dispose) for (let index = 0; index < prevLen; index += 1) dispose(previous[index]);
    postUpgradeMountDepth += 1;
    try {
      for (let offset = 0; offset < count; offset += 1) {
        const nextIndex = nextStart + offset;
        const record = create(items[nextIndex], nextIndex, nextKeys[offset]);
        if (isDup?.[offset]) record.dup = true;
        next[nextIndex] = record;
        container.insertBefore(record.node, null);
      }
    } finally {
      postUpgradeMountDepth -= 1;
    }
    return next;
  }
  let keep;
  if (moved) {
    keep = new Uint8Array(count);
    markLongestIncreasingRun(sources, keep);
  }
  let reference = nextEnd + 1 < nextLen ? next[nextEnd + 1].node : null;
  postUpgradeMountDepth += 1;
  try {
    for (let offset = count - 1; offset >= 0; offset -= 1) {
      const nextIndex = nextStart + offset;
      if (sources[offset] === -1) {
        const record = create(items[nextIndex], nextIndex, nextKeys[offset]);
        if (isDup?.[offset]) record.dup = true;
        next[nextIndex] = record;
        container.insertBefore(record.node, reference);
        reference = record.node;
      } else {
        const record = next[nextIndex];
        if (keep && keep[offset] === 0) moveNode(parent, movable, record.node, reference);
        reference = record.node;
      }
    }
  } finally {
    postUpgradeMountDepth -= 1;
  }
  return next;
}
function insertNodes(container, nodes, start, end, reference) {
  postUpgradeMountDepth += 1;
  try {
    for (let index = start; index <= end; index += 1) container.insertBefore(nodes[index], reference);
  } finally {
    postUpgradeMountDepth -= 1;
  }
}
function removeAllNodes(container, nodes) {
  if (container.firstChild === nodes[0] && container.lastChild === nodes[nodes.length - 1]) {
    container.textContent = "";
    return;
  }
  for (const node of nodes) container.removeChild(node);
}
function reconcileKeyedNodesByCursor(container, nodes) {
  let cursor = container.firstChild;
  for (const node of nodes) if (cursor === node) cursor = cursor.nextSibling;
  else container.insertBefore(node, cursor);
  while (cursor) {
    const next = cursor.nextSibling;
    container.removeChild(cursor);
    cursor = next;
  }
}
function registerKeyedList(kernel, selector, rows, update, keyOf, active) {
  const cold = ensureCold(kernel);
  const registry = cold.keyedLists ??= /* @__PURE__ */ new Map();
  cold.runKeyed = runKeyedBindings;
  let list = registry.get(selector);
  if (!list) {
    list = [];
    registry.set(selector, list);
  }
  list.push({
    rows,
    update,
    keyOf,
    active
  });
}
function registerKeyedBinding(kernel, selector, key, update) {
  const cold = ensureCold(kernel);
  const registry = cold.keyedBindings ??= /* @__PURE__ */ new Map();
  cold.runKeyed = runKeyedBindings;
  let bindings = registry.get(selector);
  if (!bindings) {
    bindings = /* @__PURE__ */ new Map();
    registry.set(selector, bindings);
  }
  const entry = bindings.get(key);
  if (entry === void 0) bindings.set(key, update);
  else if (typeof entry === "function") bindings.set(key, [entry, update]);
  else entry.push(update);
}
function unregisterKeyedBinding(kernel, selector, key, update) {
  const registry = kernel.cold?.keyedBindings;
  if (!registry) return;
  const bindings = registry.get(selector);
  if (!bindings) return;
  const entry = bindings.get(key);
  if (entry === update) bindings.delete(key);
  else if (Array.isArray(entry)) {
    const index = entry.indexOf(update);
    if (index >= 0) entry.splice(index, 1);
    if (entry.length === 1) bindings.set(key, entry[0]);
  }
  if (bindings.size === 0) registry.delete(selector);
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
  if (registeredMetadata?.packageName === metadata.packageName && registeredMetadata?.packageVersion === metadata.packageVersion) return;
  if (registrationWarningEmitted) return;
  registrationWarningEmitted = true;
  const registeredOwner = registeredMetadata?.packageName && registeredMetadata.packageVersion ? `${registeredMetadata.packageName}@${registeredMetadata.packageVersion}` : "unknown";
  const attemptedOwner = metadata.packageVersion ? `${metadata.packageName}@${metadata.packageVersion}` : `${metadata.packageName}@unknown`;
  console.warn(`naos-ui: <${metadata.tagName}> is already registered by ${registeredOwner} (attempted: ${attemptedOwner}). Running two versions of the same package on one page is not supported; the first registration wins.`);
}
function resetRegistrationWarningForTesting() {
  registrationWarningEmitted = false;
}
function requiredKernel(element) {
  const kernel = element[K];
  if (!kernel) throw new Error("Naos property accessed before its kernel was created.");
  return kernel;
}
function reflectProp(element, name, value) {
  const next = value == null || value === false ? null : value === true ? "" : String(value);
  if (element.getAttribute(name) === next) return;
  if (next === null) element.removeAttribute(name);
  else element.setAttribute(name, next);
}
function adoptStyles(kernel) {
  const styles = kernel.spec.styles;
  if (!styles) return;
  const sheets = styles();
  if (kernel.root instanceof ShadowRoot) {
    kernel.root.adoptedStyleSheets = sheets;
    if (kernel.flags & F_DECLARATIVE_ROOT) for (let node = kernel.root.firstChild, next; node; node = next) {
      next = node.nextSibling;
      if (node.localName === "style" && node.getAttribute("data-naos-style") !== null) node.remove();
    }
    return;
  }
  const root = kernel.element.getRootNode();
  if ("adoptedStyleSheets" in root) {
    const styleRoot = root;
    const sheet = sheets[0];
    if (!styleRoot.adoptedStyleSheets.includes(sheet)) styleRoot.adoptedStyleSheets = [...styleRoot.adoptedStyleSheets, sheet];
  }
}
function beginHostUpdateScope(cold) {
  const controller = cold.updateAbort;
  cold.updateAbort = null;
  controller?.abort(abortReason());
}
function finishHostUpdateScope(kernel, cold) {
  const resolvers = cold.pendingUpdateResolvers;
  if (resolvers) {
    cold.pendingUpdateResolvers = null;
    const signal = (cold.updateAbort ??= new AbortController()).signal;
    for (const resolve of resolvers) resolve(signal);
  }
  const tasks = cold.queuedHostTasks;
  if (tasks) {
    cold.queuedHostTasks = null;
    for (const task of tasks) try {
      task();
    } catch (error) {
      reportError(kernel, error);
    }
  }
}
function abortHostUpdateScope(cold) {
  const resolvers = cold.pendingUpdateResolvers;
  cold.pendingUpdateResolvers = null;
  cold.queuedHostTasks = null;
  const controller = resolvers ? cold.updateAbort ??= new AbortController() : cold.updateAbort;
  cold.updateAbort = null;
  if (!controller) return;
  controller.abort(abortReason());
  if (resolvers) for (const resolve of resolvers) resolve(controller.signal);
}
function abortEventHandlers(cold) {
  const controllers = cold.eventAbortControllers;
  cold.eventAbortControllers = null;
  if (!controllers) return;
  const reason = abortReason();
  for (const controller of Array.from(controllers)) controller.abort(reason);
}
function cleanupEffects(kernel, cold, connection) {
  const cleanups = cold.effectCleanups;
  if (!cleanups) return;
  for (let index = 0; index < cleanups.length && kernel.connection === connection; index += 1) cleanupEffect(kernel, cold, index);
}
function cleanupEffect(kernel, cold, index) {
  const cleanups = cold.effectCleanups;
  if (!cleanups) return;
  const cleanup = cleanups[index];
  cleanups[index] = void 0;
  if (typeof cleanup === "function") runCallback(kernel, () => cleanup());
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
function hostId(kernel) {
  if (!kernel.cold?.hostId && kernel.connection % 2 === 1) ensureHostId(kernel);
  return kernel.cold?.hostId || kernel.element.id;
}
function ensureHostId(kernel) {
  if (kernel.cold?.hostId) return;
  if (kernel.element.id) {
    ensureCold(kernel).hostId = kernel.element.id;
    return;
  }
  const element = kernel.element;
  const root = element.getRootNode();
  let index = -1;
  if (typeof root.querySelectorAll === "function") {
    const siblings = root.querySelectorAll(element.localName);
    for (let position2 = 0; position2 < siblings.length; position2 += 1) if (siblings[position2] === element) {
      index = position2;
      break;
    }
  }
  let issued = issuedHostIds.get(root);
  if (!issued) {
    issued = /* @__PURE__ */ new Map();
    issuedHostIds.set(root, issued);
  }
  let position = index < 0 ? 1 : index + 1;
  let id = `${element.localName}-${position}`;
  for (; ; ) {
    const holder = issued.get(id)?.deref();
    const free = !holder || holder === element || holder.isConnected && holder.getRootNode() !== root;
    const named = root.getElementById?.(id);
    if (free && (!named || named === element)) break;
    position += 1;
    id = `${element.localName}-${position}`;
  }
  issued.set(id, new WeakRef(element));
  ensureCold(kernel).hostId = id;
}
var issuedHostIds = /* @__PURE__ */ new WeakMap();
function markKeyedSelectorsDirty(kernel, source, previousValue, nextValue) {
  if (Object.is(previousValue, nextValue)) return;
  const selectors = kernel.spec.keyedSelectors?.[source];
  const cold = kernel.cold;
  if (!selectors || !cold || !cold.keyedBindings?.size && !cold.keyedLists?.size) return;
  const pending = cold.keyedPending ??= [];
  for (const selector of selectors) pending.push(selector, previousValue, selector, nextValue);
}
function runKeyedBindings(kernel) {
  const cold = kernel.cold;
  const pending = cold?.keyedPending;
  if (!pending || pending.length === 0) return;
  cold.keyedPending = null;
  const registry = cold.keyedBindings;
  if (registry && registry.size > 0) for (let index = 0; index < pending.length; index += 2) {
    const entry = registry.get(pending[index])?.get(pending[index + 1]);
    if (entry === void 0) continue;
    if (typeof entry === "function") entry();
    else for (const update of entry.slice()) update();
  }
  const lists = cold.keyedLists;
  if (!lists || lists.size === 0) return;
  const keysBySelector = /* @__PURE__ */ new Map();
  for (let index = 0; index < pending.length; index += 2) {
    const selector = pending[index];
    let keys = keysBySelector.get(selector);
    if (!keys) keysBySelector.set(selector, keys = /* @__PURE__ */ new Set());
    keys.add(pending[index + 1]);
  }
  for (const [selector, keys] of keysBySelector) for (const entry of lists.get(selector) ?? []) if (!entry.active || entry.active()) updateKeyedRows(entry, keys);
}
var KEYED_INDEX_MIN_ROWS = 64;
function updateKeyedRows(entry, keys) {
  const { keyOf = (record) => record.key, update } = entry;
  const rows = entry.rows();
  let byKey;
  if (Array.isArray(rows) && rows.length >= KEYED_INDEX_MIN_ROWS && "key" in rows[0]) {
    const cache = entry.index ??= /* @__PURE__ */ new WeakMap();
    byKey = cache.get(rows);
    if (byKey === void 0) cache.set(rows, null);
    else if (byKey === null) cache.set(rows, byKey = indexRows(rows, keyOf));
  }
  if (byKey) {
    for (const key of keys) {
      const match = byKey.get(key);
      if (Array.isArray(match)) for (const record of match) update(record);
      else if (match !== void 0) update(match);
    }
    return;
  }
  for (const record of rows) if (keys.has(keyOf(record))) update(record);
}
function indexRows(rows, keyOf) {
  const byKey = /* @__PURE__ */ new Map();
  for (const record of rows) {
    const key = keyOf(record);
    const match = byKey.get(key);
    if (match === void 0) byKey.set(key, record);
    else if (Array.isArray(match)) match.push(record);
    else byKey.set(key, [match, record]);
  }
  return byKey;
}
export {
  K,
  KERNEL_DECLARATIVE_ROOT,
  KERNEL_DOM_PREPARED,
  KERNEL_DOM_PREPARING,
  KERNEL_EFFECTS_CONNECTED,
  KERNEL_FLUSH_SCHEDULED,
  KERNEL_IN_QUEUE,
  KERNEL_MOUNTED,
  KERNEL_NON_STRUCTURAL,
  KERNEL_PROP_FLUSH_QUEUED,
  KERNEL_STRUCTURAL_ONLY,
  KERNEL_STYLES_ADOPTED,
  Kernel,
  KernelCold,
  ROW,
  applySpreadAttributes,
  applyStyleValue,
  attrChanged,
  childText,
  clx,
  computedAccessor,
  computedGet,
  connect,
  connectedMove,
  createKernel,
  createRowRef,
  createTemplate,
  defineComponent,
  defineProps,
  delegateRows,
  disconnect,
  dispatchEmitter,
  emitter,
  ensureHostId,
  findHydrationMarker,
  flush,
  flushPropChange,
  flushSync,
  hostApi,
  hydrationChildText,
  hydrationElement,
  hydrationMarkers,
  hydrationText,
  inertDocument,
  lazySheet,
  lifecycleSignal,
  listen,
  makeStateAccessor,
  markAllDirty,
  markDirty,
  markStateDirty,
  markStateKeyedDirty,
  markStructuralDirty,
  prepareShadow,
  reconcileKeyed,
  reconcileKeyedList,
  reconcileKeyedNodes,
  registerFormEnhancement,
  registerKeyedBinding,
  registerKeyedList,
  reportError,
  resetRegistrationWarningForTesting,
  resetSpreadWarningsForTesting,
  resolveTemplateHoles,
  runCallback,
  runEffect,
  scheduleFlush,
  setAttr,
  setAttrNS,
  setChildAttr,
  setChildProp,
  setProp,
  setStyleProp,
  shouldUpdate,
  stateAccessor,
  unregisterKeyedBinding,
  warnDuplicateKey
};
