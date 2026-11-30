import { accordionStyle } from "./accordion-style.js";
export const options = { define: false, styles: [accordionStyle] };
export function AccordionView() {
  return (
    <div style="display: contents">
      <div part="root" />
      <slot />
      <template>
        <div part="item">
          <h3 part="heading">
            <button type="button" part="trigger">
              <span part="label" />
            </button>
          </h3>
          <div part="content">
            <slot />
          </div>
        </div>
      </template>
    </div>
  );
}
