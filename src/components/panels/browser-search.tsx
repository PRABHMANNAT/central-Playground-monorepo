'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Search, Share2, X } from 'lucide-react';
import { resolveBrowserInput } from '@/lib/browser-destination';
import { maxSearchQuery, type BrowserSearch } from '@/lib/browser-search';
import { maxBrowserUrl, parseBrowserUrl } from '@/lib/browser-url';
import type { PanelProps } from './types';

type ShareLink = (url: string, title?: string) => Promise<void>;

export function BrowserSearchPanel({
  data,
  host,
  send,
  address,
  setAddress,
  sharingLink,
  shareLink,
  children,
}: PanelProps & {
  address: string;
  setAddress: (address: string) => void;
  sharingLink: boolean;
  shareLink: ShareLink;
  children: ReactNode;
}) {
  const inputId = useId();
  const shared = data.meeting.state.browserSearch;
  const [results, setResults] = useState<BrowserSearch | null>(null);
  const [dismissedSearch, setDismissedSearch] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const external = useRef<HTMLAnchorElement>(null);
  const current = useRef<AbortController | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  const query = address.trim();
  const destination = resolveBrowserInput(query);
  const publicPage = destination?.kind === 'page' ? parseBrowserUrl(destination.url) : null;
  const showShared = !!shared && dismissedSearch !== shared.id;

  function changeAddress(value: string) {
    current.current?.abort();
    current.current = null;
    setBusy(false);
    setError('');
    setAddress(value);
    setResults(null);
  }

  async function browse() {
    if (destination?.kind !== 'search' || busy) return;
    setError('');
    setResults(null);
    setDismissedSearch(shared?.id ?? null);
    if (query.length > maxSearchQuery) {
      setError('Keep your search to ' + maxSearchQuery + ' characters.');
      return;
    }
    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    try {
      const response = await fetch('/api/meetings/' + data.meeting.id + '/browser-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
      });
      const search = await response.json();
      if (!response.ok) throw new Error(search.error);
      if (!controller.signal.aborted) setResults(search);
    } catch (failure) {
      if (!controller.signal.aborted)
        setError(
          failure instanceof Error && failure.name === 'Error' && failure.message
            ? failure.message
            : 'Search is unavailable here. Try opening it in a new tab.',
        );
    } finally {
      if (current.current === controller) {
        current.current = null;
        setBusy(false);
      }
    }
  }

  async function publish(search: BrowserSearch) {
    setSending(true);
    try {
      if (await send({ type: 'browser-search', ...search })) setDismissedSearch(null);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <form
        className="browser-search-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (destination?.kind === 'page') external.current?.click();
          else void browse();
        }}
      >
        <label htmlFor={inputId}>Website or search</label>
        <div className="browser-query-field">
          <Search size={17} aria-hidden="true" />
          <input
            id={inputId}
            ref={input}
            value={address}
            maxLength={maxBrowserUrl}
            placeholder="Paste a link or search the web"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="none"
            onChange={(event) => changeAddress(event.target.value)}
          />
          {!!address && (
            <button
              type="button"
              className="browser-icon-action"
              aria-label="Clear address"
              onClick={() => {
                changeAddress('');
                input.current?.focus();
              }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="browser-query-actions">
          {destination?.kind === 'page' ? (
            <>
              <a
                ref={external}
                className={'button ' + (publicPage ? 'secondary' : 'primary')}
                href={destination.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in new tab <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              {publicPage && (
                <button
                  className="button primary"
                  type="button"
                  disabled={sharingLink}
                  onClick={() => void shareLink(publicPage.href)}
                >
                  <Share2 size={15} aria-hidden="true" /> Share link
                </button>
              )}
            </>
          ) : (
            <>
              <button className="button primary" disabled={!destination || busy}>
                <Search size={15} aria-hidden="true" /> {busy ? 'Searching…' : 'Search'}
              </button>
              {destination && (
                <a
                  className="button secondary"
                  href={destination.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Search in new tab <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </>
          )}
        </div>
        {query && !destination && (
          <p className="panel-helper" role="alert">
            Enter a website address or search terms.
          </p>
        )}
        {error && (
          <p className="panel-helper" role="alert">
            {error}
          </p>
        )}
        {destination?.kind === 'search' && (error || results?.results.length === 0) && (
          <a
            className="text-button browser-search-switch"
            href={
              'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(query)
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Search Wikipedia <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        )}
        <span className="sr-only" role="status">
          {busy ? 'Searching the web…' : results ? results.results.length + ' results found.' : ''}
        </span>
      </form>
      {children}
      {shared && !showShared && (
        <button
          className="text-button browser-search-switch"
          onClick={() => setDismissedSearch(null)}
        >
          View shared search
        </button>
      )}
      {showShared && shared ? (
        <SearchList
          key={shared.id}
          search={shared}
          information={'Shared by ' + shared.name}
          shareLink={shareLink}
          sharingLink={sharingLink}
          actions={
            <>
              {(host || shared.sharedBy === data.me.id) && (
                <button
                  className="text-button"
                  disabled={sending}
                  onClick={async () => {
                    setSending(true);
                    try {
                      await send({ type: 'browser-stop-search', shareId: shared.id });
                    } finally {
                      setSending(false);
                    }
                  }}
                >
                  Remove shared search
                </button>
              )}
              {results && (
                <button className="text-button" onClick={() => setDismissedSearch(shared.id)}>
                  My results
                </button>
              )}
            </>
          }
        />
      ) : (
        results && (
          <SearchList
            search={results}
            information="Only you"
            shareLink={shareLink}
            sharingLink={sharingLink}
            actions={
              results.results.length > 0 && (
                <button
                  className="button secondary"
                  disabled={sending}
                  onClick={() => void publish(results)}
                >
                  <Share2 size={15} aria-hidden="true" /> Share results
                </button>
              )
            }
          />
        )
      )}
    </>
  );
}

function SearchList({
  search,
  information,
  actions,
  shareLink,
  sharingLink,
}: {
  search: BrowserSearch;
  information: string;
  actions: ReactNode;
  shareLink: ShareLink;
  sharingLink: boolean;
}) {
  return (
    <section className="search-sheet" aria-label="Search results">
      <header>
        <small>{information}</small>
        <h3>{search.query}</h3>
        {actions && <div className="browser-query-actions">{actions}</div>}
      </header>
      {search.results.length > 0 ? (
        <ol>
          {search.results.map((result) => {
            const url = parseBrowserUrl(result.url);
            if (!url) return null;
            return (
              <li key={result.url}>
                <a className="search-hit" href={url.href} target="_blank" rel="noopener noreferrer">
                  <small>{url.hostname}</small>
                  <strong>
                    {result.title} <ArrowUpRight size={13} aria-hidden="true" />
                  </strong>
                  {result.snippet && <span>{result.snippet}</span>}
                </a>
                <button
                  type="button"
                  className="button secondary"
                  aria-label={'Share ' + result.title}
                  disabled={sharingLink}
                  onClick={() => void shareLink(url.href, result.title)}
                >
                  <Share2 size={16} aria-hidden="true" />
                  Share
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="panel-helper">No results. Try another search or open it in a new tab.</p>
      )}
    </section>
  );
}
