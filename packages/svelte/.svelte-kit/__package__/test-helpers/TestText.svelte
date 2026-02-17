<script lang="ts">
  import type { UIElement } from "@json-render/core";

  let {
    element,
  }: {
    element: UIElement<string, { content: string }>;
    children?: any;
    emit: (event: string) => void;
    bindings?: Record<string, string>;
    loading?: boolean;
  } = $props();
</script>

<span>{element.props.content}</span>
