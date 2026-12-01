'use client';
import type { CSSProperties } from 'react';
import { useEffect, useState, useRef } from 'react';
import {
  Library,
  Check,
  Search,
  Pin,
  ArrowLeft,
  Rocket,
  Flame,
  Terminal,
  X,
  ChevronRight,
} from 'lucide-react';
import {
  defaultFavorites,
  reactionNames,
  reactionPacks,
  readFavorites,
  legacyReactions,
  stickerImage,
  stickerLabel,
  studioGroups,
} from '@/lib/reaction-library';
import type { Event } from '@/lib/types';
import { StickerCollectionPicker } from './sticker-collection-picker';
const studioFilters = ['All', 'Tech figures', 'World leaders'] as const;
type StudioFilter = (typeof studioFilters)[number];
const searchAliases: Record<string, string> = {
  'studio-albanese-question': 'Australia Australian PM prime minister',
  'studio-putin-notes': 'Russia Russian president',
  'studio-mkbhd-camera': 'MKBHD',
  'studio-pichai-listening': 'Sunder Pichai Google CEO',
  'studio-pichai-map': 'Sunder Pichai Google CEO',
  'studio-arun-phone': 'Mrwhosetheboss',
  'studio-ijustine-unbox': 'iJustine',
  'studio-linus-sebastian-pc': 'Linus Tech Tips LTT',
  'photo-amritsar-golden-temple': 'Harmandir Sahib Punjab',
};
function compact(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s._'’-]+/g, '');
}
export function ReactionGlyph() {
  return (
    <svg
      className="reaction-glyph"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 3.5H7a3.5 3.5 0 0 0-3.5 3.5v10A3.5 3.5 0 0 0 7 20.5h7.5l6-6V12" />
      <path d="M14.5 20.5V17a2.5 2.5 0 0 1 2.5-2.5h3.5M8 13a3.5 3.5 0 0 0 5.8 0" />
      <g fill="currentColor" stroke="none">
        <circle cx="8.5" cy="9" r="1" />
        <circle cx="13.3" cy="9" r="1" />
        <path d="M18.5 2.5q.55 3.2 3.75 3.75-3.2.55-3.75 3.75-.55-3.2-3.75-3.75 3.2-.55 3.75-3.75Z" />
      </g>
    </svg>
  );
}

export function ReactionIcon({ emoji, size = 36 }: { emoji: string; size?: number }) {
  if (legacyReactions.includes(emoji)) return <span aria-hidden="true">{emoji}</span>;
  const symbols = { ship: Rocket, hotfix: Flame, build: Terminal };
  if (Object.hasOwn(symbols, emoji)) {
    const Icon = symbols[emoji as keyof typeof symbols];
    return (
      <span
        aria-hidden="true"
        className={'tech-sticker ' + emoji}
        style={{ width: size, height: size }}
      >
        <Icon size={size * 0.79} />
      </span>
    );
  }
  const src = stickerImage(emoji);
  if (!src) return null;
  if (emoji.startsWith('photo-') || emoji.startsWith('meme-')) {
    const [subject, caption] = reactionNames[emoji].split(' · ');
    const postcard = Object.hasOwn(reactionPacks['City postcards'], emoji);
    return (
      <span
        className={postcard ? 'photo-sticker city-postcard' : 'photo-sticker'}
        style={{ '--sticker-size': size + 'px' } as CSSProperties}
      >
        <img src={src} alt={caption ? subject : ''} loading="lazy" decoding="async" />
        <b>{caption ?? subject}</b>
      </span>
    );
  }
  return (
    <img
      alt=""
      width={size}
      height={size}
      className={src.endsWith('.svg') ? 'logo-sticker' : 'emoji-art'}
      loading="lazy"
      src={src}
    />
  );
}
export function StickerLibrary({
  onSelect,
  favorites = [],
  editing = false,
}: {
  onSelect: (id: string) => void;
  favorites?: string[];
  editing?: boolean;
}) {
  const [pack, setPack] = useState('Studio stickers');
  const [search, setSearch] = useState('');
  const [studioFilter, setStudioFilter] = useState<StudioFilter>('All');
  const results = useRef<HTMLDivElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const packs: Record<string, Record<string, string>> = reactionPacks;
  const query = search.trim().toLowerCase();
  const needle = compact(query);
  const packItems =
    pack === 'Studio stickers' && studioFilter !== 'All' ? studioGroups[studioFilter] : packs[pack];
  const visible = Object.entries(query ? reactionNames : packItems).filter(([id, name]) => {
    const alias = name.startsWith('Jensen Huang') ? 'NVIDIA CEO' : (searchAliases[id] ?? '');
    return !query || compact(name + ' ' + id + ' ' + alias).includes(needle);
  });
  useEffect(() => {
    results.current?.scrollTo({ top: 0 });
  }, [pack, query, studioFilter]);
  return (
    <>
      <div className="sticker-controls">
        <div className="sticker-filter">
          <StickerCollectionPicker
            value={pack}
            onChange={(value) => {
              setPack(value);
              setSearch('');
              setStudioFilter('All');
            }}
          />
          <span className="sticker-count" aria-live="polite">
            {editing
              ? favorites.length + '/6 pinned'
              : visible.length + (query ? ' found' : ' stickers')}
          </span>
        </div>
        {pack === 'Studio stickers' && (
          <div className="studio-filters" role="group" aria-label="Portrait categories">
            {studioFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={!query && filter === studioFilter}
                onClick={() => {
                  setStudioFilter(filter);
                  setSearch('');
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        )}
        <div className="sticker-search">
          <Search size={18} aria-hidden="true" />
          <input
            ref={searchField}
            type="search"
            aria-label="Search all stickers"
            placeholder="Search all stickers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="sticker-clear-search"
              type="button"
              aria-label="Clear sticker search"
              onClick={() => {
                setSearch('');
                searchField.current?.focus();
              }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="sticker-library" ref={results}>
        <div className="sticker-grid">
          {visible.map(([id, name]) => {
            const pinned = favorites.includes(id);
            const captioned = id.startsWith('photo-') || id.startsWith('meme-');
            return (
              <button
                key={id}
                className={captioned ? 'photo-tile' : undefined}
                title={name}
                aria-label={(editing ? (pinned ? 'Unpin ' : 'Pin ') : 'Send ') + name}
                aria-pressed={editing ? pinned : undefined}
                disabled={editing && !pinned && favorites.length >= 6}
                onClick={() => onSelect(id)}
              >
                <ReactionIcon emoji={id} size={captioned ? 44 : 52} />
                {pinned && <Check className="pin-check" size={12} />}
              </button>
            );
          })}
        </div>
        {!visible.length && <p className="sticker-no-results">No matching stickers</p>}
      </div>
    </>
  );
}
export function ReactionPicker({
  onSend,
  onClose,
  onRestoreFocus,
}: {
  onSend: (id: string) => void;
  onClose: () => void;
  onRestoreFocus?: () => void;
}) {
  const [favorites, setFavorites] = useState(defaultFavorites);
  const [library, setLibrary] = useState(false);
  const [editing, setEditing] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const explore = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    panel.current?.focus();
  }, []);

  useEffect(() => {
    const trigger = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Send a reaction"]',
    );

    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !panel.current?.contains(event.target) &&
        !trigger?.contains(event.target)
      )
        onClose();
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [onClose]);
  useEffect(() => {
    try {
      setFavorites(readFavorites(localStorage.getItem('meet-reactions-v1')));
    } catch {}
  }, []);
  function toggle(id: string) {
    const selected = favorites.includes(id);
    if (!selected && favorites.length >= 6) return;
    const next = selected ? favorites.filter((item) => item !== id) : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem('meet-reactions-v1', JSON.stringify(next));
    } catch {}
  }
  function dismiss() {
    onClose();
    if (onRestoreFocus) onRestoreFocus();
    else document.querySelector<HTMLButtonElement>('button[aria-label="Send a reaction"]')?.focus();
  }

  return (
    <section
      ref={panel}
      tabIndex={-1}
      className={'reactions-menu sticker-picker' + (library ? ' expanded' : '')}
      aria-label="Reaction picker"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          dismiss();
        }
      }}
    >
      <div className="sticker-heading">
        {library && (
          <button
            ref={back}
            aria-label="Back to quick reactions"
            onClick={() => {
              setLibrary(false);
              setEditing(false);
              requestAnimationFrame(() => explore.current?.focus());
            }}
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <strong>{library ? 'Sticker library' : 'Quick reactions'}</strong>
        {library && (
          <button
            type="button"
            className="pin-mode"
            aria-pressed={editing}
            onClick={() => setEditing(!editing)}
          >
            {editing ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Pin size={14} aria-hidden="true" />
            )}
            {editing ? 'Done' : 'Edit pins'}
          </button>
        )}
        <button aria-label="Close reactions" onClick={dismiss}>
          <X size={16} />
        </button>
      </div>
      {library ? (
        <>
          <StickerLibrary
            favorites={favorites}
            editing={editing}
            onSelect={editing ? toggle : onSend}
          />
        </>
      ) : (
        <>
          <div className="sticker-quick">
            <button
              className="confetti-trigger"
              type="button"
              title="Celebrate with confetti"
              aria-label="Celebrate with confetti"
              onClick={() => onSend('🎉')}
            >
              <span className="confetti-emblem" aria-hidden="true">
                <svg
                  viewBox="0 0 32 32"
                  width="30"
                  height="30"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 20 9-3 11 2-9 4z" fill="#f7deb2" />
                  <path d="m6 21 10 3v6l-9-3z" fill="#e7ba71" />
                  <path d="m18 24 8-4-1 7-7 3z" fill="#c49151" />
                  <path d="m4 16 8-5 6 1-8 5z" fill="#fff3cc" />
                  <path d="M17 15c-4-6 6-4 2-10" stroke="#b6d9ff" strokeWidth="2" />
                  <path d="m25 8 1-3m1 9 3-1M8 6l2 2" stroke="#f5a6be" strokeWidth="2.3" />
                  <path d="m12 2 1 2-1 2-1-2z" fill="#ffe081" />
                </svg>
              </span>
            </button>
            {favorites.map((id) => (
              <button
                key={id}
                title={reactionNames[id]}
                aria-label={'React with ' + reactionNames[id]}
                onClick={() => onSend(id)}
              >
                <ReactionIcon emoji={id} size={38} />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="library-switch"
            ref={explore}
            onClick={() => {
              setLibrary(true);
              requestAnimationFrame(() => back.current?.focus());
            }}
          >
            <Library size={16} aria-hidden="true" />
            <span>Explore {Object.keys(reactionNames).length} stickers</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </>
      )}
    </section>
  );
}
export function Reactions({ events, now }: { events: Event[]; now: number }) {
  return (
    <div className="sticker-flight-zone" aria-live="polite" aria-label="Meeting reactions">
      {events
        .filter((e) => e.kind === 'reaction' && e.payload.emoji !== '🎉' && now - e.created < 4800)
        .slice(-8)
        .map((e) => {
          const id = String(e.payload.emoji);
          return (
            <div
              key={e.id}
              className="sticker-flight"
              role="img"
              aria-label={e.name + ' reacted with ' + stickerLabel(id)}
              style={
                {
                  left: 17 + ((e.id * 17) % 63) + '%',
                  '--drift': (e.id % 2 ? 20 : -20) + 'px',
                } as CSSProperties
              }
            >
              <div className="flight-art">
                <ReactionIcon emoji={id} size={58} />
              </div>
              <small>{e.name}</small>
            </div>
          );
        })}
    </div>
  );
}
