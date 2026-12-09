import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue(), vueJsx()],
  publicDir: false,
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        lite: resolve(import.meta.dirname, "src/lite.ts")
      },
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.es.js`,
      cssFileName: "style"
    },
    rollupOptions: {
      treeshake: true,
      external: [
        "vue",
        "element-plus",
        "qrcode",
        "cropperjs",
        "cropperjs/dist/cropper.css",
        "vue-tippy",
        "@farfarfun-ui/utils",
        "@farfarfun-ui/icon",
        "@farfarfun-ui/directives"
      ],
      output: {
        exports: "named"
      }
    }
  }
});
