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
/**
 * Set the repeat scope context for child components.
 * Must be called during component initialization.
 */
export declare function setRepeatScopeContext(value: RepeatScopeValue): void;
/**
 * Get the current repeat scope, or null if not inside a repeated element.
 */
export declare function getRepeatScopeContext(): RepeatScopeValue | null;
//# sourceMappingURL=repeat-scope.svelte.d.ts.map
