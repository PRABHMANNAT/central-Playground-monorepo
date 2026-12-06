import type { Metadata } from "next";
import Link from "next/link";
import { WaitlistForm } from "@/components/WaitlistForm";
import { SignupPaths } from "@/components/SignupPaths";
import { Arrow } from "@/components/ui/Primitives";
import { hasGmailConfiguration } from "@/lib/gmail";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Get early access",
  description: "Get early access to pilot customers for your idea, prototype or next feature. Choose LinkedIn, phone or email so we can get in touch.",
  alternates: { canonical: "/waitlist" },
};

export default function WaitlistPage() {
  return (
    <main id="main" className="waitlist-page signup-page">
      <SignupPaths active="waitlist" />
      <div className="container waitlist-layout">
        <div className="waitlist-copy">
          <h1>Find your<br /><span>pilot customers.</span></h1>
          <p>Tell us how to reach you. When a pilot opens up, we’ll ask about your audience and the question you want to test.</p>
          <Link className="text-link waitlist-preview-link" href="/run-a-test">Have a product link? Request a test <Arrow /></Link>
        </div>
        <WaitlistForm available={hasGmailConfiguration()} />
      </div>
    </main>
  );
}
