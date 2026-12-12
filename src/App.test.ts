// @vitest-environment happy-dom
import { Router } from "@effect/ui"
import { HtmlHead } from "@effect/ui/html"
import { ssr } from "@effect/ui/html/testing"
import { Story } from "@effect/ui/testing"
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { App, AppMessage } from "./App.ts"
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
      const s = yield* Story.make(App, home)
      assert.isTrue(s.model.isDark)
      s.send(AppMessage.ClickedThemeToggle())
      assert.isFalse(s.model.isDark)
      assert.notInclude(htmlClassTokens(Story.head(App, s.model, home)), "dark")
      s.send(AppMessage.ClickedThemeToggle())
      assert.isTrue(s.model.isDark)
      assert.include(htmlClassTokens(Story.head(App, s.model, home)), "dark")
    }))

  it.effect("a section coming into view becomes active and stays revealed", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(App, home)
      assert.strictEqual(s.model.activeSection, "intro")
      s.send(AppMessage.ChangedSectionVisibility({ entries: [{ id: "work", visible: true }] }))
      assert.strictEqual(s.model.activeSection, "work")
      assert.include(s.model.revealed, "work")
      s.send(AppMessage.ChangedSectionVisibility({ entries: [{ id: "work", visible: false }] }))
      assert.include(s.model.revealed, "work")
      assert.strictEqual(s.model.activeSection, "work")
    }))
})
