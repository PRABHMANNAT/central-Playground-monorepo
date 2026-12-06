"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, Route, Milestone, Signpost, MessageCircleQuestion } from "lucide-react";

const chapters = [
  { id: "how-it-works", title: "Process", icon: Route },
  { id: "product-journey", title: "Stages", icon: Milestone },
  { id: "crossroads", title: "Findings", icon: Signpost },
  { id: "questions", title: "FAQs", icon: MessageCircleQuestion },
];

export function GuideNav() {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = chapters.map(({ id }) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = (nav.current?.offsetHeight ?? 0) + 48;
      let current = "";
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= offset) current = section.id;
      }
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav ref={nav} className="guide-nav" aria-label="On this page">
      <div className="container guide-inner">
        <span className="guide-title"><Compass size={20} aria-hidden="true" /> Explore Playground</span>
        <div className="guide-chapters">
          {chapters.map(({ id, title, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              <Icon size={17} strokeWidth={1.6} aria-hidden="true" />{title}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
