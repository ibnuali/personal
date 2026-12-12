import { BrowserRouter } from "@effect/ui/html"
import { AppRoute } from "./routes.ts"

/**
 * `scroll: false` keeps the browser's own scroll restoration, so a reload
 * stays where the visitor was. The only in-app navigation is 404 → home.
 */
export const appRouterLayer = BrowserRouter.layer({
  routes: AppRoute,
  base: import.meta.env.BASE_URL,
  scroll: false
})
