// @vitest-environment happy-dom
import { Html } from "@effect/ui/html"
import { ssr } from "@effect/ui/html/testing"
import { TestHost } from "@effect/ui/testing"
import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { ChevronRightIcon, GitHubIcon, MapPinIcon, SunIcon } from "./icons.ts"

const Gallery = Html.component({
  name: "Gallery",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div(
      h.span.id("sun").children(SunIcon(h)),
      h.span.id("gh").children(GitHubIcon(h)),
      h.span.id("pin").children(MapPinIcon(h, "w-3 h-3")),
      h.span.id("chev").children(ChevronRightIcon(h))
    )
})

describe("icons", () => {
  it.layer(TestHost.layer(), { buildPerTest: true })("render", (it) => {
    it.effect("renders svg icons with the original default and custom classes", () =>
      Effect.gen(function*() {
        const { html } = yield* ssr(Gallery, {})
        assert.match(html, /id="sun"><svg[^>]*class="w-4 h-4"[^>]*viewBox="0 0 20 20"/)
        assert.include(html, 'fill-rule="evenodd"')
        assert.match(html, /id="gh"><svg[^>]*class="w-5 h-5"/)
        assert.match(html, /id="pin"><svg[^>]*class="w-3 h-3"/)
        assert.equal((html.match(/<path/g) ?? []).length, 4)
        assert.include(html, 'stroke-width="1.5"')
        assert.include(html, "›")
      }))
  })
})
