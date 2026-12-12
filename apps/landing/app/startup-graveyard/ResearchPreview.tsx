"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check, FileText, Search } from "lucide-react";
import styles from "./archive.module.css";

const examples = [
  { label: "Switching", question: "What makes people switch?", finding: "A saved library can be part of the product’s value.", source: "Pocket case file", href: "/startup-graveyard/pocket", next: "Ask readers to walk through moving their saved articles.", detail: "Look for what they kept, what they left behind, and where the move became difficult." },
  { label: "Pricing", question: "What would people pay for?", finding: "A useful feature still needs a buyer with a reason to pay.", source: "Pricing research guide", href: "/market-research", next: "Ask about the last tool they paid for and the problem it solved.", detail: "Record actual spending and current workarounds before testing a price." },
  { label: "First release", question: "What should we build first?", finding: "Start with the step that blocks the customer’s progress.", source: "Product study guide", href: "/run-a-test", next: "Watch someone complete the core task with a simple prototype.", detail: "Note where they hesitate, what they expect, and whether they finish." },
];

export default function ResearchPreview() {
  const [selected, setSelected] = useState(0);
  const [saved, setSaved] = useState(false);
  const item = examples[selected];
  return <section className={styles.researchDemo} aria-labelledby="research-demo-title">
    <div className={styles.demoIntro}>
      <p className={styles.eyebrow}>Interactive examples</p>
      <h2 id="research-demo-title">What would you ask a customer?</h2>
      <p>Pick a topic to see a source, a question and a task you can try in your next interview.</p>
      <div className={styles.questionChoices} aria-label="Example research questions">
        {examples.map((example, index) => <button key={example.label} type="button" aria-pressed={index === selected} onClick={() => { setSelected(index); setSaved(false); }}>{example.label}<ArrowUpRight size={15} /></button>)}
      </div>
      <Link className={styles.glassButton} href="/product?view=decisions#walkthrough">See the decision board <ArrowUpRight size={16} /></Link>
    </div>
    <div className={styles.demoFrame}>
      <div className={styles.demoBackdrop} aria-hidden="true"><span>RESEARCH SPACE</span><div>Source notes</div><div>Customer questions</div><div>Next decision</div></div>
      <div className={styles.demoWindow}>
        <header><span><Search size={15} /> Playground research</span><small>Interactive example</small></header>
        <div className={styles.demoResponse} aria-live="polite">
          <p className={styles.questionBubble}>{item.question}</p>
          <p className={styles.finding}>{item.finding}</p>
          <Link className={styles.sourceCard} href={item.href}><FileText size={18} /><span><strong>{item.source}</strong><small>Open the source or guide</small></span><ArrowUpRight size={16} /></Link>
          <div className={styles.testCard}><span>NEXT TEST</span><h3>{item.next}</h3><p>{item.detail}</p></div>
        </div>
        <footer><span>{saved ? "Saved in this preview only" : "Preview only"}</span><button type="button" onClick={() => setSaved(!saved)} aria-pressed={saved}>{saved ? <Check size={15} /> : <Bookmark size={15} />}{saved ? "Saved" : "Save example"}</button></footer>
      </div>
    </div>
  </section>;
}
