// @vitest-environment happy-dom
import { Html } from "@effect/ui/html"
import { HtmlScene } from "@effect/ui/html/testing"
import { Locator } from "@effect/ui/testing"
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { BootLine, BootLoader } from "./BootLoader.ts"

const Harness = Html.component({
  name: "Harness",
  props: Schema.Struct({ lines: Schema.Array(BootLine), progress: Schema.Number, leaving: Schema.Boolean }),
  model: Schema.Struct({ lines: Schema.Array(BootLine), progress: Schema.Number, leaving: Schema.Boolean }),
  message: Schema.Never
}).make({
  init: ($) => $.props,
  update: ($) => $.model,
  view: (h, model) => BootLoader(h, model)
})

const lines = [
  { text: "booting system", status: "done" as const },
  { text: "loading modules", status: "loading" as const }
]

describe("BootLoader", () => {
  it.effect("shows done and loading lines with the progress", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { lines, progress: 50, leaving: false })
      s.expect(Locator.className("loader-line")).toHaveCount(2)
        .expect(Locator.and(Locator.className("loader-line"), Locator.className("success"))).toHaveCount(1)
        .expect(Locator.className("status")).toHaveText("done")
        .expect(Locator.className("loader-cursor")).toHaveCount(1)
        .expect(Locator.className("loader-percentage")).toHaveText("50%")
        .expect(Locator.className("loader-progress-fill")).toHaveStyle({ width: "50%" })
        .expect(Locator.className("leaving")).toBeAbsent()
    }))

  it.effect("adds the leaving class while it exits", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { lines, progress: 100, leaving: true })
      s.expect(Locator.and(Locator.className("loader-screen"), Locator.className("leaving"))).toExist()
    }))
})
