import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwind()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "supabase", test: /@supabase/ },
            { name: "charts", test: /recharts|d3-|victory-vendor|redux/ },
            {
              name: "react",
              test: /node_modules[\\/]react(-dom|-router)?[\\/]/,
            },
          ],
        },
      },
    },
  },
});
