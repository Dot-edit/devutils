'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { signOut } from '@/app/actions/signout';
import s from './shell.module.css';
import { useLang } from '@/components/LangProvider';
import { categoryName, toolName } from '@/lib/i18n';

export type ToolItem = { slug: string; name: string; category: string; paid: boolean };

function LogoutButton() {
  const { pending } = useFormStatus();
  const { t } = useLang();
  return <button type="submit" className={s.logout} disabled={pending}>{pending ? t('جارٍ الخروج…', 'Signing out…') : t('تسجيل الخروج', 'Sign out')}</button>;
}

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const };

export default function SideDrawer({ open, onClose, tools, loggedIn }: { open: boolean; onClose: () => void; tools: ToolItem[]; loggedIn: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [light, setLight] = useState(false);
  const { lang, t, toggle } = useLang();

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

  const q = query.trim().toLowerCase();
  const groups = new Map<string, ToolItem[]>();
  for (const tool of tools) {
    if (q && !`${tool.category} ${tool.name} ${tool.slug.replace(/-/g, ' ')}`.toLowerCase().includes(q)) continue;
    groups.set(tool.category, [...(groups.get(tool.category) ?? []), tool]);
  }

  return (
    <dialog ref={ref} dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={t('القائمة', 'Menu')} className={`${s.root} ${s.drawer}`} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className={s.panel}>
        <button type="button" className={s.srClose} onClick={onClose}>{t('إغلاق القائمة', 'Close menu')}</button>
        <div className={s.row}>
          <button type="button" className={s.icon} onClick={toggleTheme} aria-label={light ? t('الوضع الداكن', 'Dark mode') : t('الوضع الفاتح', 'Light mode')}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...line}>
              {light ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></> : <path d="M20 14.5A8.5 8.5 0 1 1 9.500 4a7 7 0 0 0 10.5 10.5Z" />}
            </svg>
          </button>
          <button type="button" className={s.icon} dir="ltr" aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'} onClick={toggle}>{lang === 'ar' ? 'EN' : 'AR'}</button>
        </div>

        <label className={s.search}>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('ابحث عن أداة', 'Search tools')} aria-label={t('ابحث عن أداة', 'Search tools')} />
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...line}><circle cx="14" cy="10" r="6" /><path d="m10 15-6 6" /></svg>
        </label>

        <nav className={s.list} aria-label={t('تصنيفات الأدوات', 'Tool categories')}>
          {Array.from(groups).map(([category, items]) => {
            const isOpen = !!q || expanded === category;
            return <div key={category} className={s.category}>
              <button type="button" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : category)}><span>{categoryName(lang, items[0]?.slug ?? '', category)}</span><small>{items.length}</small></button>
              {isOpen && <ul>{items.map((tool) => <li key={tool.slug}><Link href={`/tools/${tool.slug}`} prefetch={false} onClick={onClose}}>{toolName(lang, tool.slug, tool.name)}{tool.paid && <small>{t(' (مدفوعة)', ' (Paid)')}</small>}</Link></li>)}</ul>}
            </div>;
          })}
          {!groups.size && <p className={s.muted}>{q ? t('لا توجد أداة بهذا الاسم. جرّب كلمة أخرى.', 'No tools found. Try another search.') : t('لا توجد أدوات للعرض. حدّث الصفحة.', 'No tools to display. Refresh the page.')}</p>}
        </nav>

        {loggedIn && <div className={s.row}>
          <Link href="/settings" className={s.icon} onClick={onClose} aria-label={t('الإعدادات', 'Settings')} title={t('الإعدادات', 'Settings')}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...line}><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
          </Link>
          <form action={signOut}><LogoutButton /></form>
        </div>}
      </div>
    </dialog>
  );
}
