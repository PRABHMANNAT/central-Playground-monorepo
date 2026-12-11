import { ArrowUpRight, Bot, ClipboardCheck, ShieldCheck } from "lucide-react";
import styles from "./studio.module.css";

const principles = [
  { icon: Bot, title: "AI assists the work", text: "AI tools can help with routine coding, testing and investigation, guided by a clear plan." },
  { icon: ShieldCheck, title: "People review the details", text: "Engineers review changes and check that the software works for the people who need it." },
  { icon: ClipboardCheck, title: "Progress you can see", text: "Work in manageable steps, with opportunities to review progress and shape what comes next." },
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
        <h2 id="finder-title">Thoughtful software, built with better tools.</h2>
        <p>AI is changing how software is made. Used well, it can take care of repetitive work and give people more time to focus on decisions, quality and the problem at hand.</p>
        <p>We bring the tools and the human judgement together to build around your business.</p>
        <a className={styles.darkButton} href="#project">Tell us about your project <ArrowUpRight size={18} /></a>
      </div>
    </section>
  );
}
