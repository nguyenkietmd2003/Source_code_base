import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@tests": fileURLToPath(new URL("./tests", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./tests/support/vitest-setup.ts"],
    env: { NEXT_PUBLIC_API_URL: "http://api.test" },
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/features/**/*.{ts,tsx}", "src/shared/**/*.{ts,tsx}"],
      exclude: ["src/shared/ui/**", "src/**/*.test.{ts,tsx}", "src/shared/lib/api/schema.d.ts"],
    },
  },
});
