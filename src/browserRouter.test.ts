// @vitest-environment happy-dom
import { assert, describe, it } from "@effect/vitest"
import { Effect, Layer } from "effect"
import { appRouterLayer } from "./browserRouter.ts"

describe("appRouterLayer", () => {
  it.effect("leaves the browser's scroll restoration alone, so reload keeps the position", () =>
    Effect.gen(function*() {
      history.scrollRestoration = "auto"
      yield* Layer.build(appRouterLayer)
      assert.strictEqual(history.scrollRestoration, "auto")
    }).pipe(Effect.scoped))
})
