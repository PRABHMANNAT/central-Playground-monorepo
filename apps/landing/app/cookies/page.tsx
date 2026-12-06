import Link from "next/link";
import { FieldGuide, pageMetadata } from "@/components/editorial/FieldGuide";
import styles from "@/components/editorial/field-guide.module.css";

export const metadata = pageMetadata("Cookies and browser storage", "Understand the essential session cookie used in Playground workspaces and your browser controls.", "/cookies");

export default function Cookies() {
  return <FieldGuide section="Cookies" title="Cookies and browser storage" intro="The public website can be explored without an account. Signing in to a workspace requires a session cookie.">
    <article className={styles.body}>
      <section><h2>The workspace session</h2><p>The account service sets an essential HTTP-only cookie named <code>pg_session</code> to recognize your signed-in session. Browser scripts cannot read this cookie. Signing out ends the session.</p></section>
      <section><h2>Optional tracking</h2><p>The site has no advertising cookies or external analytics provider enabled by default. It can generate interaction events inside your browser. These events omit form text and account details.</p></section>
      <section><h2>Your controls</h2><p>You can clear this site’s cookies in your browser settings. You will need to sign in again to access your saved questions. Cookies used by external product previews are managed on their own domains.</p><p><Link href="/privacy">Read the privacy notice</Link> or <Link href="/contact?topic=privacy">send a data request</Link>.</p></section>
    </article>
  </FieldGuide>;
}
