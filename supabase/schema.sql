-- Friends for Noesis. Run once in a new Supabase project. Safe to run again.
-- The server only ever holds what a reader has chosen to share. Everything else stays on their own device.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30 and name !~ '[[:cntrl:]]'),
  joined date not null default current_date
);
-- What each reader shares. Nobody else can read this table.
create table if not exists public.sharing (
  id uuid primary key references auth.users (id) on delete cascade,
  "on" boolean not null default false, done boolean not null default true, liked boolean not null default true, half boolean not null default false,
  since date default current_date -- null means everything read so far
);
create table if not exists public.friends (
  a uuid not null references auth.users (id) on delete cascade,
  b uuid not null references auth.users (id) on delete cascade,
  made date not null default current_date, primary key (a, b), check (a < b)
);
create index if not exists friends_b on public.friends (b);
create table if not exists public.invites (
  code text primary key default replace(gen_random_uuid()::text, '-', ''),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  expires timestamptz not null default now() + interval '7 days'
);
create index if not exists invites_owner on public.invites (owner);
-- One row for each essay shared. A day, never a time.
create table if not exists public.shelf (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  idea text not null check (idea ~ '^[a-z0-9-]{1,80}$'), day date not null,
  done boolean not null default false, liked boolean not null default false, pct smallint check (pct between 0 and 100),
  primary key (owner, idea)
);
create index if not exists shelf_day on public.shelf (owner, day desc);

alter table public.profiles enable row level security; alter table public.sharing enable row level security;
alter table public.friends enable row level security; alter table public.invites enable row level security; alter table public.shelf enable row level security;

create or replace function public.is_friend(other uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.friends where (a = auth.uid() and b = other) or (b = auth.uid() and a = other)) $$;
create or replace function public.is_sharing(who uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select (who = auth.uid() or public.is_friend(who)) and coalesce((select "on" from public.sharing where id = who), false) $$;

do $$ declare p record; begin for p in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('profiles', 'sharing', 'friends', 'invites', 'shelf') loop execute format('drop policy %I on public.%I', p.policyname, p.tablename); end loop; end $$;
create policy "own and friends' names" on public.profiles for select to authenticated using (id = (select auth.uid()) or public.is_friend(id));
create policy "make own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "rename own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own choices" on public.sharing for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "see own friendships" on public.friends for select to authenticated using ((select auth.uid()) in (a, b));
create policy "end own friendships" on public.friends for delete to authenticated using ((select auth.uid()) in (a, b));
create policy "see own invites" on public.invites for select to authenticated using (owner = (select auth.uid()));
create policy "cancel own invites" on public.invites for delete to authenticated using (owner = (select auth.uid()));
create policy "read own and sharing friends" on public.shelf for select to authenticated using (owner = (select auth.uid()) or public.is_sharing(owner));
create policy "add own while sharing" on public.shelf for insert to authenticated with check (owner = (select auth.uid()) and public.is_sharing(owner));
create policy "change own while sharing" on public.shelf for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and public.is_sharing(owner));
create policy "remove own" on public.shelf for delete to authenticated using (owner = (select auth.uid()));

-- Keeps the shelf to what was chosen, whatever the app sends
create or replace function public.shelf_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare s public.sharing; begin
  select * into s from public.sharing where id = new.owner;
  if not coalesce(s.done, false) then new.done := false; end if; if not coalesce(s.liked, false) then new.liked := false; end if;
  if not coalesce(s.half, false) or new.done then new.pct := null; end if;
  if not (new.done or new.liked or new.pct is not null) then return null; end if;
  if tg_op = 'INSERT' and (select count(*) from public.shelf where owner = new.owner) >= 20000 then raise exception 'The shelf is full'; end if;
  return new;
end $$;
drop trigger if exists shelf_guard on public.shelf;
create trigger shelf_guard before insert or update on public.shelf for each row execute function public.shelf_guard();
-- Turning something off removes it from the server at once
create or replace function public.sharing_trim() returns trigger language plpgsql security definer set search_path = '' as $$ begin
  delete from public.shelf where owner = new.id and (not new."on" or (new.since is not null and day < new.since) or not ((done and new.done) or (liked and new.liked) or (pct is not null and new.half)));
  update public.shelf set done = done and new.done, liked = liked and new.liked, pct = case when new.half then pct end where owner = new.id and ((done and not new.done) or (liked and not new.liked) or (pct is not null and not new.half));
  return null;
end $$;
drop trigger if exists sharing_trim on public.sharing;
create trigger sharing_trim after update on public.sharing for each row execute function public.sharing_trim();

create or replace function public.make_invite() returns text language plpgsql security definer set search_path = '' as $$
declare c text; begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from public.invites where owner = auth.uid() and expires < now();
  if (select count(*) from public.invites where owner = auth.uid()) >= 20 then raise exception 'Twenty invitations are already waiting. Cancel them first.'; end if;
  insert into public.invites (owner) values (auth.uid()) returning code into c; return c;
end $$;
create or replace function public.who_invited(c text) returns text language sql stable security definer set search_path = '' as
$$ select p.name from public.invites i join public.profiles p on p.id = i.owner where i.code = c and i.expires > now() and i.owner <> auth.uid() $$;
create or replace function public.accept_invite(c text) returns uuid language plpgsql security definer set search_path = '' as $$
declare o uuid; me uuid := auth.uid(); begin
  if me is null then raise exception 'Sign in first'; end if;
  delete from public.invites where code = c and expires > now() and owner <> me returning owner into o; -- works once
  if o is null then raise exception 'This invitation has been used or has run out'; end if;
  insert into public.friends (a, b) values (least(o, me), greatest(o, me)) on conflict do nothing; return o;
end $$;
create or replace function public.delete_me() returns void language sql security definer set search_path = '' as $$ delete from auth.users where id = auth.uid() $$;

revoke all on public.profiles, public.sharing, public.friends, public.invites, public.shelf from anon, authenticated;
grant select, insert, update on public.profiles, public.sharing to authenticated; grant select, delete on public.friends, public.invites to authenticated; grant select, insert, update, delete on public.shelf to authenticated;
revoke execute on all functions in schema public from public, anon;
revoke execute on function public.shelf_guard(), public.sharing_trim() from authenticated;
grant execute on function public.is_friend(uuid), public.is_sharing(uuid), public.make_invite(), public.who_invited(text), public.accept_invite(text), public.delete_me() to authenticated;
