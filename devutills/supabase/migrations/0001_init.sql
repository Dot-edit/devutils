-- Devutills: schema v1 (plans, tools, profiles, subscriptions, projects, usage) + RLS

create table public.plans (
  id text primary key,
  name text not null,
  rank int not null unique,
  limits jsonb not null default '{}',   -- placeholder limits: عدّلها لاحقاً
  is_active boolean not null default true
);
insert into public.plans values
  ('free','Free',0,'{"daily_uses":50}',true),
  ('pro','Pro',1,'{"daily_uses":500}',true),
  ('premium','Premium',2,'{"daily_uses":5000}',true);

create table public.tools (
  slug text primary key,
  name_ar text not null,
  category text not null,
  domains text[] not null default '{}',
  min_plan text not null default 'free' references public.plans(id),
  execution text not null default 'client' check (execution in ('client','server')),
  is_active boolean not null default true
);
insert into public.tools (slug,name_ar,category,domains,min_plan) values
  ('json-formatter','JSON Formatter','data','{developer,cybersecurity}','free'),
  ('json-minifier','JSON Minifier','data','{developer}','free'),
  ('base64-encode','Base64 Encoder','encoding','{developer,cybersecurity}','free'),
  ('base64-decode','Base64 Decoder','encoding','{developer,cybersecurity}','free'),
  ('word-counter','عداد الكلمات','text','{entrepreneur,designer}','free');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  domain text check (domain in ('entrepreneur','designer','developer','cybersecurity','other')),
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id text not null references public.plans(id),
  status text not null check (status in ('pending','trialing','active','past_due','canceled','expired')),
  provider text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  unique (provider, provider_subscription_id)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  tool_slug text references public.tools(slug),
  data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  tool_slug text not null references public.tools(slug),
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.usage_events (user_id, created_at desc);

-- RLS
alter table public.plans enable row level security;
alter table public.tools enable row level security;
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.projects enable row level security;
alter table public.usage_events enable row level security;

create policy "plans readable" on public.plans for select to anon, authenticated using (is_active);
create policy "tools readable" on public.tools for select to anon, authenticated using (is_active);
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- subscriptions & usage_events: قراءة فقط؛ الكتابة من الخادم (service role / دوال security definer)
create policy "own subs read" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy "own usage read" on public.usage_events for select to authenticated using (user_id = (select auth.uid()));
create policy "own projects" on public.projects for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- إنشاء الملف الشخصي تلقائياً
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id) values (new.id); return new; end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- رتبة الخطة الفعلية: اشتراك active/trialing غير منتهٍ، وإلا Free (0)
create function public.current_plan_rank(uid uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((
    select p.rank from public.subscriptions s join public.plans p on p.id = s.plan_id
    where s.user_id = uid and s.status in ('active','trialing')
      and (s.current_period_end is null or s.current_period_end > now())
    order by p.rank desc limit 1), 0)
$$;
revoke all on function public.current_plan_rank(uuid) from public, anon, authenticated;

-- بوابة الصلاحيات الذرية: تتحقق من الدخول والخطة والأداة والحد اليومي ثم تسجل الاستخدام
create function public.use_tool(p_slug text) returns text
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); t public.tools%rowtype;
  v_rank int; v_need int; v_limit int; v_used int;
begin
  if uid is null then return 'unauthenticated'; end if;
  select * into t from public.tools where slug = p_slug and is_active;
  if not found then return 'not_found'; end if;
  v_rank := public.current_plan_rank(uid);
  select pl.rank into v_need from public.plans pl where pl.id = t.min_plan;
  if v_rank < v_need then return 'upgrade_required'; end if;
  select (pl.limits->>'daily_uses')::int into v_limit from public.plans pl where pl.rank = v_rank;
  select count(*) into v_used from public.usage_events
    where user_id = uid and created_at >= date_trunc('day', now());
  if v_limit is not null and v_used >= v_limit then return 'limit_reached'; end if;
  insert into public.usage_events (user_id, tool_slug) values (uid, p_slug);
  return 'ok';
end $$;
revoke all on function public.use_tool(text) from public, anon;
grant execute on function public.use_tool(text) to authenticated;
