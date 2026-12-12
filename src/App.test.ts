// @vitest-environment happy-dom
import { Router } from "@effect/ui"
import { HtmlHead } from "@effect/ui/html"
import { ssr } from "@effect/ui/html/testing"
import { Story } from "@effect/ui/testing"
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { App, AppMessage, ScrollToTop, WaitForBootStep, WaitForLoaderExit } from "./App.ts"
import { BOOT_SEQUENCE } from "./domain/portfolio.ts"
import { AppRoute } from "./routes.ts"
import { appTestLayer } from "./testing.ts"

const home = { route: AppRoute.Home({}) }

const htmlClassTokens = (entries: ReadonlyArray<unknown>) =>
  HtmlHead.merge({ entries: entries as never, children: [] }).html.class

describe("App", () => {
  it.layer(appTestLayer(), { buildPerTest: true })("ssr /", (it) => {
    it.effect("server-renders the home page with its content", () =>
      Effect.gen(function*() {
        const result = yield* ssr(App, Router.props(AppRoute))
        assert.include(result.html, 'id="app-root"')
        assert.include(result.html, 'id="work"')
        assert.include(result.html, "Len Inovasi Teknologi")
        assert.include(result.html, 'class="sticky-nav"')
        assert.include(result.html, 'data-section="intro"')
      }))

    it.effect("starts the boot timer once hydrated", () =>
      Effect.gen(function*() {
        const result = yield* ssr(App, Router.props(AppRoute))
        assert.include(result.html, "loader-screen")
        assert.ok(result.commands.some((c) => c.name === "WaitForBootStep"))
      }))

    it.effect("server-renders the SEO head", () =>
      Effect.gen(function*() {
        const { head } = yield* ssr(App, Router.props(AppRoute))
        assert.strictEqual(head.title, "Ibnu Ali Mukhtarom — Software Engineer")
        assert.strictEqual(head.html.lang, "en")
        assert.include(head.html.class, "dark")
        const meta = (key: string) =>
          head.meta.find((m) => m.name === key || m.property === key)?.content
        assert.match(meta("description") ?? "", /^Software Engineer from Indonesia/)
        assert.strictEqual(meta("og:title"), "Ibnu Ali Mukhtarom — Software Engineer")
        assert.strictEqual(meta("og:url"), "https://ibnua.li")
        assert.strictEqual(meta("twitter:card"), "summary_large_image")
        assert.strictEqual(meta("twitter:creator"), "@iibnuali")
        assert.include(meta("keywords") ?? "", "Ibnu Ali Mukhtarom")
        assert.include(meta("googlebot") ?? "", "max-image-preview:large")
        assert.ok(head.links.find((l) => l.attributes.rel === "canonical" && l.attributes.href === "https://ibnua.li"))
        assert.ok(head.jsonLd.some((j) => j.json.includes('"@type":"Person"')))
      }))
  })

  it.effect("theme starts dark and toggles back and forth", () =>
    Effect.gen(function*() {
      const s = Story.start(App, home) // boot timer stays pending
      assert.isTrue(s.model.isDark)
      s.send(AppMessage.RequestedThemeChangeNav())
      assert.isFalse(s.model.isDark)
      assert.notInclude(htmlClassTokens(Story.head(App, s.model, home)), "dark")
      s.send(AppMessage.RequestedThemeChangeNav())
      assert.isTrue(s.model.isDark)
      assert.include(htmlClassTokens(Story.head(App, s.model, home)), "dark")
    }))

  it.effect("a section coming into view becomes active and stays revealed", () =>
    Effect.gen(function*() {
      const s = Story.start(App, home) // boot timer stays pending
      assert.strictEqual(s.model.activeSection, "intro")
      s.send(AppMessage.ChangedSectionVisibility({ entries: [{ id: "work", visible: true }] }))
      assert.strictEqual(s.model.activeSection, "work")
      assert.include(s.model.revealed, "work")
      s.send(AppMessage.ChangedSectionVisibility({ entries: [{ id: "work", visible: false }] }))
      assert.include(s.model.revealed, "work")
      assert.strictEqual(s.model.activeSection, "work")
    }))

  it.effect("runs the boot sequence, then leaves and unlocks the page", () =>
    Effect.gen(function*() {
      const n = BOOT_SEQUENCE.length
      const s = yield* Story.make(App, home)
      assert.strictEqual(s.model.boot.phase, "running")
      assert.include(htmlClassTokens(Story.head(App, s.model, home)), "loading")
      for (let i = 0; i < n; i++) {
        assert.deepStrictEqual(s.pending[0]?.command.args, { delay: BOOT_SEQUENCE[i]!.delay })
        assert.strictEqual(s.model.boot.lines[i]?.status, "loading")
        assert.strictEqual(s.model.boot.progress, Math.round(((i + 0.5) / n) * 100))
        s.resolve(WaitForBootStep, AppMessage.CompletedBootStep())
        assert.strictEqual(s.model.boot.lines[i]?.status, "done")
        if (i + 1 < n) assert.strictEqual(s.model.boot.lines.length, i + 2)
      }
      assert.strictEqual(s.model.boot.progress, 100)
      assert.strictEqual(s.model.boot.phase, "leaving")
      s.resolve(WaitForLoaderExit, AppMessage.CompletedLoaderExit())
      assert.strictEqual(s.model.boot.phase, "done")
      assert.notInclude(htmlClassTokens(Story.head(App, s.model, home)), "loading")
    }))

  it.effect("shows the scroll-to-top button past the threshold and scrolls up on request", () =>
    Effect.gen(function*() {
      const s = Story.start(App, home) // boot timer stays pending
      assert.isFalse(s.model.showScrollTop)
      s.send(AppMessage.ScrolledPastThreshold({ past: true }))
      assert.isTrue(s.model.showScrollTop)
      s.send(AppMessage.ClickedScrollToTop())
      assert.ok(s.pending.some((p) => p.command.name === ScrollToTop.name))
      s.send(AppMessage.ScrolledPastThreshold({ past: false }))
      assert.isFalse(s.model.showScrollTop)
    }))

  it.effect("the nav's IA button also scrolls to top", () =>
    Effect.gen(function*() {
      const s = Story.start(App, home) // boot timer stays pending
      s.send(AppMessage.RequestedScrollToTopNav())
      assert.ok(s.pending.some((p) => p.command.name === ScrollToTop.name))
    }))

  it.layer(appTestLayer("/does-not-exist"), { buildPerTest: true })("ssr unknown path", (it) => {
    it.effect("renders the 404 page without the boot loader", () =>
      Effect.gen(function*() {
        const result = yield* ssr(App, Router.props(AppRoute))
        assert.include(result.html, ">404<")
        assert.include(result.html, "looking for doesn")
        assert.match(result.html, /<a[^>]*href="\/"[^>]*>[\s\S]*Back to home/)
        assert.notInclude(result.html, "loader-screen")
        assert.notInclude(result.head.html.class, "loading")
        assert.strictEqual(result.head.title, "404 | Ibnu Ali Mukhtarom")
        assert.ok(result.head.meta.some((m) => m.name === "robots" && m.content === "noindex"))
        assert.notOk(result.head.links.some((l) => l.attributes.rel === "canonical"))
      }))
  })
})
