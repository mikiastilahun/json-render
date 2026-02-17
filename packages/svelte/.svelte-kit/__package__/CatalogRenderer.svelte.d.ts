import type { Component } from "svelte";
import type { Spec } from "@json-render/core";
import type { ComponentRegistry, ComponentRenderProps } from "./renderer.js";
type $$ComponentProps = {
  /** The spec to render (AI-generated JSON) */
  spec: Spec | null;
  /** Component registry */
  registry: ComponentRegistry;
  /** State context for dynamic values */
  state?: Record<string, unknown>;
  /** Action handler */
  onAction?: (actionName: string, params?: Record<string, unknown>) => void;
  /** Callback when state changes */
  onStateChange?: (path: string, value: unknown) => void;
  /** Whether the spec is currently loading/streaming */
  loading?: boolean;
  /** Fallback component for unknown types */
  fallback?: Component<ComponentRenderProps<any>>;
};
declare const CatalogRenderer: Component<$$ComponentProps, {}, "">;
type CatalogRenderer = ReturnType<typeof CatalogRenderer>;
export default CatalogRenderer;
//# sourceMappingURL=CatalogRenderer.svelte.d.ts.map
