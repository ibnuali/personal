import type { Html } from "@effect/ui/html"
import { ArrowUpIcon } from "./icons.ts"

/** Always rendered so CSS can animate it in and out. */
export const ScrollToTop = <M>(h: Html.H<M>, options: { readonly show: boolean; readonly onClick: M }) => {
  const button = h.button
    .on("click", options.onClick)
    .class(options.show ? "scroll-top-btn visible" : "scroll-top-btn")
    .attr("aria-label", "Scroll to top")
  return options.show
    ? button.children(ArrowUpIcon(h, "w-4 h-4 text-muted-foreground"))
    : button.attrs({ "aria-hidden": "true", tabindex: "-1" }).children(
      ArrowUpIcon(h, "w-4 h-4 text-muted-foreground")
    )
}
