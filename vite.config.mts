import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  dev: {
    // The JS ones are on by default; set both, as an object replaces it.
    sourcemap: { js: true, css: true }
  },
  server: {
    open: true // Opens browser when running npm start
  },
  resolve: {
    alias: {
      app: "/src/app"
    }
  }
})
