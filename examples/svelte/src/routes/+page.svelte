<script lang="ts">
  import type { Spec } from "@json-render/core";
  import { CatalogRenderer } from "@json-render/svelte";
  import { registry } from "$lib/registry.js";

  // A hardcoded spec demonstrating the renderer.
  // In a real app, this would come from an AI model.
  const spec: Spec = {
    root: "root",
    state: {
      activeTab: "overview",
    },
    elements: {
      root: {
        type: "Stack",
        props: { direction: "vertical", gap: "24px" },
        children: ["header-card", "metrics-row", "tab-buttons", "overview-content", "details-content"],
      },
      "header-card": {
        type: "Card",
        props: {
          title: "Dashboard",
          subtitle: "Svelte 5 + json-render example",
        },
        children: ["welcome-text"],
      },
      "welcome-text": {
        type: "Text",
        props: {
          content: "This UI is rendered from a JSON spec using @json-render/svelte.",
          variant: "body",
        },
      },
      "metrics-row": {
        type: "Stack",
        props: { direction: "horizontal", gap: "16px" },
        children: ["metric-1", "metric-2", "metric-3"],
      },
      "metric-1": {
        type: "Metric",
        props: { label: "Total Users", value: "12,847" },
      },
      "metric-2": {
        type: "Metric",
        props: { label: "Revenue", value: "$84,320" },
      },
      "metric-3": {
        type: "Metric",
        props: { label: "Growth", value: "+23%" },
      },
      "tab-buttons": {
        type: "Stack",
        props: { direction: "horizontal", gap: "8px" },
        children: ["tab-overview", "tab-details"],
      },
      "tab-overview": {
        type: "Button",
        props: { label: "Overview", variant: "primary" },
        on: {
          press: {
            action: "setState",
            params: { statePath: "/activeTab", value: "overview" },
          },
        },
      },
      "tab-details": {
        type: "Button",
        props: { label: "Details", variant: "secondary" },
        on: {
          press: {
            action: "setState",
            params: { statePath: "/activeTab", value: "details" },
          },
        },
      },
      "overview-content": {
        type: "Card",
        props: { title: "Overview" },
        visible: { $state: "/activeTab", eq: "overview" },
        children: ["overview-text"],
      },
      "overview-text": {
        type: "Text",
        props: {
          content: "This content is shown when the Overview tab is active. Click Details to switch tabs.",
          variant: "body",
        },
      },
      "details-content": {
        type: "Card",
        props: { title: "Details" },
        visible: { $state: "/activeTab", eq: "details" },
        children: ["details-text", "alert-button"],
      },
      "details-text": {
        type: "Text",
        props: {
          content: "This content is shown when the Details tab is active. Conditional visibility is powered by the core engine.",
          variant: "body",
        },
      },
      "alert-button": {
        type: "Button",
        props: { label: "Show Alert", variant: "danger" },
        on: {
          press: {
            action: "showAlert",
            params: { message: "Hello from json-render/svelte!" },
          },
        },
      },
    },
  };
</script>

<svelte:head>
  <title>json-render Svelte Example</title>
</svelte:head>

<div class="container">
  <CatalogRenderer
    {spec}
    {registry}
    state={spec.state}
    onAction={(name, params) => {
      console.log("Action:", name, params);
      if (name === "showAlert" && params?.message) {
        alert(String(params.message));
      }
    }}
  />
</div>

<style>
  :global(body) {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
      "Helvetica Neue", Arial, sans-serif;
    background-color: #f9fafb;
  }
  .container {
    max-width: 800px;
    margin: 40px auto;
    padding: 0 20px;
  }
</style>
