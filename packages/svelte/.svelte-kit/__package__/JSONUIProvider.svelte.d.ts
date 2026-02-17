import type { Snippet } from "svelte";
import type { ActionHandler, ValidationFunction } from "@json-render/core";
interface Props {
  /** Initial state model */
  initialState?: Record<string, unknown>;
  /** Action handlers */
  handlers?: Record<string, ActionHandler>;
  /** Navigation function */
  navigate?: (path: string) => void;
  /** Custom validation functions */
  validationFunctions?: Record<string, ValidationFunction>;
  /** Callback when state changes */
  onStateChange?: (path: string, value: unknown) => void;
  children: Snippet;
}
declare const JSONUIProvider: import("svelte").Component<Props, {}, "">;
type JSONUIProvider = ReturnType<typeof JSONUIProvider>;
export default JSONUIProvider;
//# sourceMappingURL=JSONUIProvider.svelte.d.ts.map
