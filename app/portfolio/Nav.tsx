"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { NAV_SECTIONS } from "./data";
import { MoonIcon, SunIcon } from "./icons";

interface NavProps {
  activeSection: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onScrollToTop: () => void;
}

export default function Nav({
  activeSection,
  isDark,
  onToggleTheme,
  onScrollToTop,
}: NavProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  useEffect(() => {
    if (!navRef.current) return;
    const activeEl = navRef.current.querySelector(
      `[data-section="${activeSection}"]`,
    );
    if (activeEl) {
      const navRect = navRef.current.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      setIndicatorStyle({
        left: elRect.left - navRect.left,
        width: elRect.width,
      });
    }
  }, [activeSection]);

  return (
    <nav className="sticky-nav">
      <div className="sticky-nav-inner">
        <div className="flex items-center gap-6">
          <button
            onClick={onScrollToTop}
            className="font-semibold text-foreground tracking-tight text-lg hover:opacity-70 transition-opacity"
          >
            IA
          </button>
          <div ref={navRef} className="hidden sm:flex items-center gap-5 relative">
            {NAV_SECTIONS.map((section) => (
              <button
                key={section.id}
                data-section={section.id}
                onClick={() =>
                  document
                    .getElementById(section.id)
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className={`nav-link ${activeSection === section.id ? "active" : ""}`}
              >
                {section.label}
              </button>
            ))}
            {/* §4: Spring-animated active indicator — slides between links */}
            <motion.div
              className="absolute bottom-[-2px] h-[1px] bg-foreground"
              initial={false}
              animate={{
                left: indicatorStyle.left,
                width: indicatorStyle.width,
              }}
              transition={{
                type: "spring",
                bounce: 0,
                duration: 0.4,
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            onClick={onToggleTheme}
            className="theme-toggle"
            aria-label="Toggle theme"
            whileTap={{ scale: 0.9, rotate: 15 }}
            transition={{ type: "spring", bounce: 0, duration: 0.25 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.25 }}
                >
                  <SunIcon />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.25 }}
                >
                  <MoonIcon />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </nav>
  );
}
