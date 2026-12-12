// Checks the prerendered output: run after `vite build`.
import { existsSync, readFileSync } from "node:fs"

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

read("dist/robots.txt")
read("dist/sitemap.xml")

if (failures.length > 0) {
  console.error(failures.join("\n"))
  process.exit(1)
}
console.log("build check OK")
