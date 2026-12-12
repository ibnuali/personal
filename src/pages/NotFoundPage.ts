import type { Html } from "@effect/ui/html"
import { AppRoute } from "../routes.ts"

/** Ported from app/not-found.tsx. */
export const NotFoundPage = <M>(h: Html.H<M>) =>
  h.div.class("text-center space-y-6 px-6").children(
    h.h1.class("text-7xl font-semibold tracking-tight text-foreground").children("404"),
    h.p.class("text-lg text-muted-foreground max-w-md mx-auto").children(
      "The page you're looking for doesn't exist."
    ),
    h.a
      .attr("href", AppRoute.Home.href())
      .class(
        "inline-flex items-center gap-2 text-foreground font-medium hover:text-muted-foreground transition-colors duration-300"
      )
      .children(
        h.svg
          .class("w-4 h-4")
          .attrs({ fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": "true" })
          .children(
            h.path.attrs({
              "stroke-linecap": "round",
              "stroke-linejoin": "round",
              "stroke-width": "2",
              d: "M10 19l-7-7m0 0l7-7m-7 7h18"
            })
          ),
        "Back to home"
      )
  )
