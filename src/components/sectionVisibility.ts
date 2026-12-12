import { Mount } from "@effect/ui"
import { Effect, Queue, Schema, Stream } from "effect"

export const SectionVisibility = Schema.Struct({ id: Schema.String, visible: Schema.Boolean })
export type SectionVisibility = typeof SectionVisibility.Type

/** Values from the original useScrollSpy. */
const observerOptions: IntersectionObserverInit = {
  threshold: 0.2,
  rootMargin: "0px 0px -20% 0px"
}

/**
 * Observes every `[data-spy]` element under the node and reports which of
 * them entered or left the viewport.
 */
export const TrackSections = Mount.makeStream(
  "TrackSections",
  {},
  (node: HTMLElement) =>
    Stream.callback<ReadonlyArray<SectionVisibility>>(Effect.fnUntraced(function*(queue) {
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new IntersectionObserver((entries) => {
            Queue.offerUnsafe(
              queue,
              entries.map((entry) => ({ id: entry.target.id, visible: entry.isIntersecting }))
            )
          }, observerOptions)
          node.querySelectorAll("[data-spy]").forEach((el) => observer.observe(el))
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect())
      )
    }))
)
