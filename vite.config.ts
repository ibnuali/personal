import { access, readFile } from "node:fs/promises"
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { plugin as effectUiServer } from "@effect/ui/html/HtmlServerVite"
import type { Plugin } from "vite"
import { defineConfig } from "vitest/config"

/** `vite preview` serves the prerendered 404.html for unknown pages, as a static host does. */
const preview404 = (): Plugin => ({
  name: "preview-404",
  configurePreviewServer(server) {
    return () => {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== "GET" || !req.headers.accept?.includes("text/html")) return next()
        const outDir = path.resolve(server.config.root, server.config.build.outDir)
        const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)
        // Vite may already have rewritten `/` to `/index.html`.
        const candidates = pathname.endsWith("/")
          ? [path.join(outDir, pathname, "index.html")]
          : pathname.endsWith(".html")
          ? [path.join(outDir, pathname)]
          : [path.join(outDir, `${pathname}.html`), path.join(outDir, pathname, "index.html")]
        for (const file of candidates) {
          if (file.startsWith(outDir) && (await access(file).then(() => true, () => false))) return next()
        }
        const page = await readFile(path.join(outDir, "404.html"), "utf8").catch(() => undefined)
        if (page === undefined) return next()
        res.statusCode = 404
        res.setHeader("Content-Type", "text/html; charset=utf-8")
        res.end(page)
      })
    }
  }
})

export default defineConfig({
  plugins: [tailwindcss(), effectUiServer({ entry: "/src/entry.server.ts" }), preview404()],
  test: { include: ["src/**/*.test.ts"] }
})
