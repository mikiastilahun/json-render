<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ComponentRenderProps } from "@json-render/svelte";

  let {
    element,
    children,
  }: ComponentRenderProps<{ title: string; subtitle?: string }> = $props();
</script>

<div class="card">
  <div class="card-header">
    <h3 class="card-title">{element.props.title}</h3>
    {#if element.props.subtitle}
      <p class="card-subtitle">{element.props.subtitle}</p>
    {/if}
  </div>
  {#if children}
    <div class="card-body">
      {@render children()}
    </div>
  {/if}
</div>

<style>
  .card {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: white;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }
  .card-header {
    padding: 16px 20px;
    border-bottom: 1px solid #f3f4f6;
  }
  .card-title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #111827;
  }
  .card-subtitle {
    margin: 4px 0 0;
    font-size: 14px;
    color: #6b7280;
  }
  .card-body {
    padding: 16px 20px;
  }
</style>
