import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../../validation.module.css";
import { RetailWorkspace } from "./RetailWorkspace";
import styles from "./retail.module.css";

export const metadata = pageMetadata(
  "Retail POS & inventory management",
  "Try a Playground retail workspace with shared inventory for register sales and online orders.",
  "/tech-solutions/retail",
);

export default function RetailPage() {
  return (
    <main id="main" className={`${home.page} ${styles.page}`}>
      <div className={styles.shell}>
        <header className={styles.hero}>
          <Link className={styles.back} href="/tech-solutions#retail-systems">
            <ArrowLeft size={17} aria-hidden="true" /> Software Solutions
          </Link>
          <h1>Retail POS &amp; inventory management</h1>
          <p>Connect your point of sale, inventory and online store.</p>
          <Image src="/tech-solutions/service-retail.webp" alt="" width={280} height={280} sizes="(max-width: 640px) 85px, 160px" className={styles.art} />
        </header>

        <noscript><p>Enable JavaScript to use the inventory demo.</p></noscript>
        <RetailWorkspace />

        <div className={styles.contact}>
          <p>Need this connected to Cin7 or the tools you already use?</p>
          <Link href="/tech-solutions#project">Discuss your retail setup <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
  );
}
