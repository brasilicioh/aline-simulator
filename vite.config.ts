import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

// https://vite.dev/config/
export default defineConfig({
  base: "/aline-simulator/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@pages": resolve(import.meta.dirname, "src/pages"),
      "@mru": resolve(import.meta.dirname, "src/simulations/mru"),
      "@muv": resolve(import.meta.dirname, "src/simulations/muv"),
      "@ql": resolve(import.meta.dirname, "src/simulations/ql"),
      "@charts": resolve(import.meta.dirname, "src/components/charts"),
      "@animation": resolve(import.meta.dirname, "src/hooks/useAnimation.ts"),
      "@hooks": resolve(import.meta.dirname, "src/hooks"),
      "@assets": resolve(import.meta.dirname, "./src/assets"),
      "@simulations": resolve(import.meta.dirname, "./src/simulations"),
      "@frames": resolve(import.meta.dirname, "./src/components/frames"),
      "@utils": resolve(import.meta.dirname, "./src/components/utils"),
      "@sprites": resolve(import.meta.dirname, "./src/components/sprites"),
    },
  },
});
