"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Check, Search, ScanLine, ClipboardCheck, FileText } from "lucide-react";
import { Mark } from "@/components/ui/Primitives";
import styles from "./HeroShowcase.module.css";

const steps = [
  { label: "Your question", icon: FileText },
  { label: "Market research", icon: Search },
  { label: "Product test", icon: ScanLine },
  { label: "Next decision", icon: ClipboardCheck },
];

export function HeroShowcase() {
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [onScreen, setOnScreen] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || !onScreen) return;
    const timer = setTimeout(() => setStage(current => (current + 1) % steps.length), stage === 0 ? 5500 : 6500);
    return () => clearTimeout(timer);
  }, [stage, paused, reducedMotion, onScreen]);

  const resting = paused || reducedMotion || !onScreen;
  return (
    <div ref={root} className={styles.showcase} data-stage={stage} data-resting={resting} aria-label="Autoplaying example product study">
      <div className={styles.topbar}>
        <div className={styles.project}><Mark /><span>JobPitch <span className={styles.slash}>/</span> <strong>Product study</strong></span></div>
        <div className={styles.playback}><span>Example walkthrough</span>
          {!reducedMotion && <button type="button" aria-label={paused ? "Play example animation" : "Pause example animation"} onClick={() => setPaused(!paused)}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>}
        </div>
      </div>
      <p className={styles.screenReader}>An animated example compares career tools, identifies disappearing signup labels and recommends testing persistent labels with prospective customers.</p>
      <div className={styles.body} aria-hidden="true">
        <div className={styles.sidebar}>
          <p>Research workspace</p>
          {steps.map(({ label, icon: Icon }, index) => <div key={label} data-current={index === stage}><Icon size={16}/><span>{label}</span>{index < stage && <Check className={styles.done} size={13}/>}</div>)}
          <div className={styles.projectNote}><span>JP</span><p>JobPitch Studio<small>Interview preparation</small></p></div>
        </div>
        <div className={styles.viewport}>
          {stage === 0 && <div className={styles.slide}>
            <div className={styles.slideHeading}><span>Study brief</span><h3>Every good test starts<br />with a question.</h3></div>
            <div className={styles.questionBox}><span>What would you like to find out?</span><p className={styles.typed}>Can a new visitor finish signup?</p><div><span>JobPitch Studio</span><span>Website review</span></div></div>
            <div className={styles.working}><Search size={14}/><span>Finding a place to start</span><i /></div>
          </div>}
          {stage === 1 && <div className={styles.slide}>
            <div className={styles.slideHeading}><span>Market research</span><h3>Understand the alternatives.</h3></div>
            <div className={styles.comparison}>
              <div><span>Product</span><span>Where practice starts</span></div>
              <div><strong>JobPitch Studio</strong><p>A saved career story</p></div>
              <div><strong>GetInterviewLoop</strong><p>Practice with follow-up questions</p></div>
            </div>
            <div className={styles.insight}><Search size={16}/><p><strong>Audience to explore</strong>People preparing for interviews who recently tried a career tool.</p></div>
          </div>}
          {stage === 2 && <div className={styles.slide}>
            <div className={styles.slideHeading}><span>Simulated first visit</span><h3>See the moment context disappears.</h3></div>
            <div className={styles.testGrid}>
              <div className={styles.signup}>
                <div className={styles.browser}>jobpitch.studio/login</div>
                <div className={styles.formPreview}><strong>Create your account</strong><div className={styles.nameField}><span>Name</span><b>Alex Morgan</b></div><div>Email address</div><div>Password</div></div>
                <div className={styles.cursor} />
              </div>
              <div className={styles.finding}><span>Signup finding</span><strong>The field label disappears.</strong><p>Once a name is entered, the placeholder no longer tells the visitor what belongs here.</p><small>Simulated observation</small></div>
            </div>
          </div>}
          {stage === 3 && <div className={styles.slide}>
            <div className={styles.slideHeading}><span>Next decision</span><h3>Turn the finding into a better test.</h3></div>
            <div className={styles.decision}><ClipboardCheck size={25}/><div><strong>Keep signup labels visible.</strong><p>Then watch a prospective customer try the revised form.</p></div></div>
            <div className={styles.nextSteps}><span><Check size={15}/>Add persistent field labels</span><span><Check size={15}/>Retest after autofill</span><span><Check size={15}/>Prepare a customer interview</span></div>
            <div className={styles.finish}>One question. Evidence you can act on.</div>
          </div>}
        </div>
      </div>
      <div className={styles.sequence} aria-hidden="true">
        {steps.map(({label}, index) => <span key={label} data-current={stage === index}><i /><b>{label}</b></span>)}
      </div>
    </div>
  );
}
