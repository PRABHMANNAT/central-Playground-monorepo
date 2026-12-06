export type MeetingSummary = {
  id: string;
  title: string;
  created: number;
  ended: boolean;
  host: string;
  hostName: string;
  scheduledAt: number | null;
  participantCount: number;
  startedAt: number | null;
  endedAt: number | null;
};
export type MeetingHistoryStatus = 'all' | 'upcoming' | 'available' | 'ended';
export type MeetingHistoryPage = {
  meetings: MeetingSummary[];
  counts: Record<MeetingHistoryStatus, number>;
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};
