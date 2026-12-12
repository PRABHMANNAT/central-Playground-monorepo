"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check, FileText, Search, BookOpen, Code, Database } from "lucide-react";
import styles from "./archive.module.css";

const examples = [
  { label: "Switching", name: "Pocket", slug: "pocket", icon: BookOpen, context: "A reading app for people with years of bookmarks", question: "What would make a reader switch?", source: "Pocket case file", href: "/startup-graveyard/pocket", task: "Ask a reader to move their saved articles. Can they find a favorite using their old tags?" },
  { label: "Pricing", name: "RethinkDB", slug: "rethinkdb", icon: Database, context: "A hosted database for small engineering teams", question: "What would people pay for?", source: "Pricing research guide", href: "/market-research", task: "Ask who handled the last outage, how long it took and who could approve paying for support." },
  { label: "First release", name: "Developer Story", slug: "stack-overflow-developer-story", icon: Code, context: "A portfolio builder for software developers", question: "What should we build first?", source: "Product study guide", href: "/run-a-test", task: "Watch a developer share a project with a recruiter. Which details do they copy by hand?" },
];

export default function ResearchPreview() {
  const [selected, setSelected] = useState(0);
  const [saved, setSaved] = useState(false);
  const item = examples[selected];
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  return <section className={styles.researchDemo} aria-labelledby="research-demo-title">
    <div className={styles.demoIntro}>
      <p className={styles.eyebrow}>Playground Market Intelligence</p>
      <h2 id="research-demo-title">What can past startups teach you?</h2>
      <ul className={styles.capabilities}>
        <li><strong>Find a relevant case.</strong> Compare your product and audience with companies in the Startup Graveyard.</li>
        <li><strong>Check the evidence.</strong> Read what the team published and see what’s still unknown.</li>
        <li><strong>Plan your next interview.</strong> Pick a question about switching, pricing or your first release.</li>
      </ul>
      <Link className={styles.glassButton} href="/demo?view=decisions">See the decision board <ArrowUpRight size={16} /></Link>
    </div>
    <div className={styles.demoFrame} ref={frame}>
      <div className={styles.demoWindow}>
        <header><span><Search size={17} /> Atlas · Case search</span><small>Interactive preview</small></header>
        <div className={styles.questionChoices} role="group" aria-label="Choose an example">
          {examples.map((example, index) => <button key={example.label} type="button" aria-pressed={index === selected} onClick={() => { setSelected(index); setSaved(false); }}>{example.label}</button>)}
        </div>
        <div aria-live="polite">
          <div className={styles.context}><span>Your startup</span><p>{item.context}</p></div>
          <div className={styles.scan} key={item.label} data-visible={visible}>
            <div className={styles.reel} aria-hidden="true">
              {[1, 2].map(offset => {
                const profile = examples[(selected + offset) % examples.length];
                return <div key={profile.slug}><profile.icon size={21} />{profile.name}</div>;
              })}
            </div>
            <Link href={"/startup-graveyard/" + item.slug}>
              <item.icon size={21} />{item.name}<ArrowUpRight size={16} />
            </Link>
          </div>
          <p className={styles.goal}>Startup Graveyard · 300,000 failed startups</p>
          <div className={styles.testCard}><span>Question to test</span><h3>{item.question}</h3><p>{item.task}</p>
            <Link className={styles.sourceCard} href={item.href}><FileText size={15} />{item.source}<ArrowUpRight size={14} /></Link>
          </div>
        </div>
        <footer><span>{saved ? "Saved in this preview only" : "Preview only"}</span><button type="button" onClick={() => setSaved(!saved)} aria-pressed={saved}>{saved ? <Check size={15} /> : <Bookmark size={15} />}{saved ? "Saved" : "Save example"}</button></footer>
      </div>
    </div>
  </section>;
}
