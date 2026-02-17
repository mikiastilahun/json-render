<script lang="ts">
  import type { ComponentRenderProps } from "@json-render/svelte";

  let {
    element,
  }: ComponentRenderProps<{
    content: string;
    variant?: "body" | "heading" | "caption";
  }> = $props();

  let variant = $derived(element.props.variant ?? "body");
</script>

{#if variant === "heading"}
  <h2 class="text heading">{element.props.content}</h2>
{:else if variant === "caption"}
  <p class="text caption">{element.props.content}</p>
{:else}
  <p class="text body">{element.props.content}</p>
{/if}

<style>
  .text {
    margin: 0;
  }
  .heading {
    font-size: 20px;
    font-weight: 600;
    color: #111827;
  }
  .body {
    font-size: 14px;
    color: #374151;
    line-height: 1.5;
  }
  .caption {
    font-size: 12px;
    color: #9ca3af;
  }
</style>
