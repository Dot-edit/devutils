-- 0003: show only finished tools, backfill missing profiles
update public.tools set is_active = slug in (
  'json-formatter','json-minifier','base64-encoder','base64-decoder',
  'word-counter','remove-spaces','text-reverser',
  'url-encoder','url-decoder','html-escape','html-unescape',
  'case-converter','color-picker','unix-timestamp-converter','time-converter',
  'web-files-merger'
);

update public.tools set domains = '{developer}'
  where slug in ('unix-timestamp-converter','web-files-merger');

insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;
