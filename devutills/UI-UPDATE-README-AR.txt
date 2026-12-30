تحديث واجهة Devutills — النسخة المعدّلة للمراجعة

المسارات داخل مشروع Next.js:
- components/shell/AppHeader.tsx
- components/shell/SideDrawer.tsx
- components/shell/font.ts
- components/shell/shell.module.css
- lib/toolCategories.ts
- app/upgrade/page.tsx
- app/layout.tsx (استبدال)
- app/page.tsx (استبدال)

ما تم تعديله:
1) وضع AppHeader في RootLayout ليظهر في صفحات المنصة، ويختفي تلقائياً في /login و/auth.
2) إزالة الهيدر القديم وزر الخروج القديم من الصفحة الرئيسية لمنع تكرار الهيدر.
3) توحيد مسار زر الترقية مع صفحة /upgrade.
4) وضع ملفات القائمة ضمن components/shell وربط التصنيفات مع lib/toolCategories.ts.
5) إخفاء زر الترقية عندما يكون المستخدم داخل صفحة /upgrade.

ملاحظات قبل النشر:
- روابط التصنيفات تستخدم slugs الموجودة في ToolRunner.tsx. تأكد من وجود جميع هذه slugs في جدول public.tools في Supabase قبل النشر؛ الأداة التي لا يوجد لها سجل لن تفتح من القائمة.
- زر اللغة EN يعرض تنبيهاً فقط لأن الترجمة الإنجليزية لم تُنفذ.
- صفحة الترقية تعرض مقارنة تعريفية فقط؛ لا يوجد دفع إلكتروني أو تفعيل اشتراك تلقائي.
- القائمة تسجّل الخروج من جلسة Supabase في المتصفح.
- لا تُرفع هذه الملفات إلى GitHub قبل مراجعة نتيجة البناء وتجربة تسجيل الدخول والخروج والقائمة على الهاتف.
