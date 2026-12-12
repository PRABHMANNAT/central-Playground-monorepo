"use client";

import { useEffect, useRef } from "react";
import styles from "./studio.module.css";

export function QuoteReveal({ text }: { text: string }) {
  const quote = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = quote.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.revealed = "true";
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={quote} className={styles.quoteReveal}>
      {text.split(" ").map((word, index) => (
        <span key={index} style={{ animationDelay: Math.min(index * 45, 1600) + "ms" }}>{word}{" "}</span>
      ))}
    </span>
  );
}
