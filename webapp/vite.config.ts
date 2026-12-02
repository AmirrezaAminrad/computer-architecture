import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// the Logic Sim workbench is the git submodule at ../Logic Sim (github.com/AmirrezaAminrad/logic-design-sim)
const lds = path.resolve(__dirname, "../Logic Sim/src");

// https://vite.dev/config/
export default defineConfig({
  server: { port: 5180, strictPort: true, fs: { allow: [path.resolve(__dirname, "..")] } },
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@lds": lds,
    },
    // the submodule's own imports must share this app's React and store copies
    dedupe: ["react", "react-dom", "zustand", "lucide-react", "clsx", "tailwind-merge"],
  },
});
