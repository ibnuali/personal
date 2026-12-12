// @vitest-environment happy-dom
import { Component } from "@effect/ui"
import { HtmlLocator, HtmlScene } from "@effect/ui/html/testing"
import { Locator } from "@effect/ui/testing"
import { describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { MeasureActiveLink, Nav, NavEvents, ScrollToSection } from "./Nav.ts"

const link = (id: string) => Locator.attr("data-section", id)
const activeLink = (id: string) => Locator.and(link(id), Locator.className("active"))

describe("Nav", () => {
  it.effect("shows the four links with only the active one marked", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Nav, { activeSection: "work" })
      s.expectMount(MeasureActiveLink({ activeSection: "work" }))
        .expect(Locator.className("nav-link")).toHaveCount(4)
        .expect(link("intro")).toHaveText("Overview")
        .expect(link("work")).toHaveText("Experience")
        .expect(link("projects")).toHaveText("Projects")
        .expect(link("connect")).toHaveText("Contact")
        .expect(activeLink("work")).toExist()
        .expect(Locator.className("active")).toHaveCount(1)
    }))

  it.effect("scrolls to a section when its link is clicked", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Nav, { activeSection: "intro" })
      s.expectMount(MeasureActiveLink({ activeSection: "intro" }))
        .click(link("projects"))
        .expectExact(ScrollToSection)
        .resolve(ScrollToSection, Component.noop)
    }))

  it.effect("asks the parent to toggle the theme and to scroll to top", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Nav, { activeSection: "intro" })
      s.expectMount(MeasureActiveLink({ activeSection: "intro" }))
        .click(HtmlLocator.role("button", { name: "Toggle theme" }))
        .emitted(NavEvents.RequestedThemeChange())
        .click(HtmlLocator.role("button", { name: "IA" }))
        .emitted(NavEvents.RequestedScrollToTop())
    }))

  it.effect("slides the indicator under the measured active link", () =>
    Effect.gen(function*() {
      const s = yield* HtmlScene.make(Nav, { activeSection: "work" })
      s.expectMount(MeasureActiveLink({ activeSection: "work" }))
        .mounted(MeasureActiveLink, { left: 40, width: 60 })
        .expect(Locator.className("nav-indicator")).toHaveAttribute("style", /left:\s*40px;\s*width:\s*60px/)
    }))
})
