"use client";

import { useAutoplay } from "./useAutoplay";
import { Pause, Play, Check, Search, ScanLine, ClipboardCheck, FileText, LayoutGrid, Compass, MoreHorizontal, ChevronDown } from "lucide-react";
import { Mark } from "@/components/ui/Primitives";
import styles from "./HeroShowcase.module.css";

const delays = [5500, 6500, 6500, 6500] as const;
const steps = ["Your question", "Market research", "Product test", "Next decision"];
const nav = [
  { label: "Overview", icon: LayoutGrid }, { label: "Sherlock", icon: Search },
  { label: "Atlas", icon: Compass }, { label: "Agent testing", icon: ScanLine }, { label: "Decisions", icon: ClipboardCheck },
];
const stages = ["Start with one question", "Compare the alternatives", "Find the friction", "Choose your next test"];

export function HeroShowcase() {
  const { root, stage, paused, reducedMotion, resting, toggle } = useAutoplay(delays);

  return <div ref={root} className={styles.showcase} data-stage={stage} data-resting={resting} aria-label="Autoplaying example product study">
    <header className={styles.toolbar}>
      <div className={styles.brand}><Mark /><strong>Playground</strong></div>
      <div className={styles.breadcrumb}>JobPitch <span>/</span> Product study <ChevronDown size={12} /></div>
      <div className={styles.playback}><span>Example walkthrough</span>{!reducedMotion && <button type="button" aria-label={paused ? "Play example animation" : "Pause example animation"} onClick={toggle}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}</div>
    </header>
    <div className={styles.body}>
      <aside className={styles.sidebar} aria-hidden="true">
        <div className={styles.workspaceName}><span>JP</span><div>JobPitch Studio<small>Research workspace</small></div></div>
        {nav.map(({ label, icon: Icon }, i) => <div className={styles.navItem} data-active={(stage === 0 && i === 0) || (stage === 1 && i === 2) || (stage === 2 && i === 3) || (stage === 3 && i === 4)} key={label}><Icon size={16}/>{label}</div>)}
        <div className={styles.sidebarFoot}><FileText size={14} /><span>Your launch, with evidence.</span></div>
      </aside>
      <div className={styles.board}>
        <div className={styles.boardHead}><div><span>PRODUCT VALIDATION</span><h3>A little evidence goes a long way.</h3></div><LayoutGrid size={17}/></div>
        <div className={styles.notes}>
          <article className={styles.note} data-color="coral" data-active={stage === 0}><header><FileText size={14}/><span>Start here</span><MoreHorizontal size={15}/></header><h4>What are we testing?</h4><p>Can a first-time visitor finish signup without losing context?</p><footer>One question to guide the study</footer></article>
          <article className={styles.note} data-color="yellow" data-active={stage === 1}><header><Compass size={14}/><span>Atlas</span><MoreHorizontal size={15}/></header><h4>Understand the alternatives</h4><ul><li>JobPitch Studio</li><li>GetInterviewLoop</li></ul><footer>Compare how interview practice starts</footer></article>
          <article className={styles.note} data-color="mint"><header><Search size={14}/><span>Sherlock</span><MoreHorizontal size={15}/></header><h4>Who should try it?</h4><p>People preparing for interviews who recently tried a career tool.</p><footer><span className={styles.avatarStack}><i>AL</i><i>JM</i><i>SK</i></span>Example pilot audience</footer></article>
          <article className={styles.note} data-color="blue" data-active={stage === 2}><header><ScanLine size={14}/><span>Agent testing</span><MoreHorizontal size={15}/></header><h4>The label disappears.</h4><p>Once someone starts typing, the signup field no longer explains what belongs there.</p><footer>Simulated observation</footer></article>
          <article className={styles.note} data-color="pink"><header><FileText size={14}/><span>Customer questions</span><MoreHorizontal size={15}/></header><h4>What would make you switch?</h4><p>“Show me how you prepare for an interview today.”</p><footer>A question for the next conversation</footer></article>
          <article className={styles.note} data-color="lavender" data-active={stage === 3}><header><ClipboardCheck size={14}/><span>Next decision</span><MoreHorizontal size={15}/></header><h4>Keep signup labels visible.</h4><ul><li><Check size={13}/> Add persistent labels</li><li><Check size={13}/> Retest after autofill</li></ul><footer>Then test the revised flow with people</footer></article>
        </div>
      </div>
    </div>
    <div className={styles.sequence}><span>{stages[stage]}</span><div aria-hidden="true">{steps.map((label, index) => <span key={label} data-current={index === stage}>{label}</span>)}</div></div>
  </div>;
}
