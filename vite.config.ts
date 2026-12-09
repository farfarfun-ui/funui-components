import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue(), vueJsx()],
  publicDir: false,
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      name: "FarfarfunUiComponents",
      fileName: format => `index.${format}.js`,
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
        globals: {
          vue: "Vue",
          "element-plus": "ElementPlus",
          qrcode: "QRCode",
          cropperjs: "Cropper",
          "vue-tippy": "VueTippy",
          "@farfarfun-ui/utils": "FarfarfunUiUtils",
          "@farfarfun-ui/icon": "FarfarfunUiIcon",
          "@farfarfun-ui/directives": "FarfarfunUiDirectives"
        },
        exports: "named"
      }
    }
  }
});
