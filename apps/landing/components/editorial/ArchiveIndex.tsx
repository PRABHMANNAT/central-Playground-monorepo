"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import { archiveCases } from "@/lib/archive-cases";
import styles from "@/app/startup-graveyard/archive.module.css";

export function ArchiveIndex() {
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState("");
  const term = query.trim().toLowerCase();
  const matches = archiveCases.filter(item =>
    (!outcome || item.outcome === outcome) &&
    [item.name, item.field, item.outcome, item.year, item.summary].join(" ").toLowerCase().includes(term)
  );

  return (
    <details className={styles.directory}>
      <summary>Search published stories ({archiveCases.length})</summary>
      <div className={styles.filters}>
        <label>Search cases
          <span className={styles.search}><Search size={16} aria-hidden="true" />
            <input type="search" placeholder="Name or industry" value={query} onChange={event => setQuery(event.target.value)} />
          </span>
        </label>
        <label>Outcome
          <select value={outcome} onChange={event => setOutcome(event.target.value)}>
            <option value="">All outcomes</option><option>Company closure</option><option>Product shutdown</option>
          </select>
        </label>
      </div>
      <p className={styles.count} role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "case" : "cases"}` : "No cases match your search."}</p>
      {matches.length ? (
        <ul className={styles.storyLinks}>
          {matches.map(item => (
            <li key={item.slug}>
              <Link href={`/startup-graveyard/${item.slug}`}>
                <span>{item.name}</span><small>{item.year} · {item.outcome}</small>
              </Link>
            </li>
          ))}
        </ul>
      ) : <button className={styles.clear} type="button" onClick={() => { setQuery(""); setOutcome(""); }}>Clear filters</button>}
    </details>
  );
}
