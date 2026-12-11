import Image from "next/image";
import styles from "./AtlasQuote.module.css";

export function AtlasQuote() {
  return <figure id="atlas-quote" className={styles.quote} aria-label="Atlas testimonial">
    <figcaption>
      <Image className={styles.avatar} src="/research/atlas-portrait.png" alt="" width={48} height={48} />
      <div><span className={styles.name}>Oliver Bennett</span><span className={styles.role}>Research Architect · Forge AI</span></div>
      <span className={styles.rule} aria-hidden="true" />
    </figcaption>
    <blockquote>“With Playground Atlas, I can talk through an idea and figure out what’s worth testing first. It feels like having a product team to work things through with, and I’m much clearer on what to build next.”</blockquote>
  </figure>;
}
