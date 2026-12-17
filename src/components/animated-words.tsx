"use client";

import { motion, useReducedMotion } from "framer-motion";

type AnimatedWordsProps = {
  text: string;
  className?: string;
  delay?: number;
  once?: boolean;
};

export function AnimatedWords({ text, className = "", delay = 0, once = true }: AnimatedWordsProps) {
  const reducedMotion = useReducedMotion();
  const words = text.split(" ");

  return (
    <span className={className} aria-label={text}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: "0.72em", rotateX: -35 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.58, delay: delay + index * 0.075, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}
