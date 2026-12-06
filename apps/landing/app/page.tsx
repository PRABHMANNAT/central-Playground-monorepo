import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CirclePlay,
  Flag,
  Focus,
  ScanLine,
  Telescope,
  Video,
} from "lucide-react";
import { WorkspacePreview } from "@/components/demo/WorkspacePreview";
import { Mark } from "@/components/ui/Primitives";
import { siteDescription, siteOrigin } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main" className="pg-home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Playground",
            url: siteOrigin,
            description: siteDescription,
            logo: siteOrigin + "/brand/icon-180.png",
          }),
        }}
      />
      <section className="pg-hero" aria-labelledby="home-title">
        <div className="pg-valley" aria-hidden="true" />
        <div className="pg-intro pg-wrap">
          <h1 id="home-title">
            Know what to <em>test next.</em>
          </h1>
          <p>
            Study your competitors, watch simulated customers try your product,
            and meet the people who might buy it. One workspace for your next
            decision.
          </p>
          <div className="pg-actions">
            <Link className="pg-button pg-ink" href="/join">
              Join workspace <ArrowUpRight size={17} />
            </Link>
            <Link className="pg-button pg-paper" href="/demo">
              <CirclePlay size={18} /> Explore the demo
            </Link>
          </div>
        </div>
        <div className="pg-console-wrap">
          <WorkspacePreview />
        </div>
      </section>
      <section
        className="pg-route pg-wrap"
        id="how-it-works"
        aria-labelledby="route-heading"
      >
        <div className="pg-sectionhead">
          <div className="pg-kicker">
            <Telescope size={16} /> How Playground works
          </div>
          <h2 id="route-heading">
            Find your bearings
            <br />
            in a new market.
          </h2>
          <p>
            Building in a new market feels like arriving in a city you’ve never
            visited. You know where you want to go. The hard part is knowing
            which turn to take.
          </p>
        </div>
        <div className="pg-routes">
          <Link href="/market-research">
            <span className="pg-route-icon">
              <BookOpen />
            </span>
            <div>
              <h3>Who else has tried this?</h3>
              <p>
                Compare competitors, pricing and startup histories. Follow a
                finding back to its source.
              </p>
            </div>
            <ArrowUpRight />
          </Link>
          <Link href="/simulation-theatre">
            <span className="pg-route-icon">
              <ScanLine />
            </span>
            <div>
              <h3>Where does the product get in the way?</h3>
              <p>
                Watch a simulated first visit. Select the moment a customer
                loses their place.
              </p>
            </div>
            <ArrowUpRight />
          </Link>
          <Link href="/human-research">
            <span className="pg-route-icon">
              <Video />
            </span>
            <div>
              <h3>Would a customer have the same problem?</h3>
              <p>
                Find a pilot customer or industry expert. Take your question
                into Playground Meet.
              </p>
            </div>
            <ArrowUpRight />
          </Link>
        </div>
      </section>
      <section className="pg-archive">
        <div className="pg-wrap pg-feature">
          <div>
            <div className="pg-kicker">
              <BookOpen size={16} /> Startup Graveyard
            </div>
            <h2>Someone’s last chapter could shape your first.</h2>
            <p>
              Read what happened to products that closed and the decisions their
              teams described. Look up the original account before you draw a
              conclusion.
            </p>
            <Link className="pg-inline" href="/startup-graveyard">
              Explore the Startup Graveyard <ArrowRight size={18} />
            </Link>
          </div>
          <div className="pg-index">
            <div className="pg-indexhead">
              <BookOpen size={19} /> From the archive
            </div>
            {[
              ["RethinkDB", "Company closure", "2016", "rethinkdb"],
              [
                "Developer Story",
                "Product sunset",
                "2022",
                "stack-overflow-developer-story",
              ],
              ["Pocket", "Product shutdown", "2025", "pocket"],
            ].map(([name, kind, year, slug]) => (
              <Link key={slug} href={"/startup-graveyard/" + slug}>
                <span className="pg-year">{year}</span>
                <span>
                  <strong>{name}</strong>
                  <small>{kind}</small>
                </span>
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="pg-week pg-wrap">
        <div className="pg-week-sheet">
          <div className="pg-sheetbar">
            <Flag size={17} /> JobPitch Studio <span>Example week</span>
          </div>
          <div className="pg-weekrow">
            <span className="pg-weekicon">
              <Focus />
            </span>
            <div>
              <small>PRODUCT RETEST</small>
              <strong>Can applicants still see the field label?</strong>
              <p>Compare the original signup with the revised form.</p>
            </div>
          </div>
          <div className="pg-weekrow">
            <span className="pg-weekicon">
              <Telescope />
            </span>
            <div>
              <small>COMPETITOR WATCHLIST</small>
              <strong>Review a change to a competing plan</strong>
              <p>Check the source before updating your pricing brief.</p>
            </div>
          </div>
          <Link href="/demo?view=decisions" className="pg-sheetfoot">
            <Check size={16} /> View the example decision board{" "}
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <div>
          <div className="pg-kicker">
            <ArrowDownRight size={16} /> After the first study
          </div>
          <h2>
            You shipped the fix.
            <br />
            What changed?
          </h2>
          <p>
            Keep the question, the evidence and your decision together. When a
            release or a competitor changes the picture, your team knows what to
            revisit.
          </p>
          <Link className="pg-inline" href="/pricing">
            See how the workspace is priced <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section className="pg-close">
        <div className="pg-wrap">
          <Mark />
          <h2>
            What are you trying
            <br />
            to find out?
          </h2>
          <Link className="pg-button pg-lime" href="/join">
            Join workspace <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
