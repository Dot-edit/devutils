'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { CATEGORIES, toolHref } from '../../lib/toolCategories';
import { plex } from './font';
import s from './shell.module.css';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const };

export default function SideDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [light, setLight] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    try {
      if (localStorage.getItem('du-theme') === 'light') {
        document.documentElement.dataset.theme = 'light';
        setLight(true);
      }
    } catch {}
  }, []);

  function toggleTheme() {
    const next = light ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('du-theme', next); } catch {}
    setLight(!light);
  }

  async function logout() {
    setBusy(true);
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice('تعذّر تسجيل الخروج. حاول مرة أخرى.');
      setBusy(false);
    } else window.location.assign('/login');
  }

  const q = query.trim().toLowerCase();
  const results = CATEGORIES.map((c) => ({
    ...c,
    tools: !q || c.name.includes(q) ? c.tools : c.tools.filter(([, ar, en]) => `${ar} ${en}`.toLowerCase().includes(q)),
  })).filter((c) => c.tools.length);

  return (
    <dialog
      ref={ref}
      dir="rtl"
      aria-label="القائمة"
      className={`${s.root} ${s.drawer} ${plex.className}`}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className={s.panel}>
        <button type="button" className={s.srClose} onClick={onClose}>إغلاق القائمة</button>

        <div className={s.row}>
          <button type="button" className={s.icon} onClick={toggleTheme} aria-label={light ? 'الوضع الداكن' : 'الوضع الفاتح'}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...line}>
              {light
                ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>
                : <path d="M20 14.5A8.5 8.5 0 1 1 9.500 4a7 7 0 0 0 10.5 10.5Z" />}
            </svg>
          </button>
          <button type="button" className={s.icon} dir="ltr" aria-label="اللغة الإنجليزية" onClick={() => setNotice('النسخة الإنجليزية قيد الإعداد.')}>EN</button>
        </div>

        <label className={s.search}>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث عن أداة" aria-label="ابحث عن أداة" />
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...line}><circle cx="14" cy="10" r="6" /><path d="m10 15-6 6" /></svg>
        </label>

        <nav className={s.list} aria-label="تصنيفات الأدوات">
          {results.map((c) => {
            const isOpen = !!q || expanded === c.id;
            return (
              <div key={c.id} className={s.category}>
                <button type="button" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : c.id)}>
                  <span>{c.name}</span><small>{c.tools.length}</small>
                </button>
                {isOpen && (
                  <ul>
                    {c.tools.map(([slug, ar]) => (
                      <li key={slug}><Link href={toolHref(slug)} onClick={onClose}>{ar}</Link></li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
          {!results.length && <p className={s.muted}>لا توجد أداة بهذا الاسم. جرّب كلمة أخرى.</p>}
        </nav>

        <p role="status" className={s.muted}>{notice}</p>
        <div className={s.row}>
          <Link href="/onboarding" className={s.icon} onClick={onClose} aria-label="تغيير المجال" title="تغيير المجال">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...line}><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
          </Link>
          <button type="button" className={s.logout} onClick={logout} disabled={busy}>{busy ? 'جارٍ الخروج…' : 'تسجيل الخروج'}</button>
        </div>
      </div>
    </dialog>
  );
}
