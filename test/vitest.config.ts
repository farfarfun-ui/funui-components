import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [vue(), vueJsx()],
  test: {
    server: {
      deps: { inline: ["element-plus"] }
    },
    clearMocks: true,
    environment: "jsdom",
    include: ["test/**/*.test.{ts,tsx,js}"]
  }
});
