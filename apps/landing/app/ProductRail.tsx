import Link from "next/link";
import { ProductIcon, type ProductIconKind } from "./ProductIcon";
import styles from "./ProductRail.module.css";

const products: { kind: ProductIconKind; name: string; description: string; href: string }[] = [
  { kind: "sherlock", name: "Sherlock", description: "Find the people who should try your product.", href: "#sherlock-showcase" },
  { kind: "atlas", name: "Atlas", description: "Your research agent, from market questions to evidence.", href: "#atlas" },
  { kind: "graveyard", name: "Startup Graveyard", description: "Learn from the products that didn’t make it.", href: "/startup-graveyard" },
  { kind: "testing", name: "Agent testing", description: "Automated pre-production checks, with findings to review.", href: "#agent-testing" },
];

export function ProductRail() {
  return <section className={styles.section} aria-labelledby="product-rail-title">
    <h2 id="product-rail-title">Four ways to get closer to an answer.</h2>
    <nav className={styles.rail} aria-label="Explore Playground tools">
      {products.map(product => <Link href={product.href} key={product.kind}>
        <ProductIcon kind={product.kind} /><strong>{product.name}</strong><p>{product.description}</p>
        {product.kind === "graveyard" && <small>Building toward 300,000 startup stories</small>}
      </Link>)}
    </nav>
  </section>;
}
