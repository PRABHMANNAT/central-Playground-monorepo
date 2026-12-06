import Image from "next/image";
import Link from "next/link";
import { pilotCompanies as companies } from "@/lib/pilot-companies";
import styles from "./TesterMarquee.module.css";

export function TesterMarquee() {
  return (
    <section className={styles.section} aria-labelledby="tester-companies-title">
      <div className={`container ${styles.heading}`}>
        <h2 id="tester-companies-title">Our testers bring experience from</h2>
      </div>
      <div className={`container ${styles.viewport}`}>
        <input
          className={styles.toggle}
          type="checkbox"
          aria-label="Pause logo animation"
          title="Pause or resume the carousel"
        />
        <div className={styles.track}>
          {[false, true].map((duplicate) => (
            <ul
              key={String(duplicate)}
              className={styles.logos}
              aria-label={duplicate ? undefined : "Companies our pilot customers come from"}
              aria-hidden={duplicate || undefined}
            >
              {companies.map((company) => (
                <li className={styles.logo} key={company.name} data-company={company.name}>
                  <Image
                    src={`/brand/testers/${"darkFile" in company ? company.darkFile : company.file}`}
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
      <p className={styles.invite}>
        <Link href="/become-a-tester">Get paid to test <span aria-hidden="true">↗</span></Link>
      </p>
    </section>
  );
}
