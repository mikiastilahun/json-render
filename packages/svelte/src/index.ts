// Contexts
export {
  createStateStore,
  getStateContext,
  setStateContext,
  type StateContextValue,
} from "./contexts/state.svelte.js";

export {
  createVisibilityContext,
  getVisibilityContext,
  setVisibilityContext,
  type VisibilityContextValue,
} from "./contexts/visibility.svelte.js";

export {
  createActionContext,
  getActionContext,
  setActionContext,
  type ActionContextValue,
  type PendingConfirmation,
} from "./contexts/actions.svelte.js";

export {
  createValidationContext,
  getValidationContext,
  setValidationContext,
  type ValidationContextValue,
  type FieldValidationState,
} from "./contexts/validation.svelte.js";

export {
  getRepeatScopeContext,
  setRepeatScopeContext,
  type RepeatScopeValue,
} from "./contexts/repeat-scope.svelte.js";

// Schema (Svelte's spec format)
export { schema, type SvelteSchema, type SvelteSpec } from "./schema.js";

// Core types (re-exported for convenience)
export type { Spec } from "@json-render/core";

// Catalog-aware types for Svelte
export type {
  SetState,
  StateModel,
  ComponentContext,
  ComponentFn,
  Components,
  ActionFn,
  Actions,
} from "./catalog-types.js";

// Renderer
export {
  defineRegistry,
  type DefineRegistryResult,
  type CreateRendererProps,
  type ComponentMap,
  type ComponentRenderProps,
  type ComponentRegistry,
  type RendererProps,
  type JSONUIProviderProps,
} from "./renderer.js";

// Components
export { default as Renderer } from "./Renderer.svelte";
export { default as ElementRenderer } from "./ElementRenderer.svelte";
export { default as JSONUIProvider } from "./JSONUIProvider.svelte";
export { default as CatalogRenderer } from "./CatalogRenderer.svelte";
export { default as ConfirmDialog } from "./ConfirmDialog.svelte";
