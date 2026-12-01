'use client';
import { useState, type CSSProperties } from 'react';
import { ChartNoAxesColumn, Check, CircleCheck, Plus, Users } from 'lucide-react';
import { PollComposer } from './poll-composer';
import type { PanelProps } from './types';
import type { Poll } from '@/lib/types';

function Ballot({ poll, data, send, host }: PanelProps & { poll: Poll }) {
  const [pending, setPending] = useState(false);
  const votes = Object.values(poll.votes);
  const selected = poll.votes[data.me.id];
  return (
    <article className="ballot">
      <header>
        <h3>{poll.question}</h3>
        <div className="ballot-meta">
          <span className="poll-state" data-live={!poll.closed}>
            {poll.closed ? 'Closed' : 'Open'}
          </span>
          <span className="ballot-tally">
            <Users size={13} aria-hidden="true" />
            {votes.length} {votes.length === 1 ? 'vote' : 'votes'}
          </span>
        </div>
      </header>
      <div className="ballot-options" role="group" aria-label={poll.question}>
        {poll.options.map((answer, i) => {
          const count = votes.filter((v) => v === i).length;
          const percent = votes.length ? Math.round((count * 100) / votes.length) : 0;
          return (
            <button
              key={i}
              disabled={poll.closed || pending}
              aria-pressed={selected === i}
              style={{ '--vote-share': percent + '%' } as CSSProperties}
              aria-label={
                answer + ', ' + count + (count === 1 ? ' vote, ' : ' votes, ') + percent + '%'
              }
              onClick={async () => {
                if (selected === i) return;
                setPending(true);
                try {
                  await send({ type: 'vote', pollId: poll.id, option: i });
                } finally {
                  setPending(false);
                }
              }}
            >
              <span className="ballot-mark" aria-hidden="true">
                {selected === i ? <Check size={13} /> : String.fromCharCode(65 + i)}
              </span>
              <span className="ballot-answer">{answer}</span>
              <span className="ballot-percent">{percent}%</span>
            </button>
          );
        })}
      </div>
      <footer>
        <span className="ballot-caption">
          {(poll.closed || selected !== undefined) && <CircleCheck size={14} aria-hidden="true" />}
          {poll.closed
            ? 'Final results'
            : selected === undefined
              ? 'Choose one answer'
              : 'Your vote is counted'}
        </span>
        {host && !poll.closed && (
          <button
            disabled={pending}
            className="poll-close"
            onClick={async () => {
              setPending(true);
              try {
                await send({ type: 'close-poll', pollId: poll.id });
              } finally {
                setPending(false);
              }
            }}
          >
            Close poll
          </button>
        )}
      </footer>
    </article>
  );
}
export function PollsPanel(props: PanelProps) {
  const [creating, setCreating] = useState(false);
  const polls = props.data.meeting.state.polls;
  const createButton = props.host && (
    <button className="button primary" onClick={() => setCreating(true)}>
      <Plus size={16} aria-hidden="true" /> Create a poll
    </button>
  );
  return (
    <div className="poll-desk">
      {creating ? (
        <PollComposer send={props.send} done={() => setCreating(false)} />
      ) : (
        <>
          {!polls.length && (
            <div className="poll-empty">
              <span className="poll-empty-icon">
                <ChartNoAxesColumn size={25} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3>No polls yet</h3>
              <p>
                {props.host
                  ? 'Get a quick answer from the room.'
                  : 'The host’s polls will appear here.'}
              </p>
              {createButton}
            </div>
          )}
          {!!polls.length && createButton}
        </>
      )}
      {[...polls].reverse().map((poll) => (
        <Ballot key={poll.id} poll={poll} {...props} />
      ))}
    </div>
  );
}
