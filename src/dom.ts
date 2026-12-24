/** Writes only real changes, so repeated state updates cause no mutation records or style work. */
export function setAttribute(element: Element, name: string, value: string | null): void {
  if (element.getAttribute(name) === value) return;
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}

export function setText(node: Node, text: string): void {
  if (node.textContent !== text) node.textContent = text;
}

/** Collapses a section's content without removing its editors from the rendering tree. */
export function setInactive(element: HTMLElement, inactive: boolean): void {
  if (element.hidden !== inactive) element.hidden = inactive;
  if (element.inert !== inactive) element.inert = inactive;
}
