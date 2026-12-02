import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The dev server sends /api to the backend on port 8000 (cd backend && uv run python -m ai_teacher_api).
// In Docker the web container's Nginx does the same (web/nginx.conf).
export default defineConfig({
  plugins: [react()],
  // The lesson chunk is mostly livekit-client (about 150 kB gzip). It loads only on the lesson screen.
  build: { chunkSizeWarningLimit: 700 },
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
