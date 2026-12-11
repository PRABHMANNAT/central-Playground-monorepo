"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { useAutoplay } from "../useAutoplay";
import ServiceSketch, { type CapabilityMarkName } from "./ServiceSketch";
import projects from "./webstell-projects.json";
import styles from "./showcase.module.css";

const media = "/tech-solutions/webstell/";
const portfolioTiming = [6000] as const;
const serviceTiming = [6500, 6500, 6500, 6500, 6500, 6500] as const;
const capabilities: { label: string; mark: CapabilityMarkName; target: string }[] = [
  { label: "Websites", mark: "website", target: "website-design" },
  { label: "Online stores", mark: "store", target: "project" },
  { label: "Software & SaaS", mark: "software", target: "custom-software" },
  { label: "AI tools & chatbots", mark: "ai", target: "project" },
  { label: "AI receptionists", mark: "voice", target: "ai-receptionists" },
  { label: "Automations", mark: "automation", target: "automation" },
  { label: "Dashboards & portals", mark: "dashboard", target: "project" },
  { label: "Integrations", mark: "integration", target: "project" },
  { label: "Portfolios", mark: "portfolio", target: "website-showcase" },
  { label: "SEO & growth", mark: "growth", target: "project" },
  { label: "Mobile apps", mark: "mobile", target: "project" },
  { label: "Branding & UI/UX", mark: "design", target: "project" },
];

const previews = [
  { title: "Websites & E-commerce", target: "website-design", file: "service-website-design-reel" },
  { title: "Custom Software & SaaS", target: "custom-software", file: "service-software-automation" },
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
          <li key={mark}><a href={`#${target}`}><ServiceSketch name={mark} /><span>{label}</span></a></li>
        ))}
      </ul>
    </section>
  );
}

export function WebsiteShowcase() {
  const { root, resting, reducedMotion, toggle, paused } = useAutoplay(portfolioTiming);
  return (
    <section id="website-showcase" className={styles.portfolio} aria-labelledby="websites-title">
      <h2 id="websites-title">Websites with a point of view.</h2>
      <p>Explore website concepts from Webstell Studio.</p>
      <div ref={root} className={styles.rails} role="region" aria-label="Website concepts" tabIndex={0} data-resting={resting}>
        {[projects.slice(0, Math.ceil(projects.length / 2)), projects.slice(Math.ceil(projects.length / 2))].map((row, rowIndex) => (
          <Fragment key={rowIndex}>
          {rowIndex === 1 && <div className={styles.portfolioStatement}><p>Good work starts with a clear idea.</p><span>Thoughtful design for the people who use it.</span></div>}
          <div className={styles.rail} role="region" aria-label={rowIndex === 0 ? "First row of concepts" : "Second row of concepts"} tabIndex={0}>
            <div className={`${styles.projectTrack} ${rowIndex === 1 ? styles.reverseTrack : ""}`}>
              {[false, true].map(duplicate => (
                <div key={String(duplicate)} className={styles.projectGroup} aria-hidden={duplicate || undefined}>
                  {row.map(({ id, title, category, asset }) => (
                    <article key={id} className={styles.project}>
                      <div className={styles.projectImage}>
                        <Image src={media + asset} alt={duplicate ? "" : `${title} website concept`} fill sizes="(max-width: 650px) 78vw, (max-width: 950px) 42vw, 28vw" />
                      </div>
                      <h3>{title}</h3><p>{category}</p>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
          </Fragment>
        ))}
      </div>
      {!reducedMotion && <div className={styles.keyboardControls}>
        <button type="button" onClick={toggle}>{paused ? "Play website animation" : "Pause website animation"}</button>
      </div>}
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
