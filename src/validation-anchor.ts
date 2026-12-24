/**
 * Returns the element the browser attaches its validation message to, given the one that should get focus.
 *
 * On Linux, WebKit puts the message into a shadow root of that element. The element's own children disappear for
 * good, and so does the whole shadow tree if the message falls back to the host. In WebKit, an empty element that
 * covers `container` holds the message instead and passes focus on to `host`. An input has no children to lose.
 * Other engines use the target, because Firefox ignores repeated reports when an anchor passes focus on.
 */
export function validationAnchor(host: HTMLElement & { readonly willValidate: boolean }, container: ParentNode) {
  let anchor: HTMLElement | undefined;
  return <Target extends HTMLElement | undefined>(target: Target): HTMLElement | Target => {
    if (target instanceof HTMLInputElement || !CSS.supports("-webkit-nbsp-mode: space")) return target;
    if (!anchor) {
      anchor = document.createElement("span");
      anchor.tabIndex = -1;
      anchor.style = "position:absolute;inset:0;pointer-events:none";
      anchor.onfocus = () => host.focus();
      container.append(anchor);
    }
    // Otherwise it could take the focus that a field without an enabled control refuses.
    anchor.hidden = !target || !host.willValidate;
    return anchor;
  };
}
