
//vitest.config.ts

import { defineConfig, mergeConfig } from "vitest/config"
import viteConfig from "./vite.config.mts"

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./vitest.setup.ts",
      watch: false,
      // The version the build uses too. Otherwise Node loads the CommonJS one,
      // with a second copy of react-hook-form that doesn't know our forms.
      alias: {
        "@amsterdam/ee-ads-rhf": "@amsterdam/ee-ads-rhf/dist/index.esm.js",
      },
      server: { deps: { inline: ["@amsterdam/ee-ads-rhf"] } },
      typecheck: {
        tsconfig: "./tsconfig.vitest.json",
      },
    },
  })
)
