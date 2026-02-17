<script lang="ts">
  import type { Snippet } from "svelte";
  import type { UIElement } from "@json-render/core";

  let {
    element,
    children,
    emit,
    bindings,
    loading,
  }: {
    element: UIElement<string, { title: string }>;
    children?: Snippet;
    emit: (event: string) => void;
    bindings?: Record<string, string>;
    loading?: boolean;
  } = $props();
</script>

<div data-testid="card">
  <h3>{element.props.title}</h3>
  {#if children}
    {@render children()}
  {/if}
</div>
