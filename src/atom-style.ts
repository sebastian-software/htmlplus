export const atomIconSize = "var(--plus-atom-icon-size, round(1.15em, 1px))";

/** Typography and color stay inherited: an atom takes on the button, tab, or sentence around it. */
export const atomStyle = `
  :host { display: inline-flex; box-sizing: border-box; min-inline-size: 0; max-inline-size: 100%; vertical-align: baseline; }
  :host([hidden]), [hidden] { display: none !important; }
  [part=root] { display: flex; flex: 0 1 auto; align-items: baseline; gap: var(--plus-atom-gap, .5em); min-inline-size: 0; max-inline-size: 100%; }
  [part=icon] { display: inline-flex; flex: none; align-items: center; }
  /* A zero-width strut gives the icon the text's own baseline, which centers any icon size on the line. */
  [part=icon]::before { content: "\\200b"; }
  [part=label] { flex: 0 1 auto; min-inline-size: 0; max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  ::slotted(:is(svg, img)[slot=icon]) { display: block; flex: none; inline-size: ${atomIconSize}; block-size: ${atomIconSize}; }
  :host([placement=end]) [part=root] { flex-direction: row-reverse; }
  :host(:is([placement=top], [placement=bottom])) { vertical-align: middle; }
  :host([placement=top]) [part=root] { flex-direction: column; align-items: center; }
  :host([placement=bottom]) [part=root] { flex-direction: column-reverse; align-items: center; }
  :host(:is([placement=top], [placement=bottom])) [part=icon]::before { content: none; }
`;
