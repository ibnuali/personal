// Checks the prerendered output: run after `vite build`.
import { existsSync, readdirSync, readFileSync } from "node:fs"

const failures: Array<string> = []
const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : (failures.push(`missing ${path}`), ""))

const index = read("dist/index.html")
for (const text of [
  "Ibnu Ali",
  "Mukhtarom",
  ">Experience<",
  ">Projects<",
  ">Connect<",
  "Len Inovasi Teknologi",
  "application/ld+json",
  'property="og:title"',
  'rel="canonical"',
  "<title data-eui>Ibnu Ali Mukhtarom — Software Engineer</title>",
  'class="dark loading"'
]) {
  if (!index.includes(text)) failures.push(`dist/index.html lacks ${text}`)
}

const notFound = read("dist/404.html")
for (const text of ["Back to home", ">404<", 'content="noindex"']) {
  if (!notFound.includes(text)) failures.push(`dist/404.html lacks ${text}`)
}
if (notFound.includes("loader-screen")) failures.push("dist/404.html shows the boot loader")

// No JS (or a bundle that never starts): the loader must not cover the page.
const css = readdirSync("dist/assets")
  .filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(`dist/assets/${f}`, "utf8"))
  .join("\n")
if (!/html:not\(\.js\) \.loader-screen\{display:none/.test(css)) {
  failures.push("CSS does not hide the loader when <html> lacks .js")
}
if (!/html:not\(\.js\)\.loading\{overflow:auto/.test(css)) {
  failures.push("CSS does not unlock scrolling when <html> lacks .js")
}
if (!index.includes("__appStarted")) {
  failures.push("index.html has no fallback for a bundle that never starts")
}

read("dist/robots.txt")
read("dist/sitemap.xml")

// `vite preview` must answer unknown URLs with the 404 page, as a host would.
import { preview } from "vite"
const server = await preview({ preview: { port: 0, open: false }, logLevel: "silent" })
try {
  const base = server.resolvedUrls?.local[0] ?? ""
  const home = await fetch(base, { headers: { accept: "text/html" } })
  if (home.status !== 200 || !(await home.text()).includes("Len Inovasi Teknologi")) {
    failures.push(`preview / answered ${home.status} without the home page`)
  }
  const response = await fetch(new URL("does-not-exist", base), { headers: { accept: "text/html" } })
  const body = await response.text()
  if (response.status !== 404 || !body.includes("Back to home")) {
    failures.push(`preview /does-not-exist answered ${response.status} without the 404 page`)
  }
} finally {
  await server.close()
}

if (failures.length > 0) {
  console.error(failures.join("\n"))
  process.exit(1)
}
console.log("build check OK")
