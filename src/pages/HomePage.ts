import type { Html } from "@effect/ui/html"
import { Content } from "../components/Content.ts"
import type { SectionVisibility } from "../components/sectionVisibility.ts"

export const HomePage = <M>(h: Html.H<M>, options: {
  readonly revealed: ReadonlyArray<string>
  readonly onSectionVisibility: (entries: ReadonlyArray<SectionVisibility>) => M
}) =>
  h.main.class("max-w-4xl mx-auto px-6 relative z-1").children(Content(h, options))
