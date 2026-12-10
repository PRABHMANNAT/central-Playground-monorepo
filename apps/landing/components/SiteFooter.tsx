import Link from "next/link";
import { Mark } from "@/components/ui/Primitives";

const groups = [
  {
    title: "Product",
    links: [
      ["Workspace", "/product"],
      ["Explore the demo", "/demo"],
      ["Startup Graveyard", "/startup-graveyard"],
      ["Pricing", "/pricing"],
    ],
  },
  {
    title: "Research",
    links: [
      ["Market research", "/market-research"],
      ["Simulation Theatre", "/simulation-theatre"],
      ["Human research", "/human-research"],
      ["Request a study", "/run-a-test"],
    ],
  },
  {
    title: "Support",
    links: [
      ["Contact us", "/contact"],
      ["Trust & safety", "/trust"],
      ["Privacy policy", "/privacy"],
      ["Terms of service", "/terms"],
    ],
  },
  {
    title: "Playground",
    links: [
      ["About", "/about"],
      ["Software solutions", "/tech-solutions"],
      ["Contact", "/contact"],
      ["Become a tester", "/become-a-tester"],
      ["Pilot waitlist", "/waitlist"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="pg-footer">
      <div className="pg-wrap">
        <div className="pg-footgrid">
          <div>
            <Link className="pg-lockup" href="/">
              <Mark />
              playground
            </Link>
            <p>
              Product and market research
              <br />
              for founders and their teams.
            </p>
          </div>
          {groups.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              {group.links.map(([label, href]) => (
                <Link key={href} href={href} prefetch={false}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="pg-footbase">
          <span>© {new Date().getFullYear()} Playground</span>
          <div>
            {[
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
              ["Cookies", "/cookies"],
              ["Trust", "/trust"],
            ].map(([label, href]) => (
              <Link href={href} key={href}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
