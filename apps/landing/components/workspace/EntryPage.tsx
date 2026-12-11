import Image from "next/image";
import localFont from "next/font/local";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SketchIcon } from "@/app/SketchIcon";
import { Mark } from "@/components/ui/Primitives";
import { founderStart, localFounderMode, productLogin, productGoogleLogin } from "@/lib/workspace/founder-product";
import { accountForSession } from "@/lib/workspace/auth";
import { AccountForm } from "./AccountForm";
import entryStyles from "./EntryPage.module.css";
import signInStyles from "./SignIn.module.css";

const editorial = localFont({
  src: "../../public/fonts/newsreader-latin.woff2",
  variable: "--font-entry-serif",
  weight: "200 800",
  display: "swap",
});

function GoogleMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5a12 12 0 0 1-6.9 1.9c-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8V15H5.8a20 20 0 0 0 0 18l6.8-5.1Z" />
      <path fill="#EA4335" d="M24 11.7c3 0 5.7 1 7.8 3l5.9-5.9A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4Z" />
    </svg>
  );
}

export async function EntryPage({ join, fromDemo }: { join: boolean; fromDemo: boolean }) {
  const styles = join ? entryStyles : signInStyles;
  const login = productLogin(join, fromDemo);
  const google = productGoogleLogin(fromDemo);
  // A local workspace cookie must never override the hosted product's session.
  if (!login && await accountForSession())
    redirect(localFounderMode && founderStart ? founderStart : fromDemo ? "/workspace?question=signup" : "/workspace");

  return (
    <main id="main" className={`${styles.page} ${editorial.variable}`} data-entry={join ? "join" : "sign-in"}>
      {!join && <div className={styles.landscape} aria-hidden="true">
        <Image src="/auth/playground-meadow.webp" alt="" fill sizes="(max-aspect-ratio: 8/5) 160vh, 100vw" preload />
      </div>}
      <header className={styles.header}>
        {join ? <Link href="/" className={styles.brand} aria-label="Playground home"><Mark />playground</Link>
          : <Link href="/" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />Back to home</Link>}
        <Link href="/contact" className={styles.help}>Need a hand?</Link>
      </header>
      <div className={styles.stage}>
        {join && <aside className={styles.story} aria-labelledby="entry-story-title">
          <p className={styles.eyebrow}>A little curiosity goes a long way</p>
          <h2 id="entry-story-title">Good questions.<br /><em>Better next moves.</em></h2>
          <p className={styles.storyLead}>A place to explore your market, meet your customers and find out what to build next.</p>
          <div className={styles.researchNote}>
            <span className={styles.noteHeading}>Your next idea starts here</span>
            <div><span><SketchIcon kind="market" />Explore</span><i aria-hidden="true" /><span><SketchIcon kind="audience" />Listen</span><i aria-hidden="true" /><span><SketchIcon kind="test" />Try it</span></div>
            <p>Follow the evidence. Make your next move.</p>
          </div>
          <Link href="/demo" className={styles.demo}>Take a look around <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </aside>}
      <section className={styles.card} aria-labelledby="entry-title">
        {!join && <Link href="/" className={styles.brand} aria-label="Playground home"><Mark />playground</Link>}
        <div className={styles.intro}>
          <h1 id="entry-title">{join ? "Test your next idea." : "Welcome back"}</h1>
          <p>{join ? "Find your audience. Build what they need." : "Sign in to your workspace."}</p>
        </div>
        {!join && (login ? (
          <div className={styles.hosted}>
            <a className={styles.primary} href={login}>Continue with email</a>
          </div>
        ) : <AccountForm join={false} fromDemo={fromDemo} />)}
        {!join && google && <div className={styles.divider}><span>or</span></div>}
        {(google || join) && (google ? (
          <a href={google} className={styles.google}><GoogleMark />Sign in with Google</a>
        ) : (
          <button type="button" className={styles.google} disabled><GoogleMark />Sign in with Google</button>
        ))}
        {join && <div className={styles.divider}><span>or use email</span></div>}
        {join && (login ? (
          <div className={styles.hosted}>
            <p>Continue to your workspace to {join ? "create an account" : "sign in"} with email.</p>
            <a className={styles.primary} href={login}>Continue with email</a>
          </div>
        ) : <AccountForm join={join} fromDemo={fromDemo} />)}
        <p className={styles.switch}>
          {join ? "Already have a workspace?" : "New to Playground?"}{" "}
          <Link href={(join ? "/sign-in" : "/join") + (fromDemo ? "?question=signup" : "")}>
            {join ? "Sign in" : "Create an account"}
          </Link>
        </p>
        {join && <p className={styles.policies}>By creating an account, you agree to our <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>}
      </section>
      </div>
      <footer className={styles.footer}><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer>
    </main>
  );
}
