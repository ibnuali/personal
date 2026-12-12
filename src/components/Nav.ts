import { Command, Component, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { NAV_SECTIONS } from "../domain/portfolio.ts"
import { MoonIcon, SunIcon } from "./icons.ts"

export const NavProps = Schema.Struct({ activeSection: Schema.String })

export const NavMessage = UiSchema.TaggedEnum({
  ClickedHome: {},
  ClickedSectionLink: { id: Schema.String },
  ClickedThemeToggle: {},
  CompletedMeasureActiveLink: { left: Schema.Number, width: Schema.Number }
})

export const NavEvents = UiSchema.TaggedEnum({
  RequestedThemeChange: {},
  RequestedScrollToTop: {}
})

export const NavModel = Schema.Struct({
  indicator: Schema.Struct({ left: Schema.Number, width: Schema.Number })
})

export const ScrollToSection = Command.make(
  "ScrollToSection",
  { args: { id: Schema.String }, mode: "switch" },
  ({ id }) =>
    Effect.sync(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })).pipe(
      Effect.as(Component.noop)
    )
)

const measure = (container: HTMLElement, activeSection: string): { left: number; width: number } => {
  const active = container.querySelector(`[data-section="${activeSection}"]`)
  if (active === null) return { left: 0, width: 0 }
  const box = container.getBoundingClientRect()
  const rect = active.getBoundingClientRect()
  return { left: rect.left - box.left, width: rect.width }
}

/**
 * Measures the active link inside the links container: when the active
 * section changes, on window resize, and once web fonts finish loading.
 */
export const MeasureActiveLink = Mount.makeStream(
  "MeasureActiveLink",
  { args: { activeSection: Schema.String } },
  (node: HTMLElement, _args, changes) => {
    const resized = Stream.callback<void>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const onResize = () => {
            Queue.offerUnsafe(queue, undefined)
          }
          window.addEventListener("resize", onResize, { passive: true })
          void document.fonts?.ready.then(onResize)
          return onResize
        }),
        (onResize) => Effect.sync(() => window.removeEventListener("resize", onResize))
      )
    )
    return changes.pipe(
      Stream.map(({ activeSection }) => activeSection),
      Stream.switchMap((activeSection) =>
        Stream.concat(Stream.make(undefined), resized).pipe(Stream.as(activeSection))
      ),
      Stream.map((activeSection) => measure(node, activeSection))
    )
  }
)

export const Nav = Html.component({
  name: "Nav",
  props: NavProps,
  model: NavModel,
  message: NavMessage,
  events: NavEvents
}).make({
  init: () => ({ indicator: { left: 0, width: 0 } }),
  update: ($, message) =>
    NavMessage.match(message, {
      ClickedHome: () => $.emit(NavEvents.RequestedScrollToTop()),
      ClickedSectionLink: ({ id }) => $.run(ScrollToSection.make({ id })),
      ClickedThemeToggle: () => $.emit(NavEvents.RequestedThemeChange()),
      CompletedMeasureActiveLink: (indicator) => $.evolve({ indicator })
    }),
  view: (h, model) =>
    h.nav.class("sticky-nav").children(
      h.div.class("sticky-nav-inner").children(
        h.div.class("flex items-center gap-6").children(
          h.button
            .on("click", NavMessage.ClickedHome())
            .class("font-semibold text-foreground tracking-tight text-lg hover:opacity-70 transition-opacity")
            .children("IA"),
          h.div
            .class("hidden sm:flex items-center gap-5 relative")
            .onMount(
              MeasureActiveLink({ activeSection: h.props.activeSection }).pipe(
                Mount.map((box) => NavMessage.CompletedMeasureActiveLink(box))
              )
            )
            .children(
              ...NAV_SECTIONS.map((section) =>
                h.button
                  .key(section.id)
                  .attr("data-section", section.id)
                  .on("click", NavMessage.ClickedSectionLink({ id: section.id }))
                  .class(h.props.activeSection === section.id ? "nav-link active" : "nav-link")
                  .children(section.label)
              ),
              h.div
                .class("nav-indicator absolute bottom-[-2px] h-[1px] bg-foreground")
                .attr("aria-hidden", "true")
                .style({ left: `${model.indicator.left}px`, width: `${model.indicator.width}px` })
            )
        ),
        h.div.class("flex items-center gap-3").children(
          h.button
            .on("click", NavMessage.ClickedThemeToggle())
            .class("theme-toggle")
            .attr("aria-label", "Toggle theme")
            .children(
              h.span.class("theme-icon theme-icon-sun").children(SunIcon(h)),
              h.span.class("theme-icon theme-icon-moon").children(MoonIcon(h))
            )
        )
      )
    )
})
