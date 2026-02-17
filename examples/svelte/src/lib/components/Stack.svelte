<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ComponentRenderProps } from "@json-render/svelte";

  let {
    element,
    children,
  }: ComponentRenderProps<{
    direction?: "horizontal" | "vertical";
    gap?: string;
  }> = $props();

  let direction = $derived(element.props.direction ?? "vertical");
  let gap = $derived(element.props.gap ?? "12px");
</script>

<div
  class="stack"
  style="flex-direction: {direction === 'horizontal' ? 'row' : 'column'}; gap: {gap};"
>
  {#if children}
    {@render children()}
  {/if}
</div>

<style>
  .stack {
    display: flex;
  }
</style>
