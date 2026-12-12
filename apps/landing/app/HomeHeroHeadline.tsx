"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import styles from "./HomeHeroHeadline.module.css";

const headlines = [
  "Test your idea with real people.",
  "Talk to experts in your field.",
  "Decide what to build with AI research.",
];

export function HomeHeroHeadline({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const interval = window.setInterval(() => {
      if (!motion.matches) setActive(current => (current + 1) % headlines.length);
    }, 5500);
    const reset = () => { if (motion.matches) setActive(0); };
    motion.addEventListener("change", reset);
    return () => {
      window.clearInterval(interval);
      motion.removeEventListener("change", reset);
    };
  }, [paused]);

  return (
    <>
      <h1 id="home-title" className={styles.title} aria-label={headlines[0]}>
        {headlines.map((text, index) => (
          <span key={text} data-active={index === active} aria-hidden="true">{text}</span>
        ))}
      </h1>
      {children}
      <button
        className={styles.control}
        type="button"
        aria-label={paused ? "Resume rotating headlines" : "Pause rotating headlines"}
        onClick={() => setPaused(value => !value)}
      >
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </>
  );
}
