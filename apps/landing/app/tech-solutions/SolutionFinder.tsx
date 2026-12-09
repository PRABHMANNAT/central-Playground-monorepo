"use client";
import { useState } from "react";
import { ArrowUpRight, Check, Lightbulb } from "lucide-react";
import styles from "./studio.module.css";
const ideas = [
  { problem: "We’re missing enquiries", title: "Make every hello count.", text: "Give customers a way to get through when your team is busy. Capture the useful details and put them in the right hands.", tools: ["AI receptionist", "Enquiry capture", "Booking support"] },
  { problem: "There’s too much admin", title: "Get some of your day back.", text: "Map the steps you repeat, then connect them. A form can update a record, notify the right person and prepare the next action.", tools: ["Workflow automation", "CRM integration", "Follow-up emails"] },
  { problem: "Our website needs work", title: "Give your business a better front door.", text: "Help visitors understand what you offer and take the next step, with a clear, fast website that works on their phone too.", tools: ["Website design", "Booking or checkout", "Enquiry forms"] },
  { problem: "Everything is scattered", title: "Bring the moving pieces together.", text: "Make it easier to see what’s happening, what’s missing and who needs to act. Start with the information your team actually uses.", tools: ["Custom dashboard", "Customer portal", "Connected records"] },
];
export function SolutionFinder() {
  const [selected,setSelected] = useState(0);
  const idea=ideas[selected];
  return <section className={styles.finder} aria-labelledby="finder-title"><div className={styles.finderCopy}><p className={styles.eyebrow}>START WITH THE PROBLEM</p><h2 id="finder-title">Sound familiar?</h2><p>You don’t need to know what to build yet.<br />Start with what you wish worked better.</p><div className={styles.choices} role="group" aria-label="What is slowing your business down?">{ideas.map((item,i)=><button key={item.problem} type="button" aria-pressed={selected===i} aria-controls="solution-idea" onClick={()=>setSelected(i)}>{item.problem}<ArrowUpRight size={18} /></button>)}</div></div><div className={styles.idea} id="solution-idea" aria-live="polite" aria-atomic="true"><Lightbulb size={38} strokeWidth={1.4} /><span className={styles.miniLabel}>A POSSIBLE STARTING POINT</span><h3>{idea.title}</h3><p>{idea.text}</p><ul>{idea.tools.map(tool=><li key={tool}><Check size={16} />{tool}</li>)}</ul><a className={styles.darkButton} href="#project">Talk through your situation <ArrowUpRight size={18} /></a></div></section>;
}
