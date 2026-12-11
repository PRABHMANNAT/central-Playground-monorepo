"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import CapabilityMark, { type CapabilityMarkName } from "./CapabilityMark";
import projects from "./webstell-projects.json";
import styles from "./showcase.module.css";

const media = "/tech-solutions/webstell/";
const capabilities: { label: string; mark: CapabilityMarkName; target: string }[] = [
  { label: "Websites", mark: "website", target: "website-design" },
  { label: "Online stores", mark: "store", target: "online-stores" },
  { label: "Software & SaaS", mark: "software", target: "custom-software" },
  { label: "AI tools & chatbots", mark: "ai", target: "ai-tools" },
  { label: "AI receptionists", mark: "voice", target: "ai-receptionists" },
  { label: "Automations", mark: "automation", target: "automation" },
  { label: "Dashboards & portals", mark: "dashboard", target: "dashboards" },
  { label: "Integrations", mark: "integration", target: "integrations" },
  { label: "Portfolios", mark: "portfolio", target: "website-showcase" },
  { label: "SEO & growth", mark: "growth", target: "seo-growth" },
  { label: "Mobile apps", mark: "mobile", target: "mobile-apps" },
  { label: "Branding & UI/UX", mark: "design", target: "branding" },
];

const previews = [
  { title: "Websites & E-commerce", target: "website-design", file: "service-website-design-reel" },
  { title: "Custom Software & SaaS", target: "custom-software", file: "service-software-automation" },
  { title: "AI Chatbots & Automation", target: "ai-tools", file: "service-chatbot" },
  { title: "Portfolios & Branding", target: "branding", file: "service-brand-uiux" },
  { title: "SEO & Growth", target: "seo-growth", file: "service-ecommerce" },
  { title: "Mobile Apps", target: "mobile-apps", file: "service-mobile-apps" },
];

export function CapabilityGrid() {
  return (
    <section className={styles.capabilities} aria-labelledby="capability-title">
      <header className={styles.capabilityHeading}>
        <h2 id="capability-title">What can we build for you?</h2>
        <a href="#services">Explore services <ArrowUpRight aria-hidden="true" size={17} /></a>
      </header>
      <ul className={styles.capabilityGrid}>
        {capabilities.map(({ label, mark, target }) => (
          <li key={mark}><a href={`#${target}`}><CapabilityMark name={mark} /><span>{label}</span></a></li>
        ))}
      </ul>
    </section>
  );
}

export function WebsiteShowcase() {
  const rail = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * .8, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return (
    <section id="website-showcase" className={styles.portfolio} aria-labelledby="websites-title">
      <h2 id="websites-title">Websites with a point of view.</h2>
      <p>Explore website concepts from Webstell Studio.</p>
      <div className={styles.railControls}>
        <button type="button" onClick={() => move(-1)} aria-label="Previous website concepts"><ArrowLeft aria-hidden="true" size={20} /></button>
        <button type="button" onClick={() => move(1)} aria-label="Next website concepts"><ArrowRight aria-hidden="true" size={20} /></button>
      </div>
      <div ref={rail} className={styles.rail} role="region" aria-label="Website concepts" tabIndex={0}>
        {projects.map(({ id, title, category, asset }) => (
          <article key={id} className={styles.project}>
            <div className={styles.projectImage}>
              <Image src={media + asset} alt={`${title} website concept`} fill sizes="(max-width: 650px) 78vw, (max-width: 950px) 42vw, 28vw" />
            </div>
            <h3>{title}</h3>
            <p>{category}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ServicesReel() {
  return (
    <section className={styles.reel} aria-labelledby="reel-title">
      <h2 id="reel-title">Creative technology in motion.</h2>
      <video aria-labelledby="reel-title" controls muted playsInline preload="none" poster={media + "services-hero.webp"}>
        <source src={media + "services-hero.web.mp4"} type="video/mp4" />
      </video>
    </section>
  );
}

// The stacked Webstell service gallery, with adjacent posters and a single active video.
export function ServiceGallery() {
  const [active, setActive] = useState(0);
  const swipe = useRef<number | null>(null);
  const current = previews[active];
  const count = previews.length;
  const move = (direction: number) => setActive(index => (index + direction + count) % count);

  return (
    <section id="service-previews" className={styles.gallery} aria-labelledby="service-preview-title">
      <h2 id="service-preview-title">See what we can build.</h2>
      <div className={styles.stage}>
        {[-2, -1, 1, 2].map(offset => {
          const preview = previews[(active + offset + count) % count];
          return (
            <div key={offset} className={styles.peek} data-offset={offset} aria-hidden="true">
              <Image src={media + preview.file + ".webp"} alt="" fill sizes="(max-width: 700px) 35vw, 300px" />
            </div>
          );
        })}
        <article
          className={styles.serviceCard}
          onPointerDown={event => { if (event.pointerType === "touch") swipe.current = event.clientX; }}
          onPointerUp={event => {
            if (swipe.current !== null && Math.abs(event.clientX - swipe.current) > 36) move(event.clientX < swipe.current ? 1 : -1);
            swipe.current = null;
          }}
          onPointerCancel={() => { swipe.current = null; }}
        >
          <header><span>Playground</span><span>{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span></header>
          <div className={styles.cardMedia}>
            <video key={current.file} aria-label={`${current.title} preview`} controls muted playsInline loop preload="none" poster={media + current.file + ".webp"}>
              <source src={media + current.file + ".web.mp4"} type="video/mp4" />
            </video>
            <button type="button" className={styles.prev} aria-label="Previous service" onClick={() => move(-1)}><ArrowLeft aria-hidden="true" size={20} /></button>
            <button type="button" className={styles.next} aria-label="Next service" onClick={() => move(1)}><ArrowRight aria-hidden="true" size={20} /></button>
          </div>
          <footer><h3 aria-live="polite">{current.title}</h3><a href={`#${current.target}`}>Explore service <ArrowRight aria-hidden="true" size={16} /></a></footer>
        </article>
      </div>
      <p>Swipe or use the arrows to explore.</p>
    </section>
  );
}
