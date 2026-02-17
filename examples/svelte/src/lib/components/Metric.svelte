<script lang="ts">
  import type { ComponentRenderProps } from "@json-render/svelte";

  let {
    element,
  }: ComponentRenderProps<{ label: string; value: string }> = $props();
</script>

<div class="metric">
  <span class="metric-label">{element.props.label}</span>
  <span class="metric-value">{element.props.value}</span>
</div>

<style>
  .metric {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .metric-label {
    font-size: 12px;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .metric-value {
    font-size: 24px;
    font-weight: 700;
    color: #111827;
  }
</style>
