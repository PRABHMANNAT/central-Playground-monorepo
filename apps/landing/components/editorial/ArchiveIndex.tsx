"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { archiveCases } from "@/lib/archive-cases";
import styles from "./field-guide.module.css";

export function ArchiveIndex() {
  const [query, setQuery] = useState("");
  const [outcome, setOutcome] = useState("");
  const term = query.trim().toLowerCase();
  const matches = archiveCases.filter(item =>
    (!outcome || item.outcome === outcome) &&
    [item.name,item.field,item.outcome,item.year,item.summary].join(" ").toLowerCase().includes(term)
  );

  return <section className={styles.searchBlock} aria-labelledby="case-index">
    <h2 id="case-index">Case files</h2>
    <div className={styles.filters}>
      <label>Search cases<input type="search" placeholder="Company, product or industry" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Outcome<select value={outcome} onChange={event => setOutcome(event.target.value)}>
        <option value="">All outcomes</option><option>Company closure</option><option>Product shutdown</option>
      </select></label>
    </div>
    <p className={styles.count} role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? "case" : "cases"}` : "No cases match your search."}</p>
    {matches.length ? <ul className={styles.results}>{matches.map(item => <li key={item.slug}>
      <Link className={styles.result} href={`/startup-graveyard/${item.slug}`}>
        <span className={styles.archiveMeta}>{item.year}<br/>{item.outcome}</span>
        <span><strong>{item.name}</strong><small>{item.summary}</small></span><ArrowUpRight aria-hidden="true" size={20}/>
      </Link>
    </li>)}</ul> : <button className={styles.textLink} type="button" onClick={() => { setQuery(""); setOutcome(""); }}>Clear filters</button>}
  </section>;
}
