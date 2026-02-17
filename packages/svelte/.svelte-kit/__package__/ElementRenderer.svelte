<script lang="ts">
  import type { Component } from "svelte";
  import type { UIElement, Spec, PropResolutionContext } from "@json-render/core";
  import {
    resolveElementProps,
    resolveBindings,
    resolveActionParam,
    evaluateVisibility,
    getByPath,
  } from "@json-render/core";
  import type { ComponentRegistry, ComponentRenderProps } from "./renderer.js";
  import RepeatScopeWrapper from "./RepeatScopeWrapper.svelte";
  import Self from "./ElementRenderer.svelte";
  import {
    getStateContext,
  } from "./contexts/state.svelte.js";
  import {
    getVisibilityContext,
  } from "./contexts/visibility.svelte.js";
  import {
    getActionContext,
  } from "./contexts/actions.svelte.js";
  import {
    getRepeatScopeContext,
    type RepeatScopeValue,
  } from "./contexts/repeat-scope.svelte.js";

  let {
    element,
    spec,
    registry,
    loading,
    fallback,
  }: {
    element: UIElement;
    spec: Spec;
    registry: ComponentRegistry;
    loading?: boolean;
    fallback?: Component<ComponentRenderProps<any>>;
  } = $props();

  const stateCtx = getStateContext();
  const visibilityCtx = getVisibilityContext();
  const actionCtx = getActionContext();

  // Get repeat scope (returns null if not inside a repeated element)
  const repeatScope = getRepeatScopeContext();

  // Build resolution context with repeat scope
  let fullCtx = $derived<PropResolutionContext>(
    repeatScope
      ? {
          stateModel: stateCtx.state,
          repeatItem: repeatScope.item,
          repeatIndex: repeatScope.index,
          repeatBasePath: repeatScope.basePath,
        }
      : {
          stateModel: stateCtx.state,
        },
  );

  // Evaluate visibility
  let isVisible = $derived(
    element.visible === undefined
      ? true
      : evaluateVisibility(element.visible, fullCtx),
  );

  // Create emit function
  function emit(eventName: string): void {
    const binding = element.on?.[eventName];
    if (!binding) return;
    const actionBindings = Array.isArray(binding) ? binding : [binding];
    for (const b of actionBindings) {
      if (!b.params) {
        actionCtx.execute(b);
        continue;
      }
      const resolved: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(b.params)) {
        resolved[key] = resolveActionParam(val, fullCtx);
      }
      actionCtx.execute({ ...b, params: resolved });
    }
  }

  // Resolve bindings and props
  let elementBindings = $derived(
    resolveBindings(element.props as Record<string, unknown>, fullCtx),
  );

  let resolvedProps = $derived(
    resolveElementProps(element.props as Record<string, unknown>, fullCtx),
  );

  let resolvedElement = $derived(
    resolvedProps !== element.props
      ? { ...element, props: resolvedProps }
      : element,
  );

  // Get component
  let RenderedComponent = $derived(
    registry[resolvedElement.type] ?? fallback,
  );

  // Repeat support: get items if element has repeat
  let repeatItems = $derived<unknown[]>(
    resolvedElement.repeat
      ? ((getByPath(stateCtx.state, resolvedElement.repeat.statePath) as unknown[] | undefined) ?? [])
      : [],
  );

  function getRepeatKey(itemValue: unknown, index: number): string {
    const repeat = resolvedElement.repeat!;
    if (repeat.key && typeof itemValue === "object" && itemValue !== null) {
      return String(
        (itemValue as Record<string, unknown>)[repeat.key] ?? index,
      );
    }
    return String(index);
  }
</script>

{#if isVisible && RenderedComponent}
  <svelte:boundary onerror={(error) => {
    console.error(
      `[json-render] Rendering error in <${resolvedElement.type}>:`,
      error,
    );
  }}>
    {#snippet failed()}
      <!-- Render nothing on error, matching React's ElementErrorBoundary behavior -->
    {/snippet}

    {#if resolvedElement.repeat}
      <!-- Repeat mode: render component once, children repeated per item -->
      {@const CurrentComponent = RenderedComponent}
      <CurrentComponent
        element={resolvedElement}
        {emit}
        bindings={elementBindings}
        {loading}
      >
        {#snippet children()}
          {#each repeatItems as itemValue, index (getRepeatKey(itemValue, index))}
            {@const scope = { item: itemValue, index, basePath: `${resolvedElement.repeat!.statePath}/${index}` }}
            <RepeatScopeWrapper {scope}>
              {#each resolvedElement.children ?? [] as childKey (childKey)}
                {@const childElement = spec.elements[childKey]}
                {#if childElement}
                  <Self
                    element={childElement}
                    {spec}
                    {registry}
                    {loading}
                    {fallback}
                  />
                {:else if !loading}
                  <!-- Missing element warning -->
                  {@const _warn = console.warn(
                    `[json-render] Missing element "${childKey}" referenced as child of "${resolvedElement.type}" (repeat). This element will not render.`,
                  )}
                {/if}
              {/each}
            </RepeatScopeWrapper>
          {/each}
        {/snippet}
      </CurrentComponent>
    {:else}
      <!-- Normal mode: render component with children -->
      {@const CurrentComponent = RenderedComponent}
      <CurrentComponent
        element={resolvedElement}
        {emit}
        bindings={elementBindings}
        {loading}
      >
        {#snippet children()}
          {#each resolvedElement.children ?? [] as childKey (childKey)}
            {@const childElement = spec.elements[childKey]}
            {#if childElement}
              <Self
                element={childElement}
                {spec}
                {registry}
                {loading}
                {fallback}
              />
            {:else if !loading}
              {@const _warn = console.warn(
                `[json-render] Missing element "${childKey}" referenced as child of "${resolvedElement.type}". This element will not render.`,
              )}
            {/if}
          {/each}
        {/snippet}
      </CurrentComponent>
    {/if}
  </svelte:boundary>
{/if}
