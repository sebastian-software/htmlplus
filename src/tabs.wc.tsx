import { tabsStyle } from "./tabs-style.js";
export const options = { define: false, styles: [tabsStyle] };
export function TabsView() {
  return (
    <div style="display: contents">
      <div part="root">
        <div part="list" />
        <div part="panels" />
      </div>
      <slot />
      <template>
        <button type="button" part="tab" />
        <div part="panel">
          <slot />
        </div>
      </template>
    </div>
  );
}
