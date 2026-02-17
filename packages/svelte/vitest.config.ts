import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [
    // @ts-expect-error -- vite version mismatch between svelte plugin and vitest
    svelte({
      hot: false,
      compilerOptions: {
        // Force client-side rendering in tests (not SSR)
        hmr: false,
      },
    }),
  ],
  resolve: {
    conditions: ["browser"],
  },
  test: {
    globals: true,
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
