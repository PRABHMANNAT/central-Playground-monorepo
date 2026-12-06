'use client';
import { useEffect, useState } from 'react';
import { request } from '@/lib/client';
import type { Person } from '@/lib/types';

export function useSession() {
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = () =>
      request<{ person: Person | null }>('/api/session')
        .then((result) => {
          if (active) setPerson(result.person);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
    const changed = (event: StorageEvent) => {
      if (event.key === 'meet-session-change') void load();
    };
    void load();
    window.addEventListener('storage', changed);
    return () => {
      window.removeEventListener('storage', changed);
      active = false;
    };
  }, []);
  return { person, setPerson, loading };
}
