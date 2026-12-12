import { ArrowUpRight, MapPin, Layers, ShieldCheck } from "lucide-react";
import styles from "./studio.module.css";

const principles = [
  { icon: MapPin, title: "Get found locally", text: <>We improve your local listings and app store page, then track which searches lead to <strong>calls or downloads</strong>.</> },
  { icon: Layers, title: "Ship a complex build", text: <>We bring in engineers to connect your systems and <strong>coordinate releases across teams</strong>.</> },
  { icon: ShieldCheck, title: "Secure your AI prototype", text: <>We review AI-generated code, fix access gaps and check <strong>what data your AI tools can read or share</strong>.</> },
];

export function SolutionFinder() {
  return (
    <section className={styles.buildApproach} aria-labelledby="finder-title">
      <div className={styles.buildCards}>
        {principles.map(({ icon: Icon, title, text }) => (
          <article className={styles.buildCard} key={title}>
            <h3>
              <span className={styles.buildIcon}><Icon size={21} strokeWidth={1.6} aria-hidden="true" /></span>
              {title}
            </h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className={styles.buildCopy}>
        <p className={styles.eyebrow}>FOR SMALL BUSINESSES AND GROWING STARTUPS</p>
        <h2 id="finder-title">The right engineers for your next launch.</h2>
        <p>We handpick engineers for the work you need and agree on a price and delivery date up front. You can bring in a specialist for one release without taking on a full-time salary.</p>
        <p>Once customers trust you with their data, a missed permission check can expose private records. We test who can see and change that data before you go live.</p>
        <a className={styles.darkButton} href="/schedule-project">Book a discovery call <ArrowUpRight size={18} /></a>
      </div>
    </section>
  );
}
