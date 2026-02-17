<script lang="ts">
  import type { Component } from "svelte";
  import type { Spec } from "@json-render/core";
  import type { ComponentRegistry, ComponentRenderProps } from "./renderer.js";
  import ElementRenderer from "./ElementRenderer.svelte";

  let {
    spec,
    registry,
    loading,
    fallback,
  }: {
    /** The UI spec to render */
    spec: Spec | null;
    /** Component registry */
    registry: ComponentRegistry;
    /** Whether the spec is currently loading/streaming */
    loading?: boolean;
    /** Fallback component for unknown types */
    fallback?: Component<ComponentRenderProps<any>>;
  } = $props();

  let rootElement = $derived(
    spec?.root ? spec.elements[spec.root] : undefined,
  );
</script>

{#if rootElement && spec}
  <ElementRenderer
    element={rootElement}
    {spec}
    {registry}
    {loading}
    {fallback}
  />
{/if}
