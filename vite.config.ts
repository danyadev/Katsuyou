import jsx from "@vitejs/plugin-vue-jsx";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [jsx()],
  base: "./",
  server: { port: 5194, strictPort: true },
});
