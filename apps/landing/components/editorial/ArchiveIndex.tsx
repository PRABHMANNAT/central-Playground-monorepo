"use client";

import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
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
    <section className={styles.index} aria-labelledby="case-index">
      <div className={styles.indexHead}>
        <h2 id="case-index">Case files</h2>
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
      </div>
      <p className={styles.count} role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "case" : "cases"}` : "No cases match your search."}</p>
      {matches.length ? (
        <ul className={styles.cards}>
          {matches.map(item => (
            <li key={item.slug}>
              <Link className={styles.card} data-case={item.slug} href={`/startup-graveyard/${item.slug}`}>
                <span className={styles.cardMeta}>{item.field}<span>{item.year}</span></span>
                <h3>{item.name}</h3>
                <p>{item.summary}</p>
                <span className={styles.cardFoot}>{item.outcome}<ArrowUpRight size={18} aria-hidden="true" /></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <button className={styles.clear} type="button" onClick={() => { setQuery(""); setOutcome(""); }}>Clear filters</button>}
    </section>
  );
}
