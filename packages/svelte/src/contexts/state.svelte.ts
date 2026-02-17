import { createContext } from "svelte";
import { getByPath, setByPath, type StateModel } from "@json-render/core";

/**
 * State context value
 */
export interface StateContextValue {
  /** The current state model (reactive) */
  readonly state: StateModel;
  /** Get a value by path */
  get: (path: string) => unknown;
  /** Set a value by path */
  set: (path: string, value: unknown) => void;
  /** Update multiple values at once */
  update: (updates: Record<string, unknown>) => void;
}

export const [getStateContext, setStateContext] =
  createContext<StateContextValue>();

/**
 * Create a state store with Svelte 5 runes.
 * Must be called during component initialization.
 */
export function createStateStore(
  initialState: StateModel = {},
  onStateChange?: (path: string, value: unknown) => void,
): StateContextValue {
  let state = $state<StateModel>({ ...initialState });

  function get(path: string): unknown {
    return getByPath(state, path);
  }

  function set(path: string, value: unknown): void {
    const next = { ...state };
    setByPath(next, path, value);
    state = next;
    onStateChange?.(path, value);
  }

  function update(updates: Record<string, unknown>): void {
    const next = { ...state };
    for (const [path, value] of Object.entries(updates)) {
      setByPath(next, path, value);
    }
    state = next;
    for (const [path, value] of Object.entries(updates)) {
      onStateChange?.(path, value);
    }
  }

  const ctx: StateContextValue = {
    get state() {
      return state;
    },
    get,
    set,
    update,
  };

  return ctx;
}
