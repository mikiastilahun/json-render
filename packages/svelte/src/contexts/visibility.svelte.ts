import { createContext } from "svelte";
import {
  evaluateVisibility,
  type VisibilityCondition,
  type VisibilityContext as CoreVisibilityContext,
} from "@json-render/core";
import { getStateContext } from "./state.svelte.js";

/**
 * Visibility context value
 */
export interface VisibilityContextValue {
  /** Evaluate a visibility condition */
  isVisible: (condition: VisibilityCondition | undefined) => boolean;
  /** The underlying visibility context */
  readonly ctx: CoreVisibilityContext;
}

export const [getVisibilityContext, setVisibilityContext] =
  createContext<VisibilityContextValue>();

/**
 * Create a visibility context.
 * Must be called during component initialization after state context is set.
 */
export function createVisibilityContext(): VisibilityContextValue {
  const stateCtx = getStateContext();

  const ctx: VisibilityContextValue = {
    get ctx() {
      return { stateModel: stateCtx.state } satisfies CoreVisibilityContext;
    },
    isVisible(condition: VisibilityCondition | undefined): boolean {
      return evaluateVisibility(condition, { stateModel: stateCtx.state });
    },
  };

  return ctx;
}
