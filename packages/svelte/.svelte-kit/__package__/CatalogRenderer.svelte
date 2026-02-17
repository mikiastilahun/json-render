<script lang="ts">
  import type { Component } from "svelte";
  import type { Spec, ActionHandler } from "@json-render/core";
  import type { ComponentRegistry, ComponentRenderProps } from "./renderer.js";
  import JSONUIProvider from "./JSONUIProvider.svelte";
  import Renderer from "./Renderer.svelte";

  let {
    spec,
    registry,
    state,
    onAction,
    onStateChange,
    loading,
    fallback,
  }: {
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
  } = $props();

  // Wrap onAction with a Proxy so any action name routes to the callback
  let actionHandlers = $derived<Record<string, ActionHandler> | undefined>(
    onAction
      ? new Proxy(
          {} as Record<
            string,
            (params: Record<string, unknown>) => void | Promise<void>
          >,
          {
            get: (_target, prop: string) => {
              return (params: Record<string, unknown>) =>
                onAction!(prop, params);
            },
            has: () => true,
          },
        )
      : undefined,
  );
</script>

<JSONUIProvider
  initialState={state}
  handlers={actionHandlers}
  {onStateChange}
>
  <Renderer
    {spec}
    {registry}
    {loading}
    {fallback}
  />
</JSONUIProvider>
