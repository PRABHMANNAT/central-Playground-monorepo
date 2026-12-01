'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { reactionPacks, stickerImage } from '@/lib/reaction-library';

const names: Record<string, string> = {
  'Studio stickers': '3D portraits',
  'People & punchlines': 'People & reactions',
  'Meeting memes': 'Meeting reactions',
  Workbench: 'Desk objects',
  Faces: 'Mood sculptures',
  'Critter crew': 'Pocket wildlife',
  'Arcade & party': 'Party props',
  'Hardware & tech': 'Tech hardware',
  'Developer logos': 'Developer tools',
};
const collectionArt: Record<string, string> = {
  Workbench: 'desk',
  Faces: 'moods',
  'Critter crew': 'wildlife',
  'Arcade & party': 'party',
  'Hardware & tech': 'hardware',
  'Developer logos': 'developer',
};
const collections = Object.entries(reactionPacks).map(([key, items]) => ({
  key,
  name: names[key] ?? key,
  count: Object.keys(items).length,
  image: collectionArt[key]
    ? '/reactions/collection-art/' + collectionArt[key] + '.webp'
    : stickerImage(Object.keys(items)[0]),
}));

export function StickerCollectionPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = Math.max(
    0,
    collections.findIndex((item) => item.key === value),
  );
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selected);
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const id = useId();

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }
  function choose(index: number) {
    onChange(collections[index].key);
    close(true);
  }
  useLayoutEffect(() => {
    const popup = menu.current;
    const button = trigger.current;
    if (!popup || !button || !open) return;
    const bounds = button.getBoundingClientRect();
    const below = innerHeight - bounds.bottom - 18;
    const above = bounds.top - 18;
    const height = Math.min(340, Math.max(below, above));
    const width = Math.min(Math.max(292, bounds.width), innerWidth - 24);
    popup.style.width = width + 'px';
    popup.style.maxHeight = height + 'px';
    popup.style.left = Math.max(12, Math.min(bounds.left, innerWidth - width - 12)) + 'px';
    popup.style.top = below >= height ? bounds.bottom + 6 + 'px' : 'auto';
    popup.style.bottom = below >= height ? 'auto' : innerHeight - bounds.top + 6 + 'px';
    popup.showPopover();
    return () => {
      popup.hidePopover();
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const option = menu.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    option?.focus({ preventScroll: true });
    option?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    const moved = (event: Event) => {
      if (event.target instanceof Node && menu.current?.contains(event.target)) return;
      close();
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', moved);
    window.addEventListener('scroll', moved, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', moved);
      window.removeEventListener('scroll', moved, true);
    };
  }, [open]);

  return (
    <div
      className="sticker-collection"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <button
        type="button"
        className="sticker-collection-trigger"
        ref={trigger}
        aria-label="Sticker collection"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setActive(selected);
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') event.stopPropagation();
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(selected);
            setOpen(true);
          }
        }}
      >
        {collections[selected].image && (
          <img src={collections[selected].image} alt="" width={25} height={25} />
        )}
        <span>{collections[selected].name}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div
        id={id}
        ref={menu}
        popover="manual"
        role="listbox"
        aria-label="Sticker collections"
        className="sticker-collection-menu"
        onKeyDown={(event) => {
          event.stopPropagation();
          const { key } = event;
          if (key === 'Escape') {
            event.preventDefault();
            close(true);
          } else if (key === 'ArrowDown' || key === 'ArrowUp') {
            event.preventDefault();
            setActive(
              (active + (key === 'ArrowDown' ? 1 : -1) + collections.length) % collections.length,
            );
          } else if (key === 'Home' || key === 'End') {
            event.preventDefault();
            setActive(key === 'Home' ? 0 : collections.length - 1);
          } else if (
            key.length === 1 &&
            key !== ' ' &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
          ) {
            event.preventDefault();
            const text =
              (Date.now() - typed.current.at < 600 ? typed.current.text : '') + key.toLowerCase();
            typed.current = { text, at: Date.now() };
            const index = collections.findIndex((item) => item.name.toLowerCase().startsWith(text));
            if (index >= 0) setActive(index);
          }
        }}
      >
        {collections.map((item, index) => (
          <button
            key={item.key}
            type="button"
            role="option"
            aria-selected={selected === index}
            tabIndex={active === index ? 0 : -1}
            data-index={index}
            onClick={() => choose(index)}
          >
            {item.image && <img src={item.image} alt="" width={30} height={30} />}
            <span>
              {item.name}
              <small>{item.count} stickers</small>
            </span>
            {selected === index && <Check size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}
