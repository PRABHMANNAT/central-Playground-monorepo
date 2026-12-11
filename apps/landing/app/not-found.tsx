import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.scene} aria-labelledby="missing-title">
        <span className={styles.number} aria-hidden="true">404</span>
        <div className={styles.content}>
          <p className={styles.eyebrow}>ERROR 404</p>
          <h1 id="missing-title">Page not found.</h1>
          <p>The page you’re looking for isn’t here. Playground helps you research customers and test product ideas.</p>
          <Link href="/">Go to homepage <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}
