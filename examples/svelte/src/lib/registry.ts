import { defineRegistry } from "@json-render/svelte";
import { catalog } from "./catalog.js";
import Card from "./components/Card.svelte";
import Text from "./components/Text.svelte";
import Button from "./components/Button.svelte";
import Metric from "./components/Metric.svelte";
import Stack from "./components/Stack.svelte";

export const { registry, handlers } = defineRegistry(catalog, {
  components: {
    Card,
    Button,
    Text,
    Metric,
    Stack,
  } as any,
  actions: {
    showAlert: async (params) => {
      if (params?.message) {
        alert(params.message);
      }
    },
  },
});
