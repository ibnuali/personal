import { Command, Component, Mount, Router, UiSchema } from "@effect/ui"
import { Html, HtmlHead } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { BootLine, BootLoader } from "./components/BootLoader.ts"
import { SectionVisibility } from "./components/sectionVisibility.ts"
import { Nav } from "./components/Nav.ts"
import { TrackScroll } from "./components/scrollPosition.ts"
import { ScrollToTop as ScrollToTopButton } from "./components/ScrollToTop.ts"
import { HomePage } from "./pages/HomePage.ts"
import { NotFoundPage } from "./pages/NotFoundPage.ts"
import { BOOT_SEQUENCE } from "./domain/portfolio.ts"
import { AppRoute } from "./routes.ts"
import { homeHead, notFoundHead } from "./seo.ts"

export const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  RequestedThemeChangeNav: {},
  RequestedScrollToTopNav: {},
  ChangedSectionVisibility: { entries: Schema.Array(SectionVisibility) },
  ScrolledPastThreshold: { past: Schema.Boolean },
  ClickedScrollToTop: {},
  CompletedBootStep: {},
  CompletedLoaderExit: {}
})

/** Distance in px after which the scroll-to-top button shows (original useScrollToTop). */
const SCROLL_TOP_THRESHOLD = 400

export const ScrollToTop = Command.make(
  "ScrollToTop",
  { mode: "switch" },
  () => Effect.sync(() => window.scrollTo({ top: 0, behavior: "smooth" })).pipe(Effect.as(Component.noop))
)

/** Waits out one boot line (the original setTimeout per step). */
export const WaitForBootStep = Command.make(
  "WaitForBootStep",
  { args: { delay: Schema.Number }, mode: "switch" },
  ({ delay }) => Effect.sleep(delay).pipe(Effect.as(AppMessage.CompletedBootStep()))
)

/** Matches the loader's CSS exit (opacity + scale, 600ms). */
const LOADER_EXIT_MS = 600
export const WaitForLoaderExit = Command.make(
  "WaitForLoaderExit",
  { mode: "switch" },
  () => Effect.sleep(LOADER_EXIT_MS).pipe(Effect.as(AppMessage.CompletedLoaderExit()))
)

const BootModel = Schema.Struct({
  phase: Schema.Literals(["running", "leaving", "done"]),
  step: Schema.Number,
  lines: Schema.Array(BootLine),
  progress: Schema.Number
})

const percent = (fraction: number) => Math.round(fraction * 100)
const STEPS = BOOT_SEQUENCE.length

export const AppModel = Schema.Struct({
  route: AppRoute,
  isDark: Schema.Boolean,
  revealed: Schema.Array(Schema.String),
  activeSection: Schema.String,
  showScrollTop: Schema.Boolean,
  boot: BootModel
})
export type AppModel = typeof AppModel.Type

export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: AppModel,
  message: AppMessage
}).make({
  init: ($) => {
    const model: AppModel = {
      route: $.props.route,
      isDark: true,
      revealed: [],
      activeSection: "intro",
      showScrollTop: false,
      boot: {
        phase: "running",
        step: 0,
        lines: [{ text: BOOT_SEQUENCE[0].text, status: "loading" }],
        progress: percent(0.5 / STEPS)
      }
    }
    // The boot sequence belongs to the portfolio page only.
    return $.props.route._tag === "Home"
      ? $.set(model).run(WaitForBootStep.make({ delay: BOOT_SEQUENCE[0].delay }))
      : $.set({ ...model, boot: { ...model.boot, phase: "done" } })
  },
  update: ($, message) =>
    AppMessage.match(message, {
      ChangedRoute: ({ route }) => $.evolve({ route }),
      RequestedThemeChangeNav: () => $.evolve({ isDark: (dark) => !dark }),
      RequestedScrollToTopNav: () => $.run(ScrollToTop.make()),
      ClickedScrollToTop: () => $.run(ScrollToTop.make()),
      ScrolledPastThreshold: ({ past }) => $.evolve({ showScrollTop: past }),
      ChangedSectionVisibility: ({ entries }) => {
        const visible = entries.filter((e) => e.visible).map((e) => e.id)
        const last = visible.at(-1)
        return $.evolve({
          revealed: (revealed) => [...revealed, ...visible.filter((id) => !revealed.includes(id))],
          activeSection: (active) => last ?? active
        })
      },
      CompletedBootStep: () => {
        const { step, lines } = $.model.boot
        const done = lines.map((line, i) => (i === step ? { ...line, status: "done" as const } : line))
        const next = BOOT_SEQUENCE[step + 1]
        if (next === undefined) {
          return $.evolve({ boot: { phase: "leaving", step, lines: done, progress: 100 } })
            .run(WaitForLoaderExit.make())
        }
        return $.evolve({
          boot: {
            phase: "running",
            step: step + 1,
            lines: [...done, { text: next.text, status: "loading" }],
            progress: percent((step + 1.5) / STEPS)
          }
        }).run(WaitForBootStep.make({ delay: next.delay }))
      },
      CompletedLoaderExit: () => $.evolve({ boot: (boot) => ({ ...boot, phase: "done" as const }) })
    }),
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route }))
  ],
  head: ({ model }) => [
    HtmlHead.lang("en"),
    HtmlHead.htmlClass([
      ...(model.isDark ? ["dark"] : []),
      ...(model.boot.phase === "done" ? [] : ["loading"])
    ]),
    ...(model.route._tag === "Home" ? homeHead : notFoundHead)
  ],
  view: (h, model) =>
    model.route._tag === "NotFound"
      ? h.div
        .id("app-root")
        .class("dot-grid-bg page-frame min-h-screen flex items-center justify-center")
        .children(NotFoundPage(h))
      : h.div
      .id("app-root")
      .class("dot-grid-bg page-frame min-h-screen relative")
      .onMount(
        TrackScroll({ threshold: SCROLL_TOP_THRESHOLD }).pipe(
          Mount.map((past) => AppMessage.ScrolledPastThreshold({ past }))
        )
      )
      .children(
      model.boot.phase === "done"
        ? null
        : BootLoader(h, {
          lines: model.boot.lines,
          progress: model.boot.progress,
          leaving: model.boot.phase === "leaving"
        }),
      h.div.attr("aria-hidden", model.boot.phase === "done" ? "false" : "true").children(
        Nav(h, {
          props: { activeSection: model.activeSection },
          onEmit: {
            RequestedThemeChange: () => AppMessage.RequestedThemeChangeNav(),
            RequestedScrollToTop: () => AppMessage.RequestedScrollToTopNav()
          }
        }),
        HomePage(h, {
          revealed: model.revealed,
          onSectionVisibility: (entries) => AppMessage.ChangedSectionVisibility({ entries })
        }),
        ScrollToTopButton(h, { show: model.showScrollTop, onClick: AppMessage.ClickedScrollToTop() })
      )
    )
})
