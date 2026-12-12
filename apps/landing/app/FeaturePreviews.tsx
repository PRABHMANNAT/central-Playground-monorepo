import Link from "next/link";
import Image from "next/image";
import { Check, Search, SlidersHorizontal, ScanLine, Database, ChevronDown } from "lucide-react";
import styles from "./validation.module.css";

/** Small, deliberately authored product illustrations; all records are example data. */
export function FeaturePreviews() {
  return <div className={styles.featureGrid}>
    <article className={`${styles.feature} ${styles.sherlock}`} id="sherlock">
      <div className={styles.featureCopy}>
        <h3>Sherlock</h3>
        <p>Find experts in your field, pilot customers and testers around the world.</p>
        <Link href="/human-research">Find your pilot testers</Link>
      </div>
      <div className={styles.peoplePreview} aria-label="Example participant matching preview">
        <div className={styles.previewHeading}><strong><Search size={15} /> Participant search</strong><SlidersHorizontal size={14} /></div>
        <div className={styles.searchField}>Job seekers preparing for interviews</div>
        <p className={styles.uiLabel}>Example participants</p>
        <div className={styles.person}><Image className={styles.avatar} src="/research/avatars/vibrent_1.webp" alt="" width={34} height={34}/><div><strong>Alex L.</strong><small>Preparing for a career change</small></div><Check size={15} /></div>
        <div className={styles.person}><Image className={styles.avatar} src="/research/avatars/vibrent_3.webp" alt="" width={34} height={34}/><div><strong>Jamie M.</strong><small>Recently tried a career tool</small></div><Check size={15} /></div>
      </div>
      <div className={styles.inviteNote}><span className={styles.checkCircle}><Check size={16} /></span><div><strong>A conversation with purpose</strong><small>Invite people who know the problem.</small></div></div>
    </article>

    <article className={`${styles.feature} ${styles.agents}`} id="agent-testing">
      <div className={styles.featureCopy}>
        <h3>Agent testing</h3>
        <p>Have AI agents try key tasks before launch and show you where the experience breaks down.</p>
        <Link href="/simulation-theatre">Explore product testing</Link>
      </div>
      <div className={styles.agentPreview} aria-label="Example simulated signup test">
        <div className={styles.previewHeading}><strong><ScanLine size={15} /> Signup check</strong><span>Example run</span></div>
        <div className={styles.runSteps}><span><Check size={12}/>Open signup</span><span><Check size={12}/>Enter details</span><span>Review friction</span></div>
        <div className={styles.testCanvas}>
          <div className={styles.testScreen}><span className={styles.screenTitle}>Create your account</span><span className={styles.fieldCaption}>Name</span><span className={styles.testField}>Alex Morgan</span><span className={styles.missingCaption}>Label missing</span><span className={styles.flaggedField}>alex@example.com <span>!</span></span></div>
          <span className={styles.issuePin}>01</span>
        </div>
        <div className={styles.runFinding}><span>01</span><div><strong>The email label disappears</strong><small>Keep labels visible after typing.</small></div></div>
      </div>
    </article>

    <article className={`${styles.feature} ${styles.atlas}`} id="atlas">
      <div className={styles.featureCopy}>
        <h3>Atlas</h3>
        <p>Ask Atlas to research your market, compare alternatives and find evidence for your next decision.</p>
        <Link href="/market-research">Meet your research agent</Link>
      </div>
      <div className={styles.databasePreview} aria-label="Example research database">
        <div className={styles.previewHeading}><strong><Database size={15} /> Atlas research</strong><ChevronDown size={15} /></div>
        <div className={styles.atlasPrompt}><Search size={12}/><span>What do customers use today?</span></div>
        <div className={styles.databaseTabs}><strong>Evidence</strong><span>Sources</span><span>Decisions</span></div>
        <table><thead><tr><th>Finding</th><th>Source</th></tr></thead><tbody>
          <tr><td><i className={styles.fileIcon} />Career tool alternatives</td><td>Market</td></tr>
          <tr><td><i className={styles.fileIcon} />Signup label disappears</td><td>Agent test</td></tr>
          <tr><td><i className={styles.fileIcon} />Who should we interview?</td><td>Study brief</td></tr>
          <tr><td><i className={styles.fileIcon} />Keep field labels visible</td><td>Decision</td></tr>
        </tbody></table>
        <div className={styles.databaseFoot}>JobPitch example project <span>Linked to evidence</span></div>
      </div>
    </article>
  </div>;
}

const drawings = {
  audience: <><path d="M22 29c-8-1-11-9-7-15 4-7 15-6 18 1 3 6-2 14-11 14ZM6 51c0-12 7-18 17-18s18 7 18 18M41 17c10-2 15 13 4 17m1 5c7 1 11 6 11 13" /></>,
  test: <><path d="m16 9 31 1 4 37-34 5-1-43ZM24 22l17 1m-16 8 12 1m-11 8 9 1M7 19l2 37 32-1" /><path d="m42 37 12 11-7 1-3 7-2-19Z" /></>,
  market: <><path d="M12 48V27l10-1v22m8 0V18l10-1v31m8 0V8l9 1-1 39M7 54l53-1M9 17l13-7 9 3 11-8" /></>,
  evidence: <><path d="M13 9h27l11 12-1 34-37-1V9Zm27 0v13l11-1M21 31l21 1m-22 8 15 1m-15 7 19 1" /></>,
  decisions: <><path d="M31 6C16 5 5 18 7 33s14 25 29 22 24-15 20-29S44 6 31 6Z" /><path d="m19 30 10 10 18-21" /></>,
};

export function PencilIcon({ kind }: { kind: keyof typeof drawings }) {
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g>{drawings[kind]}</g><g opacity=".22" transform="translate(.7 -.6)" strokeWidth="1">{drawings[kind]}</g></svg>;
}
