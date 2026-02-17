import { setContext, getContext, hasContext } from "svelte";

/**
 * Repeat scope value provided to child elements inside a repeated element.
 */
export interface RepeatScopeValue {
  /** The current array item object */
  item: unknown;
  /** Index of the current item in the array */
  index: number;
  /** Absolute state path to the current array item (e.g. "/todos/0") */
  basePath: string;
}

const REPEAT_SCOPE_KEY = Symbol("json-render-repeat-scope");

/**
 * Set the repeat scope context for child components.
 * Must be called during component initialization.
 */
export function setRepeatScopeContext(value: RepeatScopeValue): void {
  setContext(REPEAT_SCOPE_KEY, value);
}

/**
 * Get the current repeat scope, or null if not inside a repeated element.
 */
export function getRepeatScopeContext(): RepeatScopeValue | null {
  if (!hasContext(REPEAT_SCOPE_KEY)) {
    return null;
  }
  return getContext<RepeatScopeValue>(REPEAT_SCOPE_KEY);
}
