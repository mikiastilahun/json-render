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
export function defineRegistry(_catalog, options) {
    // Build component registry -- Svelte components are used directly
    const registry = {};
    if (options.components) {
        for (const [name, component] of Object.entries(options.components)) {
            registry[name] = component;
        }
    }
    // Build action helpers
    const actionMap = options.actions
        ? Object.entries(options.actions)
        : [];
    const handlers = (getSetState, getState) => {
        const result = {};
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
    const executeAction = async (actionName, params, setState, state = {}) => {
        const entry = actionMap.find(([name]) => name === actionName);
        if (entry) {
            await entry[1](params, setState, state);
        }
        else {
            console.warn(`Unknown action: ${actionName}`);
        }
    };
    return { registry, handlers, executeAction };
}
