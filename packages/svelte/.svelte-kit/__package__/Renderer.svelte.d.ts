import type { Component } from "svelte";
import type { Spec } from "@json-render/core";
import type { ComponentRegistry, ComponentRenderProps } from "./renderer.js";
type $$ComponentProps = {
  /** The UI spec to render */
  spec: Spec | null;
  /** Component registry */
  registry: ComponentRegistry;
  /** Whether the spec is currently loading/streaming */
  loading?: boolean;
  /** Fallback component for unknown types */
  fallback?: Component<ComponentRenderProps<any>>;
};
declare const Renderer: Component<$$ComponentProps, {}, "">;
type Renderer = ReturnType<typeof Renderer>;
export default Renderer;
//# sourceMappingURL=Renderer.svelte.d.ts.map
