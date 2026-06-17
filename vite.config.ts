/// <reference types="vitest/config" />
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// `base` is set for GitHub Pages project-site hosting (https://<user>.github.io/ootrspoiler/).
// Override with the BASE_PATH env var if deploying elsewhere (e.g. "/" for a root domain / Netlify).
const base = process.env.BASE_PATH ?? "/ootrspoiler/";

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    environment: "node",
  },
});
