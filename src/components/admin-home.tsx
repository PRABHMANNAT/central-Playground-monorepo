'use client';
import { useState } from 'react';
import { History, Radio } from 'lucide-react';
import { AdminMonitor } from './admin-monitor';
import styles from './admin-dashboard.module.css';
export function AdminHome({ children }: { children: React.ReactNode }) {
  const [live, setLive] = useState(false);
  return (
    <div className={styles.homePanel}>
      <div className={styles.switcher} role="group" aria-label="Meeting views">
        <button aria-pressed={!live} onClick={() => setLive(false)}>
          <History size={16} />
          Meeting history
        </button>
        <button aria-pressed={live} onClick={() => setLive(true)}>
          <Radio size={16} />
          Live monitor
        </button>
      </div>
      {live ? <AdminMonitor compact /> : children}
    </div>
  );
}
