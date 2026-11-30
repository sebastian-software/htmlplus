let sequence = 0;
export function interactionId(kind: string): string {
  return `hplus-${kind}-${++sequence}`;
}

/** Places a popover below its control, flips it where it fits, and shrinks it only when no side fits. */
export const anchoredPopupStyles = `
  @position-try --hplus-shrink { max-height: calc(100% - 14px); }
  [part=control] { anchor-name: --hplus-control; }
  [part=positioner] { position-anchor: --hplus-control; position-area: self-block-end span-self-inline-end; position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --hplus-shrink; inset: auto; margin: 6px 0 8px; }
  [part=positioner]:popover-open { display: flex; flex-direction: column; }
  [part=positioner] > [part=content] { min-height: 0; }`;

export function direction(element: HTMLElement): "ltr" | "rtl" {
  return getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}
