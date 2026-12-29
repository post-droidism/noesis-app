-- Stand-in for Supabase's own parts, then checks on who can see what. For a throwaway local database only.
\set ON_ERROR_STOP 1
create role anon; create role authenticated; create schema auth; grant usage on schema auth, public to anon, authenticated;
create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
\i schema.sql
\i schema.sql
create function ok(b boolean, t text) returns void language plpgsql as $$ begin if b is not true then raise exception 'FAILED: %', t; end if; raise notice 'ok  %', t; end $$;
create function fails(q text, t text) returns void language plpgsql as $$ begin begin execute q; exception when others then raise notice 'ok  % (%)', t, sqlerrm; return; end; raise exception 'FAILED: % went through', t; end $$;
grant execute on function ok, fails to anon, authenticated;
insert into auth.users select ('00000000-0000-0000-0000-00000000000' || i)::uuid from generate_series(1, 3) i;
\set A 00000000-0000-0000-0000-000000000001
\set B 00000000-0000-0000-0000-000000000002
\set C 00000000-0000-0000-0000-000000000003
set role authenticated;
set request.uid = :'A'; insert into profiles (id, name) values (:'A', 'Ana'); insert into sharing (id) values (:'A');
select fails($$insert into shelf (idea, day, done) values ('cantor', current_date, true)$$, 'nothing can be shared while sharing is off');
select fails($$insert into profiles (id, name) values ('00000000-0000-0000-0000-000000000003', 'Fake')$$, 'no profile for someone else');
update sharing set "on" = true, half = true; insert into shelf (idea, day, done, liked, pct) values ('cantor', current_date, true, true, 40), ('godel', current_date, false, false, 40), ('milgram', current_date, false, true, null);
select ok((select pct is null from shelf where idea = 'cantor'), 'a finished essay carries no percentage');
select fails($$insert into friends (a, b) values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002')$$, 'friendships cannot be written directly');
select make_invite() as code \gset
select fails(format('select accept_invite(%L)', :'code'), 'nobody accepts their own invitation');
set request.uid = :'B'; insert into profiles (id, name) values (:'B', 'Ben'); insert into sharing (id) values (:'B');
select ok((select count(*) = 0 from shelf) and (select count(*) = 1 from profiles) and (select count(*) = 1 from sharing) and (select count(*) = 0 from invites), 'a stranger sees nothing of Ana');
select fails(format('insert into shelf (owner, idea, day, done) values (%L, %L, current_date, true)', :'A', 'x'), 'nobody writes on another shelf');
select ok(who_invited(:'code') = 'Ana', 'an invitation says who sent it'); select ok(accept_invite(:'code') = :'A', 'accepting works');
select ok((select count(*) = 3 from shelf) and (select count(*) = 2 from profiles), 'a friend sees the shelf and the name'); select ok((select count(*) = 1 from sharing), 'but not the sharing choices');
with d as (delete from shelf returning 1) select ok(count(*) = 0, 'a friend cannot delete from it') from d; with d as (update profiles set name = 'Hacked' where id = :'A' returning 1) select ok(count(*) = 0, 'or rename Ana') from d;
set request.uid = :'C'; select fails(format('select accept_invite(%L)', :'code'), 'an invitation works once'); select ok((select count(*) = 0 from shelf) and (select count(*) = 0 from friends), 'a third person sees nothing');
set request.uid = :'A'; update sharing set half = false; select ok((select count(*) = 2 from shelf), 'turning off unfinished essays removes them'); update sharing set liked = false; select ok((select count(*) = 1 from shelf where done and not liked), 'turning off likes removes those');
update sharing set "on" = false; select ok((select count(*) = 0 from shelf), 'turning sharing off clears the shelf');
update sharing set "on" = true, since = null; insert into shelf (idea, day, done) values ('cantor', current_date, true);
set request.uid = :'B'; select ok((select count(*) = 1 from shelf), 'sharing again shows new rows'); delete from friends; select ok((select count(*) = 0 from shelf) and (select count(*) = 1 from profiles), 'removing a friend ends it both ways');
set request.uid = :'A'; select ok((select count(*) = 0 from friends), 'for Ana too'); select delete_me();
set request.uid = ''; select ok((select count(*) = 0 from shelf), 'nobody signed in sees nothing');
reset role; select ok((select count(*) = 0 from shelf) and (select count(*) = 1 from profiles) and (select count(*) = 2 from auth.users), 'deleting an account removes everything of it');
set role anon; select fails('select * from profiles', 'visitors cannot read profiles'); select fails($$select who_invited('x')$$, 'or look up invitations');
