import {
  type VisibilityCondition,
  type VisibilityContext as CoreVisibilityContext,
} from "@json-render/core";
/**
 * Visibility context value
 */
export interface VisibilityContextValue {
  /** Evaluate a visibility condition */
  isVisible: (condition: VisibilityCondition | undefined) => boolean;
  /** The underlying visibility context */
  readonly ctx: CoreVisibilityContext;
}
export declare const getVisibilityContext: () => VisibilityContextValue,
  setVisibilityContext: (
    context: VisibilityContextValue,
  ) => VisibilityContextValue;
/**
 * Create a visibility context.
 * Must be called during component initialization after state context is set.
 */
export declare function createVisibilityContext(): VisibilityContextValue;
//# sourceMappingURL=visibility.svelte.d.ts.map
