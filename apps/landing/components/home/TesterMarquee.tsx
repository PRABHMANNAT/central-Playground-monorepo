import Image from "next/image";
import Link from "next/link";
import { pilotCompanies as companies } from "@/lib/pilot-companies";
import styles from "./TesterMarquee.module.css";

export function TesterMarquee() {
  return (
    <section className={styles.section} aria-labelledby="tester-companies-title">
      <div className={styles.heading}>
        <h2 id="tester-companies-title">Our testers bring experience from</h2>
      </div>
      <div className={styles.viewport}>
        <div className={styles.track}>
          {[false, true].map((duplicate) => (
            <ul
              key={String(duplicate)}
              className={styles.logos}
              aria-label={duplicate ? undefined : "Companies our testers bring experience from"}
              aria-hidden={duplicate || undefined}
            >
              {companies.map((company) => (
                <li className={styles.logo} key={company.name} data-company={company.name}>
                  <Image
                    src={`/brand/testers/${company.file}`}
                    alt={duplicate ? "" : company.name}
                    width={company.width}
                    height={company.height}
                    unoptimized
                    loading="eager"
                    draggable={false}
                  />
                  {company.name === "CommBank" && (
                    <span className={styles.bankName} aria-hidden="true">CommBank</span>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className={styles.controls}>
        <Link href="/become-a-tester">Get paid to test</Link>
        <label className={styles.playback}>
          <input className={styles.toggle} type="checkbox" aria-label="Pause logo animation" />
          <span className={styles.pauseLabel}><span aria-hidden="true">Ⅱ</span> Pause logos</span>
          <span className={styles.playLabel}><span aria-hidden="true">▷</span> Resume logos</span>
        </label>
      </div>
    </section>
  );
}
