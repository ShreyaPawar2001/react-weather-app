import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      '.csb.app',        // Allow CodeSandbox subdomains
      '.codesandbox.io', 
    ],
    port: 5173,          // Optional: Explicitly define port
  },
  resolve: {
    dedupe: ["react", "react-dom"],
  },
});
