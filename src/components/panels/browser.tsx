'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AppWindow,
  ChevronRight,
  ExternalLink,
  Globe,
  MonitorUp,
  Plus,
  RefreshCw,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { browserDestination, resolveBrowserInput } from '@/lib/browser-destination';
import { maxBrowserUrl, opensInBrowserTab, parseBrowserUrl } from '@/lib/browser-url';
import type { SharedState } from '@/lib/types';
import { BrowserSearchPanel } from './browser-search';
import { BrowserPresentDialog } from './browser-present-dialog';
import { BrowserAnnotations } from './browser-annotations';
import { WikipediaResults } from './wikipedia-results';
import type { PanelProps } from './types';

const maxTabs = 5;
export type BrowserTabId = number | 'shared' | 'browse';
export type BrowserControls = {
  selected: BrowserTabId;
  select: (id: BrowserTabId) => void;
  presenting: boolean;
  present: (surface?: 'window' | 'browser') => Promise<void>;
};
type SharedPage = NonNullable<SharedState['browser']>;
type Destination = { kind: 'page' | 'search'; value: string };
type Tab = { id: number; history: Destination[]; index: number };

function newTab(id: number): Tab {
  return { id, history: [], index: -1 };
}

function tabTitle(tab: Tab) {
  const entry = tab.history[tab.index];
  if (!entry) return 'New tab';
  return entry.kind === 'page' ? new URL(entry.value).hostname : entry.value;
}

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
  const [tabs, setTabs] = useState<Tab[]>(() => [newTab(1)]);
  const [pending, setPending] = useState(false);
  const [choosingTab, setChoosingTab] = useState(false);
  const [address, setAddress] = useState('');
  const [presentationOptions, setPresentationOptions] = useState(false);
  const nextId = useRef(2);
  const lastPersonal = useRef(1);
  const shared = data.meeting.state.browser;
  const { selected, select, presenting, present } = controls;
  const hasSharedPage = !!shared;
  const following = selected === 'shared' && hasSharedPage;
  const returnTab = tabs.some((tab) => tab.id === lastPersonal.current)
    ? lastPersonal.current
    : tabs[0].id;
  const selectedId = selected === 'shared' && !hasSharedPage ? returnTab : selected;
  const canStop = host || shared?.sharedBy === data.me.id;

  useEffect(() => {
    if (typeof selected === 'number') lastPersonal.current = selected;
    else if (selected === 'shared' && !hasSharedPage) select(returnTab);
  }, [selected, hasSharedPage, returnTab, select]);

  const browsing = selected === 'browse';
  const activeTab = tabs.find((tab) => tab.id === selectedId);
  const tabEntry = activeTab?.history[activeTab.index];
  const presentationUrl = browsing
    ? browserDestination(address)
    : following
      ? shared.url
      : browserDestination(tabEntry?.value ?? '');

  async function chooseSurface(surface: 'browser' | 'window') {
    if (choosingTab) return;
    setChoosingTab(true);
    setPresentationOptions(false);
    try {
      await present(surface);
    } finally {
      setChoosingTab(false);
    }
  }

  function closeTab(id: number) {
    const index = tabs.findIndex((tab) => tab.id === id);
    if (tabs.length === 1) return;
    if (selectedId === id) select(tabs[index + 1]?.id ?? tabs[index - 1].id);
    setTabs((items) => items.filter((item) => item.id !== id));
  }

  async function share(url: string | null) {
    setPending(true);
    try {
      return await send({ type: 'browser', url });
    } finally {
      setPending(false);
    }
  }

  async function sharePage(url: string) {
    if (await share(url)) select('shared');
  }

  function updateTab(id: number, update: (tab: Tab) => Tab) {
    setTabs((items) => items.map((tab) => (tab.id === id ? update(tab) : tab)));
  }

  return (
    <div className="stack browser-panel">
      <div className="browser-views" role="group" aria-label="Browser view">
        <button type="button" aria-pressed={browsing} onClick={() => select('browse')}>
          <Globe size={15} /> Browse
        </button>
        <button
          type="button"
          aria-pressed={!browsing}
          onClick={() => {
            if (browsing) select(shared ? 'shared' : returnTab);
          }}
        >
          <AppWindow size={15} /> Meeting tabs
        </button>
      </div>
      <section className="browser-launch" aria-label="Browse the web" hidden={!browsing}>
        <BrowserSearchPanel
          data={data}
          host={host}
          send={send}
          address={address}
          shareExternalPage={sharePage}
          sharingPage={pending}
          setAddress={setAddress}
          visible={visible && browsing}
          renderPage={(url) => (
            <PagePreview
              url={url}
              action={
                <button
                  className="button secondary small"
                  disabled={pending}
                  onClick={() => void sharePage(url)}
                >
                  <Share2 size={14} /> Share page
                </button>
              }
            />
          )}
        />
      </section>
      {!browsing && (
        <div className="stack browser-workspace">
          <div className="browser-tabs" role="group" aria-label="Browser tabs">
            {shared && (
              <div className="browser-tab" data-selected={following}>
                <button type="button" aria-pressed={following} onClick={() => select('shared')}>
                  <Share2 size={14} /> <span>Shared page</span>
                </button>
              </div>
            )}
            {tabs.map((tab) => {
              const title = tabTitle(tab);
              return (
                <div className="browser-tab" key={tab.id} data-selected={selectedId === tab.id}>
                  <button
                    type="button"
                    aria-pressed={selectedId === tab.id}
                    title={title}
                    onClick={() => select(tab.id)}
                  >
                    <Globe size={14} /> <span>{title}</span>
                  </button>
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      className="browser-tab-close"
                      aria-label={'Close ' + title + ' tab'}
                      onClick={() => closeTab(tab.id)}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              className="icon-button"
              aria-label="Add browser tab"
              title={tabs.length >= maxTabs ? 'Maximum 5 personal tabs' : 'Add browser tab'}
              disabled={tabs.length >= maxTabs}
              onClick={() => {
                const id = nextId.current++;
                setTabs((items) => [...items, newTab(id)]);
                select(id);
              }}
            >
              <Plus size={17} />
            </button>
          </div>
          {following && shared && visible && (
            <section className="stack" aria-label="Shared page">
              <div className="browser-shared">
                <div className="browser-shared-info">
                  <strong>Shared by {shared.name}</strong>
                  <span title={shared.url}>{shared.url}</span>
                </div>
                {canStop && (
                  <button
                    className="button secondary small"
                    disabled={pending}
                    onClick={() => void share(null)}
                  >
                    Stop sharing page
                  </button>
                )}
              </div>
              <PagePreview
                key={shared.id ?? shared.url}
                url={shared.url}
                shared={shared}
                canClear={canStop}
                send={send}
              />
            </section>
          )}
          {tabs.map((tab) => (
            <div key={tab.id} hidden={selectedId !== tab.id}>
              <PersonalTab
                tab={tab}
                visible={visible && selectedId === tab.id}
                navigate={(next) =>
                  updateTab(tab.id, (item) => {
                    const history = [...item.history.slice(0, item.index + 1), next].slice(-50);
                    return { ...item, history, index: history.length - 1 };
                  })
                }
                move={(offset) =>
                  updateTab(tab.id, (item) => ({
                    ...item,
                    index: Math.max(0, Math.min(item.index + offset, item.history.length - 1)),
                  }))
                }
                shared={shared}
                share={share}
                pending={pending}
                follow={() => select('shared')}
              />
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        className="browser-present-action"
        disabled={choosingTab}
        onClick={() => (presenting ? void chooseSurface('browser') : setPresentationOptions(true))}
      >
        <span className="browser-present-symbol">
          <MonitorUp size={20} />
        </span>
        <span>
          <strong>{presenting ? 'Stop presenting' : 'Present a tab or window'}</strong>
          <small>
            {presenting ? 'Your screen is live' : 'Share your live view with the meeting'}
          </small>
        </span>
        <ChevronRight size={16} />
      </button>
      {presentationOptions && visible && (
        <BrowserPresentDialog
          destination={presentationUrl}
          close={() => setPresentationOptions(false)}
          present={chooseSurface}
        />
      )}
    </div>
  );
}

function PersonalTab({
  tab,
  visible,
  navigate,
  move,
  shared,
  share,
  pending,
  follow,
}: {
  tab: Tab;
  visible: boolean;
  navigate: (next: Destination) => void;
  move: (offset: number) => void;
  shared: SharedState['browser'];
  share: (url: string) => Promise<boolean>;
  pending: boolean;
  follow: () => void;
}) {
  const inputId = useId();
  const entry = tab.history[tab.index];
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const address = draft ?? entry?.value ?? '';
  const query = address.trim();

  function open(next: Destination) {
    setDraft(null);
    setError('');
    if (next.kind === entry?.kind && next.value === entry.value) setRevision((r) => r + 1);
    else navigate(next);
  }

  function step(offset: number) {
    setDraft(null);
    setError('');
    move(offset);
  }

  function submit() {
    if (!query) return;
    const target = resolveBrowserInput(query);
    if (!target) {
      setError('Enter a website address or a search topic.');
      return;
    }
    open(
      target.kind === 'page'
        ? { kind: 'page', value: target.url }
        : { kind: 'search', value: query },
    );
  }

  return (
    <div className="stack">
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor={inputId}>Address or Wikipedia topic</label>
        <div className="browser-address">
          <input
            id={inputId}
            type="text"
            autoComplete="off"
            spellCheck={false}
            maxLength={maxBrowserUrl}
            placeholder="example.com or a search topic"
            value={address}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button className="button primary" disabled={!query}>
            <Search size={15} /> Go
          </button>
        </div>
        {entry && (
          <div className="browser-row" role="group" aria-label="Page navigation">
            <button
              type="button"
              className="icon-button"
              aria-label="Back"
              title="Back"
              disabled={tab.index <= 0}
              onClick={() => step(-1)}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Forward"
              title="Forward"
              disabled={tab.index >= tab.history.length - 1}
              onClick={() => step(1)}
            >
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Reload"
              title="Reload"
              disabled={!entry}
              onClick={() => entry && open(entry)}
            >
              <RefreshCw size={16} />
            </button>
            {entry.kind === 'search' && (
              <a
                className="text-button"
                href={'https://duckduckgo.com/?q=' + encodeURIComponent(entry.value)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Search web <ExternalLink size={13} />
              </a>
            )}
          </div>
        )}
      </form>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      {visible && entry?.kind === 'search' && (
        <WikipediaResults
          key={entry.value + ':' + revision}
          query={entry.value}
          open={(url) => open({ kind: 'page', value: url })}
        />
      )}
      {visible && entry?.kind === 'page' && (
        <PagePreview
          key={entry.value + ':' + revision}
          url={entry.value}
          action={
            !parseBrowserUrl(entry.value) ? null : shared?.url === entry.value ? (
              <button className="button secondary small" onClick={follow}>
                <Share2 size={14} /> View shared page
              </button>
            ) : (
              <button
                className="button primary small"
                disabled={pending}
                onClick={async () => {
                  if (await share(entry.value)) follow();
                }}
              >
                <Share2 size={14} /> Share page
              </button>
            )
          }
        />
      )}
    </div>
  );
}

function PagePreview({
  url,
  shared,
  canClear = false,
  send,
  action,
}: {
  url: string;
  shared?: SharedPage;
  canClear?: boolean;
  send?: PanelProps['send'];
  action?: React.ReactNode;
}) {
  const destination = resolveBrowserInput(url);
  if (destination?.kind !== 'page')
    return <p className="error-message">This page address is unavailable.</p>;
  const target = new URL(destination.url);
  const externalOnly = !parseBrowserUrl(url) || opensInBrowserTab(target);
  const frame = (
    <iframe
      title={'Preview of ' + target.hostname}
      src={target.href}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
    />
  );
  return (
    <section className="stack browser-preview" aria-label="Page preview">
      <div className="browser-row browser-preview-toolbar">
        <strong title={target.href}>{target.hostname}</strong>
        <div className="browser-row">
          <a
            className="button secondary small"
            href={target.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in new tab <ExternalLink size={14} />
          </a>
          {action}
        </div>
      </div>
      {externalOnly ? (
        <p className="panel-helper browser-empty">
          Open this site in a new tab. To show it live, use Choose tab or window in presentation
          options.
        </p>
      ) : (
        <>
          {shared?.id && send ? (
            <BrowserAnnotations
              shareId={shared.id}
              strokes={shared.annotations ?? []}
              canClear={canClear}
              send={send}
            >
              {frame}
            </BrowserAnnotations>
          ) : (
            frame
          )}
          <p className="panel-helper">If the page doesn’t load here, open it in a new tab.</p>
        </>
      )}
    </section>
  );
}
