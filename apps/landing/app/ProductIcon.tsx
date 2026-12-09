import { Search, Compass, Archive, ScanLine } from "lucide-react";
import styles from "./ProductIcon.module.css";

export type ProductIconKind = "sherlock" | "atlas" | "graveyard" | "testing";
const glyphs = { sherlock: Search, atlas: Compass, graveyard: Archive, testing: ScanLine };

export function ProductIcon({ kind }: { kind: ProductIconKind }) {
  const Glyph = glyphs[kind];
  return <span className={styles.scene} aria-hidden="true">
    <span className={styles.block} data-kind={kind}>
      <span className={styles.side} />
      <span className={styles.face}><Glyph strokeWidth={1.8} /><span className={styles.sheen} /></span>
    </span>
  </span>;
}
