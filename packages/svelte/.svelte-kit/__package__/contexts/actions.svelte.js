import { createContext } from "svelte";
import { resolveAction, executeAction, } from "@json-render/core";
import { getStateContext } from "./state.svelte.js";
/**
 * Generate a unique ID for use with the "$id" token.
 */
let idCounter = 0;
function generateUniqueId() {
    idCounter += 1;
    return `${Date.now()}-${idCounter}`;
}
/**
 * Deep-resolve dynamic value references within an object.
 */
function deepResolveValue(value, get) {
    if (value === null || value === undefined)
        return value;
    if (value === "$id") {
        return generateUniqueId();
    }
    if (typeof value === "object" && !Array.isArray(value)) {
        const obj = value;
        const keys = Object.keys(obj);
        if (keys.length === 1 && typeof obj.$state === "string") {
            return get(obj.$state);
        }
        if (keys.length === 1 && "$id" in obj) {
            return generateUniqueId();
        }
    }
    if (Array.isArray(value)) {
        return value.map((item) => deepResolveValue(item, get));
    }
    if (typeof value === "object") {
        const resolved = {};
        for (const [key, val] of Object.entries(value)) {
            resolved[key] = deepResolveValue(val, get);
        }
        return resolved;
    }
    return value;
}
export const [getActionContext, setActionContext] = createContext();
/**
 * Create an action context.
 * Must be called during component initialization after state context is set.
 */
export function createActionContext(initialHandlers = {}, navigate) {
    const stateCtx = getStateContext();
    // Keep reference to initialHandlers (may be a Proxy, so don't spread it)
    const externalHandlers = initialHandlers;
    let registeredHandlers = $state({});
    let loadingActions = $state(new Set());
    let pendingConfirmation = $state(null);
    function registerHandler(name, handler) {
        registeredHandlers = { ...registeredHandlers, [name]: handler };
    }
    /**
     * Look up a handler by name, checking registered handlers first,
     * then falling back to external handlers (which may be a Proxy).
     */
    function getHandler(name) {
        return registeredHandlers[name] ?? externalHandlers[name];
    }
    async function execute(binding) {
        const resolved = resolveAction(binding, stateCtx.state);
        // Built-in: setState
        if (resolved.action === "setState" && resolved.params) {
            const statePath = resolved.params.statePath;
            const value = resolved.params.value;
            if (statePath) {
                stateCtx.set(statePath, value);
            }
            return;
        }
        // Built-in: pushState
        if (resolved.action === "pushState" && resolved.params) {
            const statePath = resolved.params.statePath;
            const rawValue = resolved.params.value;
            if (statePath) {
                const resolvedValue = deepResolveValue(rawValue, stateCtx.get);
                const arr = stateCtx.get(statePath) ?? [];
                stateCtx.set(statePath, [...arr, resolvedValue]);
                const clearStatePath = resolved.params.clearStatePath;
                if (clearStatePath) {
                    stateCtx.set(clearStatePath, "");
                }
            }
            return;
        }
        // Built-in: removeState
        if (resolved.action === "removeState" && resolved.params) {
            const statePath = resolved.params.statePath;
            const index = resolved.params.index;
            if (statePath !== undefined && index !== undefined) {
                const arr = stateCtx.get(statePath) ?? [];
                stateCtx.set(statePath, arr.filter((_, i) => i !== index));
            }
            return;
        }
        // Built-in: push (navigate to screen)
        if (resolved.action === "push" && resolved.params) {
            const screen = resolved.params.screen;
            if (screen) {
                const currentScreen = stateCtx.get("/currentScreen");
                const navStack = stateCtx.get("/navStack") ?? [];
                if (currentScreen) {
                    stateCtx.set("/navStack", [...navStack, currentScreen]);
                }
                else {
                    stateCtx.set("/navStack", [...navStack, ""]);
                }
                stateCtx.set("/currentScreen", screen);
            }
            return;
        }
        // Built-in: pop (navigate back)
        if (resolved.action === "pop") {
            const navStack = stateCtx.get("/navStack") ?? [];
            if (navStack.length > 0) {
                const previousScreen = navStack[navStack.length - 1];
                stateCtx.set("/navStack", navStack.slice(0, -1));
                if (previousScreen) {
                    stateCtx.set("/currentScreen", previousScreen);
                }
                else {
                    stateCtx.set("/currentScreen", undefined);
                }
            }
            return;
        }
        const handler = getHandler(resolved.action);
        if (!handler) {
            console.warn(`No handler registered for action: ${resolved.action}`);
            return;
        }
        // If confirmation is required, show dialog
        if (resolved.confirm) {
            return new Promise((resolve, reject) => {
                pendingConfirmation = {
                    action: resolved,
                    handler,
                    resolve: () => {
                        pendingConfirmation = null;
                        resolve();
                    },
                    reject: () => {
                        pendingConfirmation = null;
                        reject(new Error("Action cancelled"));
                    },
                };
            }).then(async () => {
                loadingActions = new Set(loadingActions).add(resolved.action);
                try {
                    await executeAction({
                        action: resolved,
                        handler,
                        setState: stateCtx.set,
                        navigate,
                        executeAction: async (name) => {
                            const subBinding = { action: name };
                            await execute(subBinding);
                        },
                    });
                }
                finally {
                    const next = new Set(loadingActions);
                    next.delete(resolved.action);
                    loadingActions = next;
                }
            });
        }
        // Execute immediately
        loadingActions = new Set(loadingActions).add(resolved.action);
        try {
            await executeAction({
                action: resolved,
                handler,
                setState: stateCtx.set,
                navigate,
                executeAction: async (name) => {
                    const subBinding = { action: name };
                    await execute(subBinding);
                },
            });
        }
        finally {
            const next = new Set(loadingActions);
            next.delete(resolved.action);
            loadingActions = next;
        }
    }
    function confirm() {
        pendingConfirmation?.resolve();
    }
    function cancel() {
        pendingConfirmation?.reject();
    }
    const ctx = {
        get handlers() {
            return { ...registeredHandlers, ...externalHandlers };
        },
        get loadingActions() {
            return loadingActions;
        },
        get pendingConfirmation() {
            return pendingConfirmation;
        },
        execute,
        confirm,
        cancel,
        registerHandler,
    };
    return ctx;
}
