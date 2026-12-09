import styles from "./FounderQuote.module.css";

// Attribution and outcome supplied by the owner, with permission to draft wording.
// Initials intentionally stand in for Anne's own photograph.
export function FounderQuote() {
  return <figure className={styles.quote}>
    <blockquote>“Playground helped us connect with a leading expert in our field—and turn that conversation into a clearer direction for our product.”</blockquote>
    <figcaption><span className={styles.rule} aria-hidden="true" /><div><strong>Anne Thompson</strong><span>InGen Workspace</span></div><span className={styles.avatar} aria-hidden="true">AT</span></figcaption>
  </figure>;
}
