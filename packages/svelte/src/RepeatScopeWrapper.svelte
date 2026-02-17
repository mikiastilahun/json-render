<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    setRepeatScopeContext,
    type RepeatScopeValue,
  } from "./contexts/repeat-scope.svelte.js";

  let {
    scope,
    children,
  }: {
    scope: RepeatScopeValue;
    children: Snippet;
  } = $props();

  // Set the repeat scope context for this subtree.
  // Context must be set during component initialization (intentionally captures initial value).
  // svelte-ignore state_referenced_locally
  setRepeatScopeContext(scope);
</script>

{@render children()}
