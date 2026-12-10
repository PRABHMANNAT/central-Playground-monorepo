import Link from "next/link";
import { Archive, ArrowUpRight, CalendarDays, Compass, FlaskConical, Layers, MessageCircle, Search, Video } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { WorkspacePreview } from "@/components/demo/WorkspacePreview";
import { SherlockDemo } from "../SherlockDemo";
import { SignupPreview } from "./SignupPreview";
import home from "../validation.module.css";
import styles from "./product.module.css";

export const metadata = pageMetadata("The Playground workspace", "Research the market, find your customers and test your product in one Playground workspace.", "/product");

const tools = [
  { name: "Atlas", description: "Explore your market", icon: Compass, href: "#atlas", color: "sage" },
  { name: "Sherlock", description: "Find your people", icon: Search, href: "#sherlock", color: "blue" },
  { name: "Product testing", description: "Spot the friction", icon: FlaskConical, href: "#product-testing", color: "peach" },
  { name: "Pilot studies", description: "Try it in the real world", icon: CalendarDays, href: "/run-a-test", color: "gold" },
  { name: "Interviews", description: "Hear their perspective", icon: Video, href: "/human-research", color: "blue" },
  { name: "Decisions", description: "Choose what comes next", icon: Layers, href: "#decisions", color: "sage" },
  { name: "Startup stories", description: "Learn from the past", icon: Archive, href: "/startup-graveyard", color: "gold" },
  { name: "Your workspace", description: "Bring it all together", icon: MessageCircle, href: "/join", color: "peach" },
];

export default function Page() {
  return (
    <main id="main" className={home.page}>
      <section className={styles.hero} aria-labelledby="product-title">
        <div className={styles.heroCopy}>
          <h1 id="product-title">Your next move,<br /><em>backed by research.</em></h1>
          <p>Explore the market, find the right customers and test what you’re building. Keep the evidence together in Playground.</p>
          <div className={home.actions}>
            <Link className={home.primary} href="/join">Start your workspace <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <Link className={home.secondary} href="/demo">Explore the demo</Link>
          </div>
        </div>
        <div className={styles.workspace} id="atlas">
          <WorkspacePreview initialView="atlas" />
        </div>
      </section>

      <section className={styles.tools} aria-labelledby="tools-title">
        <h2 id="tools-title">Room for every question.</h2>
        <nav className={styles.toolGrid} aria-label="Explore Playground tools">
          {tools.map(({ name, description, icon: Icon, href, color }) => (
            <Link key={name} href={href} data-color={color}>
              <span className={styles.toolIcon} data-color={color}><Icon size={30} strokeWidth={1.5} aria-hidden="true" /></span>
              <span className={styles.toolCopy}><strong>{name}</strong><span>{description}</span></span>
              <ArrowUpRight className={styles.toolArrow} size={16} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </section>

      <section className={styles.people} id="sherlock" aria-labelledby="people-title">
        <div className={styles.sectionCopy}>
          <p className={styles.eyebrow}>Sherlock · Customer discovery</p>
          <h2 id="people-title">Find people who<br /><em>know the problem.</em></h2>
          <p>A useful conversation starts with someone who has been there. Describe who you need, review why they fit and turn your question into an interview brief.</p>
          <Link className={styles.textLink} href="/human-research">Find pilot customers <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.peoplePreview}><SherlockDemo /></div>
      </section>

      <section className={styles.testing} id="product-testing" aria-labelledby="testing-title">
        <div className={styles.testVisual}><SignupPreview /></div>
        <div className={styles.sectionCopy}>
          <p className={styles.eyebrow}>Product testing</p>
          <h2 id="testing-title">See the moment<br /><em>someone gets stuck.</em></h2>
          <p>A signup field can lose its meaning as soon as someone types. Explore this example, then follow the finding through a replay, an interview brief and a retest.</p>
          <Link className={styles.textLink} href="/demo?finding=signup-label">Explore the signup study <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className={styles.decisions} id="decisions" aria-labelledby="decisions-title">
        <div className={styles.decisionHeading}>
          <h2 id="decisions-title">Keep the reason<br /><em>beside the decision.</em></h2>
          <p>Give your next test a starting point. Save the question, the finding and what you’ll change, so you can return to the evidence.</p>
        </div>
        <div className={styles.notebook}>
          <div className={styles.notebookTop}><span>JobPitch Studio</span><span>Example research record</span></div>
          <div className={styles.record}>
            <div><span>Question</span><p>Can a first-time visitor get through signup?</p></div>
            <div><span>Finding</span><p>The field label disappears after typing.</p></div>
            <div><span>Next test</span><p>Keep the label visible. Watch someone try again.</p></div>
          </div>
          <Link className={styles.textLink} href="/demo?view=decisions">Open the decision board <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className={styles.close} aria-labelledby="start-title">
        <h2 id="start-title">What should you test next?</h2>
        <p>Bring the question you’re deciding this week.</p>
        <Link className={home.primary} href="/join">Join workspace <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
