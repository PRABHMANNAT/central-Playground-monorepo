'use client';

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useMediaDeviceSelect } from '@livekit/components-react';
import { Check, ChevronDown, LoaderCircle, Mic, Video } from 'lucide-react';

function describeDevice(device: MediaDeviceInfo, fallback: string) {
  const { deviceId: id, label } = device;
  if (id !== 'default' && id !== 'communications') return { id, name: label || fallback };
  const name = id === 'default' ? 'System default' : 'Communications default';
  const detail = label.replace(/^(default|communications)\s*[-–:]\s*/i, '').trim();
  return { id, name, detail: detail === name ? '' : detail };
}

export function MeetingDeviceSelect({ kind }: { kind: 'audioinput' | 'videoinput' }) {
  const label = kind === 'audioinput' ? 'Microphone' : 'Camera';
  const Icon = kind === 'audioinput' ? Mic : Video;
  const { devices, activeDeviceId, setActiveMediaDevice } = useMediaDeviceSelect({
    kind,
    requestPermissions: false,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const id = useId();
  const options = devices
    .filter((device) => device.deviceId)
    .map((device, index) => describeDevice(device, `${label} ${index + 1}`));
  const available = options.length > 0;
  if (available && !options.some((option) => option.id === 'default'))
    options.unshift({ id: 'default', name: 'System default' });
  const currentIndex = options.findIndex((option) => option.id === activeDeviceId);
  const selectedIndex =
    currentIndex < 0 ? options.findIndex((option) => option.id === 'default') : currentIndex;
  const selected = options[selectedIndex];
  const canOpen = available && !pending;
  const open = canOpen && activeId !== null;
  const index = options.findIndex((option) => option.id === activeId);
  const activeIndex = index < 0 ? selectedIndex : index;

  useLayoutEffect(() => {
    const popup = menu.current;
    const button = trigger.current;
    if (!open || !popup || !button) return;

    const bounds = button.getBoundingClientRect();
    const dialogBounds = button.closest('dialog')?.getBoundingClientRect();
    const left = Math.max(12, (dialogBounds?.left ?? 0) + 8);
    const right = Math.min(innerWidth - 12, (dialogBounds?.right ?? innerWidth) - 8);
    const below = innerHeight - bounds.bottom - 18;
    const above = bounds.top - 18;
    const height = Math.min(300, Math.max(below, above));
    const width = Math.min(Math.max(bounds.width, 286), right - left);
    popup.style.width = width + 'px';
    popup.style.maxHeight = height + 'px';
    popup.style.left = Math.min(Math.max(left, bounds.right - width), right - width) + 'px';
    const opensBelow = below >= height;
    popup.style.top = opensBelow ? bounds.bottom + 6 + 'px' : 'auto';
    popup.style.bottom = opensBelow ? 'auto' : innerHeight - bounds.top + 6 + 'px';
    popup.dataset.placement = opensBelow ? 'below' : 'above';
    popup.showPopover?.();

    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setActiveId(null);
    }
    function moved(event: Event) {
      if (event.target instanceof Node && popup?.contains(event.target)) return;
      setActiveId(null);
    }
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', moved);
    window.addEventListener('scroll', moved, true);
    return () => {
      popup.hidePopover?.();
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', moved);
      window.removeEventListener('scroll', moved, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open)
      menu.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  async function choose(deviceId: string) {
    setActiveId(null);
    if (deviceId === selected?.id || pending) return;
    setPending(true);
    setError('');
    try {
      await setActiveMediaDevice(deviceId, { exact: deviceId !== 'default' });
    } catch {
      setError(`Couldn’t switch the ${label.toLowerCase()}. Check its connection and try again.`);
    } finally {
      setPending(false);
    }
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === 'Tab') {
      setActiveId(null);
      return;
    }
    if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setActiveId(null);
      return;
    }
    if (!canOpen) return;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) void choose(options[activeIndex].id);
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
    const now = Date.now();
    const text = (now - typed.current.at < 650 ? typed.current.text : '') + key.toLowerCase();
    typed.current = { text, at: now };
    const match = options.find((option) =>
      [option.name, option.detail].some((value) => value?.toLowerCase().startsWith(text)),
    );
    if (match) setActiveId(match.id);
  }

  return (
    <div className="meeting-input">
      <label className="meeting-input-label" id={id + '-label'} htmlFor={id + '-trigger'}>
        {label}
      </label>
      <div className="meeting-device-picker" ref={root}>
        <button
          id={id + '-trigger'}
          type="button"
          role="combobox"
          ref={trigger}
          className="meeting-input-control"
          aria-labelledby={id + '-label'}
          aria-describedby={id + '-value'}
          aria-expanded={open}
          aria-controls={id}
          aria-activedescendant={open ? id + '-' + activeIndex : undefined}
          aria-busy={pending}
          aria-disabled={pending || undefined}
          disabled={!available}
          onBlur={() => setActiveId(null)}
          onClick={(event) => {
            if (!canOpen) return;
            event.currentTarget.focus({ preventScroll: true });
            setActiveId(open ? null : selected.id);
          }}
          onKeyDown={handleKey}
        >
          <span className="meeting-device-icon">
            <Icon size={17} aria-hidden="true" />
          </span>
          <span
            className="meeting-device-value"
            id={id + '-value'}
            title={selected?.detail || selected?.name}
          >
            <strong>{selected?.name ?? 'No devices listed'}</strong>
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
          aria-labelledby={id + '-label'}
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
              onClick={() => void choose(option.id)}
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
