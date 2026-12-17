"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const brandLetters = "SANDEEP SANITARY".split("");

export function IntroLoader() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("sandeep-intro-seen") || reducedMotion) return;
    setVisible(true);
    const leaveTimer = setTimeout(() => setLeaving(true), 1750);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("sandeep-intro-seen", "1");
    }, 2350);
    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(hideTimer);
    };
  }, [reducedMotion]);

  const dismiss = () => {
    setLeaving(true);
    sessionStorage.setItem("sandeep-intro-seen", "1");
    setTimeout(() => setVisible(false), 450);
  };

  if (!visible) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-navy text-white"
      animate={leaving ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="grid-lines absolute inset-0 opacity-50" />
      <div className="absolute h-[420px] w-[420px] rounded-full bg-teal/20 blur-3xl" />
      <div className="relative text-center">
        <motion.div
          className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-white/15 bg-white/10"
          initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg width="45" height="45" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M21 20C21 15.6 25 12 30 12H34C38.4 12 42 15.6 42 20C42 24.4 38.4 28 34 28H30C25.6 28 22 31.6 22 36C22 40.4 25.6 44 30 44H35C40 44 44 40.4 44 36" stroke="#2DD4BF" strokeWidth="5" strokeLinecap="round" />
            <path d="M32 29C27 35 23 39 23 43.5C23 47.6 26.1 51 30 51C33.9 51 37 47.6 37 43.5C37 39 34 35 32 29Z" fill="white" />
          </svg>
        </motion.div>
        <div className="mt-7 flex justify-center overflow-hidden">
          {brandLetters.map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className="font-display text-3xl font-extrabold tracking-[0.14em] sm:text-5xl"
              initial={{ y: 34, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.38, delay: 0.25 + index * 0.035 }}
            >
              {letter === " " ? "\u00A0" : letter}
            </motion.span>
          ))}
        </div>
        <motion.p
          className="mt-4 text-sm uppercase tracking-[0.32em] text-teal-bright"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.95 }}
        >
          Sanitary · Plumbing · Home Improvement
        </motion.p>
      </div>
      <button type="button" onClick={dismiss} className="absolute bottom-8 right-8 rounded-full border border-white/20 px-5 py-2 text-xs font-bold text-white/70 transition hover:bg-white/10 hover:text-white">
        Skip intro
      </button>
    </motion.div>
  );
}
