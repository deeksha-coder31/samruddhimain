import { defineConfig } from "vite";
import { resolve } from "path";
const pages = ["index", "infra", "trade", "fisheries", "metals", "rewards"];
export default defineConfig({
  base: "./",
  publicDir: "public",
  server: { host: true, port: 5173 },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 1500,
    rollupOptions: { input: Object.fromEntries(pages.map(p => [p, resolve(__dirname, `${p}.html`)])) },
  },
});
