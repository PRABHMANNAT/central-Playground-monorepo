'use client';

import { useId, useState } from 'react';
import { ChevronDown, ExternalLink, MonitorUp } from 'lucide-react';
import { Dialog } from '../dialog';

export function BrowserPresentDialog({
  destination,
  close,
  present,
}: {
  destination: string | null;
  close: () => void;
  present: (surface: 'browser' | 'window') => Promise<void>;
}) {
  const description = useId();
  const [surface, setSurface] = useState<'browser' | 'window'>('browser');
  const windows = /Windows/i.test(navigator.userAgent);
  const supported = !!navigator.mediaDevices?.getDisplayMedia;
  return (
    <Dialog
      open
      title="Present to the meeting"
      className="browser-dialog"
      onClose={close}
      descriptionId={description}
      headingIcon={
        <span className="browser-heading-symbol">
          <MonitorUp size={20} />
        </span>
      }
    >
      <p id={description}>
        {supported
          ? destination
            ? 'Open the page in your browser first. Then choose its tab or window so everyone can follow along.'
            : 'Choose an open tab or window so everyone can follow along as you browse.'
          : 'This browser can open and share links. Use a desktop browser to present a live tab or window.'}
      </p>
      {destination && (
        <a
          className="button secondary"
          href={destination}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={15} aria-hidden="true" /> Open page in new tab
        </a>
      )}
      {supported && (
        <button
          className="button primary"
          type="button"
          data-autofocus
          onClick={() => void present(surface)}
        >
          <MonitorUp size={16} /> Choose tab or window
        </button>
      )}
      <details className="browser-window-settings">
        <summary>
          Browser options <ChevronDown size={15} />
        </summary>
        <div>
          {destination && (
            <button
              type="button"
              className="button secondary small"
              onClick={() => {
                setSurface('window');
                window.open(
                  destination,
                  '_blank',
                  'noopener,noreferrer,popup,width=1100,height=760',
                );
              }}
            >
              <ExternalLink size={14} /> Open separate window
            </button>
          )}
          {destination && windows && (
            <a
              className="button secondary small"
              href={'meet-helium://open/?url=' + encodeURIComponent(destination)}
              onClick={() => setSurface('window')}
            >
              Open in Helium <ExternalLink size={14} />
            </a>
          )}
          <a
            className="browser-help-link"
            href={
              windows
                ? 'https://github.com/PRABHMANNAT/playground-meet#helium-browser'
                : 'https://helium.computer/'
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Set up Helium for ad blocking <ExternalLink size={12} />
          </a>
        </div>
      </details>
    </Dialog>
  );
}
