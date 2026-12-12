import Image from "next/image";
import localFont from "next/font/local";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, MessagesSquare } from "lucide-react";
import { Mark } from "@/components/ui/Primitives";
import { connected, localStart, type JoinRole, productLogin, productGoogleLogin } from "@/lib/workspace/founder-product";
import { accountForSession } from "@/lib/workspace/auth";
import { providerEnabled } from "@/lib/workspace/providers";
import { AccountForm } from "./AccountForm";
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

export async function EntryPage({ join, fromDemo, role, next, referral, providerError }: { providerError?: string; join: boolean; fromDemo: boolean; role?: JoinRole; next: string; referral: string }) {
  const styles = signInStyles;
  const choosing = connected && join && !role;
  const params = new URLSearchParams();
  if (fromDemo) params.set("question", "signup");
  if (referral) params.set("ref", referral);
  if (next) params.set("next", next);
  const login = productLogin(join, fromDemo, role, next, referral);
  const query = new URLSearchParams([...params, ["mode", join ? "join" : "sign-in"]]);
  const google = productGoogleLogin(fromDemo, join, role, next, referral)
    ?? (providerEnabled("google") ? "/auth/google?" + query : null);
  const chatgptLabel = join ? "Continue with ChatGPT" : "Sign in with ChatGPT";
  const googleLabel = join ? "Continue with Google" : "Sign in with Google";
  // A local workspace cookie must never override the hosted product's session.
  if (!login && await accountForSession())
    redirect(localStart(fromDemo, next) ?? (fromDemo ? "/workspace?question=signup" : "/workspace"));

  return (
    <main id="main" className={`${styles.page} ${editorial.variable}`} data-entry={join ? "join" : "sign-in"}>
      <div className={styles.landscape} aria-hidden="true">
        <Image src="/auth/playground-meadow.webp" alt="" fill sizes="(max-aspect-ratio: 8/5) 160vh, 100vw" preload />
      </div>
      <header className={styles.header}>
        <Link href="/" className={styles.back}><ArrowLeft size={16} aria-hidden="true" />Back to home</Link>
        <Link href="/contact" className={styles.help}>Need a hand?</Link>
      </header>
      <div className={styles.stage}>
      <section className={styles.card} aria-labelledby="entry-title">
        <Link href="/" className={styles.brand} aria-label="Playground home"><Mark />playground</Link>
        <div className={styles.intro}>
          <h1 id="entry-title">{choosing ? "Join Playground" : join ? "Create an account" : "Welcome back"}</h1>
          {choosing && <p>How will you use Playground?</p>}
          {join && role && <p>Set up your {role} workspace.</p>}
        </div>
        {!choosing && <>
          <div className={styles.providers}>
            {google ? (
              <a href={google} aria-label={googleLabel}><GoogleMark />Google</a>
            ) : (
              <button disabled type="button" aria-label={googleLabel}>Google <small>Unavailable</small></button>
            )}
            {providerEnabled("openai") ? (
              <a data-oai-siwc-button="" href={"/auth/openai?" + query} aria-label={chatgptLabel} className={styles.chatgpt}>ChatGPT</a>
            ) : (
              <button disabled type="button" aria-label={chatgptLabel}>ChatGPT <small>Unavailable</small></button>
            )}
          </div>
          {providerError && <p role="alert" className={styles.providerError}>
            {providerError === "account" ? "Use your original sign-in method or create an account." : "Sign-in didn’t finish. Please try again."}
          </p>}
          <div className={styles.divider}><span>{login ? "or" : "or use email"}</span></div>
        </>}
        {choosing ? <div className={styles.roles}>
          {(["founder", "tester"] as const).map(option => (
            <Link key={option} href={"/join?" + new URLSearchParams([...params, ["role", option]])}>
              {option === "founder" ? <Compass aria-hidden="true" /> : <MessagesSquare aria-hidden="true" />}
              <strong>{option === "founder" ? "Founder" : "Tester"}</strong>
              <span>{option === "founder" ? "Find customers and test ideas." : "Try products and share feedback."}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </div> : login ? (
          <div className={styles.hosted}>
            <a className={styles.primary} href={login}>Continue with email</a>
          </div>
        ) : <AccountForm referral={referral} role={connected ? role : undefined} next={next} join={join} fromDemo={fromDemo} />}
        <p className={styles.switch}>
          {join ? "Already have a workspace?" : "New to Playground?"}{" "}
          <Link href={(join ? "/sign-in" : "/join") + (params.size ? "?" + params : "")}>
            {join ? "Sign in" : "Create an account"}
          </Link>
        </p>
        {join && !choosing && <p className={styles.policies}>By creating an account, you agree to our <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>}
      </section>
      </div>
      <footer className={styles.footer}><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer>
    </main>
  );
}
