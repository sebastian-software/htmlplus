// Generated from @naos-ui/runtime (Apache-2.0).
function createNaosEvent(name, detail, options = {}) {
  return new CustomEvent(name, {
    bubbles: options.bubbles ?? true,
    cancelable: options.cancelable ?? false,
    composed: options.composed ?? true,
    detail
  });
}
var K = Symbol("naos.kernel");
function prepareShadow(element) {
  const handle = element[K];
  if (!handle) throw new Error("Naos property accessed before its kernel was created.");
  if (!(handle.root instanceof ShadowRoot)) throw new Error("Expected a compiled shadow component.");
  handle.prepare();
  return handle.root;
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
function reportElementError(element, error) {
  element.dispatchEvent(createNaosEvent("naos-error", { error }));
  const reporter = globalThis.reportError;
  if (typeof reporter === "function") {
    reporter.call(globalThis, error);
    return;
  }
  setTimeout(() => {
    throw error;
  }, 0);
}
export {
  K,
  lazySheet,
  prepareShadow,
  reportElementError
};
