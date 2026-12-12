"use client";
import { productOrigin } from "@/lib/application-links";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AudioLines, BookOpen, Check, ChevronRight, CircleDot, Compass, FileText, FlaskConical, Focus, FolderOpen, Kanban, MessageSquare, Monitor, PanelRight, ScanLine, UsersRound } from "lucide-react";
import { Mark } from "@/components/ui/Primitives";
import { track } from "@/lib/analytics";
import { DecisionEvidence, MarketEvidence, PeopleEvidence, replayDuration, Theatre, timestamp } from "./EvidencePanels";
import { evidence, findings, parseFinding, parseView, viewCopy, views, type DemoView, type FindingId } from "./walkthrough";
import styles from "./DemoConsole.module.css";

const icons = { market: Compass, theatre: ScanLine, people: UsersRound, decisions: Kanban };
const nextView: Record<DemoView, DemoView> = { market: "theatre", theatre: "people", people: "decisions", decisions: "market" };
const nextLabel: Record<DemoView, string> = { market: "Review signup", theatre: "Ask a customer", people: "Open decision board", decisions: "Compare the market" };

const serviceLinks: Record<DemoView, { name: string; href: string }> = {
  market: { name: "Open market index", href: `${productOrigin}/founder/market` },
  theatre: { name: "Open simulation studio", href: `${productOrigin}/founder/sandbox` },
  people: { name: "Find research participants", href: "/human-research" },
  decisions: { name: "Start your own study", href: "/join?question=signup" },
};

export function DemoConsole({ compact = false, initialView = "theatre", initialFinding = "signup-label", initialInspected = false }: {
  compact?: boolean; initialView?: DemoView; initialFinding?: FindingId; initialInspected?: boolean;
}) {
  const [view, setView] = useState(initialView);
  const [finding, setFinding] = useState(initialFinding);
  const [second, setSecond] = useState<number>(evidence[initialFinding].at);
  const [playing, setPlaying] = useState(false);
  const [inspected, setInspected] = useState(initialInspected);
  const [mobilePane, setMobilePane] = useState<"conversation" | "evidence">("evidence");
  const [completed, setCompleted] = useState(false);
  const started = useRef(false);
  const finished = useRef(false);
  const evidenceTitle = useRef<HTMLHeadingElement>(null);
  const description = viewCopy[view];

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      const elapsed = second + 1;
      setSecond(elapsed);
      if (elapsed >= evidence["signup-handoff"].at) setFinding("signup-handoff");
      if (elapsed >= replayDuration) setPlaying(false);
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [playing, second]);

  useEffect(() => {
    if (compact) return;
    function restore() {
      const params = new URLSearchParams(window.location.search);
      const restoredFinding = parseFinding(params.get("finding") ?? undefined);
      setView(params.has("finding") ? "theatre" : parseView(params.get("view") ?? undefined));
      setFinding(restoredFinding);
      setInspected(params.has("finding"));
      setSecond(evidence[restoredFinding].at);
      setPlaying(false);
      started.current = false;
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [compact]);

  function updateURL(value: string) {
    if (!compact && window.location.search !== value) window.history.pushState(null, "", "/product" + value + "#walkthrough");
  }

  function navigate(target: DemoView) {
    setPlaying(false);
    setView(target);
    setMobilePane("evidence");
    updateURL("?view=" + target);
  }

  function selectFinding(id: FindingId) {
    setPlaying(false);
    setFinding(id);
    setSecond(evidence[id].at);
    setInspected(true);
    setMobilePane("evidence");
    started.current = false;
    updateURL("?finding=" + id);
    if (mobilePane === "conversation") requestAnimationFrame(() => evidenceTitle.current?.focus({ preventScroll: true }));
  }

  function play() {
    if (playing) { setPlaying(false); return; }
    if (!started.current || second >= replayDuration) {
      setSecond(0);
      setFinding("signup-label");
      setInspected(false);
    }
    started.current = true;
    setPlaying(true);
  }

  function seek(time: number) {
    started.current = true;
    setPlaying(false);
    setSecond(time);
    setFinding(time >= evidence["signup-handoff"].at ? "signup-handoff" : "signup-label");
    setInspected(false);
  }

  function finish() {
    if (compact || finished.current) return;
    finished.current = true;
    setCompleted(true);
    track("demo_completed");
  }

  return (
    <div className={styles.frame} data-compact={compact || undefined} role="region" aria-label="Interactive JobPitch study">
      <div className={styles.shell}>
        <nav aria-label="Study views" className={styles.rail}>
          {compact && <div className={styles.mark}><Mark /></div>}
          {views.map((item) => {
            const Icon = icons[item];
            return <button key={item} type="button" aria-label={viewCopy[item].label} title={viewCopy[item].label} aria-pressed={view === item} onClick={() => navigate(item)}><Icon size={18} strokeWidth={1.7}/>{!compact && <span>{viewCopy[item].label}</span>}</button>;
          })}
          {compact && <div className={styles.railEnd}><CircleDot size={17} aria-hidden="true"/></div>}
        </nav>
        <div className={styles.desktop}>
          <div className={styles.topbar}>
            <div className={styles.breadcrumb}><FolderOpen size={15}/><span>Workspace</span><ChevronRight size={13}/><b>JobPitch Studio</b></div>
            <span className={styles.demoTag}><i/> Scripted demo</span>
          </div>
          <div className={styles.mobileTabs} role="group" aria-label="Workspace panel">
            <button type="button" aria-pressed={mobilePane === "conversation"} onClick={() => setMobilePane("conversation")}><MessageSquare size={15}/> Conversation</button>
            <button type="button" aria-pressed={mobilePane === "evidence"} onClick={() => setMobilePane("evidence")}><PanelRight size={15}/> Evidence</button>
          </div>
          <div className={styles.panes} data-mobile={mobilePane}>
            <div className={styles.chat}>
              <div className={styles.chatHead}><span className={styles.agentMark} aria-hidden="true"><AudioLines size={16}/></span><strong>{view === "people" ? "Sherlock" : "Atlas"}</strong></div>
              <div className={styles.userMessage}>{description.question}</div>
              <div className={styles.reply}><span className={styles.byline}><span className={styles.agentMini} aria-hidden="true"/>{view === "people" ? "Sherlock" : "Atlas"}</span><p>{description.answer}</p></div>
              {view === "theatre" && <div className={styles.findings}>
                {findings.map((id) => <button type="button" key={id} aria-label={evidence[id].aria} aria-pressed={finding === id} onClick={() => selectFinding(id)}>
                  <Focus size={14}/><span>{evidence[id].short}</span><small>{timestamp(evidence[id].at)}</small>
                </button>)}
              </div>}
              <button className={styles.chatAction} type="button" onClick={() => navigate(nextView[view])}>{nextLabel[view]} <ChevronRight size={15}/></button>
            </div>
            <div className={styles.evidence}>
              <div className={styles.docTitle}><span>{view === "theatre" ? <Monitor size={13}/> : <FileText size={13}/>} {view === "theatre" ? "Browser study" : view === "decisions" ? "Project record" : "Research desk"}</span><h2 tabIndex={-1} ref={evidenceTitle}>{description.title}<i>.</i></h2></div>
              {view === "theatre" && <Theatre finding={finding} second={second} playing={playing} onSeek={seek} onPlayback={play} inspected={inspected}/>}
              {view === "market" && <MarketEvidence/>}
              {view === "people" && <PeopleEvidence/>}
              {view === "decisions" && (compact ? <div className={styles.dataPanel}><div className={styles.rowTitle}><FlaskConical size={22}/><div><small>Example retest</small><h3>Keep signup labels visible</h3></div></div><p>Compare the original finding with the revised form, then decide whether to run a human test.</p><Link className={styles.panelButton} href="/product?view=decisions#walkthrough">Open decision board <ArrowUpRight size={14}/></Link></div> : <DecisionEvidence onFinish={finish} finished={completed}/>)}
            </div>
          </div>
          <div className={styles.statusbar}>
            {compact ? <span><span className={styles.statusDot}/>JobPitch Studio study</span> : <a href={serviceLinks[view].href}>{serviceLinks[view].name} <ArrowUpRight size={13}/></a>}
            {compact ? <Link href="/product#walkthrough">Explore demo <ArrowUpRight size={13}/></Link> : <a href="#session-report"><BookOpen size={13}/> Read text report</a>}
          </div>
        </div>
      </div>
      {completed && <p className={styles.completion} role="status"><Check size={16}/> Walkthrough complete. You can now start with your own question.</p>}
    </div>
  );
}




