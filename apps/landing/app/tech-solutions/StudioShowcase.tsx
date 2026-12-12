"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { resetTilt, tilt } from "@/components/pointerTilt";
import { useAutoplay } from "../useAutoplay";
import ServiceSketch, { type CapabilityMarkName } from "./ServiceSketch";
import projects from "./webstell-projects.json";
import styles from "./showcase.module.css";

const media = "/tech-solutions/webstell/";
const serviceTiming = [6500, 6500, 6500, 6500, 6500, 6500] as const;
const capabilities: { label: string; mark: CapabilityMarkName; target: string }[] = [
  { label: "Websites", mark: "website", target: "project" },
  { label: "Online stores", mark: "store", target: "project" },
  { label: "Software & SaaS", mark: "software", target: "new-product" },
  { label: "AI tools & chatbots", mark: "ai", target: "project" },
  { label: "AI receptionists", mark: "voice", target: "data-ai" },
  { label: "Automations", mark: "automation", target: "data-ai" },
  { label: "Dashboards & portals", mark: "dashboard", target: "project" },
  { label: "Integrations", mark: "integration", target: "project" },
  { label: "Portfolios", mark: "portfolio", target: "website-showcase" },
  { label: "SEO & growth", mark: "growth", target: "project" },
  { label: "Mobile apps", mark: "mobile", target: "project" },
  { label: "Branding & UI/UX", mark: "design", target: "project" },
];

const previews = [
  { title: "Websites & E-commerce", target: "project", file: "service-website-design-reel" },
  { title: "Custom Software & SaaS", target: "new-product", file: "service-software-automation" },
  { title: "AI Chatbots & Automation", target: "project", file: "service-chatbot" },
  { title: "Portfolios & Branding", target: "project", file: "service-brand-uiux" },
  { title: "SEO & Growth", target: "project", file: "service-ecommerce" },
  { title: "Mobile Apps", target: "project", file: "service-mobile-apps" },
];

export function CapabilityGrid() {
  return (
    <section className={styles.capabilities} aria-labelledby="capability-title">
      <header className={styles.capabilityHeading}>
        <h2 id="capability-title">What can we build for you?</h2>
      </header>
      <ul className={styles.capabilityGrid}>
        {capabilities.map(({ label, mark, target }) => (
          <li key={mark} onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
            <a href={"#" + target}><ServiceSketch name={mark} /><span>{label}</span></a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function WebsiteShowcase() {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  function updateEdges() {
    const region = rail.current;
    if (!region) return;
    const start = region.scrollLeft < 2;
    const end = region.scrollLeft + region.clientWidth > region.scrollWidth - 2;
    setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
  }

  function move(direction: number) {
    const region = rail.current;
    const group = region?.firstElementChild;
    const card = group?.firstElementChild;
    if (!region || !card || !group) return;
    const gap = parseFloat(getComputedStyle(group).columnGap) || 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    region.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <section id="website-showcase" className={styles.portfolio} aria-labelledby="websites-title">
      <div className={styles.portfolioHeading}>
        <div>
          <h2 id="websites-title">Websites with a point of view.</h2>
          <p>Explore website concepts from Webstell Studio.</p>
        </div>
        <div className={styles.galleryNav}>
          <button type="button" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous website concept" aria-controls="website-concepts"><ArrowLeft size={19} aria-hidden /></button>
          <button type="button" onClick={() => move(1)} disabled={edges.end} aria-label="Next website concept" aria-controls="website-concepts"><ArrowRight size={19} aria-hidden /></button>
        </div>
      </div>
      <div ref={rail} id="website-concepts" onScroll={updateEdges} className={styles.rail} role="region" aria-label="Website concepts" tabIndex={0}>
        <div className={styles.projectGroup}>
          {projects.map(({ id, title, description, asset }) => (
            <article key={id} className={styles.project}>
              <div className={styles.projectImage}>
                <Image src={media + asset} alt="" fill sizes="(max-width: 600px) 86vw, (max-width: 1350px) 43vw, 560px" />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// Cool Animation of Softwares: preserved for reuse; intentionally not mounted on the page.
export function ServiceGallery() {
  const [focusWithin, setFocusWithin] = useState(false);
  const { root, resting, reducedMotion, toggle, paused, stage } = useAutoplay(serviceTiming, focusWithin);
  const [offset, setOffset] = useState(0);
  const swipe = useRef<number | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const count = previews.length;
  const active = (stage + offset) % count;
  const current = previews[active];
  const move = (direction: number) => setOffset(value => (value + direction + count) % count);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (resting) element.pause();
    else void element.play().catch(() => undefined);
  }, [resting, current.file]);

  return (
    <section id="service-previews" className={styles.gallery} aria-labelledby="service-preview-title"
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false); }}
    >
      <h2 id="service-preview-title">See what we can build.</h2>
      <div ref={root} className={styles.stage} data-service-stage={active} data-resting={resting}>
        {[-2, -1, 1, 2].map(offset => {
          const preview = previews[(active + offset + count) % count];
          return (
            <div key={offset} className={styles.peek} data-offset={offset} aria-hidden="true">
              <Image src={media + preview.file + ".webp"} alt="" fill sizes="(max-width: 700px) 35vw, 300px" />
            </div>
          );
        })}
        <article
          key={current.file}
          className={styles.serviceCard}
          onPointerDown={event => { if (event.pointerType === "touch") swipe.current = event.clientX; }}
          onPointerUp={event => {
            if (swipe.current !== null && Math.abs(event.clientX - swipe.current) > 36) move(event.clientX < swipe.current ? 1 : -1);
            swipe.current = null;
          }}
          onPointerCancel={() => { swipe.current = null; }}
        >
          <div className={styles.cardMedia}>
            <video ref={video} key={current.file} aria-label={`${current.title} preview`} muted playsInline loop preload="none" poster={media + current.file + ".webp"} src={reducedMotion ? undefined : media + current.file + ".web.mp4"} />
          </div>
          <footer><h3 aria-live={paused || reducedMotion ? "polite" : "off"}>{current.title}</h3><a href={`#${current.target}`}>Explore service <ArrowRight aria-hidden="true" size={16} /></a></footer>
        </article>
      </div>
      <div className={styles.keyboardControls}>
        <button type="button" aria-label="Previous service" onClick={() => move(-1)}>Previous service</button>
        {!reducedMotion && <button type="button" onClick={toggle}>{paused ? "Play service animation" : "Pause service animation"}</button>}
        <button type="button" aria-label="Next service" onClick={() => move(1)}>Next service</button>
      </div>
    </section>
  );
}
