import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({ root: import.meta.dirname, base: "./", plugins: [react(), tailwindcss()], resolve: { dedupe: ["react", "react-dom", "react-router-dom"] }, server: { fs: { strict: false } } });
