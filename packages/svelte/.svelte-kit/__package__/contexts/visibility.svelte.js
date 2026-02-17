import { createContext } from "svelte";
import { evaluateVisibility, } from "@json-render/core";
import { getStateContext } from "./state.svelte.js";
export const [getVisibilityContext, setVisibilityContext] = createContext();
/**
 * Create a visibility context.
 * Must be called during component initialization after state context is set.
 */
export function createVisibilityContext() {
    const stateCtx = getStateContext();
    const ctx = {
        get ctx() {
            return { stateModel: stateCtx.state };
        },
        isVisible(condition) {
            return evaluateVisibility(condition, { stateModel: stateCtx.state });
        },
    };
    return ctx;
}
