import type { Snippet } from "svelte";
import { type RepeatScopeValue } from "./contexts/repeat-scope.svelte.js";
type $$ComponentProps = {
  scope: RepeatScopeValue;
  children: Snippet;
};
declare const RepeatScopeWrapper: import("svelte").Component<
  $$ComponentProps,
  {},
  ""
>;
type RepeatScopeWrapper = ReturnType<typeof RepeatScopeWrapper>;
export default RepeatScopeWrapper;
//# sourceMappingURL=RepeatScopeWrapper.svelte.d.ts.map
