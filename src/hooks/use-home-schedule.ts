'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Workspace } from '@/lib/calendar/model';
import { request } from '@/lib/client';
import { myZone } from '@/components/calendar/shared';

export function useHomeSchedule(accountId: string | undefined, followUpdates: boolean) {
  const [zone, setZone] = useState('');
  const [data, setData] = useState<Workspace | null>(null);
  const [error, setError] = useState('');
  const requestId = useRef(0);
  const latestNotice = useRef('0');

  useEffect(() => setZone(myZone()), []);

  const refresh = useCallback(async () => {
    if (!accountId || !zone) return;
    const id = ++requestId.current;
    try {
      const result = await request<Workspace>('/api/schedule?zone=' + encodeURIComponent(zone));
      if (id !== requestId.current || result.person !== accountId) return;
      latestNotice.current = result.notices[0]?.id ?? '0';
      setData(result);
      setError('');
    } catch (failure) {
      if (id === requestId.current) setError((failure as Error).message);
      throw failure;
    }
  }, [accountId, zone]);

  useEffect(() => {
    if (!accountId || !zone) return;
    const load = () => {
      if (!document.hidden) void refresh().catch(() => {});
    };
    load();
    window.addEventListener('focus', load);
    window.addEventListener('calendar-updated', load);
    return () => {
      requestId.current++;
      window.removeEventListener('focus', load);
      window.removeEventListener('calendar-updated', load);
    };
  }, [accountId, zone, refresh]);

  useEffect(() => {
    if (!accountId || !zone) return;
    let active = true;
    const timer = window.setInterval(
      async () => {
        if (document.hidden) return;
        try {
          const { latest } = await request<{ latest: string }>('/api/schedule?updates=1');
          if (active && latest !== latestNotice.current) await refresh();
        } catch {
          // Try again on focus or on the next check.
        }
      },
      followUpdates ? 10000 : 60000,
    );
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [accountId, followUpdates, refresh, zone]);

  return { data: data?.person === accountId ? data : null, error, refresh, zone, setZone };
}
