<script lang="ts" module>
  // Suppress state_referenced_locally warnings: context creation
  // intentionally captures initial prop values at component init time.
  // This is the correct pattern for Svelte's setContext API.
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ActionHandler, ValidationFunction } from "@json-render/core";
  import ConfirmDialog from "./ConfirmDialog.svelte";
  import {
    createStateStore,
    setStateContext,
  } from "./contexts/state.svelte.js";
  import {
    createVisibilityContext,
    setVisibilityContext,
  } from "./contexts/visibility.svelte.js";
  import {
    createActionContext,
    setActionContext,
  } from "./contexts/actions.svelte.js";
  import {
    createValidationContext,
    setValidationContext,
  } from "./contexts/validation.svelte.js";

  interface Props {
    /** Initial state model */
    initialState?: Record<string, unknown>;
    /** Action handlers */
    handlers?: Record<string, ActionHandler>;
    /** Navigation function */
    navigate?: (path: string) => void;
    /** Custom validation functions */
    validationFunctions?: Record<string, ValidationFunction>;
    /** Callback when state changes */
    onStateChange?: (path: string, value: unknown) => void;
    children: Snippet;
  }

  const props: Props = $props();

  // Create and provide all contexts during component init.
  // Context creation captures initial values at init time -- this is the
  // correct Svelte pattern for setContext (must be called synchronously).
  const stateCtx = createStateStore(props.initialState, props.onStateChange);
  setStateContext(stateCtx);

  const visibilityCtx = createVisibilityContext();
  setVisibilityContext(visibilityCtx);

  const actionCtx = createActionContext(props.handlers, props.navigate);
  setActionContext(actionCtx);

  const validationCtx = createValidationContext(props.validationFunctions);
  setValidationContext(validationCtx);
</script>

{@render props.children()}

{#if actionCtx.pendingConfirmation?.action.confirm}
  <ConfirmDialog
    confirm={actionCtx.pendingConfirmation.action.confirm}
    onconfirm={actionCtx.confirm}
    oncancel={actionCtx.cancel}
  />
{/if}
