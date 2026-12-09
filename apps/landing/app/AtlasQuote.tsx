import styles from "./AtlasQuote.module.css";

// Placeholder attribution and draft copy, pending a customer's approval.
export function AtlasQuote() {
  return <figure id="atlas-quote" className={styles.quote} aria-label="Draft Atlas testimonial">
    <figcaption>
      <span className={styles.avatar} aria-hidden="true">OB</span>
      <div><span className={styles.name}>Oliver Bennett</span><span className={styles.role}>Research Architect · Forge AI</span><span className={styles.draft}>Draft testimonial</span></div>
      <span className={styles.rule} aria-hidden="true" />
    </figcaption>
    <blockquote>“Working with Playground Atlas feels like having a great product team beside you. I can talk through an idea, see what needs testing and work out what to build next. That’s been worth it.”</blockquote>
  </figure>;
}
