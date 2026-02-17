<script lang="ts">
  import type { ComponentRenderProps } from "@json-render/svelte";

  let {
    element,
    emit,
  }: ComponentRenderProps<{
    label: string;
    variant?: "primary" | "secondary" | "danger";
  }> = $props();

  let variant = $derived(element.props.variant ?? "primary");
</script>

<button
  class="btn {variant}"
  onclick={() => emit("press")}
>
  {element.props.label}
</button>

<style>
  .btn {
    padding: 8px 16px;
    border-radius: 6px;
    border: none;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s;
  }
  .primary {
    background-color: #3b82f6;
    color: white;
  }
  .primary:hover {
    background-color: #2563eb;
  }
  .secondary {
    background-color: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;
  }
  .secondary:hover {
    background-color: #e5e7eb;
  }
  .danger {
    background-color: #ef4444;
    color: white;
  }
  .danger:hover {
    background-color: #dc2626;
  }
</style>
