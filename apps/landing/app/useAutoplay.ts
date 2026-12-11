"use client";

import { useEffect, useRef, useState } from "react";

/** Shared lifecycle for illustrative loops: no work offscreen or in a hidden tab. */
export function useAutoplay(delays: readonly number[], suspended = false) {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [visible, setVisible] = useState(true);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motionChanged = () => setReducedMotion(media.matches);
    const visibilityChanged = () => setVisible(!document.hidden);
    motionChanged(); visibilityChanged();
    media.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", visibilityChanged);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    return () => {
      media.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", visibilityChanged);
      observer.disconnect();
    };
  }, []);
  const resting = paused || suspended || reducedMotion || !visible || !onScreen;
  useEffect(() => {
    if (resting) return;
    const timer = setTimeout(() => setStage(current => (current + 1) % delays.length), delays[stage]);
    return () => clearTimeout(timer);
  }, [stage, resting, delays]);
  function select(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= delays.length) return;
    setStage(index);
    setPaused(true);
  }
  return { root, stage, paused, reducedMotion, resting, select, toggle: () => setPaused(value => !value) };
}
