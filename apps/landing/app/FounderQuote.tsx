import Image from "next/image";
import styles from "./FounderQuote.module.css";

// Attribution and outcome supplied by the owner, with permission to draft wording.
// The owner supplied this temporary portrait for the attribution slot.
export function FounderQuote() {
  return <figure className={styles.quote}>
    <blockquote>“We got to speak with a leading expert in our field through Playground. That conversation helped us figure out what to focus on next.”</blockquote>
    <figcaption><span className={styles.rule} aria-hidden="true" /><div><strong>Anne Thompson</strong><span>InGen Workspace</span></div><Image className={styles.avatar} src="/research/testimonial-portrait.png" alt="" width={45} height={45} /></figcaption>
  </figure>;
}
