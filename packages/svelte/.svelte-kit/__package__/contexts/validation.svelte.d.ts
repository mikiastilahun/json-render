import {
  type ValidationConfig,
  type ValidationFunction,
  type ValidationResult,
} from "@json-render/core";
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
export declare const getValidationContext: () => ValidationContextValue,
  setValidationContext: (
    context: ValidationContextValue,
  ) => ValidationContextValue;
/**
 * Create a validation context.
 * Must be called during component initialization after state context is set.
 */
export declare function createValidationContext(
  customFunctions?: Record<string, ValidationFunction>,
): ValidationContextValue;
//# sourceMappingURL=validation.svelte.d.ts.map
