import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.scene} aria-labelledby="missing-title">
        <span className={styles.number} aria-hidden="true">404</span>
        <div className={styles.content}>
          <p className={styles.eyebrow}>A LITTLE OFF THE MAP</p>
          <h1 id="missing-title">This page wandered off.</h1>
          <p>Let’s get you back to somewhere familiar.</p>
          <Link href="/">Go to homepage <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}
