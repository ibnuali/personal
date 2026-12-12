// @vitest-environment happy-dom
import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { HtmlScene } from "@effect/ui/html/testing"
import { Locator } from "@effect/ui/testing"
import { describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Content } from "./Content.ts"
import { SectionVisibility, TrackSections } from "./sectionVisibility.ts"

const HarnessMessage = UiSchema.TaggedEnum({
  ChangedSectionVisibility: { entries: Schema.Array(SectionVisibility) }
})

const Harness = Html.component({
  name: "Harness",
  props: Schema.Struct({ revealed: Schema.Array(Schema.String) }),
  model: Schema.Array(Schema.String),
  message: HarnessMessage
}).make({
  init: ($) => $.props.revealed,
  update: ($) => $.model,
  view: (h, revealed) =>
    Content(h, {
      revealed,
      onSectionVisibility: (entries) => HarnessMessage.ChangedSectionVisibility({ entries })
    })
})

const section = (id: string) => Locator.attr("id", id)
const revealedSection = (id: string) => Locator.and(section(id), Locator.className("revealed"))

describe("Content", () => {
  it.effect("renders the four sections with their headings", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { revealed: [] })
      s.expectMount(TrackSections())
      for (const id of ["intro", "work", "projects", "connect"]) {
        s.expect(section(id)).toExist()
      }
      s.expect(Locator.and(Locator.tag("h2"), Locator.text("Experience"))).toExist()
      s.expect(Locator.and(Locator.tag("h2"), Locator.text("Projects"))).toExist()
      s.expect(Locator.and(Locator.tag("h2"), Locator.text("Connect"))).toExist()
      s.expect(Locator.text("Built with Effect UI")).toExist()
    }))

  it.effect("marks only revealed sections", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { revealed: ["work"] })
      s.expectMount(TrackSections())
      s.expect(revealedSection("work")).toExist()
      s.expect(revealedSection("projects")).toBeAbsent()
    }))

  it.effect("reports what the observer sees", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Harness, { revealed: [] })
      s.expectMount(TrackSections())
        .mounted(TrackSections, [{ id: "work", visible: true }])
    }))
})

