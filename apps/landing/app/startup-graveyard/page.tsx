import Link from "next/link";
import { ArrowUpRight, Compass, FolderOpen, MessagesSquare, Paperclip, ScanLine } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { ArchiveIndex } from "@/components/editorial/ArchiveIndex";
import { EvidenceDesk } from "@/components/editorial/EvidenceDesk";
import home from "../validation.module.css";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard", "Explore what happened when products closed. Use Playground to research alternatives, interview customers and test your next release.", "/startup-graveyard");

const researchPaths = [
  {
    icon: Compass, tool: "Atlas", title: "Where do people go next?",
    detail: "If your product closed tomorrow, what would customers use instead? Compare those alternatives before you pick your next feature.",
    action: "Explore market research", href: "/market-research",
  },
  {
    icon: MessagesSquare, tool: "Customer interviews", title: "Who would miss this?",
    detail: "Find people who already face the problem. Ask about the last time it happened and what they did to solve it.",
    action: "Plan an interview", href: "/human-research",
  },
  {
    icon: ScanLine, tool: "Product testing", title: "Where do users get stuck?",
    detail: "Follow a first-time visitor through signup. See where a missing label breaks the flow and how to turn that finding into a fix.",
    action: "Try the product demo", href: "/demo?finding=signup-label",
  },
];

export default function Archive() {
  return (
    <main id="main" className={home.page}>
      <section className={styles.hero} aria-labelledby="archive-title">
        <div className={styles.intro}>
          <h1 id="archive-title">Startup <em>Graveyard</em></h1>
          <p className={styles.lead}>When a product shuts down, its users still have a job to do. Find out what they needed, then test whether your idea meets that need.</p>
          <Link className={home.primary} href="/join">Start your research <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.folder} aria-hidden="true">
          <div className={styles.folderBack} />
          {["What people kept", "Where they went", "Who paid for it"].map(lesson => (
            <div key={lesson} className={styles.slip}>
              <strong>{lesson}</strong>
            </div>
          ))}
          <div className={styles.pocket}><FolderOpen size={26} strokeWidth={1.4} /><span>Lessons from closed products</span></div>
          <Paperclip className={styles.clip} size={60} strokeWidth={1.3} />
        </div>
      </section>
      <section className={styles.index} aria-labelledby="case-index">
        <h2 id="case-index">What would you test first?</h2>
        <p className={styles.sectionLead}>Pick a question about your product. Playground gives you a way to investigate it.</p>
        <ul className={styles.cards}>
          {researchPaths.map(({ icon: Icon, tool, title, detail, action, href }) => (
            <li key={href}>
              <Link className={styles.card} href={href}>
                <span className={styles.cardMeta}>{tool}<Icon size={20} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{detail}</p>
                <span className={styles.cardFoot}>{action}<ArrowUpRight size={18} aria-hidden="true" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <EvidenceDesk />
      <section className={styles.method} id="method" aria-labelledby="method-title">
        <div>
          <h2 id="method-title">We’re building toward <mark>300,000</mark> startup stories.</h2>
          <p>Our aim is to build the web’s largest public database of startup shutdowns. Every published story links to the original account.</p>
          <ArchiveIndex />
          <Link href="/contact?topic=correction">Suggest a correction</Link>
        </div>
      </section>
    </main>
  );
}
