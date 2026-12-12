"use client";

import Image from "next/image";
import { Check, Pause, Play, Search, SlidersHorizontal } from "lucide-react";
import { SherlockPress } from "./SherlockPress";
import { useAutoplay } from "./useAutoplay";
import styles from "./SherlockDemo.module.css";

// The scanner timing and capture progression adapt the product's network-scan demo.
const delays = [3000, 6100, 3500, 5000] as const;
const profiles = [
  { name: "Alex Rivera", role: "Career coach", reason: "Helps people prepare for interviews", avatar: "vibrent_1" },
  { name: "Jamie Morgan", role: "Independent consultant", reason: "Recently explored career tools", avatar: "vibrent_3" },
  { name: "Sam Kim", role: "Returning analyst", reason: "Preparing for a career change", avatar: "vibrent_5" },
];
const expertProfiles = [
  { name: "Alex Rivera", role: "Cybersecurity expert", reason: "Advises teams on security and risk", avatar: "vibrent_1" },
  { name: "Jamie Morgan", role: "Head of Sales, IBM Sydney", reason: "Leads enterprise sales teams", avatar: "vibrent_3" },
  { name: "Sam Kim", role: "VP of Product", reason: "Runs pilot programmes for new products", avatar: "vibrent_5" },
];
const labels = ["Your pilot brief", "Checking roles and experience", "A match worth a closer look", "Your shortlist is ready to review"];

export function SherlockDemo({ expertSearch = false }: { expertSearch?: boolean }) {
  const { root, stage: animatedStage, paused, reducedMotion, resting, toggle } = useAutoplay(delays);
  const stage = reducedMotion ? 3 : animatedStage;
  return <div ref={root} className={styles.demo} data-sherlock-stage={stage} data-resting={resting} aria-label="Illustrative Sherlock participant search">
    <div className={styles.backWindow}>
      <header className={styles.windowBar}><Search size={15}/><strong>Sherlock</strong><span>Profile scanner</span></header>
      <div className={styles.brief}>
        <small>{expertSearch ? "EXAMPLE PARTICIPANT SEARCH" : "WHO SHOULD TRY YOUR PRODUCT?"}</small>
        <strong>{expertSearch ? "Find your test users across 3,600 profiles" : "People preparing for their next interview"}</strong>
        <div><span>{expertSearch ? "Industry experts" : "Career tools"}</span><span>Pilot testers</span><SlidersHorizontal size={13}/></div>
      </div>
      <div className={styles.machine}><SherlockPress state={stage === 1 ? "running" : stage === 0 ? "idle" : "complete"} capture={stage > 1 ? "alex" : undefined}/></div>
      <div className={styles.scanStatus}><span>{labels[stage]}</span><span>{stage < 2 ? "Comparing fit" : "Review matches"}</span></div>
      <div className={styles.progress} aria-hidden="true"><i /></div>
    </div>
    <div className={styles.frontWindow}>
      <header className={styles.shortlistBar}><span className={styles.folder}><Search size={13}/></span><strong>Pilot shortlist</strong><span>Example</span></header>
      <div className={styles.results}>
        <h3>Start with the right people.</h3>
        <p>A reason for every match.</p>
        <div className={styles.profileList}>
          {(expertSearch ? expertProfiles : profiles).map((profile, index) => <div key={profile.name} className={styles.profile} data-matched={stage >= 2 && (index === 0 || stage === 3)}>
            <Image src={"/research/avatars/" + profile.avatar + ".webp"} alt="" width={39} height={39} />
            <div><strong>{profile.name}<span>{profile.role}</span></strong><small>{profile.reason}</small></div>
            <Check size={15} aria-hidden="true" />
          </div>)}
        </div>
        <div className={styles.resultFooter}><span>Illustrative profiles</span>{!reducedMotion && <button type="button" onClick={toggle} aria-label={paused ? "Play Sherlock animation" : "Pause Sherlock animation"}>{paused ? <Play size={13}/> : <Pause size={13}/>}<span>{paused ? "Play" : "Pause"}</span></button>}</div>
      </div>
    </div>
  </div>;
}
