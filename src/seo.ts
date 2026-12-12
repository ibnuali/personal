import { Head } from "@effect/ui"
import { HtmlHead } from "@effect/ui/html"

export const SITE_URL = "https://ibnua.li"
export const SITE_NAME = "Ibnu Ali Mukhtarom"

const TITLE = "Ibnu Ali Mukhtarom — Software Engineer"
const DESCRIPTION =
  "Software Engineer from Indonesia specializing in React, TypeScript, and Node.js. Building scalable systems at the crossroads of innovation, performance, and user impact."
const KEYWORDS = [
  "Ibnu Ali Mukhtarom",
  "Software Engineer",
  "Full Stack Developer",
  "React",
  "TypeScript",
  "Next.js",
  "Node.js",
  "Python",
  "PostgreSQL",
  "Web Development",
  "Indonesia"
]

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ibnu Ali Mukhtarom",
  url: SITE_URL,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "Len Inovasi Teknologi" },
  address: { "@type": "PostalAddress", addressCountry: "ID", addressLocality: "Indonesia" },
  sameAs: [
    "https://github.com/ibnuali",
    "https://www.linkedin.com/in/ibnuali/",
    "https://x.com/iibnuali",
    "https://www.instagram.com/ibnualii/"
  ],
  knowsAbout: ["React", "TypeScript", "Next.js", "Node.js", "Python", "PostgreSQL", "Docker", "WebSocket", "WebRTC"]
} as const

/** Ported from the Next.js `metadata` export and `JsonLd` in app/layout.tsx. */
export const homeHead = [
  Head.title(TITLE),
  HtmlHead.meta({ name: "description", content: DESCRIPTION }),
  HtmlHead.meta({ name: "keywords", content: KEYWORDS.join(", ") }),
  HtmlHead.meta({ name: "author", content: SITE_NAME }),
  HtmlHead.meta({ name: "creator", content: SITE_NAME }),
  HtmlHead.meta({ name: "robots", content: "index, follow" }),
  HtmlHead.meta({
    name: "googlebot",
    content: "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
  }),
  HtmlHead.link({ rel: "canonical", href: SITE_URL }),
  HtmlHead.link({ rel: "author", href: SITE_URL }),
  HtmlHead.meta({ property: "og:type", content: "website" }),
  HtmlHead.meta({ property: "og:locale", content: "en_US" }),
  HtmlHead.meta({ property: "og:url", content: SITE_URL }),
  HtmlHead.meta({ property: "og:site_name", content: SITE_NAME }),
  HtmlHead.meta({ property: "og:title", content: TITLE }),
  HtmlHead.meta({ property: "og:description", content: DESCRIPTION }),
  HtmlHead.meta({ name: "twitter:card", content: "summary_large_image" }),
  HtmlHead.meta({ name: "twitter:title", content: TITLE }),
  HtmlHead.meta({
    name: "twitter:description",
    content: "Software Engineer from Indonesia specializing in React, TypeScript, and Node.js."
  }),
  HtmlHead.meta({ name: "twitter:creator", content: "@iibnuali" }),
  HtmlHead.jsonLd(personSchema)
]

export const notFoundHead = [
  Head.title(`404 | ${SITE_NAME}`),
  HtmlHead.meta({ name: "robots", content: "noindex" })
]
