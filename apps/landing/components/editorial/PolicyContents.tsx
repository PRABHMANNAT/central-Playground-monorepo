"use client";

import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import styles from "./policy-pages.module.css";

export function PolicyContents({ titles }: { titles: string[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sections = titles.map((_, index) => document.getElementById(`section-${index + 1}`));
    let frame = 0;
    function update() {
      frame = 0;
      let current = 0;
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = sections[0] ? parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0 : 0;
      const readingLine = Math.max(140, padding + margin + 24);
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= readingLine) current = index;
      });
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [titles]);

  const links = <ol>{titles.map((title, index) => <li key={title}>
    <a href={`#section-${index + 1}`} aria-current={active === index ? "location" : undefined}
      onClick={event => {
        setActive(index);
        event.currentTarget.closest("details")?.removeAttribute("open");
      }}>{title}</a>
  </li>)}</ol>;

  return <>
    <nav aria-label="On this page" className={styles.desktopContents}>
      <p className={styles.contentsHeading}><List size={16} aria-hidden="true" />Contents</p>
      {links}
    </nav>
    <details className={styles.mobileContents}>
      <summary>On this page <span>{active + 1} / {titles.length}<ChevronDown size={16} aria-hidden="true" /></span></summary>
      <nav aria-label="On this page">{links}</nav>
    </details>
  </>;
}
