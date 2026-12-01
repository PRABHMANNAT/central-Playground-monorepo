import type { Handler } from './context';
import type { Meeting } from '../types';

export function endMeeting(room: Meeting, now = Date.now()) {
  room.ended = true;
  room.state.transcriptClosedAt = now;
  room.state.boardPresenter = null;
  room.state.boardPreviews = {};
  room.state.browser = null;
}
export const end: Handler = async ({ room }) => {
  endMeeting(room);
};
