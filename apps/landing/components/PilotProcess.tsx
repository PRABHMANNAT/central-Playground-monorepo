import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui/Primitives";

const steps = [
  {
    title: "Choose the question",
    copy: "Tell us who the product is for and which decision depends on their feedback.",
    scene: "bridge",
  },
  {
    title: "Plan the session",
    copy: "We turn your question into a task. When useful, we explore scenarios with AI to decide what to check with people.",
    scene: "ridge",
  },
  {
    title: "Watch people try it",
    copy: "We recruit participants who fit your audience and test the idea, prototype or feature with them.",
    scene: "stream",
  },
  {
    title: "Review what happened",
    copy: "See what participants understood, where they hesitated and what to change before your next release.",
    scene: "meadow",
  },
];

export function PilotProcess() {
  return (
    <section id="how-it-works" className="pilot-process" aria-labelledby="pilot-process-title">
      <div className="container process-spread">
        <div className="process-landscape" aria-hidden="true">
          <Image
            src="/brand/process-valley.webp"
            alt=""
            fill
            unoptimized
          />
        </div>
        <div className="process-preface">
          <h2 id="pilot-process-title">How a pilot <em>test works.</em></h2>
          <p>Start with one decision you need to make. We agree on the participants, price and timing before recruiting begins.</p>
          <Link href="/about" className="text-link">Why Playground <Arrow /></Link>
        </div>
        <ol className="process-sequence" role="list">
          {steps.map(({ title, copy, scene }, index) => (
            <li className="process-card" key={title}>
              <div className="process-card-art" data-scene={scene} aria-hidden="true" />
              <div className="process-card-content">
                <span className="process-card-number" aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
