"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Bell, Bookmark, CalendarDays, Check, ChevronDown, ChevronRight,
  ClipboardCheck, FlaskConical, Handshake, LayoutDashboard, Pause, Play, RotateCcw, ScanSearch,
  Search, UsersRound, ChartNoAxesColumn, MousePointer2, AudioLines,
} from "lucide-react";
import { Mark } from "@/components/ui/Primitives";
import { ScanPress } from "./scan-press";
import { projects, type PreviewProject } from "./workspace-preview-data";
import styles from "./WorkspacePreview.module.css";

const views = {
  dashboard: { name: "Dashboard", icon: LayoutDashboard, play: "Tour dashboard" },
  simulation: { name: "Simulation", icon: FlaskConical, play: "Run simulation" },
  sherlock: { name: "Sherlock", icon: ScanSearch, play: "Run search" },
  connections: { name: "Connections", icon: Handshake, play: "Show call request" },
  atlas: { name: "Atlas", icon: AudioLines, play: "Run Atlas preview" },
} as const;
type View = keyof typeof views;
type ProjectId = keyof typeof projects;

const prompts = [
  { text: "Explore the market", icon: ChartNoAxesColumn },
  { text: "Validate an idea", icon: ClipboardCheck },
  { text: "Find pilot users", icon: UsersRound },
  { text: "Review the website", icon: Search },
] as const;

const progressCopy: Record<View, readonly [string, string, string]> = {
  dashboard: ["Reviewing campaign activity", "Opening the project brief", "Pilot review on the calendar"],
  simulation: ["Simulated participant starts the task", "Simulated participant pauses", "Observation captured"],
  sherlock: ["Scanning sample profiles", "Comparing role and fit", "Sample results ready"],
  connections: ["Opening a saved profile", "Preparing the request", "Demo request pending"],
  atlas: ["Reading the project context", "Preparing a response", "Sample response ready"],
};

function Portrait({ index }: { index: number }) {
  const portraits = ["vibrent_1", "vibrent_7", "vibrent_3"];
  return <span className={styles.portrait}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/demo/workspace/${portraits[index]}.webp`} alt="" width={32} height={32} />
  </span>;
}

function Dashboard({ project, step }: { project: PreviewProject; step: number }) {
  const metrics = [
    ["Campaigns", "campaign"], ["People reached", "reach"],
    ["Showed interest", "interest"], ["Confirmed pilots", "pilot"],
  ];
  return <div className={styles.dashboard}>
    <div className={styles.viewHeading}><h2>Overview<span>.</span></h2><p>{project.name} <span>·</span> {project.city}</p></div>
    <ul className={styles.metrics} data-highlight={step === 1}>
      {metrics.map(([label, print], index) => <li key={label}>
        <span>{label}</span><strong>{project.metrics[index]}</strong>
        <svg aria-hidden="true" viewBox="0 0 64 64"><use href={`/demo/workspace/prints.svg#${print}`} /></svg>
      </li>)}
    </ul>
    <div className={styles.dashboardGrid}>
      <section className={styles.card} data-highlight={step === 2}>
        <h3>Current project</h3>
        <div className={styles.projectBrief}>
          <div><small>{project.field}</small><strong>{project.product}</strong><p>{project.question}</p></div>
          <svg aria-hidden="true" viewBox="0 0 160 130"><use href="/demo/workspace/prints.svg#notebook" /></svg>
        </div>
      </section>
      <section className={styles.card} data-highlight={step === 3}>
        <h3>Calendar</h3>
        <div className={styles.agenda}><CalendarDays size={18}/><div><strong>Pilot review</strong><small>10:30 AM · {project.people[1][0]}</small></div></div>
        <div className={styles.agenda}><ClipboardCheck size={18}/><div><strong>Review the next test</strong><small>2:00 PM · Project team</small></div></div>
      </section>
    </div>
  </div>;
}

function Simulation({ project, step }: { project: PreviewProject; step: number }) {
  return <div className={styles.split}>
    <section className={styles.brief}>
      <div className={styles.paneLabel}><FlaskConical size={17}/> Simulation</div>
      <h2>Watch the first attempt.</h2>
      <p>{project.task}</p>
      <div className={styles.note} data-active={step === 3}>
        <strong>{step === 3 ? "What to change" : "What to watch"}</strong>
        <p>{step === 3 ? project.decision : "Where does someone stop or ask for help?"}</p>
      </div>
    </section>
    <section className={styles.observation}>
      <div className={styles.panelLabel}>Observation room</div>
      <div className={styles.browser} data-step={step}>
        <div className={styles.browserTop}><i/><i/><i/><span>{project.name} preview</span></div>
        <div className={styles.browserBody}>
          <span>{project.field}</span>
          <strong>{project.product}</strong>
          <div className={styles.browserField}>Choose a starting point</div>
          <div className={styles.browserButton}>Continue <ArrowRight size={14}/></div>
          {step > 0 && step < 3 && <MousePointer2 key={step} className={styles.pointer} size={22} aria-hidden="true"/>}
        </div>
      </div>
      <div className={styles.finding}>{step >= 2 ? project.observation : "Simulated participant walkthrough"}</div>
    </section>
  </div>;
}

function Sherlock({ project, step, playing, scannerId }: {
  project: PreviewProject; step: number; playing: boolean; scannerId: string;
}) {
  const scanning = step === 1 || step === 2;
  return <div className={styles.split}>
    <section className={styles.brief}>
      <div className={styles.paneLabel}><ScanSearch size={17}/> Sherlock</div>
      <h2>Find people who can help.</h2>
      <p className={styles.message}>Find people who could test {project.name} in their daily work.</p>
      {step === 3 && <p>Three sample profiles match this brief.</p>}
    </section>
    <section className={styles.scanner} data-scanning={scanning} data-paused={scanning && !playing}>
      <div className={styles.panelLabel}><ScanSearch size={14}/> Professional search</div>
      <h3>{step === 3 ? "3 matches" : scanning ? "Finding your people" : "Ready to search"}</h3>
      {step === 3 ? <ul className={styles.results}>
        {project.people.map(([name, role], index) => <li key={name} style={{ animationDelay: `${index * 75}ms` }}>
          <Portrait index={index}/><div><strong>{name}</strong><small>{role}</small></div><Bookmark size={15} aria-hidden="true"/>
        </li>)}
      </ul> : <div className={styles.machine}><ScanPress idPrefix={scannerId} state={scanning ? "running" : "idle"}/></div>}
      <p className={styles.coverage}>Demo coverage <span><strong>300k</strong> startups · <strong>3,680</strong> profiles</span></p>
    </section>
  </div>;
}

function Connections({ project, step }: { project: PreviewProject; step: number }) {
  return <div className={styles.dashboard}>
    <div className={styles.viewHeading}><h2>Connections<span>.</span></h2><p>People and conversations for {project.name}.</p></div>
    <div className={styles.connectionsGrid}>
      <section className={styles.card} data-highlight={step === 1}>
        <h3><Bookmark size={16}/> Saved profiles</h3>
        <ul className={styles.people}>
          {project.people.slice(0, 2).map(([name, role], index) => <li key={name}>
            <Portrait index={index}/><div><strong>{name}</strong><small>{role}</small></div><Bookmark size={15} aria-hidden="true"/>
          </li>)}
        </ul>
      </section>
      <section className={styles.card} data-highlight={step >= 2}>
        <h3><CalendarDays size={16}/> Connection requests</h3>
        {step < 2 ? <p className={styles.empty}>Call requests appear here.</p> : <div className={styles.request}>
          <Portrait index={0}/><div><strong>{project.people[0][0]}</strong><small>Discuss the {project.name} pilot</small></div>
          <span>{step === 3 ? "Pending" : "Draft"}</span>
        </div>}
      </section>
    </div>
  </div>;
}

function Atlas({ project, step, prompt, onPrompt }: {
  project: PreviewProject; step: number; prompt: number; onPrompt: (index: number) => void;
}) {
  return <div className={styles.atlas}>
    <div className={styles.atlasMark}><AudioLines size={23} aria-hidden="true"/></div>
    <div className={styles.viewHeading}><h2>Atlas<span>.</span></h2><p>What are we building next?</p></div>
    <div className={styles.prompts}>
      {prompts.map(({ text, icon: Icon }, index) => <button type="button" key={text} onClick={() => onPrompt(index)} aria-pressed={step > 0 && prompt === index}>
        <Icon size={16} aria-hidden="true"/>{text}<ArrowUpRight size={13} aria-hidden="true"/>
      </button>)}
    </div>
    <div className={styles.atlasResponse} data-active={step === 3}>
      <strong>{step === 3 ? prompts[prompt].text : `${project.name} context`}</strong>
      <p>{step === 3 ? project.atlas[prompt] : step > 0 ? "Preparing a sample answer…" : "Choose a prompt to see a sample answer."}</p>
    </div>
  </div>;
}

export function WorkspacePreview({ walkthroughHref = "/demo", initialView = "dashboard" }: { walkthroughHref?: string; initialView?: View }) {
  const [projectId, setProjectId] = useState<ProjectId>("ingen-student");
  const [view, setView] = useState<View>(initialView);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [prompt, setPrompt] = useState(0);
  const previewId = useId();
  const project = projects[projectId];
  const action = playing ? "Pause preview" : step === 3 ? "Replay preview" : step > 0 ? "Resume preview" : views[view].play;
  const ActionIcon = playing ? Pause : step === 3 ? RotateCcw : Play;
  const status = step === 0 ? "Interactive demo" : !playing && step < 3 ? "Preview paused" : progressCopy[view][step - 1];

  useEffect(() => {
    if (!playing || step >= 3) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step === 2) setPlaying(false);
    }, step === 1 ? 1550 : 1650);
    return () => window.clearTimeout(timer);
  }, [playing, step, view, projectId, prompt]);

  function selectView(next: View) {
    if (next === view) return;
    setView(next);
    setStep(1);
    setPlaying(true);
  }

  function selectPrompt(index: number) {
    setPrompt(index);
    setStep(1);
    setPlaying(true);
  }

  function togglePlayback() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step === 0 || step === 3) setStep(1);
    setPlaying(true);
  }

  return <section className={styles.frame} aria-label="Interactive Playground preview">
    <nav className={styles.rail} aria-label="Preview tools">
      <div className={styles.brand}><Mark/></div>
      {Object.entries(views).map(([key, { name, icon: Icon }]) => (
        <button type="button" key={key} aria-pressed={view === key} aria-controls={previewId} onClick={() => selectView(key as View)}>
          <Icon size={18} aria-hidden="true"/><span>{name}</span>
        </button>
      ))}
    </nav>
    <div className={styles.workspace}>
      <header className={styles.topbar}>
        <div className={styles.breadcrumb}>Workspace <ChevronRight size={13} aria-hidden="true"/> <strong>{views[view].name}</strong></div>
        <div className={styles.topActions}>
          <label className={styles.picker}>
            <select aria-label="Demo startup" value={projectId} onChange={event => {
              setProjectId(event.target.value as ProjectId);
              setStep(0);
              setPlaying(false);
            }}>
              {Object.entries(projects).map(([key, item]) => <option value={key} key={key}>{item.name}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true"/>
          </label>
          <span className={styles.demoLabel}>Demo</span>
          <Bell className={styles.bell} size={17} aria-hidden="true"/>
        </div>
      </header>
      <div className={styles.scene} id={previewId} key={view}>
        {view === "dashboard" && <Dashboard project={project} step={step}/>}
        {view === "simulation" && <Simulation project={project} step={step}/>}
        {view === "sherlock" && <Sherlock project={project} step={step} playing={playing} scannerId={previewId + "-scanner"}/>}
        {view === "connections" && <Connections project={project} step={step}/>}
        {view === "atlas" && <Atlas project={project} step={step} prompt={prompt} onPrompt={selectPrompt}/>}
      </div>
      <footer className={styles.controls}>
        <button type="button" className={styles.play} onClick={togglePlayback}>
          <ActionIcon size={15} aria-hidden="true"/>{action}
        </button>
        <span className={styles.status} role="status">{step === 3 && <Check size={14} aria-hidden="true"/>}{status}</span>
        <Link href={walkthroughHref}>Full walkthrough <ArrowUpRight size={14} aria-hidden="true"/></Link>
      </footer>
    </div>
  </section>;
}
