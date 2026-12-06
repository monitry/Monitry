import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./": assets and the favicon are referenced relative to index.html, so the site works from a domain root, a
// sub-folder (example.com/onitry/) or a file server alike. Routing is by #hash, so no server rewrites are needed either.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
