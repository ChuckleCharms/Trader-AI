import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // ✅ allow CodeSandbox preview host
    allowedHosts: [
      "v3pydp-5173.csb.app",
      ".csb.app", // ✅ allows any csb preview host (recommended)
    ],
    host: true,
    port: 5173,
    strictPort: true,
  },
});
