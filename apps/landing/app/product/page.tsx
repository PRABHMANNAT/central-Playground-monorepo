import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SketchIcon } from "../SketchIcon";
import toolIcon from "../tool-icon.module.css";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { WorkspacePreview } from "@/components/demo/WorkspacePreview";
import { SherlockDemo } from "../SherlockDemo";
import { Walkthrough } from "./Walkthrough";
import { SignupPreview } from "./SignupPreview";
import home from "../validation.module.css";
import styles from "./product.module.css";

export const metadata = pageMetadata("The Playground workspace", "Research the market, find your customers and test your product in one Playground workspace.", "/product");

const tools = [
  { name: "Find a tester", icon: "audience", tone: "blue", href: "#sherlock" },
  { name: "Plan the call", icon: "interview", tone: "gold", href: "/product?view=people#walkthrough" },
  { name: "Review evidence", icon: "compass", tone: "green", href: "#atlas" },
  { name: "Test signup", icon: "test", tone: "rose", href: "#walkthrough" },
] as const;

export default async function Page({ searchParams }: {
  searchParams: Promise<{ view?: string; finding?: string }>;
}) {
  const query = await searchParams;
  return (
    <main id="main" className={home.page}>
      <section className={styles.hero} aria-labelledby="product-title">
        <div className={styles.heroCopy}>
          <h1 id="product-title">Who gets stuck<br /><em>before signup?</em></h1>
          <p>Find someone who needs your product, book a call and watch them try it. Use what you learn to decide what to fix before launch.</p>
          <div className={home.actions}>
            <Link className={home.primary} href="/join">Join workspace <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <a className={home.secondary} href="#walkthrough">Try the walkthrough</a>
          </div>
        </div>

      </section>

      <section className={styles.tools} aria-labelledby="tools-title">
        <h2 id="tools-title">One signup, four steps.</h2>
        <nav className={styles.toolGrid} aria-label="Explore Playground tools">
          {tools.map(({ name, icon, tone, href }) => (
            <Link key={name} href={href}>
              <span className={styles.toolIcon + " " + toolIcon.badge + " " + toolIcon[tone]}><SketchIcon kind={icon} /></span>
              <span>{name}</span>
            </Link>
          ))}
        </nav>
      </section>

      <section className={styles.people} id="sherlock" aria-labelledby="people-title">
        <div className={styles.sectionCopy}>
          <p className={styles.eyebrow}>Sherlock · Customer discovery</p>
          <h2 id="people-title">Find people who<br /><em>know the problem.</em></h2>
          <p>Ask Sherlock for pilot customers, testers or experts. For a hiring tool, you might want a recruiter who screened applications this week.</p>
          <p>Check the experience behind each match. In the booking preview, choose a time in Playground Meet. A call is only booked once confirmed.</p>
          <Link className={styles.textLink} href="/human-research">Plan an interview <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.peoplePreview}><SherlockDemo /></div>
      </section>

      <section id="atlas" className={styles.atlas} aria-labelledby="atlas-title">
        <div className={styles.sectionCopy}>
          <p className={styles.eyebrow}>Atlas · Workspace preview</p>
          <h2 id="atlas-title">An AI teammate that<br /><em>knows your business.</em></h2>
          <p>Atlas follows your business over time. Review decisions and progress on your dashboard, compare competitor changes with market research and choose which idea to validate next.</p>
        </div>
        <div className={styles.workspace}>
          <WorkspacePreview initialView="atlas" walkthroughHref="#walkthrough" />
        </div>
      </section>
      <section className={styles.testing} id="product-testing" aria-labelledby="testing-title">
        <div className={styles.testVisual}><SignupPreview /></div>
        <div className={styles.sectionCopy}>
          <p className={styles.eyebrow}>Atlas · Pre-launch UI Review · Preview</p>
          <h2 id="testing-title">See the moment<br /><em>someone gets stuck.</em></h2>
          <p>Atlas flags missing labels, confusing next steps and buttons cut off on mobile. Try typing in the example. Would you remember what the field asked for?</p>
          <p>Check the finding with <Link href="/run-a-test">real testers</Link>. Watch where they pause, change the label and run the same task again.</p>
          <Link className={styles.textLink} href="/product?finding=signup-label#walkthrough">Explore the signup study <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <Walkthrough query={query} />
      <section className={styles.close} aria-labelledby="start-title">
        <h2 id="start-title">Give us a scope and a ship date.</h2>
        <p>Playground can be your external product engineering team for a defined build. We agree on scope, price, delivery date and acceptance checks before work starts.</p>
        <Link className={home.primary} href="/tech-solutions">Explore Software Solutions <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
