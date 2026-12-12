import Link from "next/link";
import { PencilIcon } from "./FeaturePreviews";
import { SherlockDemo } from "./SherlockDemo";
import styles from "./SherlockSection.module.css";

export function SherlockSection() {
  return <section id="sherlock-showcase" className={styles.section} aria-labelledby="sherlock-title">
    <div className={styles.visual}><SherlockDemo /></div>
    <div className={styles.copy}>
      <p className={styles.label}>SHERLOCK</p>
      <h2 id="sherlock-title">Your next customer<br />is out there.</h2>
      <p>The hard part is knowing who to talk to. Tell Sherlock who your product is for. It compares roles and experience with your brief, so you can find pilot testers, approach relevant experts and start a useful conversation.</p>
      <Link href="/human-research" className={styles.cta}>Explore Sherlock</Link>
      <nav className={styles.features} aria-label="Sherlock features">
        <Link href="/human-research"><PencilIcon kind="audience" /><span>Find pilot testers</span></Link>
        <Link href="/run-a-test"><PencilIcon kind="market" /><span>Reach industry experts</span></Link>
        <Link href="/product?view=people#walkthrough"><PencilIcon kind="decisions" /><span>Understand each match</span></Link>
        <Link href="/product?view=people#walkthrough"><PencilIcon kind="evidence" /><span>Prepare your interviews</span></Link>
      </nav>
    </div>
  </section>;
}
