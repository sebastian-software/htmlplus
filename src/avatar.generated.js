// Generated from src/avatar.wc.tsx by npm run compile:components (sha256: 170751c2212680e94da3b16af3894fc7d154b76527a4d6f5a05a96477b623f91).
import { K as __naosKernel, connect as __naosConnect, createKernel as __naosCreateKernel, disconnect as __naosDisconnect, connectedMove as __naosConnectedMove, createTemplate as __naosCreateTemplate, lazySheet as __naosLazySheet } from "./naos-runtime.generated.js";
import { avatarStyle } from "./avatar-style.js";
var __naosComponentStyles = __naosLazySheet([avatarStyle]);
var __naosStatic0;
var __naosComponentSpec = {
  shadow: true,
  bitmask: true,
  hostId: false,
  defaults: {},
  props: {},
  attrs: {},
  styles: __naosComponentStyles
};
var AvatarViewElement = class _AvatarViewElement extends (globalThis.HTMLElement ?? class {
}) {
  #root;
  static #kernelSpec = {
    ...__naosComponentSpec,
    mount: (kernel) => kernel.element.#mount(),
    hydrate: (kernel) => kernel.element.#hydrate()
  };
  constructor() {
    super();
    const kernel = __naosCreateKernel(this, _AvatarViewElement.#kernelSpec);
    this.#root = kernel.root;
    this[__naosKernel] = kernel;
  }
  connectedCallback() {
    __naosConnect(this[__naosKernel]);
  }
  disconnectedCallback() {
    __naosDisconnect(this[__naosKernel]);
  }
  connectedMoveCallback() {
    __naosConnectedMove(this[__naosKernel]);
  }
  #mount() {
    this.#root.append((__naosStatic0 ??= __naosCreateTemplate`<span part="root"><span part="fallback"><slot name="fallback"></slot></span></span>`).content.cloneNode(true));
  }
  #hydrate() {
    try {
    } catch {
      this.#remount();
    }
  }
  #remount() {
    this.#root.replaceChildren();
    this.#mount();
  }
};
var stdin_default = AvatarViewElement;
export {
  AvatarViewElement as AvatarView,
  stdin_default as default
};
