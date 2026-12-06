'use client';

import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, LoaderCircle, type LucideIcon } from 'lucide-react';

export type MeetingOption<Value extends string> = { id: Value; name: string; detail?: string };

export function MeetingOptionPicker<Value extends string>({
  label,
  icon: Icon,
  options,
  value,
  onChange,
  compact = false,
  disabled = false,
  pending = false,
  emptyLabel = 'No options available',
  error,
}: {
  label: string;
  icon: LucideIcon;
  options: readonly MeetingOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  compact?: boolean;
  disabled?: boolean;
  pending?: boolean;
  emptyLabel?: string;
  error?: string;
}) {
  const [activeId, setActiveId] = useState<Value | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const id = useId();
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.id === value),
  );
  const selected = options[selectedIndex];
  const canOpen = !!selected && !disabled && !pending;
  const open = canOpen && activeId !== null;
  const index = options.findIndex((option) => option.id === activeId);
  const activeIndex = index < 0 ? selectedIndex : index;
  const dismiss = useCallback(() => {
    typed.current = { text: '', at: 0 };
    setActiveId(null);
  }, []);

  useLayoutEffect(() => {
    const popup = menu.current;
    const button = trigger.current;
    if (!open || !popup || !button) return;

    const container = button.closest('.room-panel, dialog');
    const scrollArea = button.closest('.panel-content, dialog');
    const position = () => {
      const bounds = button.getBoundingClientRect();
      const frame = container?.getBoundingClientRect();
      const visible = scrollArea?.getBoundingClientRect();
      if (
        bounds.bottom <= Math.max(0, visible?.top ?? 0) ||
        bounds.top >= Math.min(innerHeight, visible?.bottom ?? innerHeight)
      ) {
        dismiss();
        return false;
      }
      const left = Math.max(12, (frame?.left ?? 0) + 8);
      const right = Math.min(innerWidth - 12, (frame?.right ?? innerWidth) - 8);
      const below = innerHeight - bounds.bottom - 18;
      const above = bounds.top - 18;
      const height = Math.min(300, Math.max(below, above));
      const width = Math.min(Math.max(bounds.width, compact ? 152 : 286), right - left);
      const opensBelow = below >= height;
      popup.style.width = width + 'px';
      popup.style.maxHeight = height + 'px';
      popup.style.left = Math.min(Math.max(left, bounds.right - width), right - width) + 'px';
      popup.style.top = opensBelow ? bounds.bottom + 6 + 'px' : 'auto';
      popup.style.bottom = opensBelow ? 'auto' : innerHeight - bounds.top + 6 + 'px';
      popup.dataset.placement = opensBelow ? 'below' : 'above';
      return true;
    };
    if (!position()) return;
    popup.showPopover?.();

    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) dismiss();
    }
    function scrolled(event: Event) {
      if (event.target instanceof Element && !event.target.contains(button)) return;
      position();
    }
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', scrolled, true);
    return () => {
      popup.hidePopover?.();
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', scrolled, true);
    };
  }, [open, dismiss, compact]);

  useLayoutEffect(() => {
    const popup = menu.current;
    const option = popup?.querySelector<HTMLElement>('[data-active="true"]');
    if (!open || !popup || !option) return;
    const bottom = option.offsetTop + option.offsetHeight - popup.clientHeight;
    if (option.offsetTop < popup.scrollTop) popup.scrollTop = option.offsetTop;
    else if (bottom > popup.scrollTop) popup.scrollTop = bottom;
  }, [activeIndex, open]);

  function choose(next: Value) {
    dismiss();
    if (canOpen && next !== selected.id) onChange(next);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === 'Tab') {
      dismiss();
      return;
    }
    if (key === 'Escape') {
      event.stopPropagation();
      if (open) {
        event.preventDefault();
        dismiss();
      }
      return;
    }
    if (!canOpen) return;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(options[activeIndex].id);
      else setActiveId(selected.id);
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
      event.preventDefault();
      const last = options.length - 1;
      const step = open ? (key === 'ArrowDown' ? 1 : -1) : 0;
      const next = key === 'Home' ? 0 : key === 'End' ? last : activeIndex + step;
      setActiveId(options[Math.max(0, Math.min(next, last))].id);
      return;
    }
    if (
      key.length !== 1 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    const now = Date.now();
    const text = (now - typed.current.at < 650 ? typed.current.text : '') + key.toLowerCase();
    typed.current = { text, at: now };
    const match = options.find((option) =>
      [option.name, option.detail].some((value) => value?.toLowerCase().startsWith(text)),
    );
    if (match) setActiveId(match.id);
  }

  return (
    <div className="meeting-input" ref={root}>
      {!compact && (
        <label className="meeting-input-label" htmlFor={id + '-trigger'}>
          {label}
        </label>
      )}
      <div className="meeting-device-picker">
        <button
          id={id + '-trigger'}
          type="button"
          role="combobox"
          ref={trigger}
          className="meeting-input-control"
          aria-label={label}
          aria-describedby={id + '-value'}
          aria-expanded={open}
          aria-controls={id}
          aria-activedescendant={open ? id + '-' + activeIndex : undefined}
          aria-busy={pending}
          aria-disabled={pending || undefined}
          disabled={disabled || !selected}
          onBlur={dismiss}
          onClick={(event) => {
            if (!canOpen) return;
            event.currentTarget.focus({ preventScroll: true });
            if (open) dismiss();
            else setActiveId(selected.id);
          }}
          onKeyDown={handleKey}
        >
          {!compact && (
            <span className="meeting-device-icon">
              <Icon size={17} aria-hidden="true" />
            </span>
          )}
          <span
            className="meeting-device-value"
            id={id + '-value'}
            title={selected?.detail || selected?.name}
          >
            <strong>{selected?.name ?? emptyLabel}</strong>
            {selected?.detail && <small>{selected.detail}</small>}
          </span>
          {pending ? (
            <LoaderCircle className="spin" size={16} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} aria-hidden="true" />
          )}
        </button>
        <div
          id={id}
          popover="manual"
          className="meeting-device-menu"
          ref={menu}
          hidden={!open}
          role="listbox"
          aria-label={label}
        >
          {options.map((option, i) => (
            <div
              key={option.id}
              id={id + '-' + i}
              role="option"
              aria-selected={i === selectedIndex}
              data-active={i === activeIndex}
              className="meeting-device-option"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option.id)}
            >
              <span>
                <strong>{option.name}</strong>
                {option.detail && <small>{option.detail}</small>}
              </span>
              {i === selectedIndex && <Check size={16} aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}
    </div>
  );
}
