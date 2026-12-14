import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Fully static site: content comes from src/content.json, no API.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
