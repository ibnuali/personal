# Portfolio: migrate from Next.js to Effect UI

Date: 2026-12-12
Status: draft, awaiting approval

## Intent and the why

The portfolio site (ibnua.li, one page) is rewritten from Next.js + React to
Effect UI (`@effect/ui`, https://ui.effect.website). It is an **experiment**:
the goal is to learn Effect UI and the Elm-architecture style on a real,
small site, not to find the safest stack. The work happens on its own branch
so `main` and the live site stay untouched until the owner decides.

## Goals

- The same site, rebuilt on Effect UI: same sections, content, copy, layout,
  dark/light theme, boot loader, sticky nav with scroll spy, scroll-to-top.
- Idiomatic Effect UI: each piece is a component with a Schema Model,
  Messages, a pure `update` and `view`. Side effects (timers, scroll,
  IntersectionObserver, DOM measurement) are Commands, Subscriptions or Mounts,
  not ad-hoc DOM code.
- SEO kept: static prerendered HTML with the same title, description,
  keywords, Open Graph, Twitter card, robots meta, canonical, JSON-LD Person
  schema, plus `robots.txt` and `sitemap.xml`. A 404 page.
- Visual parity is close, not pixel-perfect: animations are re-created with
  CSS (transitions, keyframes, View Transitions where it fits), keeping the
  same feel (short, no-bounce springs, fade/slide-in on scroll).

## Non-goals

- No new features, content changes or redesign.
- No use of `@effect/ui-kit` unless a component actually needs one (the site
  has no dialogs, menus or form controls today).
- No server runtime: output is static files.
- No keeping Next.js side by side (approach B was rejected).

## Anti-goals

- Wrapping React inside Effect UI, or Effect UI islands inside Next. The
  point is to feel the framework.
- Shipping a page that loses its SEO (empty HTML shell that only renders
  client-side).
- Merging to `main` or deploying without the owner choosing to.

## Constraints

- Effect UI is experimental: not on npm. Packages come from pkg.pr.new
  snapshots (`@effect/ui@https://pkg.pr.new/Effect-TS/ui/@effect/ui@main`,
  same for `@effect/ui-kit` if needed). The `Effect-TS/ui` repo was archived
  on 2026-12-01; snapshots still resolve as of 2026-12-12. Pin to a commit
  SHA, not `@main`, so the build is reproducible.
- `effect` v4 is required (`@effect/ui` peer: `effect ^4.1.4`; latest is
  4.2.1).
- `tsconfig.json` must have `strict` and `exactOptionalPropertyTypes`.
- No JSX: views are written with the `h` builder (`h.div.class(...)`,
  SVG via `h.svg`, `h.path`, ...).
- Package manager stays **bun** (the repo uses `bun.lock`).
- Tailwind v4 classes in `globals.css` and in markup are kept; Tailwind runs
  through `@tailwindcss/vite`. Effect UI docs never mention Tailwind, but
  class strings pass through `.class(...)` unchanged.
- The authoritative API reference is the `AGENTS.md` shipped inside the
  `@effect/ui` package (and its `src/`). External docs may be stale.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Full rewrite in place on branch `effect-ui`: drop Next, React, motion; Vite + Effect UI + static prerender | Clean, pure Effect UI project; all rewritten at once; branch is the safety net |
| B | Separate `effect/` project inside the repo, Next kept alongside | Easy side-by-side comparison, but two package.json, duplicated CSS/data, cleanup later |
| C | Effect UI islands inside Next via custom elements | Not a migration; React/Next stay; little to learn from |

The owner picked **A**: a branch gives the same safety as B without two
projects to maintain.

## The design

### Stack

- Vite (vanilla-ts base), `@effect/ui`, `effect` v4, `@tailwindcss/vite`,
  Tailwind v4, `tw-animate-css` (only if still used after the rewrite).
- Static prerender with `HtmlServerVite.plugin` (renders in `vite dev`,
  prerenders static routes in `vite build`, writes `404.html`), hydrated in
  the browser with `HtmlHydrate`. `HtmlHead` covers meta, JSON-LD
  (`jsonLd`), `lang` and the `<html>` class (`htmlClass`, usable for
  `dark` / `loading`).
- Fonts: Inter and JetBrains Mono via Google Fonts `<link>` (or
  `@fontsource`), exposing the same `--font-inter` / `--font-jetbrains` CSS
  variables `globals.css` expects.
- Tests: Vitest + `@effect/vitest` + happy-dom, using Effect UI `Story` /
  `Scene` tests for component logic.

### Removed

`next`, `react`, `react-dom`, `motion`, `next-themes`, all `@radix-ui/*`,
`cmdk`, `vaul`, `sonner`, `recharts`, `embla-carousel-react`,
`react-hook-form`, `@hookform/resolvers`, `react-day-picker`,
`react-resizable-panels`, `input-otp`, `lucide-react`, `geist`,
`class-variance-authority`, `tailwind-merge`, `clsx` (unless a tiny class
helper is still wanted), `@types/react*`, `next.config.mjs`, `next-env.d.ts`,
`postcss.config.mjs`, `components/theme-provider.tsx`, `lib/utils.ts`,
`styles/globals.css` (duplicate of `app/globals.css`), `components.json`,
`app/`. Most of these are leftovers from the v0 template and unused today.

### Layout (following Effect UI's "Organizing an app")

```text
src/
  main.ts                 browser entry: hydrate App with BrowserRouter
  App.ts                  root component: theme, boot state, head (title
                          template, lang), renders the page or 404
  routes.ts               AppRoute: Index "/" (404 for anything else)
  domain/portfolio.ts     content data (ported from app/portfolio/data.ts)
  components/
    BootLoader.ts
    Nav.ts
    Content.ts            hero, about, experience, projects, contact sections
    ScrollToTop.ts
    icons.ts              SVG icons via h.svg / h.path
  pages/
    HomePage.ts           head: title, meta, OG, Twitter, canonical, JSON-LD
    NotFoundPage.ts
  styles/globals.css      moved from app/globals.css
public/
  robots.txt              static, same content as app/robots.ts
  sitemap.xml             static, same content as app/sitemap.ts
index.html / vite.config.ts / tsconfig.json
```

### Behavior mapping (React → Effect UI)

| Today | Effect UI |
|---|---|
| `useBootLoader` (async loop of timers, lines, progress) | Root/BootLoader Model holds lines, progress, `loading`; a Command per step (`Effect.sleep(step.delay)`) emits `StepDone`; `update` advances. `html.loading` class toggled from the Model. |
| `AnimatePresence` exit of the loader | CSS fade/scale-out: Model has a `leaving` phase, class applied, then a timed Command removes the loader. |
| `useTheme` (toggle `.dark` on `<html>`) | Model field `isDark` on root; applied to `<html>` (via head/`html` attributes if supported, else a small Command). Default dark, as today. |
| `useScrollSpy` (IntersectionObserver) | `Mount.makeStream` on each section (or one on `main`) emitting `SectionVisible(id)`; Nav reads `activeSection` from props. |
| Nav active indicator (measures link rects) | A Mount on the nav links measuring the active link, or a pure-CSS approach (indicator per link with transition). Builder's call. |
| `useScrollToTop` (window scroll listener) | `Mount.makeStream` / Subscription on window scroll emitting `ScrolledPast(bool)`; click issues a Command `window.scrollTo({top:0, behavior:"smooth"})`. |
| Nav link click → `scrollIntoView` | Command. |
| `motion` `whileInView` fade-up on sections | CSS class `reveal` + the same IntersectionObserver stream setting a `revealed` flag per section, or CSS `animation-timeline: view()` with a no-JS fallback. Builder's call. |
| Theme icon swap rotate/fade | CSS transition on two stacked icons, or `$.viewTransition`. |
| `next/link` | plain `h.a` with `href`. |
| `metadata` + `JsonLd` | `Head` / `HtmlHead` on `HomePage`'s `head` option; title template and `lang="en"` on root. JSON-LD as a `<script type="application/ld+json">` in the head. |
| inline `document.documentElement.classList.add('loading')` | Keep as an inline script in `index.html` (runs before hydration). |

### Scripts

`bun run dev` (vite), `bun run build` (vite build → `dist/`, prerendered),
`bun run preview`, `bun run test` (vitest).

## Decided by the owner

- Approach A, on a new branch.
- Purpose: experiment / learning.
- Commit the motion work on `main` first; it is the parity reference.
- Local only, no push.

## My calls (owner can override)

- Branch name `effect-ui`.
- Pin Effect UI snapshots to a commit SHA.
- Static prerender rather than SPA, to keep SEO.
- Keep bun and Tailwind v4.
- Drop all unused template dependencies.
- `robots.txt` / `sitemap.xml` as static files in `public/` (sitemap's
  `lastModified` becomes the build date or a fixed date).

## Left to the builder

- Exact Effect UI APIs (read `AGENTS.md` in the installed package).
- Whether scroll spy, reveal-on-scroll and scroll-to-top share one stream.
- Nav indicator technique.
- Per-component tests: at least a `Story` for boot-loader progress and theme
  toggle, and a prerender check that the built `index.html` has the meta
  tags and content.

## Starting point and delivery (decided by the owner)

- The uncommitted work on `main` (the `motion` animation layer: boot loader
  exit, sliding nav indicator, theme icon rotate/fade, scroll-to-top spring,
  section fade-up, and its `globals.css` changes) is **committed on `main`
  first**. That version is the parity reference, and it stays saved on
  `main` if the experiment is dropped. `.commandcode/` and `emailin/` are not
  part of it and stay untracked.
- Branch `effect-ui` is created from that commit. This spec is committed on
  the branch.
- **Local only**: the branch is not pushed. Verification is `bun run build`
  + `bun run preview` (and tests). Hosting/deploy config is out of scope
  until the owner decides.
