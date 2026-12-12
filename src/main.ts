import { Router } from "@effect/ui"
import { HtmlHydrate } from "@effect/ui/html"
import { Effect } from "effect"
import { App } from "./App.ts"
import { appRouterLayer } from "./browserRouter.ts"
import { AppRoute } from "./routes.ts"

declare global {
  interface Window {
    /** Read by the inline fallback in index.html. */
    __appStarted?: boolean
  }
}
window.__appStarted = true

const hydrate = Effect.gen(function*() {
  const state = JSON.parse(document.getElementById("state")!.textContent!)
  const root = yield* HtmlHydrate.hydrateEffect(
    App,
    Router.props(AppRoute),
    document.getElementById("app")!,
    state
  )
  yield* root.adopted
  return yield* Effect.never
}).pipe(
  Effect.scoped,
  Effect.provide(appRouterLayer)
)

Effect.runFork(hydrate)
