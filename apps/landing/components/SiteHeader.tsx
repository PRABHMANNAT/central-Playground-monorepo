"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useRef, useState } from "react";
import { Mark } from "@/components/ui/Primitives";
import { ProjectConversation } from "@/components/editorial/ProjectConversation";

const pages = [
  ["/tech-solutions", "Software Solutions"],
  ["/startup-graveyard", "Startup Graveyard"],
  ["/about", "About"],
];

export function SiteHeader() {
  const path = usePathname();
  const projectsPage = path === "/tech-solutions" || path === "/contact";
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const research = useRef<HTMLDetailsElement>(null);
  const researchLinks = [
    ["/market-research", "Market research"],
    ["/simulation-theatre", "Product simulation"],
    ["/human-research", "Customer interviews"],
  ];
  const closeMenus = () => {
    setOpen(false);
    if (research.current) research.current.open = false;
  };
  const links = (path === "/" ? pages : [["/", "Home"], ...pages]).map(([href, label]) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
      onClick={closeMenus}
    >
      <span>{label}</span><ArrowUpRight className="pg-mobile-arrow" size={16} aria-hidden="true" />
    </Link>
  ));
  return (
    <header
      className="pg-header"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          const desktopOpen = research.current?.open;
          closeMenus();
          if (desktopOpen) research.current?.querySelector("summary")?.focus();
          else if (open) toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenus();
      }}
    >
      <div className="pg-navbar">
        <Link
          href="/"
          className="pg-lockup"
          aria-label="Playground home"
          onClick={closeMenus}
        >
          <Mark />
          playground
        </Link>
        <nav className="pg-toplinks" aria-label="Main navigation">
          {links}
          {path === "/" && <details className="pg-research-menu" ref={research}>
            <summary>Research <ChevronDown size={14} aria-hidden="true" /></summary>
            <div>{researchLinks.map(([href, label]) =>
              <Link key={href} href={href} onClick={closeMenus}>{label}</Link>
            )}</div>
          </details>}
        </nav>
        <div className="pg-accountlinks">
          <Link href="/sign-in" prefetch={false} className="pg-signin">
            Sign in
          </Link>
          {projectsPage ? <ProjectConversation compact messageHref={path === "/contact" ? "/contact?topic=project#contact-form" : "#project"} /> : <Link
            className="pg-navjoin"
            aria-label="Join workspace"
            prefetch={false}
            href="/join"
            onClick={closeMenus}
          >
            <span>Join<span className="pg-join-suffix"> workspace</span></span>
          </Link>}
          <button
            ref={toggle}
            className="pg-menu"
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="pg-mobile"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav
        id="pg-mobile"
        aria-label="Mobile navigation"
        hidden={!open}
        className="pg-mobile"
      >
        {links}
        <Link href="/sign-in" prefetch={false} onClick={closeMenus}>Sign in</Link>
        {projectsPage && <Link href="/join" prefetch={false} onClick={closeMenus}>Join workspace</Link>}
      </nav>
    </header>
  );
}
