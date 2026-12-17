"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right" | "scale";
};

export function Reveal({ children, className = "", delay = 0, direction = "up" }: RevealProps) {
  const reducedMotion = useReducedMotion();
  const variants = {
    up: { opacity: 0, y: 26 },
    left: { opacity: 0, x: -26 },
    right: { opacity: 0, x: 26 },
    scale: { opacity: 0, scale: 0.94 }
  };

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : variants[direction]}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
