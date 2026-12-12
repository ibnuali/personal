"use client";

import { motion } from "motion/react";
import { CheckIcon, ChevronRightIcon } from "./icons";

interface LoadingLine {
  text: string;
  status: "done" | "loading";
}

interface BootLoaderProps {
  loadingLines: LoadingLine[];
  progress: number;
}

/* §4: Spring defaults */
const spring = { type: "spring" as const, bounce: 0, duration: 0.35 };

export default function BootLoader({
  loadingLines,
  progress,
}: BootLoaderProps) {
  return (
    <motion.div
      className="loader-screen"
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ type: "spring", bounce: 0, duration: 0.6 }}
    >
      <div className="loader-glow" />
      <div className="loader-terminal">
        {loadingLines.map((line, i) => (
          <motion.div
            key={i}
            className={`loader-line ${line.status === "done" ? "success" : ""}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...spring, delay: 0 }}
          >
            {line.status === "done" ? <CheckIcon /> : <ChevronRightIcon />}
            <span>{line.text}</span>
            {line.status === "done" ? (
              <motion.span
                className="status ml-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={spring}
              >
                done
              </motion.span>
            ) : (
              <span className="loader-cursor" />
            )}
          </motion.div>
        ))}
      </div>
      <div className="loader-progress-container">
        <div className="loader-progress-bar">
          <motion.div
            className="loader-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
          />
        </div>
        <div className="loader-percentage">{progress}%</div>
      </div>
    </motion.div>
  );
}
