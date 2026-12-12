import type { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { CheckIcon, ChevronRightIcon } from "./icons.ts"

export const BootLine = Schema.Struct({
  text: Schema.String,
  status: Schema.Literals(["loading", "done"])
})
export type BootLine = typeof BootLine.Type

/** The terminal-style boot screen. Animations live in globals.css. */
export const BootLoader = <M>(h: Html.H<M>, options: {
  readonly lines: ReadonlyArray<BootLine>
  readonly progress: number
  readonly leaving: boolean
}) =>
  h.div.class(options.leaving ? "loader-screen leaving" : "loader-screen").attr("aria-hidden", "true").children(
    h.div.class("loader-glow"),
    h.div.class("loader-terminal").children(
      ...options.lines.map((line, i) =>
        h.div
          .key(String(i))
          .class(line.status === "done" ? "loader-line success" : "loader-line")
          .children(
            line.status === "done" ? CheckIcon(h) : ChevronRightIcon(h),
            h.span(line.text),
            line.status === "done"
              ? h.span.class("status ml-auto").children("done")
              : h.span.class("loader-cursor")
          )
      )
    ),
    h.div.class("loader-progress-container").children(
      h.div.class("loader-progress-bar").children(
        h.div.class("loader-progress-fill").style({ width: `${options.progress}%` })
      ),
      h.div.class("loader-percentage").children(`${options.progress}%`)
    )
  )
