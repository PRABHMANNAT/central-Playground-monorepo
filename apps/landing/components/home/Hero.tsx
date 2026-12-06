import Image from "next/image";
import { TrackedLink } from "@/components/TrackedLink";
import { Arrow } from "@/components/ui/Primitives";

export function Hero() {
  return (
    <section className="home-hero field-hero" aria-labelledby="home-title">
      <div className="scene-art">
        <Image className="world-art" src="/brand/mountain-dawn.webp" alt="" fill sizes="(max-width: 767px) 960px, (max-width: 1664px) 96vw, 1560px" loading="eager" fetchPriority="high" />
      </div>
      <div className="container field-spread">
        <div className="field-intro">
          <h1 id="home-title">Find your <em>pilot users.</em></h1>
          <p className="home-hero-lead">We recruit people who fit your audience, watch them try your idea or prototype, and show you what to fix before you launch.</p>
          <div className="home-actions">
            <TrackedLink href="/waitlist" className="button" event="hero_waitlist_click">Find my pilot users <Arrow /></TrackedLink>
            <TrackedLink href="/#how-it-works" className="text-link" event="hero_how_it_works_click">See how it works <Arrow /></TrackedLink>
          </div>
        </div>
      </div>
    </section>
  );
}
