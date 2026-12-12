import tailwindcss from "@tailwindcss/vite"
import { plugin as effectUiServer } from "@effect/ui/html/HtmlServerVite"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [tailwindcss(), effectUiServer({ entry: "/src/entry.server.ts" })],
  test: { include: ["src/**/*.test.ts"] }
})
