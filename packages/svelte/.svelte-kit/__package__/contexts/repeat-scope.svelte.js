import { setContext, getContext, hasContext } from "svelte";
const REPEAT_SCOPE_KEY = Symbol("json-render-repeat-scope");
/**
 * Set the repeat scope context for child components.
 * Must be called during component initialization.
 */
export function setRepeatScopeContext(value) {
    setContext(REPEAT_SCOPE_KEY, value);
}
/**
 * Get the current repeat scope, or null if not inside a repeated element.
 */
export function getRepeatScopeContext() {
    if (!hasContext(REPEAT_SCOPE_KEY)) {
        return null;
    }
    return getContext(REPEAT_SCOPE_KEY);
}
