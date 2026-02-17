import { createContext } from "svelte";
import { runValidation, } from "@json-render/core";
import { getStateContext } from "./state.svelte.js";
export const [getValidationContext, setValidationContext] = createContext();
/**
 * Create a validation context.
 * Must be called during component initialization after state context is set.
 */
export function createValidationContext(customFunctions = {}) {
    const stateCtx = getStateContext();
    let fieldStates = $state({});
    let fieldConfigs = $state({});
    function registerField(path, config) {
        fieldConfigs = { ...fieldConfigs, [path]: config };
    }
    function validate(path, config) {
        const currentState = stateCtx.state;
        const segments = path.split("/").filter(Boolean);
        let value = currentState;
        for (const seg of segments) {
            if (value != null && typeof value === "object") {
                value = value[seg];
            }
            else {
                value = undefined;
                break;
            }
        }
        const result = runValidation(config, {
            value,
            stateModel: currentState,
            customFunctions,
        });
        fieldStates = {
            ...fieldStates,
            [path]: {
                touched: fieldStates[path]?.touched ?? true,
                validated: true,
                result,
            },
        };
        return result;
    }
    function touch(path) {
        fieldStates = {
            ...fieldStates,
            [path]: {
                ...fieldStates[path],
                touched: true,
                validated: fieldStates[path]?.validated ?? false,
                result: fieldStates[path]?.result ?? null,
            },
        };
    }
    function clear(path) {
        const { [path]: _, ...rest } = fieldStates;
        fieldStates = rest;
    }
    function validateAll() {
        let allValid = true;
        for (const [path, config] of Object.entries(fieldConfigs)) {
            const result = validate(path, config);
            if (!result.valid) {
                allValid = false;
            }
        }
        return allValid;
    }
    const ctx = {
        get customFunctions() {
            return customFunctions;
        },
        get fieldStates() {
            return fieldStates;
        },
        validate,
        touch,
        clear,
        validateAll,
        registerField,
    };
    return ctx;
}
