# Portfolio → Effect UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the one-page portfolio on Effect UI (Vite, static prerender, hydration), replacing Next.js, React and `motion`, with the same content, SEO and behavior.

**Architecture:** One root component `App` (theme, boot phase, document head) renders `HomePage` or `NotFoundPage` from a typed `AppRoute`. `HomePage` composes `BootLoader`, `Nav`, `Content`, `ScrollToTop`. `HtmlServerVite` prerenders `/` and `404.html` at build; `src/main.ts` hydrates. Side effects are Commands (timers, `scrollTo`, `scrollIntoView`) and stream Mounts (IntersectionObserver, window scroll, element measurement).

**Tech Stack:** bun, Vite, TypeScript (strict + exactOptionalPropertyTypes), `effect` 4.x, `@effect/ui` (pkg.pr.new snapshot pinned to a SHA), Tailwind v4 via `@tailwindcss/vite`, Vitest + `@effect/vitest` + happy-dom.

**Spec:** `docs/superpowers/specs/2026-12-12-effect-ui-migration-design.md`

**API reference:** `node_modules/@effect/ui/AGENTS.md` (and `src/`) after install. When this plan names an API (`Html.component`, `Command`, `Mount.makeStream`, `HtmlHead.*`, `Story`, `Scene`, `ssr`), read its section there; external docs may be stale.

## Global Constraints

- Work on branch `effect-ui`, created from `main` **after** the motion work is committed there. Never push. Never merge.
- `.commandcode/` and `emailin/` are never committed.
- Package manager: bun. Scripts: `dev` = `vite`, `build` = `vite build`, `preview` = `vite preview`, `test` = `vitest run`.
- `@effect/ui` (and `@effect/ui-kit` only if a task truly needs it) installed from `https://pkg.pr.new/Effect-TS/ui/@effect/ui@<sha>`, pinned to the short SHA that `@main` resolves to on install day, not `@main`.
- `effect` ^4.2.1 (peer floor `^4.1.4`).
- `tsconfig.json`: `"strict": true`, `"exactOptionalPropertyTypes": true`, `"types": ["vite/client", "@effect/ui/html/HtmlServerViteDocument"]`.
- No JSX, no React, no `motion`. Views use `h` builders; SVG via `h.svg` / `h.path` (SVG `<text>` is `h.svgText`).
- Naming per AGENTS.md "Naming": messages are past-tense facts (`ClickedThemeToggle`, `CompletedBootStep`), Commands imperative (`WaitForBootStep`, `ScrollToTop`), Mounts imperative (`TrackSections`, `TrackScroll`, `MeasureActiveLink`). Schemas named `<Component>Model` / `<Component>Message` / `<Component>Props` / `<Component>Events`.
- Copy, data and class names are ported verbatim from `app/portfolio/*` and `app/globals.css` (the motion version committed on `main`).
- SEO values ported verbatim from `app/layout.tsx`: title `Ibnu Ali Mukhtarom — Software Engineer`, title template `%s | Ibnu Ali Mukhtarom`, description, keywords, canonical `https://ibnua.li`, OG, Twitter (`summary_large_image`, creator `@iibnuali`), robots, JSON-LD Person.
- Default theme is dark, not persisted (same as today).

## Review Focus

1. **No JS / slow JS:** the prerendered `dist/index.html` must contain the full page content (all four sections' text), not an empty shell. → Task 8 build check asserts section text in the HTML.
2. **Stuck loader:** `html.loading` (added by the inline script in `index.html`) must be removed once the boot sequence ends, otherwise the page stays locked. → Task 5 Story asserts the `loading` htmlClass is gone after the last step.
3. **Unknown URL:** any non-`/` path renders the 404 page with a "Back to home" link to `/`, and the build writes `dist/404.html`. → Task 8.
4. **Opening at `/#work` (or after scrolling then reloading):** the active nav link must follow the section actually in view, not stay on `intro`. → Task 4 Story: a `ChangedSectionVisibility` for `work` makes `work` active regardless of initial state.
5. **Rapid theme toggling:** two clicks in a row ends where it started (`dark` → light → `dark`), and the `<html>` class tracks the Model each time. → Task 4 Story.

---

### Task 0: Save the reference and branch

**Files:** none created; commits only.

- [ ] **Step 1: Commit the motion work on `main`**

```bash
git checkout main
git add app/ package.json bun.lock
git commit -m "feat: motion animations for loader, nav, theme toggle, scroll-to-top and sections"
```
Expected: `git status` shows only `.commandcode/`, `emailin/`, `docs/` untracked.

- [ ] **Step 2: Branch and commit the spec and plan**

```bash
git checkout -b effect-ui
git add docs/superpowers
git commit -m "docs: effect ui migration spec and plan"
```

---

### Task 1: Scaffold Vite + Effect UI with prerender and hydration

**Files:**
- Delete: `app/` (keep a copy of its contents readable via `git show main:app/...` for later tasks), `components/`, `lib/`, `styles/`, `components.json`, `next.config.mjs`, `next-env.d.ts`, `postcss.config.mjs`, `.next/`
- Modify: `package.json`, `tsconfig.json`, `.gitignore` (add `dist/`)
- Create: `index.html`, `vite.config.ts`, `src/styles/globals.css` (moved from `app/globals.css`), `src/routes.ts`, `src/App.ts`, `src/entry.server.ts`, `src/main.ts`, `src/App.test.ts`

**Interfaces:**
- Produces: `AppRoute` in `src/routes.ts` with one route `Home` at `/`. `App` root component in `src/App.ts` (exported name `App`), rendering a placeholder `h.main` for now. `src/entry.server.ts` default export = `HtmlServerHttp.layerHttp(App, { routes: AppRoute, document, base: import.meta.env.BASE_URL })`, `export const prerender = [AppRoute.Home.href()]`.

- [ ] **Step 1: Replace dependencies**

Remove every dependency listed under "Removed" in the spec. Then:
```bash
bun add effect@^4.2.1 "@effect/ui@https://pkg.pr.new/Effect-TS/ui/@effect/ui@<sha>"
bun add -d vite @tailwindcss/vite tailwindcss vitest @effect/vitest happy-dom typescript @types/node
```
Keep `tw-animate-css` only if `globals.css` still uses its utilities after Task 3 (decide there). Set `"type": "module"` and the four scripts from Global Constraints.

- [ ] **Step 2: Config files**

`vite.config.ts`: plugins `[tailwindcss(), plugin({ entry: "/src/entry.server.ts" })]` (`plugin` from `@effect/ui/html/HtmlServerVite`). `tsconfig.json` per Global Constraints, `"module": "esnext"`, `"moduleResolution": "bundler"`, `"lib": ["dom","dom.iterable","esnext"]`, `"noEmit": true`, `"allowImportingTsExtensions": true`, include `src`, `vite.config.ts`.

`index.html`: `<!doctype html>`, `<meta charset="utf-8">`, viewport meta, Google Fonts `<link>` for Inter and JetBrains Mono, inline `<script>document.documentElement.classList.add('loading')</script>`, `<style>`/link pulling `src/styles/globals.css`, `<body class="font-sans antialiased"><div id="app"><!--app-html--></div><script type="module" src="/src/main.ts"></script></body>`. Define `--font-inter` / `--font-jetbrains` in `globals.css` `:root` to the font family names, since `next/font` no longer sets them.

- [ ] **Step 3: Write the failing smoke test** in `src/App.test.ts`

```ts
// @vitest-environment happy-dom
it("server-renders the home route", () =>
  // ssr App at "/" with TestHost.layer(); assert rendered html contains 'id="app-root"'
)
```
Use `ssr` from `@effect/ui/html/testing` per AGENTS.md "Testing".

- [ ] **Step 4: Run it, expect FAIL** — `bun run test src/App.test.ts` → fails (App not defined).

- [ ] **Step 5: Implement** `AppRoute`, `App` (view: `h.div.id("app-root").class("dot-grid-bg page-frame min-h-screen relative")`), `entry.server.ts`, and `src/main.ts` hydrating `App` into `#app` with `HtmlHydrate` + `BrowserRouter.layer({ base: import.meta.env.BASE_URL })` (see AGENTS.md "Hydrating in the browser").

- [ ] **Step 6: Verify**

Run: `bun run test && bun run build && grep -c 'id="app-root"' dist/index.html`
Expected: tests pass; build succeeds; grep prints `1`.

- [ ] **Step 7: Commit** — `git add -A ':!.commandcode' ':!emailin' && git commit -m "chore: replace next with vite + effect ui scaffold"`

---

### Task 2: Domain data and icons

**Files:**
- Create: `src/domain/portfolio.ts` (verbatim port of `main:app/portfolio/data.ts`, `as const` kept), `src/components/icons.ts`
- Test: `src/components/icons.test.ts`

**Interfaces:**
- Produces: `BOOT_SEQUENCE`, `NAV_SECTIONS` (ids `intro`, `work`, `projects`, `connect`), `EXPERIENCE`, `PROJECTS`, `SKILLS`, `SOCIALS` from `src/domain/portfolio.ts`. Icon helpers `(h: Html.H, className?: string) => View`, named `gitHubIcon`, `linkedInIcon`, `xIcon`, `instagramIcon`, `sunIcon`, `moonIcon`, `arrowUpIcon`, `arrowRightIcon`, `externalLinkIcon`, `mapPinIcon`, `mailIcon`, `checkIcon`, `chevronRightIcon`, with the same default classes as `main:app/portfolio/icons.tsx` and identical SVG paths/attributes. Use AGENTS.md "Stateless view wrappers" for the helper type.

- [ ] **Step 1: Failing test** — render `sunIcon(h)` in a Scene/ssr and assert the output contains `<svg` and `class="w-4 h-4"`; `gitHubIcon(h)` contains `class="w-5 h-5"`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement both files.**
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `feat: port portfolio data and svg icons`

---

### Task 3: Content sections with reveal-on-scroll

**Files:**
- Create: `src/components/Content.ts`, `src/components/sectionVisibility.ts`
- Modify: `src/styles/globals.css` (add `.reveal` / `.reveal.revealed` rules replacing `motion`'s `whileInView` initial `{opacity:0, y:…}` → `{opacity:1, y:0}`, and hover states that were `whileHover`)
- Test: `src/components/Content.test.ts`

**Interfaces:**
- Consumes: domain data, icons.
- Produces:
  - `TrackSections` stream Mount in `sectionVisibility.ts`: `Mount.makeStream("TrackSections", { args: {} }, (node: HTMLElement) => Stream<ReadonlyArray<{ id: string; visible: boolean }>>)`, observing every `section[id]` under `node` with IntersectionObserver `{ threshold: 0.2, rootMargin: "0px 0px -20% 0px" }` (values from `useScrollSpy`).
  - `Content` component, props `{ revealed: ReadonlyArray<string> }`, events `ChangedSectionVisibility({ entries })`. It renders four `h.section` with ids from `NAV_SECTIONS` and class `reveal` + `revealed` when its id is in `revealed` (motion values to match: `y: 20px → 0`, 500 ms no-bounce ease, stagger `index * 60ms`). It attaches `TrackSections` to its wrapper and emits the entries. Content is stateless besides that (a view wrapper is fine if the Mount can be issued from the parent instead; pick the simpler).

- [ ] **Step 1: Failing Scene test** — renders `Content` with `revealed: []`; asserts four sections with ids `intro`, `work`, `projects`, `connect`; h2 texts `Experience`, `Projects`, `Connect`; `expectMount(TrackSections({}))`; with `revealed: ["work"]` the `#work` section has class `revealed` and `#intro` doesn't.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Port the markup** from `main:app/portfolio/Content.tsx` one-to-one (classes, text, links with `target="_blank" rel="noopener noreferrer"` where present). `next/link` → `h.a`. Each `motion.*` element becomes the plain element with the `reveal` class (stagger delays → `style="--reveal-delay: Nms"` read by the CSS).
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `feat: content sections with css reveal`

---

### Task 4: Home page, theme and document head (SEO)

**Files:**
- Create: `src/pages/HomePage.ts`, `src/seo.ts`
- Modify: `src/App.ts`
- Test: `src/App.test.ts`

**Interfaces:**
- Consumes: `Content`, icons.
- Produces:
  - `src/seo.ts`: `SITE_URL = "https://ibnua.li"`, `SITE_NAME = "Ibnu Ali Mukhtarom"`, `homeHead: ReadonlyArray<HtmlHead.Entry>` (title, description, keywords, author, creator, canonical link, OG ×6, Twitter ×4, `robots` = `index, follow`, `googlebot` = `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1`, `HtmlHead.jsonLd(personSchema)` with the exact object from `main:app/layout.tsx`).
  - `App` Model: `{ isDark: boolean; revealed: ReadonlyArray<string>; activeSection: string }` (boot fields arrive in Task 5). Messages: `ClickedThemeToggle`, `ChangedSectionVisibility({ entries })`. Head: `Head.titleTemplate((t) => \`${t} | ${SITE_NAME}\`)`, `HtmlHead.lang("en")`, `HtmlHead.htmlClass(isDark ? "dark" : [])`.
  - `HomePage` head = `homeHead`; its view is `h.main.class("max-w-4xl mx-auto px-6 relative z-1")` with `Content`. The theme toggle button lives in `Nav` (Task 6); until then App exposes `ClickedThemeToggle` only for the test.
  - `ChangedSectionVisibility` adds visible ids to `revealed` and never removes them (today's `viewport: { once: true }`), and sets `activeSection` to the last visible entry's id.

- [ ] **Step 1: Failing tests**
  - Story: initial `isDark === true`; `ClickedThemeToggle` → `false`; again → `true` (Review Focus 5).
  - ssr of `/`: html has `<html lang="en"`, `class` containing `dark`, `<title>Ibnu Ali Mukhtarom — Software Engineer</title>`, `meta name="description"`, `property="og:title"`, `name="twitter:card" content="summary_large_image"`, `rel="canonical" href="https://ibnua.li"`, `application/ld+json` containing `"@type":"Person"`.
  - Story: `ChangedSectionVisibility({ entries: [{ id: "work", visible: true }] })` → `revealed` includes `work`, `activeSection === "work"` (Review Focus 4).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** Check how a title set on a page interacts with the template so the home title is exactly `Ibnu Ali Mukhtarom — Software Engineer` (Next's `title.default` bypassed the template); if the template would wrap it, set the template only on `NotFoundPage` instead.
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `feat: home page, theme state and seo head`

---

### Task 5: Boot loader

**Files:**
- Create: `src/components/BootLoader.ts`
- Modify: `src/App.ts`, `src/styles/globals.css` (line enter `opacity 0, translateX(-8px)` → `0`; `done` fade-in; progress-fill `width` transition ~400ms; screen exit `opacity 0, scale 1.03` over 600ms via `.loader-screen.leaving`)
- Test: `src/components/BootLoader.test.ts`, `src/App.test.ts`

**Interfaces:**
- Consumes: `BOOT_SEQUENCE`, `checkIcon`, `chevronRightIcon`.
- Produces:
  - `BootLoader` view wrapper, props `{ lines: ReadonlyArray<{ text: string; status: "loading" | "done" }>; progress: number; leaving: boolean }`. Markup and classes from `main:app/portfolio/BootLoader.tsx` (`loader-screen`, `loader-glow`, `loader-terminal`, `loader-line` + `success`, `status ml-auto` "done", `loader-cursor`, `loader-progress-*`, `loader-percentage` showing `${progress}%`).
  - App Model gains `boot: { phase: "running" | "leaving" | "done"; lines; progress; step: number }`.
  - Command `WaitForBootStep({ delay })` → `CompletedBootStep`; Command `WaitForLoaderExit` (600 ms) → `CompletedLoaderExit`. (Today: 500 ms wait then unmount; use the exit duration so CSS finishes.)
  - `update` algorithm, with `n = BOOT_SEQUENCE.length`: init pushes line 0 as `loading`, progress `round(0.5/n*100)`, runs `WaitForBootStep(BOOT_SEQUENCE[0].delay)`. On `CompletedBootStep` at step i: mark line i `done`, progress `round((i+1)/n*100)`; if `i+1 < n` push line i+1 `loading`, progress `round((i+1.5)/n*100)`, wait its delay; else phase `leaving`, run `WaitForLoaderExit`. `CompletedLoaderExit` → phase `done`.
  - Head: `HtmlHead.htmlClass("loading")` while phase ≠ `done`. Page wrapper has `aria-hidden="true"` while phase ≠ `done`. The loader is not rendered when `done`.
  - On the server/prerender the boot runs nothing (Commands don't run in ssr), so the prerendered HTML shows the loader at step 0 over the full content. This matches today's first paint.

- [ ] **Step 1: Failing Story** — resolve `WaitForBootStep` n times; after each, assert `progress` and line statuses per the formula; after the last, phase `leaving` and `WaitForLoaderExit` issued; resolve it → phase `done` and head no longer has `loading` (Review Focus 2).
- [ ] **Step 2: Failing Scene** — `BootLoader` with 2 lines (one done, one loading), progress 50: two `.loader-line`, first has `success` and text `done`, second has `.loader-cursor`; `.loader-percentage` text `50%`; `leaving: true` adds class `leaving`.
- [ ] **Step 3: Run, expect FAIL.**
- [ ] **Step 4: Implement.**
- [ ] **Step 5: Run, expect PASS.**
- [ ] **Step 6: Commit** — `feat: boot loader as commands and css transitions`

---

### Task 6: Nav with scroll spy, smooth scroll and sliding indicator

**Files:**
- Create: `src/components/Nav.ts`
- Modify: `src/pages/HomePage.ts` or `src/App.ts` (wherever Content sits), `src/styles/globals.css` (indicator `transition: left 400ms, width 400ms`; theme icon rotate/fade swap; button press scale)
- Test: `src/components/Nav.test.ts`

**Interfaces:**
- Consumes: `NAV_SECTIONS`, `sunIcon`, `moonIcon`, App's `activeSection`, `isDark`.
- Produces:
  - `Nav` component, props `{ activeSection: string; isDark: boolean }`, events `ToggledTheme`, `RequestedScrollToTop`. Model `{ indicator: { left: number; width: number } }`.
  - Clicking a section link runs Command `ScrollToSection({ id })` (`document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })`, ends `Command.asNoop`).
  - Mount `MeasureActiveLink({ activeSection })` on the links container: re-measures the `[data-section=…]` button relative to the container on args change and on window `resize`, emitting `CompletedMeasureActiveLink({ left, width })` (stream mount).
  - Theme button: both icons rendered, stacked; the CSS shows one based on `html.dark` with rotate/opacity transition (sun when dark, moon when light, like today), `aria-label="Toggle theme"`.
  - App maps `ToggledTheme` → `ClickedThemeToggle`, `RequestedScrollToTop` → Task 7's scroll command.

- [ ] **Step 1: Failing Scene** — with `activeSection: "work"`: four `.nav-link` buttons labelled `Overview`, `Experience`, `Projects`, `Contact`, only `[data-section="work"]` has `active`; clicking `Projects` issues `ScrollToSection({ id: "projects" })`; clicking the theme button emits `ToggledTheme`; clicking `IA` emits `RequestedScrollToTop`; `expectMount(MeasureActiveLink({ activeSection: "work" }))`, then `mounted(..., { left: 40, width: 60 })` sets indicator `style` `left:40px; width:60px`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `feat: nav with scroll spy and sliding indicator`

---

### Task 7: Scroll-to-top button

**Files:**
- Create: `src/components/ScrollToTop.ts`
- Modify: `src/App.ts`, `src/styles/globals.css` (hidden → visible: `opacity 0, translateY(20px), scale .9` → `1, 0, 1` with a slight overshoot `cubic-bezier(.34,1.56,.64,1)` ~500 ms; hover `translateY(-3px)`; active `scale(.9)`)
- Test: `src/components/ScrollToTop.test.ts`

**Interfaces:**
- Produces:
  - Mount `TrackScroll({ threshold: 400 })` (stream, on the App root element): window `scroll` (passive) emits `ScrolledPastThreshold({ past: boolean })` only when the boolean changes; emits the initial value once on start.
  - App Model gains `showScrollTop: boolean`.
  - Command `ScrollToTop` → `window.scrollTo({ top: 0, behavior: "smooth" })`, `Command.asNoop`. Used by this button and by Nav's `RequestedScrollToTop`.
  - `ScrollToTop` view wrapper, props `{ show: boolean }`, always rendered (so CSS can animate out), class `scroll-top-btn` + `visible` when shown, `aria-label="Scroll to top"`, `tabindex="-1"` and `aria-hidden` when hidden.

- [ ] **Step 1: Failing tests** — Story: `ScrolledPastThreshold({ past: true })` → `showScrollTop` true; clicking the button issues `ScrollToTop`. Scene: `show: false` → no `visible` class and `aria-hidden="true"`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `feat: scroll-to-top button`

---

### Task 8: 404, robots, sitemap, cleanup and final check

**Files:**
- Create: `src/pages/NotFoundPage.ts`, `public/robots.txt`, `public/sitemap.xml`
- Modify: `src/routes.ts`/`src/App.ts` (unmatched route → `NotFoundPage`, status 404), `src/entry.server.ts` (prerender also a path that 404s so `404.html` is written, per HtmlServerVite docs), `README.md` (stack section: Vite + Effect UI, bun scripts)
- Test: `src/App.test.ts`, `scripts/check-build.ts`

**Interfaces:**
- `NotFoundPage`: markup from `main:app/not-found.tsx` (`404`, "The page you're looking for doesn't exist.", "Back to home" → `href="/"` with the arrow SVG). Head title `404` (templated → `404 | Ibnu Ali Mukhtarom`), `robots` `noindex`.
- `robots.txt`: `User-agent: *` / `Allow: /` / `Sitemap: https://ibnua.li/sitemap.xml`.
- `sitemap.xml`: one `<url>`: loc `https://ibnua.li`, `lastmod` 2026-12-12, `changefreq` monthly, `priority` 1.0.
- `scripts/check-build.ts` (run with `bun scripts/check-build.ts`): reads `dist/index.html` and `dist/404.html`, exits non-zero unless index contains each section heading text (`Experience`, `Projects`, `Connect`), the hero name, `application/ld+json`, `og:title`; and 404 contains `Back to home`; and `dist/robots.txt`, `dist/sitemap.xml` exist (Review Focus 1, 3).

- [ ] **Step 1: Failing ssr test** — `/nope` renders `404` and `Back to home` with `href="/"` (Review Focus 3).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement page, routes, static files, check script; add `"check": "vite build && bun scripts/check-build.ts"` to scripts.**
- [ ] **Step 4: Verify** — `bun run test && bun run check` → all pass, check prints OK. `grep -rn "react\|next\|motion" src package.json` → no hits (except words inside copy text).
- [ ] **Step 5: Manual check** — `bun run preview`, open it: loader runs and leaves; nav highlights while scrolling and the indicator slides; links smooth-scroll; theme toggles; scroll-to-top appears after 400px; `/does-not-exist` shows 404. Note anything off for the owner.
- [ ] **Step 6: Commit** — `feat: 404, robots, sitemap and build check`
