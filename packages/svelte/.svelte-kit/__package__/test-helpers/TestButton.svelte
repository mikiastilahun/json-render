<script lang="ts">
  import type { UIElement } from "@json-render/core";

  let {
    element,
    emit,
  }: {
    element: UIElement<string, { label: string }>;
    children?: any;
    emit: (event: string) => void;
    bindings?: Record<string, string>;
    loading?: boolean;
  } = $props();
</script>

<button onclick={() => emit("press")}>
  {element.props.label}
</button>
