'use client';
import { useEffect, useState } from 'react';
import { request } from '@/lib/client';
import type { Person } from '@/lib/types';

export function useSession() {
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    request<{ person: Person | null }>('/api/session')
      .then((result) => {
        if (active) setPerson(result.person);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { person, setPerson, loading };
}
