import { ArrowUpRight, ListChecks, ClipboardCheck, ShieldCheck } from "lucide-react";
import styles from "./studio.module.css";

const principles = [
  { icon: ListChecks, title: "Set the scope together", text: "We agree on what we’ll deliver, the project price and what can wait for a later release." },
  { icon: ShieldCheck, title: "Try the build early", text: "Try the main workflow on a real device. Tell us what’s awkward while there’s still time to fix it." },
  { icon: ClipboardCheck, title: "Test it and hand it over", text: "We run the agreed checks with you, then hand over access and walk your team through the software." },
];

export function SolutionFinder() {
  return (
    <section className={styles.buildApproach} aria-labelledby="finder-title">
      <div className={styles.buildCards}>
        {principles.map(({ icon: Icon, title, text }) => (
          <article className={styles.buildCard} key={title}>
            <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className={styles.buildCopy}>
        <p className={styles.eyebrow}>HOW WE BUILD</p>
        <h2 id="finder-title">What counts as done?</h2>
        <p>For an online store, we might agree that a sale updates stock, emails a receipt and lets staff issue a refund from the same tool.</p>
        <p>We write those checks into the brief before we agree on a delivery date. You’ll know what to try before you sign off.</p>
        <a className={styles.darkButton} href="#project">Tell us about your project <ArrowUpRight size={18} /></a>
      </div>
    </section>
  );
}
