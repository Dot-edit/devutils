-- 0002: tool domains, access check, usage consumption (safe to re-run)

alter table public.tools
  add column if not exists domains text[] not null default '{}'
    check (domains <@ array['developer','designer','cybersecurity','entrepreneur','other']::text[]);

update public.tools set domains = '{developer}'
  where slug in ('json-formatter','json-minifier','base64-encoder','base64-decoder',
                 'url-encoder','url-decoder','html-escape','html-unescape',
                 'code-editor','online-code-compiler','code-language-converter');
update public.tools set domains = '{designer}'
  where slug in ('color-picker','icons-library','designs-library',
                 'website-templates-library','visual-elements-library');
update public.tools set domains = '{cybersecurity}' where slug = 'image-security-tool';
update public.tools set domains = '{entrepreneur}'
  where slug in ('currency-converter','word-counter','case-converter');

-- Read-only gate used by the tool page
create or replace function public.check_tool_access(p_slug text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_plan  text;
  v_limit integer;
  v_used  integer;
begin
  if v_uid is null then return 'unauthenticated'; end if;

  if not exists (select 1 from public.tools where slug = p_slug and is_active) then
    return 'not_found';
  end if;

  v_plan := coalesce((
    select plan_id from public.subscriptions
    where user_id = v_uid and status in ('active','trialing','past_due')
    limit 1), 'free');

  if not exists (select 1 from public.plan_tools
                 where plan_id = v_plan and tool_slug = p_slug) then
    return 'upgrade_required';
  end if;

  select monthly_usage_limit into v_limit from public.plans where id = v_plan;
  select count(*) into v_used from public.usage_events
  where user_id = v_uid and created_at >= date_trunc('month', now());

  if v_limit is not null and v_used >= v_limit then return 'limit_reached'; end if;
  return 'ok';
end;
$$;

revoke execute on function public.check_tool_access(text) from public;
grant execute on function public.check_tool_access(text) to anon, authenticated;

-- Atomic check + record, server only
create or replace function public.consume_tool_use(p_user uuid, p_slug text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan  text;
  v_limit integer;
  v_used  integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 0));

  if not exists (select 1 from public.tools where slug = p_slug and is_active) then
    return 'not_found';
  end if;

  v_plan := coalesce((
    select plan_id from public.subscriptions
    where user_id = p_user and status in ('active','trialing','past_due')
    limit 1), 'free');

  if not exists (select 1 from public.plan_tools
                 where plan_id = v_plan and tool_slug = p_slug) then
    return 'upgrade_required';
  end if;

  select monthly_usage_limit into v_limit from public.plans where id = v_plan;
  select count(*) into v_used from public.usage_events
  where user_id = p_user and created_at >= date_trunc('month', now());

  if v_limit is not null and v_used >= v_limit then return 'limit_reached'; end if;

  insert into public.usage_events (user_id, tool_slug) values (p_user, p_slug);
  return 'ok';
end;
$$;

revoke execute on function public.consume_tool_use(uuid, text) from public, anon, authenticated;
grant execute on function public.consume_tool_use(uuid, text) to service_role;
