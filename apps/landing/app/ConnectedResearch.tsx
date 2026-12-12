import Image from "next/image";
import Link from "next/link";
import { Blocks, Cable, Compass, Database, FileText, Search, FlaskConical, Check } from "lucide-react";
import styles from "./ConnectedResearch.module.css";

const assistants = [
  ["openai", "ChatGPT"], ["canva", "Canva"], ["hubspot", "HubSpot"], ["mailchimp", "Mailchimp"],
];
const tools = [
  ["notion", "Notion"], ["slack", "Slack"], ["github", "GitHub"], ["google-sheets", "Google Sheets"],
];

function ToolTray({ items }: { items: string[][] }) {
  return <ul className={styles.tools}>{items.map(([file, name]) => <li key={file}>
    <span className={styles.appIcon}><Image src={`/research/connections/${file}.svg`} alt="" width={38} height={38} /></span>
    <span>{name}</span>
  </li>)}</ul>;
}

export function ConnectedResearch() {
  return <section id="connected-research" className={styles.section} aria-labelledby="connected-title">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>CONNECTED RESEARCH</p>
      <h2 id="connected-title">Imagine what you could build<br className={styles.wideBreak} /> with the whole picture.</h2>
      <p>Bring your questions, customer insights and next decisions together in Playground.</p>
      <Link className={styles.button} href="/product#walkthrough">Explore the workspace</Link>
    </div>

    <div className={styles.connections}>
      <article className={styles.tray}>
        <div className={styles.trayHeading}><Cable aria-hidden="true" /><h3>Everyday startup tools</h3></div>
        <ToolTray items={assistants} />
        <p><strong>Planned connections.</strong> Take customer insights into your thinking, design, sales and marketing.</p>
      </article>
      <article className={styles.tray}>
        <div className={styles.trayHeading}><Blocks aria-hidden="true" /><h3>API workflows</h3></div>
        <ToolTray items={tools} />
        <p><strong>Custom integrations on request.</strong> Scope a workflow for your team with <Link href="/tech-solutions">Software Solutions</Link>.</p>
      </article>
    </div>

    <div className={styles.flow}>
      <div className={styles.trayHeading}><Compass aria-hidden="true" /><h3>From a question to your next move</h3></div>
      <div className={styles.paper}>
        <div className={styles.paperTitle}><span>PLAYGROUND / RESEARCH PLAN</span><span>Keep the evidence connected</span></div>
        <ol className={styles.steps}>
          <li><span className={styles.noteIcon}><FileText aria-hidden="true" /></span><strong>Ask a question</strong><span>What needs to be true<br />for this idea to work?</span></li>
          <li><span className={styles.noteIcon}><Search aria-hidden="true" /></span><strong>Find the evidence</strong><span>Atlas researches the market.<br />Sherlock finds your audience.</span></li>
          <li><span className={styles.noteIcon}><FlaskConical aria-hidden="true" /></span><strong>Put it to the test</strong><span>Test the experience with<br />agents and pilot testers.</span></li>
          <li><span className={styles.noteIcon}><Check aria-hidden="true" /></span><strong>Choose what’s next</strong><span>Build, improve or rethink.<br />Know what led you there.</span></li>
        </ol>
        <div className={styles.paperFoot}><span>Question → evidence → test → decision</span><span className={styles.pencilNote}>A better brief for what comes next.</span></div>
      </div>
    </div>

    <Link href="/startup-graveyard" className={styles.archive}>
      <span className={styles.archiveName}><Database aria-hidden="true" /><strong>Startup Graveyard</strong></span>
      <span className={styles.archiveFiles} aria-hidden="true"><i>01</i><i>02</i><i>03</i><i>04</i></span>
      <span className={styles.archiveCopy}><strong>A 300k-startup database, in the making.</strong><span>Explore the published case files</span></span>
    </Link>
    <p className={styles.note}>Connection examples show the direction we’re building toward. Product names and logos belong to their respective owners.</p>
  </section>;
}
