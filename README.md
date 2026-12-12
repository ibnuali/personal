# Minimalist Portfolio Website

A clean, minimalist one-page portfolio with a boot screen, scroll-spy navigation, smooth CSS animations and a dark/light theme.

## Built with

- [Effect UI](https://ui.effect.website) (`@effect/ui`, experimental, installed from a pinned pkg.pr.new snapshot): Elm-style components with Schema models, Commands and Mounts
- [Effect](https://effect.website) v4
- [Vite](https://vite.dev), with static prerendering through `@effect/ui/html/HtmlServerVite` and hydration in the browser
- [Tailwind CSS](https://tailwindcss.com) v4
- TypeScript, Vitest

## Scripts

```bash
bun install
bun run dev        # dev server with server rendering
bun run build      # prerendered static site in dist/ (index.html, 404.html)
bun run preview    # serve dist/
bun run test       # component stories, scenes and SSR tests
bun run typecheck
bun run check      # build, then check the prerendered HTML (content, SEO, 404)
```

## Layout

```text
src/
  main.ts            browser entry: hydrates App
  entry.server.ts    server entry for prerendering
  App.ts             root component: theme, boot sequence, scroll state, head
  routes.ts          / and the 404 catch-all
  seo.ts             meta tags and JSON-LD
  domain/            portfolio content
  components/        BootLoader, Nav, Content, ScrollToTop, icons, mounts
  pages/             HomePage, NotFoundPage
  styles/globals.css
public/              robots.txt, sitemap.xml
```
