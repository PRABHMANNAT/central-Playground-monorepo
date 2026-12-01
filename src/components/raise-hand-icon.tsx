import { Hand } from 'lucide-react';

export function RaiseHandIcon({ raised }: { raised: boolean }) {
  return (
    <span className="control-symbol hand-symbol" key={String(raised)} aria-hidden="true">
      <Hand className="hand-palm" strokeWidth={1.75} fill="currentColor" fillOpacity={0.12} />
      <span className="hand-signal" />
    </span>
  );
}
