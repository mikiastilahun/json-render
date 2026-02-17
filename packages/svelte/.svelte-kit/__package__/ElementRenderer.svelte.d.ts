import type { Component } from "svelte";
import type { UIElement, Spec } from "@json-render/core";
import type { ComponentRegistry, ComponentRenderProps } from "./renderer.js";
type $$ComponentProps = {
  element: UIElement;
  spec: Spec;
  registry: ComponentRegistry;
  loading?: boolean;
  fallback?: Component<ComponentRenderProps<any>>;
};
declare const ElementRenderer: Component<$$ComponentProps, {}, "">;
type ElementRenderer = ReturnType<typeof ElementRenderer>;
export default ElementRenderer;
//# sourceMappingURL=ElementRenderer.svelte.d.ts.map
