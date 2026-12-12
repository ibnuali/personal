// @vitest-environment happy-dom
import { Router } from "@effect/ui"
import { ssr } from "@effect/ui/html/testing"
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { App } from "./App.ts"
import { AppRoute } from "./routes.ts"
import { appTestLayer } from "./testing.ts"

describe("App", () => {
  it.layer(appTestLayer(), { buildPerTest: true })("ssr /", (it) => {
  it.effect("server-renders the home route", () =>
    Effect.gen(function*() {
      const result = yield* ssr(App, Router.props(AppRoute))
      assert.include(result.html, 'id="app-root"')
    }))
})
})
