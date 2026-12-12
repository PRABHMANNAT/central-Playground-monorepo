"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { ArrowUpRight, Check, CheckCheck, ChevronRight, ClipboardCheck, Compass, FileText, LockKeyhole, Pause, Play, ScanLine, Search, UsersRound, X } from "lucide-react";
import { Mark } from "@/components/ui/Primitives";
import { useAutoplay } from "./useAutoplay";
import styles from "./HeroShowcase.module.css";

const delays = [5500, 6500, 6500, 6500] as const;
const views = [
  { label: "Market research", icon: Compass, title: "Start with the alternatives.", note: "Before you build", insight: "Compare the tools people already use. What helps them get to their first practice session?", action: "Explore the comparison", href: "/product?view=market#walkthrough" },
  { label: "Product test", icon: ScanLine, title: "See where signup gets confusing.", note: "One thing to fix", insight: "Keep a visible email label, including after typing and autofill.", action: "Inspect the finding", href: "/product?finding=signup-label#walkthrough" },
  { label: "Find your people", icon: UsersRound, title: "Talk to someone who knows the problem.", note: "Your next conversation", insight: "Ask someone who recently tried a career tool to show you how they prepare.", action: "Open the interview brief", href: "/product?view=people#walkthrough" },
  { label: "Next decision", icon: ClipboardCheck, title: "Turn the finding into a plan.", note: "Keep the question open", insight: "A finding is a starting point. Watch someone try the revised signup before calling it solved.", action: "See the decision board", href: "/product?view=decisions#walkthrough" },
] as const;
const people = [
  { name: "Alex Rivera", detail: "Preparing for an interview", avatar: "vibrent_1" },
  { name: "Jamie Morgan", detail: "Recently tried a career tool", avatar: "vibrent_3" },
  { name: "Sam Kim", detail: "Planning a career change", avatar: "vibrent_5" },
];
const tasks = ["Keep the field labels visible", "Check mobile and autofill", "Watch a customer try the revision"];

export function HeroShowcase() {
  const { root, stage, paused, reducedMotion, resting, toggle, select } = useAutoplay(delays);
  const [fixed, setFixed] = useState(false);
  const [email, setEmail] = useState("alex@example.com");
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState<number[]>([]);
  const emailId = useId();
  const queryId = useId();
  const current = views[stage];
  const matches = people.filter(person => (person.name + " " + person.detail).toLowerCase().includes(query.trim().toLowerCase()));

  return <div ref={root} className={styles.showcase} data-stage={stage} data-resting={resting} aria-label="Interactive example product study">
    <header className={styles.toolbar}>
      <div className={styles.brand}><Mark /><strong>Playground</strong><span className={styles.slash}>/</span><span className={styles.projectName}>JobPitch</span></div>
      <Link href="/product#walkthrough" prefetch={false} className={styles.openDemo}>Open demo <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </header>
    <div className={styles.body}>
      <aside className={styles.sidebar}>
        <div className={styles.workspaceName}><span>JP</span><div><strong>JobPitch</strong><small>Signup study</small></div></div>
        <nav className={`${styles.navigation} hero-preview-controls`} aria-label="Study views">
          {views.map(({ label, icon: Icon }, index) => <button type="button" key={label} data-active={index === stage} aria-pressed={index === stage} aria-controls="hero-study-panel" onClick={() => select(index)}><Icon size={18} aria-hidden="true" /><span>{label}</span><ChevronRight className={styles.navArrow} size={13} aria-hidden="true" /></button>)}
        </nav>
        <span className={styles.sidebarFoot}><FileText size={15} aria-hidden="true" />Example project</span>
      </aside>
      <div className={styles.board}>
        <div className={styles.boardHead}><div><span>Your research question</span><h3>Can a first-time visitor finish signup?</h3></div><span className={styles.studyBadge}>Product study</span></div>
        <div className={styles.studyGrid}>
          <section id="hero-study-panel" className={styles.panel} aria-labelledby="hero-view-title" onFocusCapture={() => select(stage)}>
            <div className={styles.panelHeading}><span className={styles.viewNumber}>0{stage + 1}</span><h4 id="hero-view-title">{current.title}</h4></div>
            <div className={styles.panelContent} key={stage}>
              {stage === 0 && <div className={styles.market}>
                <div className={styles.listHeading}><span>Interview practice</span><span>Source</span></div>
                <a href="https://jobpitch.studio/features/interview-preparation" target="_blank" rel="noreferrer" className={styles.comparison}><span className={styles.productMark}>JP</span><span><strong>JobPitch Studio</strong><small>Prepare an answer from a career story.</small></span><ArrowUpRight size={16} aria-hidden="true" /></a>
                <a href="https://getinterviewloop.com/" target="_blank" rel="noreferrer" className={styles.comparison}><span className={styles.productMark} data-tone="blue">IL</span><span><strong>GetInterviewLoop</strong><small>Practise with follow-up questions.</small></span><ArrowUpRight size={16} aria-hidden="true" /></a>
                <div className={styles.marketQuestion}><Compass size={18} aria-hidden="true" /><p>What gets someone to their<br />first practice session?</p></div>
              </div>}
              {stage === 1 && <div className={styles.test}>
                <div className={styles.browser}><div className={styles.address}><LockKeyhole size={12} aria-hidden="true" />jobpitch.studio / signup<span>Example</span></div><div className={styles.signup}><strong>Create your account</strong><div className={styles.fieldHeading}>{fixed ? <label htmlFor={emailId}>Email address</label> : <label htmlFor={emailId} className={styles.sr}>Email address</label>}</div><input id={emailId} aria-label="Email address" type="email" value={email} placeholder="Email address" onChange={event => setEmail(event.target.value)} data-fixed={fixed} autoComplete="off" /><p className={styles.fieldNote} data-fixed={fixed}>{fixed ? <Check size={13} aria-hidden="true" /> : <Search size={13} aria-hidden="true" />}{fixed ? "The label stays visible." : email ? "The field no longer names itself." : "Type in the field to try it."}</p></div></div>
                <button type="button" className={styles.fixButton} aria-pressed={fixed} onClick={() => setFixed(value => !value)}>{fixed ? "Show original" : "Show the fix"}<CheckCheck size={16} aria-hidden="true" /></button>
              </div>}
              {stage === 2 && <div className={styles.people}>
                <label htmlFor={queryId} className={styles.sr}>Filter example participants</label><div className={styles.search}><Search size={16} aria-hidden="true" /><input id={queryId} value={query} onChange={event => setQuery(event.target.value)} placeholder="Try “interview” or “career”" autoComplete="off" />{query && <button type="button" aria-label="Clear participant filter" onClick={() => setQuery("")}><X size={15} aria-hidden="true" /></button>}</div>
                <div className={styles.personList}>{matches.map(person => <div className={styles.person} key={person.name}><Image src={"/research/avatars/" + person.avatar + ".webp"} alt="" width={35} height={35} /><span><strong>{person.name}</strong><small>{person.detail}</small></span><Check size={16} aria-hidden="true" /></div>)}{matches.length === 0 && <p className={styles.empty}>No example matches. Try “interview” or clear the filter.</p>}</div><span className={styles.exampleNote}>Illustrative participants</span>
              </div>}
              {stage === 3 && <div className={styles.decisions}><div className={styles.planHeading}><span>Before the next pilot</span><span>{checked.length} / {tasks.length}</span></div>{tasks.map((task, index) => <label className={styles.task} key={task}><input type="checkbox" checked={checked.includes(index)} onChange={() => setChecked(items => items.includes(index) ? items.filter(item => item !== index) : [...items, index])} /><span>{task}</span></label>)}<div className={styles.planNote}><ClipboardCheck size={17} aria-hidden="true" /><span>{checked.length === tasks.length ? "Checklist reviewed. What did your customers find?" : "Try the checklist. Keep each next step small."}</span></div></div>}
            </div>
          </section>
          <aside className={styles.insight}><span className={styles.insightIcon}><current.icon size={22} aria-hidden="true" /></span><h4>{current.note}</h4><p>{current.insight}</p><Link href={current.href} prefetch={false}>{current.action}<ArrowUpRight size={15} aria-hidden="true" /></Link></aside>
        </div>
      </div>
    </div>
    <footer className={styles.sequence}><span>Interactive example<span className={styles.sequenceCount}>0{stage + 1} / 04</span></span><div className={styles.sequenceSteps} aria-hidden="true">{views.map(({label}, index) => <i key={label} data-current={index === stage} />)}</div>{!reducedMotion ? <button type="button" className={styles.playback} aria-label={paused ? "Play example animation" : "Pause example animation"} onClick={toggle}>{paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}<span>{paused ? "Resume tour" : "Autoplay on"}</span></button> : <span className={styles.motionNote}>Choose a view to explore</span>}</footer>
    <noscript><style>{".hero-preview-controls { display: none !important; }"}</style><p className={styles.noScript}>Open the demo to explore the full study.</p></noscript>
  </div>;
}
