import { meetUrl } from "@/lib/application-links";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Circle, CircleDot, Clock3, CornerDownRight, Crosshair, ExternalLink, Flag, Link2, LockKeyhole, MousePointer2, Pause, Play, Radio, UsersRound, Video } from "lucide-react";
import { useId, useState } from "react";
import { evidence, type FindingId } from "./walkthrough";
import styles from "./DemoConsole.module.css";

export const replayDuration = 16;
export function timestamp(seconds: number) {
  return "00:" + String(seconds).padStart(2, "0");
}

type TheatreProps = {
  finding: FindingId;
  second: number;
  playing: boolean;
  onSeek: (second: number) => void;
  onPlayback: () => void;
  inspected: boolean;
};

export function Theatre({ finding, second, playing, onSeek, onPlayback, inspected }: TheatreProps) {
  const id = useId();
  const atField = finding === "signup-label";
  const filled = second >= 6 && atField;
  const annotated = second >= 6 || inspected;
  return <>
    <div className={styles.browser}>
      <div className={styles.address}><span><LockKeyhole size={12} />jobpitch.studio/login</span><span className={styles.browserDots} aria-hidden="true"><i/><i/><i/></span></div>
      <div className={styles.capture} role="img" aria-label={atField ? "JobPitch signup capture with the name field under inspection" : "JobPitch account heading with no selected pass information"}>
        <div className={styles.art}>
          <Image unoptimized loading="eager" src="/demo/jobpitch-signup.webp" alt="" width={1200} height={780} />
          {filled && <span className={styles.typedName}>Alex Morgan</span>}
          {annotated && <span className={styles.annotation} data-target={atField ? "field" : "offer"}><i/><i/><i/><i/><span>{atField ? "01" : "02"}</span></span>}
          {annotated && <span className={styles.cursor} data-target={atField ? "field" : "offer"}><MousePointer2 size={21} fill="currentColor"/><b>Socrates</b></span>}
        </div>
      </div>
      <div className={styles.player}>
        <button aria-label={playing ? "Pause replay" : "Play replay"} title={playing ? "Pause replay" : "Play replay"} onClick={onPlayback} type="button">{playing ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}</button>
        <label className={styles.sr} htmlFor={id}>Replay position</label>
        <input id={id} type="range" min={0} max={replayDuration} step={1} value={second} onChange={(event) => onSeek(Number(event.target.value))} aria-valuetext={timestamp(second)} />
        <span>{timestamp(second)} / {timestamp(replayDuration)}</span>
      </div>
    </div>
    <div className={styles.findingNote} aria-live="polite"><Flag size={16} aria-hidden="true"/><span><small>{atField ? "Finding 01" : "Finding 02"} · Onboarding</small><strong>{evidence[finding].title}</strong></span></div>
    {inspected && <p className={styles.findingDetail}>{evidence[finding].action}</p>}
  </>;
}

const comparisons = [
  { product: "JobPitch Studio", mark: "JP", kind: "Product under study", summary: "Select a confirmed career story to prepare an interview answer.", url: "https://jobpitch.studio/features/interview-preparation" },
  { product: "GetInterviewLoop", mark: "IL", kind: "Alternative", summary: "Practise defending a career story through follow-up questions.", url: "https://getinterviewloop.com/" },
];

export function MarketEvidence() {
  return <div className={styles.dataPanel}>
    {comparisons.map((row) => <div className={styles.sourceRow} key={row.product}>
      <span className={styles.initials}>{row.mark}</span>
      <div><small>{row.kind}</small><h3>{row.product}</h3><p>{row.summary}</p></div>
      <a href={row.url} aria-label={"Open " + row.product + " source"}><ExternalLink size={16}/></a>
    </div>)}
    <div className={styles.panelFoot}><Link2 size={15}/> Public product pages · December 2026 study</div>
  </div>;
}

export function PeopleEvidence() {
  const [step, setStep] = useState<"criteria" | "invite" | "meet">("criteria");
  return <div className={styles.dataPanel}>
    <div className={styles.rowTitle}><span className={styles.bigIcon}><UsersRound size={22}/></span><div><small>Sherlock / Sample brief</small><h3>Candidates preparing for an interview</h3></div></div>
    {step === "criteria" && <><p>Recruit people preparing for an interview who tried a career tool in the past month.</p><div className={styles.promptBox}><b>Opening question</b>“Show me how you’d start a practice session. Talk me through any moment you hesitate.”</div><button className={styles.panelButton} type="button" onClick={() => setStep("invite")}>Review sample invitation <ArrowUpRight size={15}/></button></>}
    {step === "invite" && <><p>“Would you show us how you would sign up for an interview-prep tool? We’d like to hear what you expect at each step.”</p><p className={styles.quiet}>The founder reviews the wording and participant fit before sending an invitation.</p><button className={styles.panelButton} type="button" onClick={() => setStep("meet")}>Preview meeting handoff <Video size={15}/></button></>}
    {step === "meet" && <><p>After a participant accepts, agree on a time and share a Playground Meet room with the interview question attached.</p><div className={styles.promptBox}><b>Sample agenda</b>Try signup · Explain each field · Describe the selected offer</div><a className={styles.panelButton} href={meetUrl}>Open Playground Meet <ArrowUpRight size={15}/></a><button type="button" className={styles.textButton} onClick={() => setStep("criteria")}>Back to screening brief</button></>}
  </div>;
}

export function DecisionEvidence({onFinish, finished}: {onFinish: () => void; finished: boolean}) {
  const [tested, setTested] = useState(finished);
  return <div className={styles.dataPanel}>
    <div className={styles.rowTitle}><span className={styles.bigIcon}><Clock3 size={21}/></span><div><small>Illustrative retest · Week two</small><h3>Keep labels visible after entry</h3></div></div>
    <div className={styles.boardRow}><CircleDot size={16}/><span>To investigate</span><b>Check interest with pilot users</b></div>
    <div className={styles.boardRow}>{tested ? <Check size={16}/> : <Radio size={16}/>}<span>{tested ? "Decided" : "Testing"}</span><b>Retest signup after autofill</b></div>
    <div className={styles.boardRow}><Circle size={16}/><span>Decided</span><b>Add persistent field labels</b></div>
    <button className={styles.panelButton} type="button" disabled={tested} onClick={() => setTested(true)}>{tested ? <Check size={15}/> : <Crosshair size={15}/>} {tested ? "Example retest reviewed" : "Review example retest"}</button>
    {tested && <p className={styles.findingDetail}>In the example revision, the name and email labels remain visible after entry. Whether this helps real customers is still open.</p>}
    {tested && <div className={styles.finish}>{finished ? <Link href="/join?question=signup">Try this in your workspace <ArrowUpRight size={15}/></Link> : <button type="button" onClick={onFinish}>Finish walkthrough <CornerDownRight size={15}/></button>}</div>}
  </div>;
}




