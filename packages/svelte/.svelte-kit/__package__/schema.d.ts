/**
 * The schema for @json-render/svelte
 *
 * Defines:
 * - Spec: A flat tree of elements with keys, types, props, and children references
 * - Catalog: Components with props schemas, and optional actions
 */
export declare const schema: import("@json-render/core").Schema<{
  spec: import("@json-render/core").SchemaType<
    "object",
    {
      /** Root element key */
      root: import("@json-render/core").SchemaType<"string", unknown>;
      /** Flat map of elements by key */
      elements: import("@json-render/core").SchemaType<
        "record",
        import("@json-render/core").SchemaType<
          "object",
          {
            /** Component type from catalog */
            type: import("@json-render/core").SchemaType<"ref", string>;
            /** Component props */
            props: import("@json-render/core").SchemaType<"propsOf", string>;
            /** Child element keys (flat reference) */
            children: import("@json-render/core").SchemaType<
              "array",
              import("@json-render/core").SchemaType<"string", unknown>
            >;
            /** Visibility condition */
            visible: import("@json-render/core").SchemaType<"any", unknown>;
          }
        >
      >;
    }
  >;
  catalog: import("@json-render/core").SchemaType<
    "object",
    {
      /** Component definitions */
      components: import("@json-render/core").SchemaType<
        "map",
        {
          /** Zod schema for component props */
          props: import("@json-render/core").SchemaType<"zod", unknown>;
          /** Slots for this component. Use ['default'] for children, or named slots like ['header', 'footer'] */
          slots: import("@json-render/core").SchemaType<
            "array",
            import("@json-render/core").SchemaType<"string", unknown>
          >;
          /** Description for AI generation hints */
          description: import("@json-render/core").SchemaType<
            "string",
            unknown
          >;
          /** Example prop values used in prompt examples (auto-generated from Zod schema if omitted) */
          example: import("@json-render/core").SchemaType<"any", unknown>;
        }
      >;
      /** Action definitions (optional) */
      actions: import("@json-render/core").SchemaType<
        "map",
        {
          /** Zod schema for action params */
          params: import("@json-render/core").SchemaType<"zod", unknown>;
          /** Description for AI generation hints */
          description: import("@json-render/core").SchemaType<
            "string",
            unknown
          >;
        }
      >;
    }
  >;
}>;
/**
 * Type for the Svelte schema
 */
export type SvelteSchema = typeof schema;
/**
 * Infer the spec type from a catalog
 */
export type SvelteSpec<TCatalog> = typeof schema extends {
  createCatalog: (catalog: TCatalog) => {
    _specType: infer S;
  };
}
  ? S
  : never;
//# sourceMappingURL=schema.d.ts.map
