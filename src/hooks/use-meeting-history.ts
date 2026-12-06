'use client';
import { useEffect, useState } from 'react';
import { request } from '@/lib/client';
import type { MeetingHistoryPage, MeetingHistoryStatus } from '@/lib/meeting-history-types';

export function useMeetingHistory(
  personId: string | undefined,
  {
    limit = 5,
    page = 1,
    status = 'all',
    q = '',
    version = 0,
  }: {
    limit?: number;
    page?: number;
    status?: MeetingHistoryStatus | 'recent';
    q?: string;
    version?: number;
  } = {},
) {
  const [result, setResult] = useState<{ owner: string; data: MeetingHistoryPage } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setResult(null);
    setError('');
    if (!personId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({ limit: String(limit), page: String(page), status, q });
    request<MeetingHistoryPage>('/api/meetings?' + params)
      .then((result) => {
        if (active) setResult({ owner: personId, data: result });
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [personId, limit, page, status, q, version, attempt]);
  return {
    data: result && result.owner === personId ? result.data : null,
    loading,
    error,
    retry: () => setAttempt((value) => value + 1),
  };
}
