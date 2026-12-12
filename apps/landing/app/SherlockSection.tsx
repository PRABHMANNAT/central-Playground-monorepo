import Link from "next/link";
import { PencilIcon } from "./FeaturePreviews";
import { SherlockDemo } from "./SherlockDemo";
import styles from "./SherlockSection.module.css";

export function SherlockSection() {
  return <section id="sherlock-showcase" className={styles.section} aria-labelledby="sherlock-title">
    <div className={styles.visual}><SherlockDemo expertSearch /></div>
    <div className={styles.copy}>
      <p className={styles.label}>SHERLOCK</p>
      <h2 id="sherlock-title">Your next customer<br />is out there.</h2>
      <p>Tell Sherlock who you want to reach and what you need to learn. It looks for people with relevant experience, from potential customers who can try your product to specialists who know your field.</p>
      <Link href="/human-research" className={styles.cta}>Explore Sherlock</Link>
      <nav className={styles.features} aria-label="Sherlock features">
        <Link href="/human-research"><PencilIcon kind="audience" /><span>Find pilot testers</span></Link>
        <Link href="/run-a-test"><PencilIcon kind="market" /><span>Reach industry experts</span></Link>
        <Link href="/product?view=decisions#walkthrough"><PencilIcon kind="decisions" /><span>Get advice before you build</span></Link>
        <a href="https://meet.tryplayground.net/"><PencilIcon kind="evidence" /><span>Talk live on Playground Meet</span></a>
      </nav>
    </div>
  </section>;
}
