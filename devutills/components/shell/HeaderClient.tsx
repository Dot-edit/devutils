'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import SideDrawer, { type ToolItem } from './SideDrawer';
import s from './shell.module.css';

export default function HeaderClient({ tools, loggedIn, plan }: { tools: ToolItem[]; loggedIn: boolean; plan: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);

  if (path.startsWith('/login') || path.startsWith('/auth')) return null;

  return (
    <>
      <header dir="rtl" className={`${s.root} ${s.header}`}>
        <button type="button" className={s.icon} onClick={() => setOpen(true)} aria-label="فتح القائمة" aria-expanded={open}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
          </svg>
        </button>
        <Link href="/" className={s.brand} dir="ltr">Devutills</Link>
        {!loggedIn ? <Link href="/login" className={s.cta}>تسجيل الدخول</Link>
          : plan !== 'premium' && <Link href="/upgrade" className={s.cta}>ترقية الحساب</Link>}
      </header>
      <SideDrawer open={open} onClose={() => setOpen(false)} tools={tools} loggedIn={loggedIn} />
    </>
  );
}
