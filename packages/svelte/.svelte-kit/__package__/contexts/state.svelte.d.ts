import { type StateModel } from "@json-render/core";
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
export declare const getStateContext: () => StateContextValue,
  setStateContext: (context: StateContextValue) => StateContextValue;
/**
 * Create a state store with Svelte 5 runes.
 * Must be called during component initialization.
 */
export declare function createStateStore(
  initialState?: StateModel,
  onStateChange?: (path: string, value: unknown) => void,
): StateContextValue;
//# sourceMappingURL=state.svelte.d.ts.map
