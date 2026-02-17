import { createContext } from "svelte";
import {
  resolveAction,
  executeAction,
  type ActionBinding,
  type ActionHandler,
  type ActionConfirm,
  type ResolvedAction,
} from "@json-render/core";
import { getStateContext } from "./state.svelte.js";

/**
 * Generate a unique ID for use with the "$id" token.
 */
let idCounter = 0;
function generateUniqueId(): string {
  idCounter += 1;
  return `${Date.now()}-${idCounter}`;
}

/**
 * Deep-resolve dynamic value references within an object.
 */
function deepResolveValue(
  value: unknown,
  get: (path: string) => unknown,
): unknown {
  if (value === null || value === undefined) return value;

  if (value === "$id") {
    return generateUniqueId();
  }

  if (typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj);

    if (keys.length === 1 && typeof obj.$state === "string") {
      return get(obj.$state as string);
    }

    if (keys.length === 1 && "$id" in obj) {
      return generateUniqueId();
    }
  }

  if (Array.isArray(value)) {
    return value.map((item) => deepResolveValue(item, get));
  }

  if (typeof value === "object") {
    const resolved: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      resolved[key] = deepResolveValue(val, get);
    }
    return resolved;
  }

  return value;
}

/**
 * Pending confirmation state
 */
export interface PendingConfirmation {
  /** The resolved action */
  action: ResolvedAction;
  /** The action handler */
  handler: ActionHandler;
  /** Resolve callback */
  resolve: () => void;
  /** Reject callback */
  reject: () => void;
}

/**
 * Action context value
 */
export interface ActionContextValue {
  /** Registered action handlers */
  readonly handlers: Record<string, ActionHandler>;
  /** Currently loading action names */
  readonly loadingActions: Set<string>;
  /** Pending confirmation dialog */
  readonly pendingConfirmation: PendingConfirmation | null;
  /** Execute an action binding */
  execute: (binding: ActionBinding) => Promise<void>;
  /** Confirm the pending action */
  confirm: () => void;
  /** Cancel the pending action */
  cancel: () => void;
  /** Register an action handler */
  registerHandler: (name: string, handler: ActionHandler) => void;
}

export const [getActionContext, setActionContext] =
  createContext<ActionContextValue>();

/**
 * Create an action context.
 * Must be called during component initialization after state context is set.
 */
export function createActionContext(
  initialHandlers: Record<string, ActionHandler> = {},
  navigate?: (path: string) => void,
): ActionContextValue {
  const stateCtx = getStateContext();

  // Keep reference to initialHandlers (may be a Proxy, so don't spread it)
  const externalHandlers = initialHandlers;
  let registeredHandlers = $state<Record<string, ActionHandler>>({});
  let loadingActions = $state<Set<string>>(new Set());
  let pendingConfirmation = $state<PendingConfirmation | null>(null);

  function registerHandler(name: string, handler: ActionHandler): void {
    registeredHandlers = { ...registeredHandlers, [name]: handler };
  }

  /**
   * Look up a handler by name, checking registered handlers first,
   * then falling back to external handlers (which may be a Proxy).
   */
  function getHandler(name: string): ActionHandler | undefined {
    return registeredHandlers[name] ?? externalHandlers[name];
  }

  async function execute(binding: ActionBinding): Promise<void> {
    const resolved = resolveAction(binding, stateCtx.state);

    // Built-in: setState
    if (resolved.action === "setState" && resolved.params) {
      const statePath = resolved.params.statePath as string;
      const value = resolved.params.value;
      if (statePath) {
        stateCtx.set(statePath, value);
      }
      return;
    }

    // Built-in: pushState
    if (resolved.action === "pushState" && resolved.params) {
      const statePath = resolved.params.statePath as string;
      const rawValue = resolved.params.value;
      if (statePath) {
        const resolvedValue = deepResolveValue(rawValue, stateCtx.get);
        const arr = (stateCtx.get(statePath) as unknown[] | undefined) ?? [];
        stateCtx.set(statePath, [...arr, resolvedValue]);
        const clearStatePath = resolved.params.clearStatePath as
          | string
          | undefined;
        if (clearStatePath) {
          stateCtx.set(clearStatePath, "");
        }
      }
      return;
    }

    // Built-in: removeState
    if (resolved.action === "removeState" && resolved.params) {
      const statePath = resolved.params.statePath as string;
      const index = resolved.params.index as number;
      if (statePath !== undefined && index !== undefined) {
        const arr = (stateCtx.get(statePath) as unknown[] | undefined) ?? [];
        stateCtx.set(
          statePath,
          arr.filter((_, i) => i !== index),
        );
      }
      return;
    }

    // Built-in: push (navigate to screen)
    if (resolved.action === "push" && resolved.params) {
      const screen = resolved.params.screen as string;
      if (screen) {
        const currentScreen = stateCtx.get("/currentScreen") as
          | string
          | undefined;
        const navStack =
          (stateCtx.get("/navStack") as string[] | undefined) ?? [];
        if (currentScreen) {
          stateCtx.set("/navStack", [...navStack, currentScreen]);
        } else {
          stateCtx.set("/navStack", [...navStack, ""]);
        }
        stateCtx.set("/currentScreen", screen);
      }
      return;
    }

    // Built-in: pop (navigate back)
    if (resolved.action === "pop") {
      const navStack =
        (stateCtx.get("/navStack") as string[] | undefined) ?? [];
      if (navStack.length > 0) {
        const previousScreen = navStack[navStack.length - 1];
        stateCtx.set("/navStack", navStack.slice(0, -1));
        if (previousScreen) {
          stateCtx.set("/currentScreen", previousScreen);
        } else {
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
      return new Promise<void>((resolve, reject) => {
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
              const subBinding: ActionBinding = { action: name };
              await execute(subBinding);
            },
          });
        } finally {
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
          const subBinding: ActionBinding = { action: name };
          await execute(subBinding);
        },
      });
    } finally {
      const next = new Set(loadingActions);
      next.delete(resolved.action);
      loadingActions = next;
    }
  }

  function confirm(): void {
    pendingConfirmation?.resolve();
  }

  function cancel(): void {
    pendingConfirmation?.reject();
  }

  const ctx: ActionContextValue = {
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
