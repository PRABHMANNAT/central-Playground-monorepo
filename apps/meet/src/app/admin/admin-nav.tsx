'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChartNoAxesCombined, Radio, History, UsersRound } from 'lucide-react';
import styles from '@/components/admin-dashboard.module.css';
const destinations = [
  { href: '/admin/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { href: '/admin/live', label: 'Live monitor', icon: Radio },
  { href: '/admin/users', label: 'Users', icon: UsersRound },
  { href: '/admin', label: 'Meeting activity', icon: History },
];
export function AdminNav() {
  const path = usePathname();
  return (
    <nav className={styles.nav} aria-label="Admin workspace">
      {destinations.map(({ href, label, icon: Icon }) => {
        const selected =
          href === '/admin'
            ? path === href || path.startsWith('/admin/meetings/')
            : path.startsWith(href);
        return (
          <Link href={href} key={href} aria-current={selected ? 'page' : undefined}>
            <Icon size={16} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
