import { createContext } from "svelte";
import { getByPath, setByPath } from "@json-render/core";
export const [getStateContext, setStateContext] = createContext();
/**
 * Create a state store with Svelte 5 runes.
 * Must be called during component initialization.
 */
export function createStateStore(initialState = {}, onStateChange) {
    let state = $state({ ...initialState });
    function get(path) {
        return getByPath(state, path);
    }
    function set(path, value) {
        const next = { ...state };
        setByPath(next, path, value);
        state = next;
        onStateChange?.(path, value);
    }
    function update(updates) {
        const next = { ...state };
        for (const [path, value] of Object.entries(updates)) {
            setByPath(next, path, value);
        }
        state = next;
        for (const [path, value] of Object.entries(updates)) {
            onStateChange?.(path, value);
        }
    }
    const ctx = {
        get state() {
            return state;
        },
        get,
        set,
        update,
    };
    return ctx;
}
