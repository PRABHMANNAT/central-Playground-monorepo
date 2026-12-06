'use client';

import { useState } from 'react';
import { ArrowUpRight, Copy, Globe, MonitorUp, Trash2 } from 'lucide-react';
import { browserDestination } from '@/lib/browser-destination';
import { opensInBrowserTab, parseBrowserUrl } from '@/lib/browser-url';
import type { BrowserLink, SharedState } from '@/lib/types';
import { useToast } from '../providers';
import { BrowserSearchPanel } from './browser-search';
import { BrowserPresentDialog } from './browser-present-dialog';
import { BrowserAnnotations } from './browser-annotations';
import type { PanelProps } from './types';

export type BrowserControls = {
  presenting: boolean;
  present: (surface?: 'window' | 'browser') => Promise<void>;
};
type SharedPage = NonNullable<SharedState['browser']>;

export function BrowserPanel({
  data,
  host,
  send,
  controls,
  visible,
}: PanelProps & {
  controls: BrowserControls;
  visible: boolean;
}) {
  const toast = useToast();
  const [address, setAddress] = useState('');
  const [pending, setPending] = useState(false);
  const [choosingSurface, setChoosingSurface] = useState(false);
  const [presentation, setPresentation] = useState<{ url: string | null } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const shared = data.meeting.state.browser;
  const links = data.meeting.state.browserLinks ?? (shared ? [shared] : []);
  const { present, presenting } = controls;
  const primaryUrl = browserDestination(address) ?? shared?.url ?? links[0]?.url ?? null;

  async function chooseSurface(surface?: 'browser' | 'window') {
    if (choosingSurface) return;
    setChoosingSurface(true);
    setPresentation(null);
    try {
      await present(surface);
    } finally {
      setChoosingSurface(false);
    }
  }

  async function shareLink(url: string, title?: string) {
    setPending(true);
    try {
      if (await send({ type: 'browser', url, title })) toast('Link shared with the room.');
    } finally {
      setPending(false);
    }
  }

  async function removeLink(url: string) {
    setPending(true);
    try {
      if (await send({ type: 'browser-remove-link', url })) toast('Link removed from the room.');
    } finally {
      setPending(false);
    }
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied.');
    } catch {
      toast('Open the link to copy it from your address bar.');
    }
  }

  function renderLink(link: BrowserLink) {
    const url = parseBrowserUrl(link.url);
    if (!url) return null;
    const label = link.title || (url.pathname === '/' ? url.hostname : url.hostname + url.pathname);
    const activePage = shared?.url === link.url ? shared : null;
    const previewKey = activePage?.id ?? activePage?.url;
    const previewable = !!activePage && !opensInBrowserTab(url);
    const showPreview = visible && previewable && preview === previewKey;
    const canRemove = host || link.sharedBy === data.me.id;
    const canClear = host || activePage?.sharedBy === data.me.id;
    return (
      <li className="browser-link" key={link.url}>
        <div className="browser-link-row">
          <a
            className="browser-link-target"
            href={url.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={'Open ' + label + ' in a new tab'}
            title={url.href}
          >
            <span className="browser-link-symbol">
              <Globe size={16} aria-hidden="true" />
            </span>
            <span>
              <strong>{label}</strong>
              {link.title && <small>{url.hostname}</small>}
              <small>Shared by {link.name}</small>
            </span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="browser-icon-action"
            aria-label={'Copy link to ' + label}
            title="Copy link"
            onClick={() => void copyLink(url.href)}
          >
            <Copy size={15} aria-hidden="true" />
          </button>
          {canRemove && (
            <button
              type="button"
              className="browser-icon-action"
              disabled={pending}
              aria-label={'Remove link to ' + label}
              title="Remove link"
              onClick={() => void removeLink(url.href)}
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          )}
        </div>
        {previewable && previewKey && (
          <button
            type="button"
            className="browser-preview-toggle"
            aria-expanded={showPreview}
            onClick={() => setPreview(showPreview ? null : previewKey)}
          >
            {showPreview ? 'Close preview' : 'Preview in Meet'}
          </button>
        )}
        {activePage && !previewable && !presenting && (
          <button
            type="button"
            className="browser-preview-toggle"
            onClick={() => setPresentation({ url: url.href })}
          >
            Present this link
          </button>
        )}
        {showPreview && activePage && (
          <PagePreview
            key={previewKey}
            page={activePage}
            canClear={canClear}
            send={send}
            onPresent={() => setPresentation({ url: url.href })}
            showPresentation={!presenting}
          />
        )}
      </li>
    );
  }

  return (
    <div className="browser-panel">
      <BrowserSearchPanel
        data={data}
        host={host}
        send={send}
        address={address}
        setAddress={setAddress}
        sharingLink={pending}
        shareLink={shareLink}
      >
        <button
          type="button"
          className="button secondary browser-present-action"
          disabled={choosingSurface}
          onClick={() => (presenting ? void chooseSurface() : setPresentation({ url: primaryUrl }))}
        >
          <MonitorUp size={16} aria-hidden="true" />
          {presenting ? 'Stop presenting' : 'Present a tab or window'}
        </button>
        <section className="browser-links" aria-label="Room links">
          <h3>Room links</h3>
          {links.length > 0 ? (
            <>
              <ul>{links.slice(0, 3).map(renderLink)}</ul>
              {links.length > 3 && (
                <details className="browser-earlier-links">
                  <summary>Earlier links ({links.length - 3})</summary>
                  <ul>{links.slice(3).map(renderLink)}</ul>
                </details>
              )}
            </>
          ) : (
            <p className="panel-helper">Links shared with the meeting appear here.</p>
          )}
        </section>
      </BrowserSearchPanel>
      {presentation && visible && (
        <BrowserPresentDialog
          destination={presentation.url}
          close={() => setPresentation(null)}
          present={chooseSurface}
        />
      )}
    </div>
  );
}

function PagePreview({
  page,
  canClear,
  send,
  onPresent,
  showPresentation,
}: {
  page: SharedPage;
  canClear: boolean;
  send: PanelProps['send'];
  onPresent: () => void;
  showPresentation: boolean;
}) {
  const frame = (
    <iframe
      title={'Preview of ' + new URL(page.url).hostname}
      src={page.url}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
    />
  );
  return (
    <section className="browser-preview" aria-label="Page preview">
      <p className="panel-helper">
        If the preview is blank, open the link above or present it live.
      </p>
      {showPresentation && (
        <button type="button" className="button secondary" onClick={onPresent}>
          <MonitorUp size={15} aria-hidden="true" /> Present this link
        </button>
      )}
      {page.id ? (
        <BrowserAnnotations
          shareId={page.id}
          strokes={page.annotations ?? []}
          canClear={canClear}
          send={send}
        >
          {frame}
        </BrowserAnnotations>
      ) : (
        frame
      )}
    </section>
  );
}
