import Image from "next/image";
import styles from "./FounderQuote.module.css";

// Draft copy and placeholder name. Portrait supplied by the owner for this slot.
export function WorkflowQuote() {
  return <figure id="workflow-quote" className={styles.quote} aria-label="Draft Playground workflow testimonial">
    <blockquote>“Playground makes more sense to me than juggling ChatGPT chats and Notion pages. The research, tests and next steps stay together, so I can spend more time on the product.”</blockquote>
    <figcaption>
      <span className={styles.rule} aria-hidden="true" />
      <div><strong>James Mitchell</strong><span>Draft testimonial</span></div>
      <Image className={styles.avatar} src="/research/workflow-portrait.png" alt="" width={45} height={45} />
    </figcaption>
  </figure>;
}
