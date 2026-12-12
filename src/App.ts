import { Router, UiSchema } from "@effect/ui"
import { Html, HtmlHead } from "@effect/ui/html"
import { Schema } from "effect"
import { SectionVisibility } from "./components/sectionVisibility.ts"
import { HomePage } from "./pages/HomePage.ts"
import { AppRoute } from "./routes.ts"
import { homeHead } from "./seo.ts"

export const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  ClickedThemeToggle: {},
  ChangedSectionVisibility: { entries: Schema.Array(SectionVisibility) }
})

export const AppModel = Schema.Struct({
  route: AppRoute,
  isDark: Schema.Boolean,
  revealed: Schema.Array(Schema.String),
  activeSection: Schema.String
})
export type AppModel = typeof AppModel.Type

export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: AppModel,
  message: AppMessage
}).make({
  init: ($) => ({ route: $.props.route, isDark: true, revealed: [], activeSection: "intro" }),
  update: ($, message) =>
    AppMessage.match(message, {
      ChangedRoute: ({ route }) => $.evolve({ route }),
      ClickedThemeToggle: () => $.evolve({ isDark: (dark) => !dark }),
      ChangedSectionVisibility: ({ entries }) => {
        const visible = entries.filter((e) => e.visible).map((e) => e.id)
        const last = visible.at(-1)
        return $.evolve({
          revealed: (revealed) => [...revealed, ...visible.filter((id) => !revealed.includes(id))],
          activeSection: (active) => last ?? active
        })
      }
    }),
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route }))
  ],
  head: ({ model }) => [
    HtmlHead.lang("en"),
    HtmlHead.htmlClass(model.isDark ? ["dark"] : []),
    ...(model.route._tag === "Home" ? homeHead : [])
  ],
  view: (h, model) =>
    h.div.id("app-root").class("dot-grid-bg page-frame min-h-screen relative").children(
      HomePage(h, {
        revealed: model.revealed,
        onSectionVisibility: (entries) => AppMessage.ChangedSectionVisibility({ entries })
      })
    )
})
