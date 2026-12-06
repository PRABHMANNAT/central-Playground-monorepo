import type { BrowserSearch } from './browser-search';

export type Person = {
  id: string;
  name: string;
  account: boolean;
  admin?: true;
  playgroundAvatars?: true;
};
export type Member = {
  avatar?: string | null;
  id: string;
  name: string;
  status: 'waiting' | 'admitted' | 'denied';
  hand: boolean;
  joined: number;
};
export type Event = {
  id: number;
  kind: string;
  actor: string;
  name: string;
  payload: Record<string, unknown>;
  created: number;
};
export type Meeting = {
  id: string;
  title: string;
  host: string;
  created: number;
  ended: boolean;
  scheduled_at?: number | null;
  locked: boolean;
  lobby: boolean;
  revision: number;
  state: SharedState;
};
export type Poll = {
  id: string;
  question: string;
  options: string[];
  votes: Record<string, number>;
  closed: boolean;
};
export type Stroke = {
  groupId?: string;
  text?: string;
  fontSize?: number;
  id: string;
  author: string;
  name?: string;
  wide?: boolean;
  world?: boolean;
  width?: number;
  color: string;
  points: number[][];
};
export type ActionItem = {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  due: string;
  done: boolean;
};
export type Decision = {
  id: string;
  title: string;
  reason: string;
  recordedBy: string;
  created: number;
};
export type MeetingLifecycle = {
  startedAt: number;
  soloEndsAt?: number;
  checkedAt?: number;
  pendingTokens?: Record<string, number>;
  endedAutomatically?: boolean;
  mediaClosed?: boolean;
};
export type SharedState = {
  boardMoves?: string[];
  boardErasure?: { actor: string; epoch: number; strokes: Stroke[] } | null;
  lifecycle?: MeetingLifecycle;
  bookmarks?: { id: string; label: string; created: number; author: string; name: string }[];
  actionItems?: ActionItem[];
  decisions?: Decision[];
  notes: string;
  notesVersion: number;
  liveNote?: {
    id: string;
    owner: string;
    name: string;
    text: string;
    version: number;
    editable: boolean;
  } | null;
  transcriptClosedAt?: number;
  adminDisconnectPending?: boolean;
  polls: Poll[];
  strokes: Stroke[];
  boardPresenter?: { id: string; name: string } | null;
  boardEpoch?: number;
  boardPreviews?: Record<
    string,
    {
      id: string;
      name: string;
      points: number[][];
      width: number;
      expires: number;
      color?: string;
      world?: boolean;
    }
  >;
  timer: { endsAt: number; duration: number; pausedSeconds?: number };
  review: { url: string; task: string };
  browserSearch?:
    | (BrowserSearch & {
        id: string;
        sharedBy: string;
        name: string;
      })
    | null;
  browser?:
    | (BrowserLink & {
        id?: string;
        annotations?: BrowserStroke[];
      })
    | null;
  browserLinks?: BrowserLink[];
};
export type Snapshot = {
  meeting: Meeting;
  members: Member[];
  events: Event[];
  me: Person;
  serverTime: number;
  clockOffset?: number;
};
export const emptyState = (): SharedState => ({
  notes: '',
  notesVersion: 0,
  polls: [],
  strokes: [],
  timer: { endsAt: 0, duration: 300 },
  review: { url: '', task: '' },
});

export type BrowserLink = { url: string; sharedBy: string; name: string; title?: string };
export type BrowserStroke = { id: string; points: [number, number][] };
