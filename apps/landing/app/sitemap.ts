import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site";
const paths = [
  "",
  "/product",
  "/market-research",
  "/simulation-theatre",
  "/human-research",
  "/startup-graveyard",
  "/startup-graveyard/rethinkdb",
  "/startup-graveyard/stack-overflow-developer-story",
  "/startup-graveyard/pocket",
  "/pricing",
  "/tech-solutions",
  "/about",
  "/contact",
  "/schedule-project",
  "/tech-solutions/retail",
  "/waitlist",
  "/run-a-test",
  "/become-a-tester",
  "/trust",
  "/privacy",
  "/terms",
  "/cookies",
];
export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: siteOrigin + path }));
}
