"use client";

import type { PointerEvent, ReactNode } from "react";
import styles from "./about.module.css";

function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" ||
      !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

  const card = event.currentTarget;
  const { left, top, width, height } = card.getBoundingClientRect();
  const x = (event.clientX - left) / width;
  const y = (event.clientY - top) / height;
  card.style.setProperty("--tilt-x", (y - 0.5) * 10 + "deg");
  card.style.setProperty("--tilt-y", (0.5 - x) * 13 + "deg");
  card.style.setProperty("--light-x", x * 100 + "%");
  card.style.setProperty("--light-y", y * 100 + "%");
  card.dataset.tilting = "";
}

function reset(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  card.style.removeProperty("--tilt-x");
  card.style.removeProperty("--tilt-y");
  delete card.dataset.tilting;
}

export function TiltCard({ children }: { children: ReactNode }) {
  return (
    <article className={styles.pathCard} onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
      {children}
    </article>
  );
}
