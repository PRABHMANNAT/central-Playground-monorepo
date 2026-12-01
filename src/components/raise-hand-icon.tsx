import { ArrowUp, Hand } from 'lucide-react';

export function RaiseHandIcon({ raised }: { raised: boolean }) {
  return (
    <span className="control-symbol hand-symbol" key={String(raised)} aria-hidden="true">
      <Hand className="hand-palm" strokeWidth={1.7} />
      <ArrowUp className="hand-direction" strokeWidth={2} />
      <span className="hand-signal" />
    </span>
  );
}
