'use client';
import { useState } from 'react';
import { History, Radio, CalendarDays } from 'lucide-react';
import { AdminMonitor } from './admin-monitor';
import styles from './admin-dashboard.module.css';
import { HomeCalendar } from './calendar/home-calendar';
export function AdminHome({
  children,
  admin,
  account,
}: {
  children: React.ReactNode;
  admin: boolean;
  account: boolean;
}) {
  const [live, setLive] = useState<'history' | 'calendar' | 'monitor'>('calendar');
  return (
    <div className={styles.homePanel}>
      <div className={styles.switcher} role="group" aria-label="Meeting views">
        <button aria-pressed={live === 'calendar'} onClick={() => setLive('calendar')}>
          <CalendarDays size={16} />
          Calendar
        </button>
        <button aria-pressed={live === 'history'} onClick={() => setLive('history')}>
          <History size={16} />
          Meeting history
        </button>
        {admin && (
          <button aria-pressed={live === 'monitor'} onClick={() => setLive('monitor')}>
            <Radio size={16} />
            Live monitor
          </button>
        )}
      </div>
      {live === 'calendar' ? (
        <HomeCalendar account={account} />
      ) : live === 'monitor' && admin ? (
        <AdminMonitor compact />
      ) : (
        children
      )}
    </div>
  );
}
