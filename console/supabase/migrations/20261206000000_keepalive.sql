-- One harmless row that the public anon key may read, and nothing else. .github/workflows/supabase-keepalive.yml reads it
-- every three days, because a free-plan project pauses after about a week without use and a paused project breaks sign-in.

create table public.keepalive (
  id smallint primary key check (id = 1)
);
insert into public.keepalive (id) values (1);

alter table public.keepalive enable row level security;
create policy keepalive_select on public.keepalive for select to anon using (true);

revoke all on public.keepalive from anon, authenticated;
grant select on public.keepalive to anon;
