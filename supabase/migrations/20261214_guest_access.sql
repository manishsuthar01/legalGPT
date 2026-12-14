begin;

-- Keep usage separate from deletable contracts. Only the backend can reserve a slot.
create table if not exists public.guest_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  contract_id uuid not null,
  questions integer not null default 0 check (questions >= 0),
  created_at timestamptz not null default now()
);
alter table public.guest_usage enable row level security;
revoke all on public.guest_usage from public, anon, authenticated;
grant select, insert, update, delete on public.guest_usage to service_role;

create or replace function public.reserve_guest_question(guest_id uuid, document_id uuid)
returns boolean
language plpgsql security invoker set search_path = ''
as $$
begin
  update public.guest_usage
     set questions = questions + 1
   where user_id = guest_id and contract_id = document_id and questions < 5;
  return found;
end;
$$;
revoke execute on function public.reserve_guest_question(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reserve_guest_question(uuid, uuid) to service_role;

-- The app uses server routes for metadata, reports, vectors and chat. Do not
-- allow clients to forge records, file paths or completion status via PostgREST.
revoke insert, update, delete, truncate on public.contracts, public.analysis_reports
  from public, anon, authenticated;
grant select on public.contracts, public.analysis_reports to authenticated;
grant select, insert, update, delete on public.contracts, public.analysis_reports to service_role;
do $$
declare
  relation text;
  routine regprocedure;
begin
  foreach relation in array array['clauses', 'chat_sessions', 'chat_messages'] loop
    if to_regclass('public.' || relation) is not null then
      execute format('revoke all on public.%I from public, anon, authenticated', relation);
      execute format('grant select, insert, update, delete on public.%I to service_role', relation);
    end if;
  end loop;
  for routine in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'match_clauses'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', routine);
    execute format('grant execute on function %s to service_role', routine);
  end loop;
end;
$$;

-- Both guest and permanent Supabase sessions use the authenticated role.
-- Restrict existing permissive policies on this bucket without affecting others.
insert into storage.buckets (id, name, public, file_size_limit)
values ('contracts', 'contracts', false, 26214400)
on conflict (id) do update set public = false,
  file_size_limit = least(storage.buckets.file_size_limit, excluded.file_size_limit);

drop policy if exists "LegalGPT contract isolation" on storage.objects;
create policy "LegalGPT contract isolation" on storage.objects as restrictive
  for all to anon, authenticated
  using (bucket_id <> 'contracts' or (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id <> 'contracts' or (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "LegalGPT contract uploads" on storage.objects;
create policy "LegalGPT contract uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'contracts' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
