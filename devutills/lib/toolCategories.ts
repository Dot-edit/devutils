// المصدر الوحيد لتصنيفات القائمة. طابِق الـ slugs مع جدول tools في Supabase.
export const toolHref = (slug: string) => `/tools/${slug}`;

export type Category = { id: string; name: string; tools: [slug: string, ar: string, en: string][] };

export const CATEGORIES: Category[] = [
  { id: 'text', name: 'أدوات النصوص', tools: [
    ['word-counter', 'عداد الكلمات', 'Word Counter'],
    ['case-converter', 'محول حالة الأحرف', 'Case Converter'],
    ['remove-spaces', 'إزالة المسافات', 'Remove Spaces'],
    ['text-reverser', 'عكس النص', 'Text Reverser'],
  ] },
  { id: 'encoding', name: 'الترميز والتحويل', tools: [
    ['base64-encoder', 'ترميز Base64', 'Base64 Encoder'],
    ['base64-decoder', 'فك Base64', 'Base64 Decoder'],
    ['url-encoder', 'ترميز URL', 'URL Encoder'],
    ['url-decoder', 'فك URL', 'URL Decoder'],
    ['html-escape', 'تهريب HTML', 'HTML Escape'],
    ['html-unescape', 'فك تهريب HTML', 'HTML Unescape'],
  ] },
  { id: 'data', name: 'البيانات والتنسيق', tools: [
    ['json-formatter', 'منسق JSON', 'JSON Formatter'],
    ['json-minifier', 'ضغط JSON', 'JSON Minifier'],
  ] },
  { id: 'design', name: 'الألوان والتصميم', tools: [['color-picker', 'منتقي الألوان', 'Color Picker']] },
  { id: 'time', name: 'أدوات الوقت', tools: [
    ['unix-timestamp-converter', 'محول Unix Timestamp', 'Unix Timestamp'],
    ['time-converter', 'محول الوقت', 'Time Converter'],
  ] },
  { id: 'web', name: 'أدوات الويب', tools: [['web-files-merger', 'مجمع ملفات الويب', 'Web Files Merger']] },
];
