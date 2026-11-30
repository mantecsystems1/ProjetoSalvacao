import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    env: {
      NEXT_PUBLIC_SITE_URL: "https://biblia.example.com/",
      NEXT_PUBLIC_API_URL: "https://api.example.com",
    },
  },
});
