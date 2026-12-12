"use client";

import { motion, AnimatePresence } from "motion/react";
import { ArrowUpIcon } from "./icons";

interface ScrollToTopProps {
  show: boolean;
  onClick: () => void;
}

/* §4: Spring appear — slight bounce on entry (momentum-driven) */
const appearSpring = { type: "spring" as const, bounce: 0.3, duration: 0.5 };

export default function ScrollToTop({ show, onClick }: ScrollToTopProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          onClick={onClick}
          className="scroll-top-btn visible"
          aria-label="Scroll to top"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={appearSpring}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.9 }}
        >
          <ArrowUpIcon className="w-4 h-4 text-muted-foreground" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
