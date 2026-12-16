import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  css: {
    postcss: { plugins: [] },
  },
  test: {
    environment: "node",
    css: false,
    environmentMatchGlobs: [
      ["src/components/workload-form.test.tsx", "jsdom"],
      ["src/components/results-panel.test.tsx", "jsdom"],
      ["src/components/share-report-button.test.tsx", "jsdom"],
      ["src/components/lead-capture-form.test.tsx", "jsdom"],
      ["src/app/**/*.test.tsx", "jsdom"],
    ],
  },
});
