import type { Snippet } from "svelte";
import type { UIElement } from "@json-render/core";
type $$ComponentProps = {
  element: UIElement<
    string,
    {
      title: string;
    }
  >;
  children?: Snippet;
  emit: (event: string) => void;
  bindings?: Record<string, string>;
  loading?: boolean;
};
declare const TestCard: import("svelte").Component<$$ComponentProps, {}, "">;
type TestCard = ReturnType<typeof TestCard>;
export default TestCard;
//# sourceMappingURL=TestCard.svelte.d.ts.map
