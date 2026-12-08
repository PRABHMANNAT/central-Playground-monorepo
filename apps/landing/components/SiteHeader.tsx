"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";
import { Mark } from "@/components/ui/Primitives";

const pages = [
  ["/product", "Product"],
  ["/demo", "Demo"],
  ["/startup-graveyard", "Startup Graveyard"],
  ["/tech-solutions", "Tech Solutions"],
];

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = pages.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
      onClick={() => setOpen(false)}
    >
      {label}
    </Link>
  ));
  return (
    <header
      className="pg-header"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="pg-navbar">
        <Link
          href="/"
          className="pg-lockup"
          aria-label="Playground home"
          onClick={() => setOpen(false)}
        >
          <Mark />
          playground
        </Link>
        <nav className="pg-toplinks" aria-label="Main navigation">
          {links}
        </nav>
        <div className="pg-accountlinks">
          <Link href="/sign-in" className="pg-signin">
            Sign in
          </Link>
          <Link
            className="pg-navjoin"
            href="/join"
            onClick={() => setOpen(false)}
          >
            Join workspace
          </Link>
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
        <Link href="/sign-in" onClick={() => setOpen(false)}>
          Sign in
        </Link>
      </nav>
    </header>
  );
}
