'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import SideDrawer from './SideDrawer';
import { plex } from './font';
import s from './shell.module.css';

export default function AppHeader({ showUpgrade = true }: { showUpgrade?: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  if (path.startsWith('/login') || path.startsWith('/auth')) return null;

  return (
    <>
      <header dir="rtl" className={`${s.root} ${s.header} ${plex.className}`}>
        <button type="button" className={s.icon} onClick={() => setOpen(true)} aria-label="فتح القائمة" aria-expanded={open}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
          </svg>
        </button>
        <Link href="/" className={s.brand} dir="ltr">Devutills</Link>
        {showUpgrade && !path.startsWith('/upgrade') && <Link href="/upgrade" className={s.cta}>ترقية الحساب</Link>}
      </header>
      <SideDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
