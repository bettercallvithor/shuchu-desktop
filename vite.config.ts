import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import process from "node:process";
import { fileURLToPath } from "node:url";
const host = process.env.TAURI_DEV_HOST;

// The font packages list each file as .woff2 and again as the older .woff, which
// no Tauri web view needs, so dropping it halves the size of the fonts in the app.
function dropWoff(): Plugin {
  return {
    name: "drop-woff",
    enforce: "pre",
    transform(code, id) {
      if (!/\/@fontsource\/.+\.css/.test(id)) return;
      const result = code.replace(/, url\([^)]+\.woff\) format\('woff'\)/g, "");
      if (/\.woff\b/.test(result)) this.error(`Could not remove .woff from ${id}`);
      return { code: result, map: null };
    },
  };
}

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [dropWoff(), react()],
  // Sass doesn't read tsconfig.json, so this is where `@/` points for Sass and for TypeScript imports.
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    dir: "src",
    environment: "jsdom",
    setupFiles: "./src/test-setup.ts",
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
}));
