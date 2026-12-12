import { Mount } from "@effect/ui"
import { Effect, Queue, Schema, Stream } from "effect"

/**
 * Reports whether the window is scrolled past `threshold`: once on start,
 * then each time the answer changes.
 */
export const TrackScroll = Mount.makeStream(
  "TrackScroll",
  { args: { threshold: Schema.Number } },
  (_node: HTMLElement, { threshold }) =>
    Stream.callback<boolean>(Effect.fnUntraced(function*(queue) {
      let last: boolean | undefined
      const check = () => {
        const past = window.scrollY > threshold
        if (past !== last) {
          last = past
          Queue.offerUnsafe(queue, past)
        }
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          window.addEventListener("scroll", check, { passive: true })
          check()
        }),
        () => Effect.sync(() => window.removeEventListener("scroll", check))
      )
    }))
)
