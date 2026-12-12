import { Router } from "@effect/ui"
import { TestHost } from "@effect/ui/testing"
import { Layer } from "effect"
import { AppRoute } from "./routes.ts"

export const appTestLayer = (url = "/") =>
  Router.memory({ routes: AppRoute, url }).pipe(Layer.provideMerge(TestHost.layer()))
