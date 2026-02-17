import {
  type ActionBinding,
  type ActionHandler,
  type ResolvedAction,
} from "@json-render/core";
/**
 * Pending confirmation state
 */
export interface PendingConfirmation {
  /** The resolved action */
  action: ResolvedAction;
  /** The action handler */
  handler: ActionHandler;
  /** Resolve callback */
  resolve: () => void;
  /** Reject callback */
  reject: () => void;
}
/**
 * Action context value
 */
export interface ActionContextValue {
  /** Registered action handlers */
  readonly handlers: Record<string, ActionHandler>;
  /** Currently loading action names */
  readonly loadingActions: Set<string>;
  /** Pending confirmation dialog */
  readonly pendingConfirmation: PendingConfirmation | null;
  /** Execute an action binding */
  execute: (binding: ActionBinding) => Promise<void>;
  /** Confirm the pending action */
  confirm: () => void;
  /** Cancel the pending action */
  cancel: () => void;
  /** Register an action handler */
  registerHandler: (name: string, handler: ActionHandler) => void;
}
export declare const getActionContext: () => ActionContextValue,
  setActionContext: (context: ActionContextValue) => ActionContextValue;
/**
 * Create an action context.
 * Must be called during component initialization after state context is set.
 */
export declare function createActionContext(
  initialHandlers?: Record<string, ActionHandler>,
  navigate?: (path: string) => void,
): ActionContextValue;
//# sourceMappingURL=actions.svelte.d.ts.map
