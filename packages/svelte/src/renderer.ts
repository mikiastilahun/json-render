import type { Component, Snippet } from "svelte";
import type {
  UIElement,
  Spec,
  Catalog,
  SchemaDefinition,
  ActionHandler,
} from "@json-render/core";
import type {
  Components,
  Actions,
  SetState,
  StateModel,
} from "./catalog-types.js";

// =============================================================================
// Component Render Props
// =============================================================================

/**
 * Props passed to component renderers.
 *
 * Svelte components registered in the registry receive these props.
 * Children are passed as a Svelte 5 snippet via the `children` prop.
 */
export interface ComponentRenderProps<P = Record<string, unknown>> {
  /** The element being rendered */
  element: UIElement<string, P>;
  /** Rendered children as a Svelte snippet */
  children?: Snippet;
  /** Emit a named event. The renderer resolves the event to action binding(s) from the element's `on` field. */
  emit: (event: string) => void;
  /**
   * Two-way binding paths resolved from `$bindState` / `$bindItem` expressions.
   * Maps prop name -> absolute state path for write-back.
   */
  bindings?: Record<string, string>;
  /** Whether the parent is loading */
  loading?: boolean;
}

/**
 * Registry of component renderers.
 * Maps component type names to Svelte 5 components.
 */
export type ComponentRegistry = Record<
  string,
  Component<ComponentRenderProps<any>>
>;

/**
 * Props for the Renderer component
 */
export interface RendererProps {
  /** The UI spec to render */
  spec: Spec | null;
  /** Component registry */
  registry: ComponentRegistry;
  /** Whether the spec is currently loading/streaming */
  loading?: boolean;
  /** Fallback component for unknown types */
  fallback?: Component<ComponentRenderProps<any>>;
}

/**
 * Props for JSONUIProvider
 */
export interface JSONUIProviderProps {
  /** Initial state model */
  initialState?: Record<string, unknown>;
  /** Action handlers */
  handlers?: Record<string, ActionHandler>;
  /** Navigation function */
  navigate?: (path: string) => void;
  /** Custom validation functions */
  validationFunctions?: Record<
    string,
    (value: unknown, args?: Record<string, unknown>) => boolean
  >;
  /** Callback when state changes */
  onStateChange?: (path: string, value: unknown) => void;
  children: Snippet;
}

// =============================================================================
// defineRegistry
// =============================================================================

/**
 * Result returned by defineRegistry
 */
export interface DefineRegistryResult {
  /** Component registry for `<Renderer registry={...} />` */
  registry: ComponentRegistry;
  /**
   * Create ActionProvider-compatible handlers.
   * Accepts getter functions so handlers always read the latest state/setState.
   */
  handlers: (
    getSetState: () => SetState | undefined,
    getState: () => StateModel,
  ) => Record<string, (params: Record<string, unknown>) => Promise<void>>;
  /**
   * Execute an action by name imperatively
   * (for use outside the Svelte component tree).
   */
  executeAction: (
    actionName: string,
    params: Record<string, unknown> | undefined,
    setState: SetState,
    state?: StateModel,
  ) => Promise<void>;
}

/** @internal */
type DefineRegistryActionFn = (
  params: Record<string, unknown> | undefined,
  setState: SetState,
  state: StateModel,
) => Promise<void>;

/**
 * Create a registry from a catalog with components and/or actions.
 *
 * For Svelte 5, components must be Svelte components that accept
 * `ComponentRenderProps` (element, emit, bindings, loading, children snippet).
 *
 * @example
 * ```typescript
 * const { registry } = defineRegistry(catalog, {
 *   components: {
 *     Card: CardComponent,
 *     Button: ButtonComponent,
 *   },
 *   actions: {
 *     fetchData: async (params, setState) => { ... },
 *   },
 * });
 * ```
 */
export function defineRegistry<C extends Catalog>(
  _catalog: C,
  options: {
    components?: Record<string, Component<ComponentRenderProps<any>>>;
    actions?: Actions<C>;
  },
): DefineRegistryResult {
  // Build component registry -- Svelte components are used directly
  const registry: ComponentRegistry = {};
  if (options.components) {
    for (const [name, component] of Object.entries(options.components)) {
      registry[name] = component;
    }
  }

  // Build action helpers
  const actionMap = options.actions
    ? (Object.entries(options.actions) as Array<
        [string, DefineRegistryActionFn]
      >)
    : [];

  const handlers = (
    getSetState: () => SetState | undefined,
    getState: () => StateModel,
  ): Record<string, (params: Record<string, unknown>) => Promise<void>> => {
    const result: Record<
      string,
      (params: Record<string, unknown>) => Promise<void>
    > = {};
    for (const [name, actionFn] of actionMap) {
      result[name] = async (params) => {
        const setState = getSetState();
        const state = getState();
        if (setState) {
          await actionFn(params, setState, state);
        }
      };
    }
    return result;
  };

  const executeAction = async (
    actionName: string,
    params: Record<string, unknown> | undefined,
    setState: SetState,
    state: StateModel = {},
  ): Promise<void> => {
    const entry = actionMap.find(([name]) => name === actionName);
    if (entry) {
      await entry[1](params, setState, state);
    } else {
      console.warn(`Unknown action: ${actionName}`);
    }
  };

  return { registry, handlers, executeAction };
}

// =============================================================================
// ComponentMap type
// =============================================================================

/**
 * Component map type - maps component names to Svelte components
 */
export type ComponentMap<
  TComponents extends Record<string, { props: unknown }>,
> = {
  [K in keyof TComponents]: Component<
    ComponentRenderProps<
      TComponents[K]["props"] extends { _output: infer O }
        ? O
        : Record<string, unknown>
    >
  >;
};

// =============================================================================
// CreateRendererProps
// =============================================================================

/**
 * Props for renderers created with createRenderer
 */
export interface CreateRendererProps {
  /** The spec to render (AI-generated JSON) */
  spec: Spec | null;
  /** State context for dynamic values */
  state?: Record<string, unknown>;
  /** Action handler */
  onAction?: (actionName: string, params?: Record<string, unknown>) => void;
  /** Callback when state changes (e.g., from form inputs) */
  onStateChange?: (path: string, value: unknown) => void;
  /** Whether the spec is currently loading/streaming */
  loading?: boolean;
  /** Fallback component for unknown types */
  fallback?: Component<ComponentRenderProps<any>>;
}
