// @vitest-environment happy-dom
import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { HtmlLocator, HtmlScene } from "@effect/ui/html/testing"
import { Locator } from "@effect/ui/testing"
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { ScrollToTop } from "./ScrollToTop.ts"

const HarnessMessage = UiSchema.TaggedEnum({ ClickedScrollToTop: {} })

const Harness = Html.component({
  name: "Harness",
  props: Schema.Struct({ show: Schema.Boolean }),
  model: Schema.Boolean,
  message: HarnessMessage
}).make({
  init: ($) => $.props.show,
  update: ($) => $.model,
  view: (h, show) => ScrollToTop(h, { show, onClick: HarnessMessage.ClickedScrollToTop() })
})

const button = Locator.className("scroll-top-btn")

describe("ScrollToTop", () => {
  it.effect("is hidden from everyone until the page is scrolled", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { show: false })
      s.expect(Locator.and(button, Locator.className("visible"))).toBeAbsent()
        .expect(button).toHaveAttribute("aria-hidden", "true")
        .expect(button).toHaveAttribute("tabindex", "-1")
    }))

  it.effect("shows a labelled button once scrolled", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { show: true })
      s.expect(Locator.and(button, Locator.className("visible"))).toExist()
        .expect(HtmlLocator.role("button", { name: "Scroll to top" })).toExist()
        .expect(button).toHaveAttribute("aria-hidden", false)
    }))
})
