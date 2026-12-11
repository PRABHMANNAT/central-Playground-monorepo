import Link from "next/link";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { PolicyLayout } from "@/components/editorial/PolicyLayout";

export const metadata = pageMetadata("Cookies and browser storage", "Understand the essential session cookie used in Playground workspaces and your browser controls.", "/cookies");

const sections = [
  { title: "The workspace session", content: <><p>The account service sets an essential HTTP-only cookie named <code>pg_session</code> to recognize your signed-in session. Browser scripts cannot read this cookie. Signing out ends the session.</p></> },
  { title: "Optional tracking", content: <><p>The site has no advertising cookies or external analytics provider enabled by default. It can generate interaction events inside your browser. These events omit form text and account details.</p></> },
  { title: "Your controls", content: <><p>You can clear this site’s cookies in your browser settings. You will need to sign in again to access your saved questions. Cookies used by external product previews are managed on their own domains.</p><p><Link href="/privacy">Read the privacy notice</Link> or <Link href="/contact?topic=privacy">send a data request</Link>.</p></> }
];

export default function Page() {
  return <PolicyLayout page="/cookies" title="Cookies & storage" intro="How your workspace session works and the controls in your browser. You can explore the public site without an account." note="Your browser settings give you control over this site’s cookies." sections={sections} />;
}
