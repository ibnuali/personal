import Link from "next/link";
import { motion } from "motion/react";
import { EXPERIENCE, PROJECTS, SKILLS, SOCIALS } from "./data";
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  XIcon,
} from "./icons";
import type { MutableRefObject } from "react";

const SOCIAL_ICONS = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  X: XIcon,
  Instagram: InstagramIcon,
} as const;

/* §4: Spring defaults — critically damped, no overshoot */
const spring = { type: "spring" as const, bounce: 0, duration: 0.5 };
const springFast = { type: "spring" as const, bounce: 0, duration: 0.35 };

/* §4: Stagger children with springs instead of CSS animation-delay */
function stagger(index: number) {
  return {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-10%" },
    transition: { ...spring, delay: index * 0.06 },
  };
}

interface ContentProps {
  sectionsRef: MutableRefObject<(HTMLElement | null)[]>;
}

export default function Content({ sectionsRef }: ContentProps) {
  return (
    <>
      {/* ── Hero ── */}
      <header
        id="intro"
        ref={(el) => {
          sectionsRef.current[0] = el;
        }}
        className="min-h-screen flex items-center pt-16"
      >
        <motion.div
          className="w-full space-y-10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
        >
          <div className="space-y-5">
            <motion.div
              className="intro-label"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...spring, delay: 0.1 }}
            >
              Software Engineer
            </motion.div>
            <motion.h1
              className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.1]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: 0.15 }}
            >
              Ibnu Ali
              <br />
              <span className="text-muted-foreground">Mukhtarom</span>
            </motion.h1>
            <motion.p
              className="text-lg text-muted-foreground leading-relaxed max-w-lg"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...spring, delay: 0.2 }}
            >
              Building scalable systems at the crossroads of{" "}
              <span className="text-foreground font-medium">innovation</span>,{" "}
              <span className="text-foreground font-medium">performance</span>,
              and{" "}
              <span className="text-foreground font-medium">user impact</span>.
            </motion.p>
          </div>

          <motion.div
            className="grid sm:grid-cols-2 gap-8"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.25 }}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="status-dot" />
                <span className="text-sm text-muted-foreground font-mono">
                  Available for work
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <MapPinIcon />
                <span>Indonesia</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <MailIcon />
                <Link
                  href="mailto:mail@ibnua.li"
                  className="hover:text-foreground transition-colors duration-300"
                >
                  mail@ibnua.li
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <div className="intro-label text-xs">Currently</div>
              <div>
                <div className="text-foreground font-medium">
                  Software Engineer
                </div>
                <div className="text-sm text-muted-foreground">
                  @ Len Inovasi Teknologi
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="space-y-3"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.3 }}
          >
            <div className="intro-label text-xs">Tech Stack</div>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((skill, i) => (
                <motion.span
                  key={skill}
                  className="tech-badge"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ ...springFast, delay: 0.35 + i * 0.04 }}
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </header>

      {/* ── Experience ── */}
      <section
        id="work"
        ref={(el) => {
          sectionsRef.current[1] = el;
        }}
        className="py-20 sm:py-28 section-divider"
      >
        <div className="space-y-8">
          <motion.div
            className="flex items-baseline gap-3"
            {...stagger(0)}
          >
            <h2 className="section-header">Experience</h2>
            <span className="section-count">({EXPERIENCE.length})</span>
          </motion.div>

          <div>
            {EXPERIENCE.map((job, index) => (
              <motion.div
                key={index}
                className="experience-card"
                {...stagger(index + 1)}
                whileHover={{ x: 4 }}
                transition={springFast}
              >
                <div className="grid sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-3">
                    <div className="date-range font-mono text-xs text-muted-foreground">
                      {job.year}
                    </div>
                  </div>
                  <div className="sm:col-span-9 space-y-3">
                    <div>
                      <div className="font-semibold text-foreground">
                        {job.company}
                      </div>
                      <div className="font-mono text-sm text-muted-foreground">
                        {job.role}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {job.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.tech.map((tech) => (
                        <span key={tech} className="tech-badge">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Projects ── */}
      <section
        id="projects"
        ref={(el) => {
          sectionsRef.current[2] = el;
        }}
        className="py-20 sm:py-28 section-divider"
      >
        <div className="space-y-8">
          <motion.div
            className="flex items-baseline gap-3"
            {...stagger(0)}
          >
            <h2 className="section-header">Projects</h2>
            <span className="section-count">({PROJECTS.length})</span>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2">
            {PROJECTS.map((project, index) => (
              <motion.a
                key={index}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card group block"
                {...stagger(index)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={springFast}
              >
                <div className="relative z-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold group-hover:text-muted-foreground transition-colors duration-300">
                      {project.title}
                    </h3>
                    <motion.span
                      className="w-4 h-4 text-muted-foreground"
                      whileHover={{ x: 2, y: -2 }}
                      transition={springFast}
                    >
                      <ExternalLinkIcon className="w-4 h-4" />
                    </motion.span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <span key={tech} className="tech-badge">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Connect ── */}
      <section
        id="connect"
        ref={(el) => {
          sectionsRef.current[3] = el;
        }}
        className="py-20 sm:py-28 section-divider"
      >
        <div className="space-y-8">
          <motion.div
            className="flex items-baseline gap-3"
            {...stagger(0)}
          >
            <h2 className="section-header">Connect</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-8">
            <motion.div className="space-y-6" {...stagger(1)}>
              <p className="text-muted-foreground leading-relaxed">
                Always interested in new opportunities, collaborations, and
                conversations about technology and design.
              </p>

              <Link
                href="mailto:mail@ibnua.li"
                className="group inline-flex items-center gap-2.5 text-foreground hover:text-muted-foreground transition-colors duration-300"
              >
                <span className="font-medium">Send an email</span>
                <motion.span
                  className="w-4 h-4"
                  whileHover={{ x: 4 }}
                  transition={springFast}
                >
                  <ArrowRightIcon className="w-4 h-4" />
                </motion.span>
              </Link>
            </motion.div>

            <motion.div className="space-y-3" {...stagger(2)}>
              <div className="intro-label text-xs">Social</div>
              <div className="grid grid-cols-1 gap-2">
                {SOCIALS.map((social, i) => {
                  const Icon = SOCIAL_ICONS[social.name as keyof typeof SOCIAL_ICONS];
                  return (
                    <motion.div
                      key={social.name}
                      {...stagger(i + 2)}
                    >
                      <Link
                        href={social.url}
                        target="_blank"
                        className="social-card group"
                      >
                        <span className="text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                          {Icon && <Icon className="w-5 h-5" />}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground">
                            {social.name}
                          </div>
                          <div className="text-xs text-muted-foreground font-mono truncate">
                            {social.handle}
                          </div>
                        </div>
                        <ExternalLinkIcon className="w-4 h-4 text-muted-foreground transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300 shrink-0" />
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <footer className="footer-section">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="footer-text">
            © {new Date().getFullYear()} Ibnu Ali Mukhtarom
          </div>
          <div className="footer-text">Built with Next.js</div>
        </div>
      </footer>
    </>
  );
}
