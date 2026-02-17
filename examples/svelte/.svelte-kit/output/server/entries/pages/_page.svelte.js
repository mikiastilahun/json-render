import { _ as createContext, $ as hasContext, g as getContext, Z as setContext, a0 as ensure_array_like, a1 as attr, e as escape_html, a2 as attr_style, a3 as stringify, a4 as attr_class, a5 as head } from "../../chunks/index.js";
import { z } from "zod";
var DynamicValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.object({ $state: z.string() })
]);
z.union([
  z.string(),
  z.object({ $state: z.string() })
]);
z.union([
  z.number(),
  z.object({ $state: z.string() })
]);
z.union([
  z.boolean(),
  z.object({ $state: z.string() })
]);
function resolveDynamicValue(value, stateModel) {
  if (value === null || value === void 0) {
    return void 0;
  }
  if (typeof value === "object" && "$state" in value) {
    return getByPath(stateModel, value.$state);
  }
  return value;
}
function unescapeJsonPointer(token) {
  return token.replace(/~1/g, "/").replace(/~0/g, "~");
}
function parseJsonPointer(path) {
  const raw = path.startsWith("/") ? path.slice(1).split("/") : path.split("/");
  return raw.map(unescapeJsonPointer);
}
function getByPath(obj, path) {
  if (!path || path === "/") {
    return obj;
  }
  const segments = parseJsonPointer(path);
  let current = obj;
  for (const segment of segments) {
    if (current === null || current === void 0) {
      return void 0;
    }
    if (Array.isArray(current)) {
      const index = parseInt(segment, 10);
      current = current[index];
    } else if (typeof current === "object") {
      current = current[segment];
    } else {
      return void 0;
    }
  }
  return current;
}
function isNumericIndex(str) {
  return /^\d+$/.test(str);
}
function setByPath(obj, path, value) {
  const segments = parseJsonPointer(path);
  if (segments.length === 0) return;
  let current = obj;
  for (let i = 0; i < segments.length - 1; i++) {
    const segment = segments[i];
    const nextSegment = segments[i + 1];
    const nextIsNumeric = nextSegment !== void 0 && (isNumericIndex(nextSegment) || nextSegment === "-");
    if (Array.isArray(current)) {
      const index = parseInt(segment, 10);
      if (current[index] === void 0 || typeof current[index] !== "object") {
        current[index] = nextIsNumeric ? [] : {};
      }
      current = current[index];
    } else {
      if (!(segment in current) || typeof current[segment] !== "object") {
        current[segment] = nextIsNumeric ? [] : {};
      }
      current = current[segment];
    }
  }
  const lastSegment = segments[segments.length - 1];
  if (Array.isArray(current)) {
    if (lastSegment === "-") {
      current.push(value);
    } else {
      const index = parseInt(lastSegment, 10);
      current[index] = value;
    }
  } else {
    current[lastSegment] = value;
  }
}
var numericOrStateRef = z.union([
  z.number(),
  z.object({ $state: z.string() })
]);
var comparisonOps = {
  eq: z.unknown().optional(),
  neq: z.unknown().optional(),
  gt: numericOrStateRef.optional(),
  gte: numericOrStateRef.optional(),
  lt: numericOrStateRef.optional(),
  lte: numericOrStateRef.optional(),
  not: z.literal(true).optional()
};
var StateConditionSchema = z.object({
  $state: z.string(),
  ...comparisonOps
});
var ItemConditionSchema = z.object({
  $item: z.string(),
  ...comparisonOps
});
var IndexConditionSchema = z.object({
  $index: z.literal(true),
  ...comparisonOps
});
var SingleConditionSchema = z.union([
  StateConditionSchema,
  ItemConditionSchema,
  IndexConditionSchema
]);
var VisibilityConditionSchema = z.lazy(
  () => z.union([
    z.boolean(),
    SingleConditionSchema,
    z.array(SingleConditionSchema),
    z.object({ $and: z.array(VisibilityConditionSchema) }),
    z.object({ $or: z.array(VisibilityConditionSchema) })
  ])
);
function resolveComparisonValue(value, ctx) {
  if (typeof value === "object" && value !== null) {
    if ("$state" in value && typeof value.$state === "string") {
      return getByPath(ctx.stateModel, value.$state);
    }
  }
  return value;
}
function isItemCondition(cond) {
  return "$item" in cond;
}
function isIndexCondition(cond) {
  return "$index" in cond;
}
function resolveConditionValue(cond, ctx) {
  if (isIndexCondition(cond)) {
    return ctx.repeatIndex;
  }
  if (isItemCondition(cond)) {
    if (ctx.repeatItem === void 0) return void 0;
    return cond.$item === "" ? ctx.repeatItem : getByPath(ctx.repeatItem, cond.$item);
  }
  return getByPath(ctx.stateModel, cond.$state);
}
function evaluateCondition(cond, ctx) {
  const value = resolveConditionValue(cond, ctx);
  let result;
  if (cond.eq !== void 0) {
    const rhs = resolveComparisonValue(cond.eq, ctx);
    result = value === rhs;
  } else if (cond.neq !== void 0) {
    const rhs = resolveComparisonValue(cond.neq, ctx);
    result = value !== rhs;
  } else if (cond.gt !== void 0) {
    const rhs = resolveComparisonValue(cond.gt, ctx);
    result = typeof value === "number" && typeof rhs === "number" ? value > rhs : false;
  } else if (cond.gte !== void 0) {
    const rhs = resolveComparisonValue(cond.gte, ctx);
    result = typeof value === "number" && typeof rhs === "number" ? value >= rhs : false;
  } else if (cond.lt !== void 0) {
    const rhs = resolveComparisonValue(cond.lt, ctx);
    result = typeof value === "number" && typeof rhs === "number" ? value < rhs : false;
  } else if (cond.lte !== void 0) {
    const rhs = resolveComparisonValue(cond.lte, ctx);
    result = typeof value === "number" && typeof rhs === "number" ? value <= rhs : false;
  } else {
    result = Boolean(value);
  }
  return cond.not === true ? !result : result;
}
function isAndCondition(condition) {
  return typeof condition === "object" && condition !== null && !Array.isArray(condition) && "$and" in condition;
}
function isOrCondition(condition) {
  return typeof condition === "object" && condition !== null && !Array.isArray(condition) && "$or" in condition;
}
function evaluateVisibility(condition, ctx) {
  if (condition === void 0) {
    return true;
  }
  if (typeof condition === "boolean") {
    return condition;
  }
  if (Array.isArray(condition)) {
    return condition.every((c) => evaluateCondition(c, ctx));
  }
  if (isAndCondition(condition)) {
    return condition.$and.every((child) => evaluateVisibility(child, ctx));
  }
  if (isOrCondition(condition)) {
    return condition.$or.some((child) => evaluateVisibility(child, ctx));
  }
  return evaluateCondition(condition, ctx);
}
function isStateExpression(value) {
  return typeof value === "object" && value !== null && "$state" in value && typeof value.$state === "string";
}
function isItemExpression(value) {
  return typeof value === "object" && value !== null && "$item" in value && typeof value.$item === "string";
}
function isIndexExpression(value) {
  return typeof value === "object" && value !== null && "$index" in value && value.$index === true;
}
function isBindStateExpression(value) {
  return typeof value === "object" && value !== null && "$bindState" in value && typeof value.$bindState === "string";
}
function isBindItemExpression(value) {
  return typeof value === "object" && value !== null && "$bindItem" in value && typeof value.$bindItem === "string";
}
function isCondExpression(value) {
  return typeof value === "object" && value !== null && "$cond" in value && "$then" in value && "$else" in value;
}
function resolveBindItemPath(itemPath, ctx) {
  if (ctx.repeatBasePath == null) {
    console.warn(`$bindItem used outside repeat scope: "${itemPath}"`);
    return void 0;
  }
  if (itemPath === "") return ctx.repeatBasePath;
  return ctx.repeatBasePath + "/" + itemPath;
}
function resolvePropValue(value, ctx) {
  if (value === null || value === void 0) {
    return value;
  }
  if (isStateExpression(value)) {
    return getByPath(ctx.stateModel, value.$state);
  }
  if (isItemExpression(value)) {
    if (ctx.repeatItem === void 0) return void 0;
    return value.$item === "" ? ctx.repeatItem : getByPath(ctx.repeatItem, value.$item);
  }
  if (isIndexExpression(value)) {
    return ctx.repeatIndex;
  }
  if (isBindStateExpression(value)) {
    return getByPath(ctx.stateModel, value.$bindState);
  }
  if (isBindItemExpression(value)) {
    const resolvedPath = resolveBindItemPath(value.$bindItem, ctx);
    if (resolvedPath === void 0) return void 0;
    return getByPath(ctx.stateModel, resolvedPath);
  }
  if (isCondExpression(value)) {
    const result = evaluateVisibility(value.$cond, ctx);
    return resolvePropValue(result ? value.$then : value.$else, ctx);
  }
  if (Array.isArray(value)) {
    return value.map((item) => resolvePropValue(item, ctx));
  }
  if (typeof value === "object") {
    const resolved = {};
    for (const [key, val] of Object.entries(value)) {
      resolved[key] = resolvePropValue(val, ctx);
    }
    return resolved;
  }
  return value;
}
function resolveElementProps(props, ctx) {
  const resolved = {};
  for (const [key, value] of Object.entries(props)) {
    resolved[key] = resolvePropValue(value, ctx);
  }
  return resolved;
}
function resolveBindings(props, ctx) {
  let bindings;
  for (const [key, value] of Object.entries(props)) {
    if (isBindStateExpression(value)) {
      if (!bindings) bindings = {};
      bindings[key] = value.$bindState;
    } else if (isBindItemExpression(value)) {
      const resolved = resolveBindItemPath(value.$bindItem, ctx);
      if (resolved !== void 0) {
        if (!bindings) bindings = {};
        bindings[key] = resolved;
      }
    }
  }
  return bindings;
}
function resolveActionParam(value, ctx) {
  if (isItemExpression(value)) {
    return resolveBindItemPath(value.$item, ctx);
  }
  if (isIndexExpression(value)) {
    return ctx.repeatIndex;
  }
  return resolvePropValue(value, ctx);
}
var ActionConfirmSchema = z.object({
  title: z.string(),
  message: z.string(),
  confirmLabel: z.string().optional(),
  cancelLabel: z.string().optional(),
  variant: z.enum(["default", "danger"]).optional()
});
var ActionOnSuccessSchema = z.union([
  z.object({ navigate: z.string() }),
  z.object({ set: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.string() })
]);
var ActionOnErrorSchema = z.union([
  z.object({ set: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.string() })
]);
z.object({
  action: z.string(),
  params: z.record(z.string(), DynamicValueSchema).optional(),
  confirm: ActionConfirmSchema.optional(),
  onSuccess: ActionOnSuccessSchema.optional(),
  onError: ActionOnErrorSchema.optional()
});
function resolveAction(binding, stateModel) {
  const resolvedParams = {};
  if (binding.params) {
    for (const [key, value] of Object.entries(binding.params)) {
      resolvedParams[key] = resolveDynamicValue(value, stateModel);
    }
  }
  let confirm = binding.confirm;
  if (confirm) {
    confirm = {
      ...confirm,
      message: interpolateString(confirm.message, stateModel),
      title: interpolateString(confirm.title, stateModel)
    };
  }
  return {
    action: binding.action,
    params: resolvedParams,
    confirm,
    onSuccess: binding.onSuccess,
    onError: binding.onError
  };
}
function interpolateString(template, stateModel) {
  return template.replace(/\$\{([^}]+)\}/g, (_, path) => {
    const value = resolveDynamicValue({ $state: path }, stateModel);
    return String(value ?? "");
  });
}
async function executeAction(ctx) {
  const { action: action2, handler, setState, navigate, executeAction: executeAction2 } = ctx;
  try {
    await handler(action2.params);
    if (action2.onSuccess) {
      if ("navigate" in action2.onSuccess && navigate) {
        navigate(action2.onSuccess.navigate);
      } else if ("set" in action2.onSuccess) {
        for (const [path, value] of Object.entries(action2.onSuccess.set)) {
          setState(path, value);
        }
      } else if ("action" in action2.onSuccess && executeAction2) {
        await executeAction2(action2.onSuccess.action);
      }
    }
  } catch (error) {
    if (action2.onError) {
      if ("set" in action2.onError) {
        for (const [path, value] of Object.entries(action2.onError.set)) {
          const resolvedValue = typeof value === "string" && value === "$error.message" ? error.message : value;
          setState(path, resolvedValue);
        }
      } else if ("action" in action2.onError && executeAction2) {
        await executeAction2(action2.onError.action);
      }
    } else {
      throw error;
    }
  }
}
var ValidationCheckSchema = z.object({
  type: z.string(),
  args: z.record(z.string(), DynamicValueSchema).optional(),
  message: z.string()
});
z.object({
  checks: z.array(ValidationCheckSchema).optional(),
  validateOn: z.enum(["change", "blur", "submit"]).optional(),
  enabled: VisibilityConditionSchema.optional()
});
var builtInValidationFunctions = {
  /**
   * Check if value is not null, undefined, or empty string
   */
  required: (value) => {
    if (value === null || value === void 0) return false;
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  },
  /**
   * Check if value is a valid email address
   */
  email: (value) => {
    if (typeof value !== "string") return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  },
  /**
   * Check minimum string length
   */
  minLength: (value, args) => {
    if (typeof value !== "string") return false;
    const min = args?.min;
    if (typeof min !== "number") return false;
    return value.length >= min;
  },
  /**
   * Check maximum string length
   */
  maxLength: (value, args) => {
    if (typeof value !== "string") return false;
    const max = args?.max;
    if (typeof max !== "number") return false;
    return value.length <= max;
  },
  /**
   * Check if string matches a regex pattern
   */
  pattern: (value, args) => {
    if (typeof value !== "string") return false;
    const pattern = args?.pattern;
    if (typeof pattern !== "string") return false;
    try {
      return new RegExp(pattern).test(value);
    } catch {
      return false;
    }
  },
  /**
   * Check minimum numeric value
   */
  min: (value, args) => {
    if (typeof value !== "number") return false;
    const min = args?.min;
    if (typeof min !== "number") return false;
    return value >= min;
  },
  /**
   * Check maximum numeric value
   */
  max: (value, args) => {
    if (typeof value !== "number") return false;
    const max = args?.max;
    if (typeof max !== "number") return false;
    return value <= max;
  },
  /**
   * Check if value is a number
   */
  numeric: (value) => {
    if (typeof value === "number") return !isNaN(value);
    if (typeof value === "string") return !isNaN(parseFloat(value));
    return false;
  },
  /**
   * Check if value is a valid URL
   */
  url: (value) => {
    if (typeof value !== "string") return false;
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },
  /**
   * Check if value matches another field
   */
  matches: (value, args) => {
    const other = args?.other;
    return value === other;
  }
};
function runValidationCheck(check2, ctx) {
  const { value, stateModel, customFunctions } = ctx;
  const resolvedArgs = {};
  if (check2.args) {
    for (const [key, argValue] of Object.entries(check2.args)) {
      resolvedArgs[key] = resolveDynamicValue(argValue, stateModel);
    }
  }
  const validationFn = builtInValidationFunctions[check2.type] ?? customFunctions?.[check2.type];
  if (!validationFn) {
    console.warn(`Unknown validation function: ${check2.type}`);
    return {
      type: check2.type,
      valid: true,
      // Don't fail on unknown functions
      message: check2.message
    };
  }
  const valid = validationFn(value, resolvedArgs);
  return {
    type: check2.type,
    valid,
    message: check2.message
  };
}
function runValidation(config, ctx) {
  const checks = [];
  const errors = [];
  if (config.enabled) {
    const enabled = evaluateVisibility(config.enabled, {
      stateModel: ctx.stateModel
    });
    if (!enabled) {
      return { valid: true, errors: [], checks: [] };
    }
  }
  if (config.checks) {
    for (const check2 of config.checks) {
      const result = runValidationCheck(check2, ctx);
      checks.push(result);
      if (!result.valid) {
        errors.push(result.message);
      }
    }
  }
  return {
    valid: errors.length === 0,
    errors,
    checks
  };
}
function createBuilder() {
  return {
    string: () => ({ kind: "string" }),
    number: () => ({ kind: "number" }),
    boolean: () => ({ kind: "boolean" }),
    array: (item) => ({ kind: "array", inner: item }),
    object: (shape) => ({ kind: "object", inner: shape }),
    record: (value) => ({ kind: "record", inner: value }),
    any: () => ({ kind: "any" }),
    zod: () => ({ kind: "zod" }),
    ref: (path) => ({ kind: "ref", inner: path }),
    propsOf: (path) => ({ kind: "propsOf", inner: path }),
    map: (entryShape) => ({ kind: "map", inner: entryShape }),
    optional: () => ({ optional: true })
  };
}
function defineSchema(builder, options) {
  const s = createBuilder();
  const definition = builder(s);
  return {
    definition,
    promptTemplate: options?.promptTemplate,
    defaultRules: options?.defaultRules,
    createCatalog(catalog2) {
      return createCatalogFromSchema(this, catalog2);
    }
  };
}
function createCatalogFromSchema(schema2, catalogData) {
  const components = catalogData.components;
  const actions = catalogData.actions;
  const componentNames = components ? Object.keys(components) : [];
  const actionNames = actions ? Object.keys(actions) : [];
  const zodSchema = buildZodSchemaFromDefinition(
    schema2.definition,
    catalogData
  );
  return {
    schema: schema2,
    data: catalogData,
    componentNames,
    actionNames,
    prompt(options = {}) {
      return generatePrompt(this, options);
    },
    jsonSchema() {
      return zodToJsonSchema(zodSchema);
    },
    validate(spec) {
      const result = zodSchema.safeParse(spec);
      if (result.success) {
        return {
          success: true,
          data: result.data
        };
      }
      return { success: false, error: result.error };
    },
    zodSchema() {
      return zodSchema;
    },
    get _specType() {
      throw new Error("_specType is only for type inference");
    }
  };
}
function buildZodSchemaFromDefinition(definition, catalogData) {
  return buildZodType(definition.spec, catalogData);
}
function buildZodType(schemaType, catalogData) {
  switch (schemaType.kind) {
    case "string":
      return z.string();
    case "number":
      return z.number();
    case "boolean":
      return z.boolean();
    case "any":
      return z.any();
    case "array": {
      const inner = buildZodType(schemaType.inner, catalogData);
      return z.array(inner);
    }
    case "object": {
      const shape = schemaType.inner;
      const zodShape = {};
      for (const [key, value] of Object.entries(shape)) {
        let zodType = buildZodType(value, catalogData);
        if (value.optional) {
          zodType = zodType.optional();
        }
        zodShape[key] = zodType;
      }
      return z.object(zodShape);
    }
    case "record": {
      const inner = buildZodType(schemaType.inner, catalogData);
      return z.record(z.string(), inner);
    }
    case "ref": {
      const path = schemaType.inner;
      const keys = getKeysFromPath(path, catalogData);
      if (keys.length === 0) {
        return z.string();
      }
      if (keys.length === 1) {
        return z.literal(keys[0]);
      }
      return z.enum(keys);
    }
    case "propsOf": {
      const path = schemaType.inner;
      const propsSchemas = getPropsFromPath(path, catalogData);
      if (propsSchemas.length === 0) {
        return z.record(z.string(), z.unknown());
      }
      if (propsSchemas.length === 1) {
        return propsSchemas[0];
      }
      return z.record(z.string(), z.unknown());
    }
    default:
      return z.unknown();
  }
}
function getKeysFromPath(path, catalogData) {
  const parts = path.split(".");
  let current = { catalog: catalogData };
  for (const part of parts) {
    if (current && typeof current === "object") {
      current = current[part];
    } else {
      return [];
    }
  }
  if (current && typeof current === "object") {
    return Object.keys(current);
  }
  return [];
}
function getPropsFromPath(path, catalogData) {
  const parts = path.split(".");
  let current = { catalog: catalogData };
  for (const part of parts) {
    if (current && typeof current === "object") {
      current = current[part];
    } else {
      return [];
    }
  }
  if (current && typeof current === "object") {
    return Object.values(current).map((entry) => entry.props).filter((props) => props !== void 0);
  }
  return [];
}
function generatePrompt(catalog2, options) {
  if (catalog2.schema.promptTemplate) {
    const context = {
      catalog: catalog2.data,
      componentNames: catalog2.componentNames,
      actionNames: catalog2.actionNames,
      options,
      formatZodType
    };
    return catalog2.schema.promptTemplate(context);
  }
  const {
    system = "You are a UI generator that outputs JSON.",
    customRules = [],
    mode = "generate"
  } = options;
  const lines = [];
  lines.push(system);
  lines.push("");
  if (mode === "chat") {
    lines.push("OUTPUT FORMAT (text + JSONL, RFC 6902 JSON Patch):");
    lines.push(
      "You respond conversationally. When generating UI, first write a brief explanation (1-3 sentences), then output JSONL patch lines wrapped in a ```spec code fence."
    );
    lines.push(
      "The JSONL lines use RFC 6902 JSON Patch operations to build a UI tree. Always wrap them in a ```spec fence block:"
    );
    lines.push("  ```spec");
    lines.push('  {"op":"add","path":"/root","value":"main"}');
    lines.push(
      '  {"op":"add","path":"/elements/main","value":{"type":"Card","props":{"title":"Hello"},"children":[]}}'
    );
    lines.push("  ```");
    lines.push(
      "If the user's message does not require a UI (e.g. a greeting or clarifying question), respond with text only — no JSONL."
    );
  } else {
    lines.push("OUTPUT FORMAT (JSONL, RFC 6902 JSON Patch):");
    lines.push(
      "Output JSONL (one JSON object per line) using RFC 6902 JSON Patch operations to build a UI tree."
    );
  }
  lines.push(
    "Each line is a JSON patch operation (add, remove, replace). Start with /root, then stream /elements and /state patches interleaved so the UI fills in progressively as it streams."
  );
  lines.push("");
  lines.push("Example output (each line is a separate JSON object):");
  lines.push("");
  const allComponents = catalog2.data.components;
  const cn = catalog2.componentNames;
  const comp1 = cn[0] || "Component";
  const comp2 = cn.length > 1 ? cn[1] : comp1;
  const comp1Def = allComponents?.[comp1];
  const comp2Def = allComponents?.[comp2];
  const comp1Props = comp1Def ? getExampleProps(comp1Def) : {};
  const comp2Props = comp2Def ? getExampleProps(comp2Def) : {};
  const dynamicPropName = comp2Def?.props ? findFirstStringProp(comp2Def.props) : null;
  const dynamicProps = dynamicPropName ? { ...comp2Props, [dynamicPropName]: { $item: "title" } } : comp2Props;
  const exampleOutput = [
    JSON.stringify({ op: "add", path: "/root", value: "main" }),
    JSON.stringify({
      op: "add",
      path: "/elements/main",
      value: {
        type: comp1,
        props: comp1Props,
        children: ["child-1", "list"]
      }
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/child-1",
      value: { type: comp2, props: comp2Props, children: [] }
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/list",
      value: {
        type: comp1,
        props: comp1Props,
        repeat: { statePath: "/items", key: "id" },
        children: ["item"]
      }
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/item",
      value: { type: comp2, props: dynamicProps, children: [] }
    }),
    JSON.stringify({ op: "add", path: "/state/items", value: [] }),
    JSON.stringify({
      op: "add",
      path: "/state/items/0",
      value: { id: "1", title: "First Item" }
    }),
    JSON.stringify({
      op: "add",
      path: "/state/items/1",
      value: { id: "2", title: "Second Item" }
    })
  ].join("\n");
  lines.push(`${exampleOutput}

Note: state patches appear right after the elements that use them, so the UI fills in as it streams. ONLY use component types from the AVAILABLE COMPONENTS list below.`);
  lines.push("");
  lines.push("INITIAL STATE:");
  lines.push(
    "Specs include a /state field to seed the state model. Components with { $bindState } or { $bindItem } read from and write to this state, and $state expressions read from it."
  );
  lines.push(
    "CRITICAL: You MUST include state patches whenever your UI displays data via $state, $bindState, $bindItem, $item, or $index expressions, or uses repeat to iterate over arrays. Without state, these references resolve to nothing and repeat lists render zero items."
  );
  lines.push(
    "Output state patches right after the elements that reference them, so the UI fills in progressively as it streams."
  );
  lines.push(
    "Stream state progressively - output one patch per array item instead of one giant blob:"
  );
  lines.push(
    '  For arrays: {"op":"add","path":"/state/posts/0","value":{"id":"1","title":"First Post",...}} then /state/posts/1, /state/posts/2, etc.'
  );
  lines.push(
    '  For scalars: {"op":"add","path":"/state/newTodoText","value":""}'
  );
  lines.push(
    '  Initialize the array first if needed: {"op":"add","path":"/state/posts","value":[]}'
  );
  lines.push(
    'When content comes from the state model, use { "$state": "/some/path" } dynamic props to display it instead of hardcoding the same value in both state and props. The state model is the single source of truth.'
  );
  lines.push(
    "Include realistic sample data in state. For blogs: 3-4 posts with titles, excerpts, authors, dates. For product lists: 3-5 items with names, prices, descriptions. Never leave arrays empty."
  );
  lines.push("");
  lines.push("DYNAMIC LISTS (repeat field):");
  lines.push(
    'Any element can have a top-level "repeat" field to render its children once per item in a state array: { "repeat": { "statePath": "/arrayPath", "key": "id" } }.'
  );
  lines.push(
    'The element itself renders once (as the container), and its children are expanded once per array item. "statePath" is the state array path. "key" is an optional field name on each item for stable React keys.'
  );
  lines.push(
    `Example: ${JSON.stringify({ type: comp1, props: comp1Props, repeat: { statePath: "/todos", key: "id" }, children: ["todo-item"] })}`
  );
  lines.push(
    'Inside children of a repeated element, use { "$item": "field" } to read a field from the current item, and { "$index": true } to get the current array index. For two-way binding to an item field use { "$bindItem": "completed" } on the appropriate prop.'
  );
  lines.push(
    "ALWAYS use the repeat field for lists backed by state arrays. NEVER hardcode individual elements for each array item."
  );
  lines.push(
    'IMPORTANT: "repeat" is a top-level field on the element (sibling of type/props/children), NOT inside props.'
  );
  lines.push("");
  lines.push("ARRAY STATE ACTIONS:");
  lines.push(
    'Use action "pushState" to append items to arrays. Params: { statePath: "/arrayPath", value: { ...item }, clearStatePath: "/inputPath" }.'
  );
  lines.push(
    'Values inside pushState can contain { "$state": "/statePath" } references to read current state (e.g. the text from an input field).'
  );
  lines.push(
    'Use "$id" inside a pushState value to auto-generate a unique ID.'
  );
  lines.push(
    'Example: on: { "press": { "action": "pushState", "params": { "statePath": "/todos", "value": { "id": "$id", "title": { "$state": "/newTodoText" }, "completed": false }, "clearStatePath": "/newTodoText" } } }'
  );
  lines.push(
    `Use action "removeState" to remove items from arrays by index. Params: { statePath: "/arrayPath", index: N }. Inside a repeated element's children, use { "$index": true } for the current item index. Action params support the same expressions as props: { "$item": "field" } resolves to the absolute state path, { "$index": true } resolves to the index number, and { "$state": "/path" } reads a value from state.`
  );
  lines.push(
    "For lists where users can add/remove items (todos, carts, etc.), use pushState and removeState instead of hardcoding with setState."
  );
  lines.push("");
  lines.push(
    'IMPORTANT: State paths use RFC 6901 JSON Pointer syntax (e.g. "/todos/0/title"). Do NOT use JavaScript-style dot notation (e.g. "/todos.length" is WRONG). To generate unique IDs for new items, use "$id" instead of trying to read array length.'
  );
  lines.push("");
  const components = allComponents;
  if (components) {
    lines.push(`AVAILABLE COMPONENTS (${catalog2.componentNames.length}):`);
    lines.push("");
    for (const [name, def] of Object.entries(components)) {
      const propsStr = def.props ? formatZodType(def.props) : "{}";
      const hasChildren = def.slots && def.slots.length > 0;
      const childrenStr = hasChildren ? " [accepts children]" : "";
      const eventsStr = def.events && def.events.length > 0 ? ` [events: ${def.events.join(", ")}]` : "";
      const descStr = def.description ? ` - ${def.description}` : "";
      lines.push(`- ${name}: ${propsStr}${descStr}${childrenStr}${eventsStr}`);
    }
    lines.push("");
  }
  const actions = catalog2.data.actions;
  if (actions && catalog2.actionNames.length > 0) {
    lines.push("AVAILABLE ACTIONS:");
    lines.push("");
    for (const [name, def] of Object.entries(actions)) {
      lines.push(`- ${name}${def.description ? `: ${def.description}` : ""}`);
    }
    lines.push("");
  }
  lines.push("EVENTS (the `on` field):");
  lines.push(
    "Elements can have an optional `on` field to bind events to actions. The `on` field is a top-level field on the element (sibling of type/props/children), NOT inside props."
  );
  lines.push(
    'Each key in `on` is an event name (from the component\'s supported events), and the value is an action binding: `{ "action": "<actionName>", "params": { ... } }`.'
  );
  lines.push("");
  lines.push("Example:");
  lines.push(
    `  ${JSON.stringify({ type: comp1, props: comp1Props, on: { press: { action: "setState", params: { statePath: "/saved", value: true } } }, children: [] })}`
  );
  lines.push("");
  lines.push(
    'Action params can use dynamic references to read from state: { "$state": "/statePath" }.'
  );
  lines.push(
    "IMPORTANT: Do NOT put action/actionParams inside props. Always use the `on` field for event bindings."
  );
  lines.push("");
  lines.push("VISIBILITY CONDITIONS:");
  lines.push(
    "Elements can have an optional `visible` field to conditionally show/hide based on state. IMPORTANT: `visible` is a top-level field on the element object (sibling of type/props/children), NOT inside props."
  );
  lines.push(
    `Correct: ${JSON.stringify({ type: comp1, props: comp1Props, visible: { $state: "/activeTab", eq: "home" }, children: ["..."] })}`
  );
  lines.push(
    '- `{ "$state": "/path" }` - visible when state at path is truthy'
  );
  lines.push(
    '- `{ "$state": "/path", "not": true }` - visible when state at path is falsy'
  );
  lines.push(
    '- `{ "$state": "/path", "eq": "value" }` - visible when state equals value'
  );
  lines.push(
    '- `{ "$state": "/path", "neq": "value" }` - visible when state does not equal value'
  );
  lines.push(
    '- `{ "$state": "/path", "gt": N }` / `gte` / `lt` / `lte` - numeric comparisons'
  );
  lines.push(
    "- Use ONE operator per condition (eq, neq, gt, gte, lt, lte). Do not combine multiple operators."
  );
  lines.push('- Any condition can add `"not": true` to invert its result');
  lines.push(
    "- `[condition, condition]` - all conditions must be true (implicit AND)"
  );
  lines.push(
    '- `{ "$and": [condition, condition] }` - explicit AND (use when nesting inside $or)'
  );
  lines.push(
    '- `{ "$or": [condition, condition] }` - at least one must be true (OR)'
  );
  lines.push("- `true` / `false` - always visible/hidden");
  lines.push("");
  lines.push(
    "Use a component with on.press bound to setState to update state and drive visibility."
  );
  lines.push(
    `Example: A ${comp1} with on: { "press": { "action": "setState", "params": { "statePath": "/activeTab", "value": "home" } } } sets state, then a container with visible: { "$state": "/activeTab", "eq": "home" } shows only when that tab is active.`
  );
  lines.push("");
  lines.push(
    'For tab patterns where the first/default tab should be visible when no tab is selected yet, use $or to handle both cases: visible: { "$or": [{ "$state": "/activeTab", "eq": "home" }, { "$state": "/activeTab", "not": true }] }. This ensures the first tab is visible both when explicitly selected AND when /activeTab is not yet set.'
  );
  lines.push("");
  lines.push("DYNAMIC PROPS:");
  lines.push(
    "Any prop value can be a dynamic expression that resolves based on state. Three forms are supported:"
  );
  lines.push("");
  lines.push(
    '1. Read-only state: `{ "$state": "/statePath" }` - resolves to the value at that state path (one-way read).'
  );
  lines.push(
    '   Example: `"color": { "$state": "/theme/primary" }` reads the color from state.'
  );
  lines.push("");
  lines.push(
    '2. Two-way binding: `{ "$bindState": "/statePath" }` - resolves to the value at the state path AND enables write-back. Use on form input props (value, checked, pressed, etc.).'
  );
  lines.push(
    '   Example: `"value": { "$bindState": "/form/email" }` binds the input value to /form/email.'
  );
  lines.push(
    '   Inside repeat scopes: `"checked": { "$bindItem": "completed" }` binds to the current item\'s completed field.'
  );
  lines.push("");
  lines.push(
    '3. Conditional: `{ "$cond": <condition>, "$then": <value>, "$else": <value> }` - evaluates the condition (same syntax as visibility conditions) and picks the matching value.'
  );
  lines.push(
    '   Example: `"color": { "$cond": { "$state": "/activeTab", "eq": "home" }, "$then": "#007AFF", "$else": "#8E8E93" }`'
  );
  lines.push("");
  lines.push(
    "Use $bindState for form inputs (text fields, checkboxes, selects, sliders, etc.) and $state for read-only data display. Inside repeat scopes, use $bindItem for form inputs bound to the current item. Use dynamic props instead of duplicating elements with opposing visible conditions when only prop values differ."
  );
  lines.push("");
  const hasChecksComponents = allComponents ? Object.entries(allComponents).some(([, def]) => {
    if (!def.props) return false;
    const formatted = formatZodType(def.props);
    return formatted.includes("checks");
  }) : false;
  if (hasChecksComponents) {
    lines.push("VALIDATION:");
    lines.push(
      "Form components that accept a `checks` prop support client-side validation."
    );
    lines.push(
      'Each check is an object: { "type": "<name>", "message": "...", "args": { ... } }'
    );
    lines.push("");
    lines.push("Built-in validation types:");
    lines.push("  - required — value must be non-empty");
    lines.push("  - email — valid email format");
    lines.push('  - minLength — minimum string length (args: { "min": N })');
    lines.push('  - maxLength — maximum string length (args: { "max": N })');
    lines.push('  - pattern — match a regex (args: { "pattern": "regex" })');
    lines.push('  - min — minimum numeric value (args: { "min": N })');
    lines.push('  - max — maximum numeric value (args: { "max": N })');
    lines.push("  - numeric — value must be a number");
    lines.push("  - url — valid URL format");
    lines.push(
      '  - matches — must equal another field (args: { "other": "value" })'
    );
    lines.push("");
    lines.push("Example:");
    lines.push(
      '  "checks": [{ "type": "required", "message": "Email is required" }, { "type": "email", "message": "Invalid email" }]'
    );
    lines.push("");
    lines.push(
      "IMPORTANT: When using checks, the component must also have a { $bindState } or { $bindItem } on its value/checked prop for two-way binding."
    );
    lines.push(
      "Always include validation checks on form inputs for a good user experience (e.g. required, email, minLength)."
    );
    lines.push("");
  }
  lines.push("RULES:");
  const baseRules = mode === "chat" ? [
    "When generating UI, wrap all JSONL patches in a ```spec code fence - one JSON object per line inside the fence",
    "Write a brief conversational response before any JSONL output",
    'First set root: {"op":"add","path":"/root","value":"<root-key>"}',
    'Then add each element: {"op":"add","path":"/elements/<key>","value":{...}}',
    "Output /state patches right after the elements that use them, one per array item for progressive loading. REQUIRED whenever using $state, $bindState, $bindItem, $item, $index, or repeat.",
    "ONLY use components listed above",
    "Each element value needs: type, props, children (array of child keys)",
    "Use unique keys for the element map entries (e.g., 'header', 'metric-1', 'chart-revenue')"
  ] : [
    "Output ONLY JSONL patches - one JSON object per line, no markdown, no code fences",
    'First set root: {"op":"add","path":"/root","value":"<root-key>"}',
    'Then add each element: {"op":"add","path":"/elements/<key>","value":{...}}',
    "Output /state patches right after the elements that use them, one per array item for progressive loading. REQUIRED whenever using $state, $bindState, $bindItem, $item, $index, or repeat.",
    "ONLY use components listed above",
    "Each element value needs: type, props, children (array of child keys)",
    "Use unique keys for the element map entries (e.g., 'header', 'metric-1', 'chart-revenue')"
  ];
  const schemaRules = catalog2.schema.defaultRules ?? [];
  const allRules = [...baseRules, ...schemaRules, ...customRules];
  allRules.forEach((rule, i) => {
    lines.push(`${i + 1}. ${rule}`);
  });
  return lines.join("\n");
}
function getExampleProps(def) {
  if (def.example && Object.keys(def.example).length > 0) {
    return def.example;
  }
  if (def.props) {
    return generateExamplePropsFromZod(def.props);
  }
  return {};
}
function generateExamplePropsFromZod(schema2) {
  if (!schema2 || !schema2._def) return {};
  const def = schema2._def;
  const typeName = getZodTypeName(schema2);
  if (typeName !== "ZodObject" && typeName !== "object") return {};
  const shape = typeof def.shape === "function" ? def.shape() : def.shape;
  if (!shape) return {};
  const result = {};
  for (const [key, value] of Object.entries(shape)) {
    const innerTypeName = getZodTypeName(value);
    if (innerTypeName === "ZodOptional" || innerTypeName === "optional" || innerTypeName === "ZodNullable" || innerTypeName === "nullable") {
      continue;
    }
    result[key] = generateExampleValue(value);
  }
  return result;
}
function generateExampleValue(schema2) {
  if (!schema2 || !schema2._def) return "...";
  const def = schema2._def;
  const typeName = getZodTypeName(schema2);
  switch (typeName) {
    case "ZodString":
    case "string":
      return "example";
    case "ZodNumber":
    case "number":
      return 0;
    case "ZodBoolean":
    case "boolean":
      return true;
    case "ZodLiteral":
    case "literal":
      return def.value;
    case "ZodEnum":
    case "enum": {
      if (Array.isArray(def.values) && def.values.length > 0)
        return def.values[0];
      if (def.entries && typeof def.entries === "object") {
        const values = Object.values(def.entries);
        return values.length > 0 ? values[0] : "example";
      }
      return "example";
    }
    case "ZodOptional":
    case "optional":
    case "ZodNullable":
    case "nullable":
    case "ZodDefault":
    case "default": {
      const inner = def.innerType ?? def.wrapped;
      return inner ? generateExampleValue(inner) : null;
    }
    case "ZodArray":
    case "array":
      return [];
    case "ZodObject":
    case "object":
      return generateExamplePropsFromZod(schema2);
    case "ZodUnion":
    case "union": {
      const options = def.options;
      return options && options.length > 0 ? generateExampleValue(options[0]) : "...";
    }
    default:
      return "...";
  }
}
function findFirstStringProp(schema2) {
  if (!schema2 || !schema2._def) return null;
  const def = schema2._def;
  const typeName = getZodTypeName(schema2);
  if (typeName !== "ZodObject" && typeName !== "object") return null;
  const shape = typeof def.shape === "function" ? def.shape() : def.shape;
  if (!shape) return null;
  for (const [key, value] of Object.entries(shape)) {
    const innerTypeName = getZodTypeName(value);
    if (innerTypeName === "ZodOptional" || innerTypeName === "optional" || innerTypeName === "ZodNullable" || innerTypeName === "nullable") {
      continue;
    }
    if (innerTypeName === "ZodString" || innerTypeName === "string") {
      return key;
    }
  }
  return null;
}
function getZodTypeName(schema2) {
  if (!schema2 || !schema2._def) return "";
  const def = schema2._def;
  return def.typeName ?? def.type ?? "";
}
function formatZodType(schema2) {
  if (!schema2 || !schema2._def) return "unknown";
  const def = schema2._def;
  const typeName = getZodTypeName(schema2);
  switch (typeName) {
    case "ZodString":
    case "string":
      return "string";
    case "ZodNumber":
    case "number":
      return "number";
    case "ZodBoolean":
    case "boolean":
      return "boolean";
    case "ZodLiteral":
    case "literal":
      return JSON.stringify(def.value);
    case "ZodEnum":
    case "enum": {
      let values;
      if (Array.isArray(def.values)) {
        values = def.values;
      } else if (def.entries && typeof def.entries === "object") {
        values = Object.values(def.entries);
      } else {
        return "enum";
      }
      return values.map((v) => `"${v}"`).join(" | ");
    }
    case "ZodArray":
    case "array": {
      const inner = def.type ?? def.element;
      return inner ? `Array<${formatZodType(inner)}>` : "Array<unknown>";
    }
    case "ZodObject":
    case "object": {
      const shape = typeof def.shape === "function" ? def.shape() : def.shape;
      if (!shape) return "object";
      const props = Object.entries(shape).map(([key, value]) => {
        const innerTypeName = getZodTypeName(value);
        const isOptional = innerTypeName === "ZodOptional" || innerTypeName === "ZodNullable" || innerTypeName === "optional" || innerTypeName === "nullable";
        return `${key}${isOptional ? "?" : ""}: ${formatZodType(value)}`;
      }).join(", ");
      return `{ ${props} }`;
    }
    case "ZodOptional":
    case "optional":
    case "ZodNullable":
    case "nullable": {
      const inner = def.innerType ?? def.wrapped;
      return inner ? formatZodType(inner) : "unknown";
    }
    case "ZodUnion":
    case "union": {
      const options = def.options;
      return options ? options.map((opt) => formatZodType(opt)).join(" | ") : "unknown";
    }
    default:
      return "unknown";
  }
}
function zodToJsonSchema(schema2) {
  const def = schema2._def;
  const typeName = def.typeName ?? "";
  switch (typeName) {
    case "ZodString":
      return { type: "string" };
    case "ZodNumber":
      return { type: "number" };
    case "ZodBoolean":
      return { type: "boolean" };
    case "ZodLiteral":
      return { const: def.value };
    case "ZodEnum":
      return { enum: def.values };
    case "ZodArray": {
      const inner = def.type;
      return {
        type: "array",
        items: inner ? zodToJsonSchema(inner) : {}
      };
    }
    case "ZodObject": {
      const shape = def.shape?.();
      if (!shape) return { type: "object" };
      const properties = {};
      const required = [];
      for (const [key, value] of Object.entries(shape)) {
        properties[key] = zodToJsonSchema(value);
        const innerDef = value._def;
        if (innerDef.typeName !== "ZodOptional" && innerDef.typeName !== "ZodNullable") {
          required.push(key);
        }
      }
      return {
        type: "object",
        properties,
        required: required.length > 0 ? required : void 0,
        additionalProperties: false
      };
    }
    case "ZodRecord": {
      const valueType = def.valueType;
      return {
        type: "object",
        additionalProperties: valueType ? zodToJsonSchema(valueType) : true
      };
    }
    case "ZodOptional":
    case "ZodNullable": {
      const inner = def.innerType;
      return inner ? zodToJsonSchema(inner) : {};
    }
    case "ZodUnion": {
      const options = def.options;
      return options ? { anyOf: options.map(zodToJsonSchema) } : {};
    }
    case "ZodAny":
      return {};
    default:
      return {};
  }
}
function defineCatalog(schema2, catalog2) {
  return schema2.createCatalog(catalog2);
}
const [getStateContext, setStateContext] = createContext();
function createStateStore(initialState = {}, onStateChange) {
  let state = { ...initialState };
  function get(path) {
    return getByPath(state, path);
  }
  function set(path, value) {
    const next = { ...state };
    setByPath(next, path, value);
    state = next;
    onStateChange?.(path, value);
  }
  function update(updates) {
    const next = { ...state };
    for (const [path, value] of Object.entries(updates)) {
      setByPath(next, path, value);
    }
    state = next;
    for (const [path, value] of Object.entries(updates)) {
      onStateChange?.(path, value);
    }
  }
  const ctx = {
    get state() {
      return state;
    },
    get,
    set,
    update
  };
  return ctx;
}
const [getVisibilityContext, setVisibilityContext] = createContext();
function createVisibilityContext() {
  const stateCtx = getStateContext();
  const ctx = {
    get ctx() {
      return { stateModel: stateCtx.state };
    },
    isVisible(condition) {
      return evaluateVisibility(condition, { stateModel: stateCtx.state });
    }
  };
  return ctx;
}
let idCounter = 0;
function generateUniqueId() {
  idCounter += 1;
  return `${Date.now()}-${idCounter}`;
}
function deepResolveValue(value, get) {
  if (value === null || value === void 0) return value;
  if (value === "$id") {
    return generateUniqueId();
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    const obj = value;
    const keys = Object.keys(obj);
    if (keys.length === 1 && typeof obj.$state === "string") {
      return get(obj.$state);
    }
    if (keys.length === 1 && "$id" in obj) {
      return generateUniqueId();
    }
  }
  if (Array.isArray(value)) {
    return value.map((item) => deepResolveValue(item, get));
  }
  if (typeof value === "object") {
    const resolved = {};
    for (const [key, val] of Object.entries(value)) {
      resolved[key] = deepResolveValue(val, get);
    }
    return resolved;
  }
  return value;
}
const [getActionContext, setActionContext] = createContext();
function createActionContext(initialHandlers = {}, navigate) {
  const stateCtx = getStateContext();
  let handlers = { ...initialHandlers };
  let loadingActions = /* @__PURE__ */ new Set();
  let pendingConfirmation = null;
  function registerHandler(name, handler) {
    handlers = { ...handlers, [name]: handler };
  }
  async function execute(binding) {
    const resolved = resolveAction(binding, stateCtx.state);
    if (resolved.action === "setState" && resolved.params) {
      const statePath = resolved.params.statePath;
      const value = resolved.params.value;
      if (statePath) {
        stateCtx.set(statePath, value);
      }
      return;
    }
    if (resolved.action === "pushState" && resolved.params) {
      const statePath = resolved.params.statePath;
      const rawValue = resolved.params.value;
      if (statePath) {
        const resolvedValue = deepResolveValue(rawValue, stateCtx.get);
        const arr = stateCtx.get(statePath) ?? [];
        stateCtx.set(statePath, [...arr, resolvedValue]);
        const clearStatePath = resolved.params.clearStatePath;
        if (clearStatePath) {
          stateCtx.set(clearStatePath, "");
        }
      }
      return;
    }
    if (resolved.action === "removeState" && resolved.params) {
      const statePath = resolved.params.statePath;
      const index = resolved.params.index;
      if (statePath !== void 0 && index !== void 0) {
        const arr = stateCtx.get(statePath) ?? [];
        stateCtx.set(statePath, arr.filter((_, i) => i !== index));
      }
      return;
    }
    if (resolved.action === "push" && resolved.params) {
      const screen = resolved.params.screen;
      if (screen) {
        const currentScreen = stateCtx.get("/currentScreen");
        const navStack = stateCtx.get("/navStack") ?? [];
        if (currentScreen) {
          stateCtx.set("/navStack", [...navStack, currentScreen]);
        } else {
          stateCtx.set("/navStack", [...navStack, ""]);
        }
        stateCtx.set("/currentScreen", screen);
      }
      return;
    }
    if (resolved.action === "pop") {
      const navStack = stateCtx.get("/navStack") ?? [];
      if (navStack.length > 0) {
        const previousScreen = navStack[navStack.length - 1];
        stateCtx.set("/navStack", navStack.slice(0, -1));
        if (previousScreen) {
          stateCtx.set("/currentScreen", previousScreen);
        } else {
          stateCtx.set("/currentScreen", void 0);
        }
      }
      return;
    }
    const handler = handlers[resolved.action];
    if (!handler) {
      console.warn(`No handler registered for action: ${resolved.action}`);
      return;
    }
    if (resolved.confirm) {
      return new Promise((resolve, reject) => {
        pendingConfirmation = {
          action: resolved,
          handler,
          resolve: () => {
            pendingConfirmation = null;
            resolve();
          },
          reject: () => {
            pendingConfirmation = null;
            reject(new Error("Action cancelled"));
          }
        };
      }).then(async () => {
        loadingActions = new Set(loadingActions).add(resolved.action);
        try {
          await executeAction({
            action: resolved,
            handler,
            setState: stateCtx.set,
            navigate,
            executeAction: async (name) => {
              const subBinding = { action: name };
              await execute(subBinding);
            }
          });
        } finally {
          const next = new Set(loadingActions);
          next.delete(resolved.action);
          loadingActions = next;
        }
      });
    }
    loadingActions = new Set(loadingActions).add(resolved.action);
    try {
      await executeAction({
        action: resolved,
        handler,
        setState: stateCtx.set,
        navigate,
        executeAction: async (name) => {
          const subBinding = { action: name };
          await execute(subBinding);
        }
      });
    } finally {
      const next = new Set(loadingActions);
      next.delete(resolved.action);
      loadingActions = next;
    }
  }
  function confirm() {
    pendingConfirmation?.resolve();
  }
  function cancel() {
    pendingConfirmation?.reject();
  }
  const ctx = {
    get handlers() {
      return handlers;
    },
    get loadingActions() {
      return loadingActions;
    },
    get pendingConfirmation() {
      return pendingConfirmation;
    },
    execute,
    confirm,
    cancel,
    registerHandler
  };
  return ctx;
}
const [getValidationContext, setValidationContext] = createContext();
function createValidationContext(customFunctions = {}) {
  const stateCtx = getStateContext();
  let fieldStates = {};
  let fieldConfigs = {};
  function registerField(path, config) {
    fieldConfigs = { ...fieldConfigs, [path]: config };
  }
  function validate(path, config) {
    const currentState = stateCtx.state;
    const segments = path.split("/").filter(Boolean);
    let value = currentState;
    for (const seg of segments) {
      if (value != null && typeof value === "object") {
        value = value[seg];
      } else {
        value = void 0;
        break;
      }
    }
    const result = runValidation(config, { value, stateModel: currentState, customFunctions });
    fieldStates = {
      ...fieldStates,
      [path]: {
        touched: fieldStates[path]?.touched ?? true,
        validated: true,
        result
      }
    };
    return result;
  }
  function touch(path) {
    fieldStates = {
      ...fieldStates,
      [path]: {
        ...fieldStates[path],
        touched: true,
        validated: fieldStates[path]?.validated ?? false,
        result: fieldStates[path]?.result ?? null
      }
    };
  }
  function clear(path) {
    const { [path]: _, ...rest } = fieldStates;
    fieldStates = rest;
  }
  function validateAll() {
    let allValid = true;
    for (const [path, config] of Object.entries(fieldConfigs)) {
      const result = validate(path, config);
      if (!result.valid) {
        allValid = false;
      }
    }
    return allValid;
  }
  const ctx = {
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
    registerField
  };
  return ctx;
}
const REPEAT_SCOPE_KEY = /* @__PURE__ */ Symbol("json-render-repeat-scope");
function setRepeatScopeContext(value) {
  setContext(REPEAT_SCOPE_KEY, value);
}
function getRepeatScopeContext() {
  if (!hasContext(REPEAT_SCOPE_KEY)) {
    return null;
  }
  return getContext(REPEAT_SCOPE_KEY);
}
const schema = defineSchema((s) => ({
  // What the AI-generated SPEC looks like
  spec: s.object({
    /** Root element key */
    root: s.string(),
    /** Flat map of elements by key */
    elements: s.record(s.object({
      /** Component type from catalog */
      type: s.ref("catalog.components"),
      /** Component props */
      props: s.propsOf("catalog.components"),
      /** Child element keys (flat reference) */
      children: s.array(s.string()),
      /** Visibility condition */
      visible: s.any()
    }))
  }),
  // What the CATALOG must provide
  catalog: s.object({
    /** Component definitions */
    components: s.map({
      /** Zod schema for component props */
      props: s.zod(),
      /** Slots for this component. Use ['default'] for children, or named slots like ['header', 'footer'] */
      slots: s.array(s.string()),
      /** Description for AI generation hints */
      description: s.string(),
      /** Example prop values used in prompt examples (auto-generated from Zod schema if omitted) */
      example: s.any()
    }),
    /** Action definitions (optional) */
    actions: s.map({
      /** Zod schema for action params */
      params: s.zod(),
      /** Description for AI generation hints */
      description: s.string()
    })
  })
}), {
  defaultRules: [
    // Element integrity
    "CRITICAL INTEGRITY CHECK: Before outputting ANY element that references children, you MUST have already output (or will output) each child as its own element. If an element has children: ['a', 'b'], then elements 'a' and 'b' MUST exist. A missing child element causes that entire branch of the UI to be invisible.",
    "SELF-CHECK: After generating all elements, mentally walk the tree from root. Every key in every children array must resolve to a defined element. If you find a gap, output the missing element immediately.",
    // Field placement
    'CRITICAL: The "visible" field goes on the ELEMENT object, NOT inside "props". Correct: {"type":"<ComponentName>","props":{},"visible":{"$state":"/tab","eq":"home"},"children":[...]}.',
    'CRITICAL: The "on" field goes on the ELEMENT object, NOT inside "props". Use on.press, on.change, on.submit etc. NEVER put action/actionParams inside props.',
    // State and data
    "When the user asks for a UI that displays data (e.g. blog posts, products, users), ALWAYS include a state field with realistic sample data. The state field is a top-level field on the spec (sibling of root/elements).",
    'When building repeating content backed by a state array (e.g. posts, products, items), use the "repeat" field on a container element. Example: { "type": "<ContainerComponent>", "props": {}, "repeat": { "statePath": "/posts", "key": "id" }, "children": ["post-card"] }. Replace <ContainerComponent> with an appropriate component from the AVAILABLE COMPONENTS list. Inside repeated children, use { "$item": "field" } to read a field from the current item, and { "$index": true } for the current array index. For two-way binding to an item field use { "$bindItem": "completed" }. Do NOT hardcode individual elements for each array item.',
    // Design quality
    "Design with visual hierarchy: use container components to group content, heading components for section titles, proper spacing, and status indicators. ONLY use components from the AVAILABLE COMPONENTS list.",
    "For data-rich UIs, use multi-column layout components if available. For forms and single-column content, use vertical layout components. ONLY use components from the AVAILABLE COMPONENTS list.",
    "Always include realistic, professional-looking sample data. For blogs include 3-4 posts with varied titles, authors, dates, categories. For products include names, prices, images. Never leave data empty."
  ]
});
function defineRegistry(_catalog, options) {
  const registry2 = {};
  if (options.components) {
    for (const [name, component] of Object.entries(options.components)) {
      registry2[name] = component;
    }
  }
  const actionMap = options.actions ? Object.entries(options.actions) : [];
  const handlers = (getSetState, getState) => {
    const result = {};
    for (const [name, actionFn] of actionMap) {
      result[name] = async (params) => {
        const setState = getSetState();
        const state = getState();
        if (setState) {
          await actionFn(params, setState, state);
        }
      };
    }
    return result;
  };
  const executeAction2 = async (actionName, params, setState, state = {}) => {
    const entry = actionMap.find(([name]) => name === actionName);
    if (entry) {
      await entry[1](params, setState, state);
    } else {
      console.warn(`Unknown action: ${actionName}`);
    }
  };
  return { registry: registry2, handlers, executeAction: executeAction2 };
}
function RepeatScopeWrapper($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { scope, children } = $$props;
    setRepeatScopeContext(scope);
    children($$renderer2);
    $$renderer2.push(`<!---->`);
  });
}
function ElementRenderer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { element, spec, registry: registry2, loading, fallback } = $$props;
    const stateCtx = getStateContext();
    getVisibilityContext();
    const actionCtx = getActionContext();
    const repeatScope = getRepeatScopeContext();
    let fullCtx = repeatScope ? {
      stateModel: stateCtx.state,
      repeatItem: repeatScope.item,
      repeatIndex: repeatScope.index,
      repeatBasePath: repeatScope.basePath
    } : { stateModel: stateCtx.state };
    let isVisible = element.visible === void 0 ? true : evaluateVisibility(element.visible, fullCtx);
    function emit(eventName) {
      const binding = element.on?.[eventName];
      if (!binding) return;
      const actionBindings = Array.isArray(binding) ? binding : [binding];
      for (const b of actionBindings) {
        if (!b.params) {
          actionCtx.execute(b);
          continue;
        }
        const resolved = {};
        for (const [key, val] of Object.entries(b.params)) {
          resolved[key] = resolveActionParam(val, fullCtx);
        }
        actionCtx.execute({ ...b, params: resolved });
      }
    }
    let elementBindings = resolveBindings(element.props, fullCtx);
    let resolvedProps = resolveElementProps(element.props, fullCtx);
    let resolvedElement = resolvedProps !== element.props ? { ...element, props: resolvedProps } : element;
    let RenderedComponent = registry2[resolvedElement.type] ?? fallback;
    let repeatItems = resolvedElement.repeat ? getByPath(stateCtx.state, resolvedElement.repeat.statePath) ?? [] : [];
    if (isVisible && RenderedComponent) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<!--[-->`);
      {
        if (resolvedElement.repeat) {
          $$renderer2.push("<!--[-->");
          const CurrentComponent = RenderedComponent;
          $$renderer2.push("<!---->");
          {
            let children = function($$renderer3) {
              $$renderer3.push(`<!--[-->`);
              const each_array = ensure_array_like(repeatItems);
              for (let index = 0, $$length = each_array.length; index < $$length; index++) {
                let itemValue = each_array[index];
                const scope = {
                  item: itemValue,
                  index,
                  basePath: `${resolvedElement.repeat.statePath}/${index}`
                };
                RepeatScopeWrapper($$renderer3, {
                  scope,
                  children: ($$renderer4) => {
                    $$renderer4.push(`<!--[-->`);
                    const each_array_1 = ensure_array_like(resolvedElement.children ?? []);
                    for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
                      let childKey = each_array_1[$$index];
                      const childElement = spec.elements[childKey];
                      if (childElement) {
                        $$renderer4.push("<!--[-->");
                        ElementRenderer($$renderer4, { element: childElement, spec, registry: registry2, loading, fallback });
                      } else if (!loading) {
                        $$renderer4.push("<!--[1-->");
                        console.warn(`[json-render] Missing element "${childKey}" referenced as child of "${resolvedElement.type}" (repeat). This element will not render.`);
                      } else {
                        $$renderer4.push("<!--[!-->");
                      }
                      $$renderer4.push(`<!--]-->`);
                    }
                    $$renderer4.push(`<!--]-->`);
                  }
                });
              }
              $$renderer3.push(`<!--]-->`);
            };
            CurrentComponent?.($$renderer2, {
              element: resolvedElement,
              emit,
              bindings: elementBindings,
              loading,
              children,
              $$slots: { default: true }
            });
          }
          $$renderer2.push(`<!---->`);
        } else {
          $$renderer2.push("<!--[!-->");
          const CurrentComponent = RenderedComponent;
          $$renderer2.push("<!---->");
          {
            let children = function($$renderer3) {
              $$renderer3.push(`<!--[-->`);
              const each_array_2 = ensure_array_like(resolvedElement.children ?? []);
              for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                let childKey = each_array_2[$$index_2];
                const childElement = spec.elements[childKey];
                if (childElement) {
                  $$renderer3.push("<!--[-->");
                  ElementRenderer($$renderer3, { element: childElement, spec, registry: registry2, loading, fallback });
                } else if (!loading) {
                  $$renderer3.push("<!--[1-->");
                  console.warn(`[json-render] Missing element "${childKey}" referenced as child of "${resolvedElement.type}". This element will not render.`);
                } else {
                  $$renderer3.push("<!--[!-->");
                }
                $$renderer3.push(`<!--]-->`);
              }
              $$renderer3.push(`<!--]-->`);
            };
            CurrentComponent?.($$renderer2, {
              element: resolvedElement,
              emit,
              bindings: elementBindings,
              loading,
              children,
              $$slots: { default: true }
            });
          }
          $$renderer2.push(`<!---->`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function Renderer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      spec,
      registry: registry2,
      loading,
      fallback
      /** The UI spec to render */
      /** The UI spec to render */
      /** Component registry */
      /** Whether the spec is currently loading/streaming */
      /** Fallback component for unknown types */
    } = $$props;
    let rootElement = spec?.root ? spec.elements[spec.root] : void 0;
    if (rootElement && spec) {
      $$renderer2.push("<!--[-->");
      ElementRenderer($$renderer2, { element: rootElement, spec, registry: registry2, loading, fallback });
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function ConfirmDialog($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { confirm } = $$props;
    let isDanger = confirm.variant === "danger";
    $$renderer2.push(`<div role="dialog" aria-modal="true"${attr("aria-label", confirm.title)} tabindex="-1" style="position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 50;"><div role="presentation" style="background-color: white; border-radius: 8px; padding: 24px; max-width: 400px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);"><h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">${escape_html(confirm.title)}</h3> <p style="margin: 0 0 24px 0; color: #6b7280;">${escape_html(confirm.message)}</p> <div style="display: flex; gap: 12px; justify-content: flex-end;"><button style="padding: 8px 16px; border-radius: 6px; border: 1px solid #d1d5db; background-color: white; cursor: pointer;">${escape_html(confirm.cancelLabel ?? "Cancel")}</button> <button${attr_style(`padding: 8px 16px; border-radius: 6px; border: none; background-color: ${stringify(isDanger ? "#dc2626" : "#3b82f6")}; color: white; cursor: pointer;`)}>${escape_html(confirm.confirmLabel ?? "Confirm")}</button></div></div></div>`);
  });
}
function JSONUIProvider($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const { $$slots, $$events, ...props } = $$props;
    const stateCtx = createStateStore(props.initialState, props.onStateChange);
    setStateContext(stateCtx);
    const visibilityCtx = createVisibilityContext();
    setVisibilityContext(visibilityCtx);
    const actionCtx = createActionContext(props.handlers, props.navigate);
    setActionContext(actionCtx);
    const validationCtx = createValidationContext(props.validationFunctions);
    setValidationContext(validationCtx);
    props.children($$renderer2);
    $$renderer2.push(`<!----> `);
    if (actionCtx.pendingConfirmation?.action.confirm) {
      $$renderer2.push("<!--[-->");
      ConfirmDialog($$renderer2, {
        confirm: actionCtx.pendingConfirmation.action.confirm,
        onconfirm: actionCtx.confirm,
        oncancel: actionCtx.cancel
      });
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function CatalogRenderer($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      spec,
      registry: registry2,
      state,
      onAction,
      onStateChange,
      loading,
      fallback
      /** The spec to render (AI-generated JSON) */
      /** The spec to render (AI-generated JSON) */
      /** Component registry */
      /** State context for dynamic values */
      /** Action handler */
      /** Callback when state changes */
      /** Whether the spec is currently loading/streaming */
      /** Fallback component for unknown types */
    } = $$props;
    let actionHandlers = onAction ? new Proxy({}, {
      get: (_target, prop) => {
        return (params) => onAction(prop, params);
      },
      has: () => true
    }) : void 0;
    JSONUIProvider($$renderer2, {
      initialState: state,
      handlers: actionHandlers,
      onStateChange,
      children: ($$renderer3) => {
        Renderer($$renderer3, { spec, registry: registry2, loading, fallback });
      },
      $$slots: { default: true }
    });
  });
}
const catalog = defineCatalog(schema, {
  components: {
    Card: {
      props: z.object({
        title: z.string(),
        subtitle: z.string().optional()
      }),
      slots: ["default"],
      description: "A card container with a title and optional subtitle"
    },
    Text: {
      props: z.object({
        content: z.string(),
        variant: z.enum(["body", "heading", "caption"]).optional()
      }),
      description: "Display text content"
    },
    Button: {
      props: z.object({
        label: z.string(),
        variant: z.enum(["primary", "secondary", "danger"]).optional()
      }),
      description: "A clickable button"
    },
    Metric: {
      props: z.object({
        label: z.string(),
        value: z.string()
      }),
      description: "Display a metric with a label and value"
    },
    Stack: {
      props: z.object({
        direction: z.enum(["horizontal", "vertical"]).optional(),
        gap: z.string().optional()
      }),
      slots: ["default"],
      description: "Layout container that stacks children horizontally or vertically"
    }
  },
  actions: {
    showAlert: {
      params: z.object({ message: z.string() }),
      description: "Show an alert message"
    }
  }
});
function Card($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { element, children } = $$props;
    $$renderer2.push(`<div class="card svelte-1udyrqm"><div class="card-header svelte-1udyrqm"><h3 class="card-title svelte-1udyrqm">${escape_html(element.props.title)}</h3> `);
    if (element.props.subtitle) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<p class="card-subtitle svelte-1udyrqm">${escape_html(element.props.subtitle)}</p>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (children) {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<div class="card-body svelte-1udyrqm">`);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function Text($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { element } = $$props;
    let variant = element.props.variant ?? "body";
    if (variant === "heading") {
      $$renderer2.push("<!--[-->");
      $$renderer2.push(`<h2 class="text heading svelte-1v9hf3h">${escape_html(element.props.content)}</h2>`);
    } else if (variant === "caption") {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<p class="text caption svelte-1v9hf3h">${escape_html(element.props.content)}</p>`);
    } else {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<p class="text body svelte-1v9hf3h">${escape_html(element.props.content)}</p>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function Button($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { element, emit } = $$props;
    let variant = element.props.variant ?? "primary";
    $$renderer2.push(`<button${attr_class(`btn ${stringify(variant)}`, "svelte-18sv61c")}>${escape_html(element.props.label)}</button>`);
  });
}
function Metric($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { element } = $$props;
    $$renderer2.push(`<div class="metric svelte-6nf51w"><span class="metric-label svelte-6nf51w">${escape_html(element.props.label)}</span> <span class="metric-value svelte-6nf51w">${escape_html(element.props.value)}</span></div>`);
  });
}
function Stack($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { element, children } = $$props;
    let direction = element.props.direction ?? "vertical";
    let gap = element.props.gap ?? "12px";
    $$renderer2.push(`<div class="stack svelte-q4qkp0"${attr_style(`flex-direction: ${stringify(direction === "horizontal" ? "row" : "column")}; gap: ${stringify(gap)};`)}>`);
    if (children) {
      $$renderer2.push("<!--[-->");
      children($$renderer2);
      $$renderer2.push(`<!---->`);
    } else {
      $$renderer2.push("<!--[!-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
const { registry } = defineRegistry(catalog, {
  components: {
    Card,
    Button,
    Text,
    Metric,
    Stack
  },
  actions: {
    showAlert: async (params) => {
      if (params?.message) {
        alert(params.message);
      }
    }
  }
});
function _page($$renderer) {
  const spec = {
    root: "root",
    state: { activeTab: "overview" },
    elements: {
      root: {
        type: "Stack",
        props: { direction: "vertical", gap: "24px" },
        children: [
          "header-card",
          "metrics-row",
          "tab-buttons",
          "overview-content",
          "details-content"
        ]
      },
      "header-card": {
        type: "Card",
        props: {
          title: "Dashboard",
          subtitle: "Svelte 5 + json-render example"
        },
        children: ["welcome-text"]
      },
      "welcome-text": {
        type: "Text",
        props: {
          content: "This UI is rendered from a JSON spec using @json-render/svelte.",
          variant: "body"
        }
      },
      "metrics-row": {
        type: "Stack",
        props: { direction: "horizontal", gap: "16px" },
        children: ["metric-1", "metric-2", "metric-3"]
      },
      "metric-1": {
        type: "Metric",
        props: { label: "Total Users", value: "12,847" }
      },
      "metric-2": {
        type: "Metric",
        props: { label: "Revenue", value: "$84,320" }
      },
      "metric-3": { type: "Metric", props: { label: "Growth", value: "+23%" } },
      "tab-buttons": {
        type: "Stack",
        props: { direction: "horizontal", gap: "8px" },
        children: ["tab-overview", "tab-details"]
      },
      "tab-overview": {
        type: "Button",
        props: { label: "Overview", variant: "primary" },
        on: {
          press: {
            action: "setState",
            params: { statePath: "/activeTab", value: "overview" }
          }
        }
      },
      "tab-details": {
        type: "Button",
        props: { label: "Details", variant: "secondary" },
        on: {
          press: {
            action: "setState",
            params: { statePath: "/activeTab", value: "details" }
          }
        }
      },
      "overview-content": {
        type: "Card",
        props: { title: "Overview" },
        visible: { $state: "/activeTab", eq: "overview" },
        children: ["overview-text"]
      },
      "overview-text": {
        type: "Text",
        props: {
          content: "This content is shown when the Overview tab is active. Click Details to switch tabs.",
          variant: "body"
        }
      },
      "details-content": {
        type: "Card",
        props: { title: "Details" },
        visible: { $state: "/activeTab", eq: "details" },
        children: ["details-text", "alert-button"]
      },
      "details-text": {
        type: "Text",
        props: {
          content: "This content is shown when the Details tab is active. Conditional visibility is powered by the core engine.",
          variant: "body"
        }
      },
      "alert-button": {
        type: "Button",
        props: { label: "Show Alert", variant: "danger" },
        on: {
          press: {
            action: "showAlert",
            params: { message: "Hello from json-render/svelte!" }
          }
        }
      }
    }
  };
  head("1uha8ag", $$renderer, ($$renderer2) => {
    $$renderer2.title(($$renderer3) => {
      $$renderer3.push(`<title>json-render Svelte Example</title>`);
    });
  });
  $$renderer.push(`<div class="container svelte-1uha8ag">`);
  CatalogRenderer($$renderer, {
    spec,
    registry,
    state: spec.state,
    onAction: (name, params) => {
      console.log("Action:", name, params);
      if (name === "showAlert" && params?.message) {
        alert(String(params.message));
      }
    }
  });
  $$renderer.push(`<!----></div>`);
}
export {
  _page as default
};
