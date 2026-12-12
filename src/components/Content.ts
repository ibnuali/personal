import { Mount } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { EXPERIENCE, PROJECTS, SKILLS, SOCIALS } from "../domain/portfolio.ts"
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  XIcon
} from "./icons.ts"
import { type SectionVisibility, TrackSections } from "./sectionVisibility.ts"

const SOCIAL_ICONS = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  X: XIcon,
  Instagram: InstagramIcon
} as const

/** Plays once on load (the original `animate`): fade + offset, then a delay. */
const enter = (delayMs: number, from: "up" | "up-lg" | "up-sm" | "left" | "scale") =>
  ({ class: `enter enter-${from}`, style: `--enter-delay: ${delayMs}ms` })

/** Plays once when its section is first seen (the original `whileInView`). */
const reveal = (index: number) => ({ class: "reveal", style: `--reveal-delay: ${index * 60}ms` })

const TechBadges = <M>(h: Html.H<M>, tech: ReadonlyArray<string>, className: string) =>
  h.div.class(className).children(...tech.map((t) => h.span.class("tech-badge").children(t)))

const sectionClass = (id: string, revealed: ReadonlyArray<string>) =>
  `py-20 sm:py-28 section-divider${revealed.includes(id) ? " revealed" : ""}`

const SectionHeading = <M>(h: Html.H<M>, title: string, count?: number) => {
  const r = reveal(0)
  return h.div.class(`flex items-baseline gap-3 ${r.class}`).attr("style", r.style).children(
    h.h2.class("section-header").children(title),
    ...(count === undefined ? [] : [h.span.class("section-count").children(`(${count})`)])
  )
}

const Hero = <M>(h: Html.H<M>) => {
  const wrap = enter(0, "up-lg")
  const label = enter(100, "left")
  const title = enter(150, "up")
  const lead = enter(200, "up-sm")
  const facts = enter(250, "up-sm")
  const stack = enter(300, "up-sm")
  return h.header.id("intro").attr("data-spy", "").class("min-h-screen flex items-center pt-16").children(
    h.div.class(`w-full space-y-10 ${wrap.class}`).attr("style", wrap.style).children(
      h.div.class("space-y-5").children(
        h.div.class(`intro-label ${label.class}`).attr("style", label.style).children("Software Engineer"),
        h.h1
          .class(`text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.1] ${title.class}`)
          .attr("style", title.style)
          .children("Ibnu Ali", h.br, h.span.class("text-muted-foreground").children("Mukhtarom")),
        h.p
          .class(`text-lg text-muted-foreground leading-relaxed max-w-lg ${lead.class}`)
          .attr("style", lead.style)
          .children(
            "Building scalable systems at the crossroads of ",
            h.span.class("text-foreground font-medium").children("innovation"),
            ", ",
            h.span.class("text-foreground font-medium").children("performance"),
            ", and ",
            h.span.class("text-foreground font-medium").children("user impact"),
            "."
          )
      ),
      h.div.class(`grid sm:grid-cols-2 gap-8 ${facts.class}`).attr("style", facts.style).children(
        h.div.class("space-y-4").children(
          h.div.class("flex items-center gap-2.5").children(
            h.div.class("status-dot"),
            h.span.class("text-sm text-muted-foreground font-mono").children("Available for work")
          ),
          h.div.class("flex items-center gap-2.5 text-sm text-muted-foreground").children(
            MapPinIcon(h),
            h.span("Indonesia")
          ),
          h.div.class("flex items-center gap-2.5 text-sm text-muted-foreground").children(
            MailIcon(h),
            h.a
              .attr("href", "mailto:mail@ibnua.li")
              .class("hover:text-foreground transition-colors duration-300")
              .children("mail@ibnua.li")
          )
        ),
        h.div.class("space-y-3").children(
          h.div.class("intro-label text-xs").children("Currently"),
          h.div(
            h.div.class("text-foreground font-medium").children("Software Engineer"),
            h.div.class("text-sm text-muted-foreground").children("@ Len Inovasi Teknologi")
          )
        )
      ),
      h.div.class(`space-y-3 ${stack.class}`).attr("style", stack.style).children(
        h.div.class("intro-label text-xs").children("Tech Stack"),
        h.div.class("flex flex-wrap gap-2").children(
          ...SKILLS.map((skill, i) => {
            const badge = enter(350 + i * 40, "scale")
            return h.span.class(`tech-badge ${badge.class}`).attr("style", badge.style).children(skill)
          })
        )
      )
    )
  )
}

const Experience = <M>(h: Html.H<M>, revealed: ReadonlyArray<string>) =>
  h.section.id("work").attr("data-spy", "").class(sectionClass("work", revealed)).children(
    h.div.class("space-y-8").children(
      SectionHeading(h, "Experience", EXPERIENCE.length),
      h.div(
        ...EXPERIENCE.map((job, index) => {
          const r = reveal(index + 1)
          return h.div.class(`experience-card ${r.class}`).attr("style", r.style).children(
            h.div.class("grid sm:grid-cols-12 gap-4").children(
              h.div.class("sm:col-span-3").children(
                h.div.class("date-range font-mono text-xs text-muted-foreground").children(job.year)
              ),
              h.div.class("sm:col-span-9 space-y-3").children(
                h.div(
                  h.div.class("font-semibold text-foreground").children(job.company),
                  h.div.class("font-mono text-sm text-muted-foreground").children(job.role)
                ),
                h.p.class("text-sm text-muted-foreground leading-relaxed").children(job.description),
                TechBadges(h, job.tech, "flex flex-wrap gap-1.5 pt-1")
              )
            )
          )
        })
      )
    )
  )

const Projects = <M>(h: Html.H<M>, revealed: ReadonlyArray<string>) =>
  h.section.id("projects").attr("data-spy", "").class(sectionClass("projects", revealed)).children(
    h.div.class("space-y-8").children(
      SectionHeading(h, "Projects", PROJECTS.length),
      h.div.class("grid gap-6 sm:grid-cols-2").children(
        ...PROJECTS.map((project, index) => {
          const r = reveal(index)
          return h.a
            .attrs({ href: project.url, target: "_blank", rel: "noopener noreferrer", style: r.style })
            .class(`project-card group block ${r.class}`)
            .children(
              h.div.class("relative z-1 space-y-4").children(
                h.div.class("flex items-center justify-between").children(
                  h.h3
                    .class("text-lg font-semibold group-hover:text-muted-foreground transition-colors duration-300")
                    .children(project.title),
                  h.span.class("project-arrow w-4 h-4 text-muted-foreground").children(
                    ExternalLinkIcon(h, "w-4 h-4")
                  )
                ),
                h.p.class("text-sm text-muted-foreground leading-relaxed").children(project.description),
                TechBadges(h, project.tech, "flex flex-wrap gap-1.5")
              )
            )
        })
      )
    )
  )

const Connect = <M>(h: Html.H<M>, revealed: ReadonlyArray<string>) => {
  const intro = reveal(1)
  const social = reveal(2)
  return h.section.id("connect").attr("data-spy", "").class(sectionClass("connect", revealed)).children(
    h.div.class("space-y-8").children(
      SectionHeading(h, "Connect"),
      h.div.class("grid sm:grid-cols-2 gap-8").children(
        h.div.class(`space-y-6 ${intro.class}`).attr("style", intro.style).children(
          h.p.class("text-muted-foreground leading-relaxed").children(
            "Always interested in new opportunities, collaborations, and conversations about technology and design."
          ),
          h.a
            .attr("href", "mailto:mail@ibnua.li")
            .class(
              "group inline-flex items-center gap-2.5 text-foreground hover:text-muted-foreground transition-colors duration-300"
            )
            .children(
              h.span.class("font-medium").children("Send an email"),
              h.span.class("email-arrow w-4 h-4").children(ArrowRightIcon(h, "w-4 h-4"))
            )
        ),
        h.div.class(`space-y-3 ${social.class}`).attr("style", social.style).children(
          h.div.class("intro-label text-xs").children("Social"),
          h.div.class("grid grid-cols-1 gap-2").children(
            ...SOCIALS.map((item, i) => {
              const r = reveal(i + 2)
              return h.div.class(r.class).attr("style", r.style).children(
                h.a
                  .attrs({ href: item.url, target: "_blank", rel: "noopener noreferrer" })
                  .class("social-card group")
                  .children(
                    h.span
                      .class("text-muted-foreground group-hover:text-foreground transition-colors duration-300")
                      .children(SOCIAL_ICONS[item.name](h, "w-5 h-5")),
                    h.div.class("flex-1 min-w-0").children(
                      h.div.class("text-sm font-medium text-foreground").children(item.name),
                      h.div.class("text-xs text-muted-foreground font-mono truncate").children(item.handle)
                    ),
                    ExternalLinkIcon(
                      h,
                      "w-4 h-4 text-muted-foreground transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300 shrink-0"
                    )
                  )
              )
            })
          )
        )
      )
    )
  )
}

const Footer = <M>(h: Html.H<M>) =>
  h.footer.class("footer-section").children(
    h.div.class("flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4").children(
      h.div.class("footer-text").children(`© ${new Date().getFullYear()} Ibnu Ali Mukhtarom`),
      h.div.class("footer-text").children("Built with Effect UI")
    )
  )

/**
 * The page's sections. The wrapper observes them and reports what scrolls
 * into or out of view through `onSectionVisibility`.
 */
export const Content = <M>(h: Html.H<M>, options: {
  readonly revealed: ReadonlyArray<string>
  readonly onSectionVisibility: (entries: ReadonlyArray<SectionVisibility>) => M
}) =>
  h.div
    .onMount(TrackSections().pipe(Mount.map(options.onSectionVisibility)))
    .children(
      Hero(h),
      Experience(h, options.revealed),
      Projects(h, options.revealed),
      Connect(h, options.revealed),
      Footer(h)
    )
