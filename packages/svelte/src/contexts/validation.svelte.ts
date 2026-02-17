import { createContext } from "svelte";
import {
  runValidation,
  type ValidationConfig,
  type ValidationFunction,
  type ValidationResult,
} from "@json-render/core";
import { getStateContext } from "./state.svelte.js";

/**
 * Field validation state
 */
export interface FieldValidationState {
  /** Whether the field has been touched */
  touched: boolean;
  /** Whether the field has been validated */
  validated: boolean;
  /** Validation result */
  result: ValidationResult | null;
}

/**
 * Validation context value
 */
export interface ValidationContextValue {
  /** Custom validation functions from catalog */
  readonly customFunctions: Record<string, ValidationFunction>;
  /** Validation state by field path */
  readonly fieldStates: Record<string, FieldValidationState>;
  /** Validate a field */
  validate: (path: string, config: ValidationConfig) => ValidationResult;
  /** Mark field as touched */
  touch: (path: string) => void;
  /** Clear validation for a field */
  clear: (path: string) => void;
  /** Validate all fields */
  validateAll: () => boolean;
  /** Register field config */
  registerField: (path: string, config: ValidationConfig) => void;
}

export const [getValidationContext, setValidationContext] =
  createContext<ValidationContextValue>();

/**
 * Create a validation context.
 * Must be called during component initialization after state context is set.
 */
export function createValidationContext(
  customFunctions: Record<string, ValidationFunction> = {},
): ValidationContextValue {
  const stateCtx = getStateContext();

  let fieldStates = $state<Record<string, FieldValidationState>>({});
  let fieldConfigs = $state<Record<string, ValidationConfig>>({});

  function registerField(path: string, config: ValidationConfig): void {
    fieldConfigs = { ...fieldConfigs, [path]: config };
  }

  function validate(path: string, config: ValidationConfig): ValidationResult {
    const currentState = stateCtx.state;
    const segments = path.split("/").filter(Boolean);
    let value: unknown = currentState;
    for (const seg of segments) {
      if (value != null && typeof value === "object") {
        value = (value as Record<string, unknown>)[seg];
      } else {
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

  function touch(path: string): void {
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

  function clear(path: string): void {
    const { [path]: _, ...rest } = fieldStates;
    fieldStates = rest;
  }

  function validateAll(): boolean {
    let allValid = true;
    for (const [path, config] of Object.entries(fieldConfigs)) {
      const result = validate(path, config);
      if (!result.valid) {
        allValid = false;
      }
    }
    return allValid;
  }

  const ctx: ValidationContextValue = {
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
