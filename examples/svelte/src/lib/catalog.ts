import { defineCatalog } from "@json-render/core";
import { schema } from "@json-render/svelte/schema";
import { z } from "zod";

export const catalog = defineCatalog(schema, {
  components: {
    Card: {
      props: z.object({
        title: z.string(),
        subtitle: z.string().optional(),
      }),
      slots: ["default"],
      description: "A card container with a title and optional subtitle",
    },
    Text: {
      props: z.object({
        content: z.string(),
        variant: z.enum(["body", "heading", "caption"]).optional(),
      }),
      description: "Display text content",
    },
    Button: {
      props: z.object({
        label: z.string(),
        variant: z.enum(["primary", "secondary", "danger"]).optional(),
      }),
      description: "A clickable button",
    },
    Metric: {
      props: z.object({
        label: z.string(),
        value: z.string(),
      }),
      description: "Display a metric with a label and value",
    },
    Stack: {
      props: z.object({
        direction: z.enum(["horizontal", "vertical"]).optional(),
        gap: z.string().optional(),
      }),
      slots: ["default"],
      description:
        "Layout container that stacks children horizontally or vertically",
    },
  },
  actions: {
    showAlert: {
      params: z.object({ message: z.string() }),
      description: "Show an alert message",
    },
  },
});
