-- One More Fold: a buddy's Month and Year (D-052). Run once in the Supabase SQL editor, after the
-- earlier files. Tested on real Postgres by scripts/check-schema.mjs (npm run check).
--
-- Sharing with a buddy becomes two levels:
--   'none'    Just buddies: your tag, nothing about your habits;
--   'shared'  My month and year: your Month and Year tabs as you see them, read-only, with every
--             habit except private ones; habit names only if you also say yes to names.
-- Everyone sharing before moves up, as the owner decided: "How I'm doing" becomes 'shared' with
-- names hidden, "My habits" becomes 'shared' with names shown.
--
-- buddy_year() is the only way to read a buddy's habits. It checks the pair exists both ways and
-- returns nothing below 'shared'. With names hidden it returns neither names nor the habits' ids
-- (ids are made from names), only a number per habit for that year.

-- ---------- The new levels ----------
drop function public.my_buddies();
drop function public.buddy_month(uuid, date);

alter table public.buddies add column names boolean not null default false;
alter table public.buddies drop constraint buddies_level_check;
update public.buddies set names = (level = 'habits');
update public.buddies set level = 'shared' where level in ('doing', 'habits');
alter table public.buddies
  add constraint buddies_level_check check (level in ('none', 'shared')),
  alter column level set default 'shared';
alter table public.buddies drop column habits, drop column days;
grant update (names) on public.buddies to authenticated;

-- A buddy's own figures (D-045) stay for the Flock list; the habit names in them go, since names
-- now come only through buddy_year().
drop trigger check_buddy_figures on public.buddy_figures;
drop function private.check_buddy_figures();
alter table public.buddy_figures drop column habits;

-- ---------- Cards ----------
-- Accepting a buddy card: the sender starts at 'shared' with names hidden, the one accepting picks.
-- The old level names still work, so a browser holding the previous version doesn't fail.
create or replace function public.accept_invite(p_token text, p_level text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  inv public.invites;
  c public.challenges;
  lvl text := case when p_level in ('doing', 'habits') then 'shared' else p_level end;
begin
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if not exists (select 1 from public.profiles where id = me and tag_name is not null) then
    raise exception 'choose a tag first' using errcode = '22023';
  end if;
  select * into inv from public.invites i
    where i.token_hash = private.card_hash(p_token) and i.used_at is null and i.expires_at > now() for update;
  if inv.user_id is null then return 'gone'; end if;
  if inv.user_id = me then return 'self'; end if;

  if inv.challenge_id is null then
    if lvl is null or lvl not in ('none', 'shared') then raise exception 'unknown level' using errcode = '22023'; end if;
    if exists (select 1 from public.buddies where user_id = me and buddy_id = inv.user_id) then return 'already'; end if;
    if (select count(*) from public.buddies where user_id = me) >= 50
      or (select count(*) from public.buddies where user_id = inv.user_id) >= 50 then
      return 'full';
    end if;
    insert into public.buddies (user_id, buddy_id, level) values (inv.user_id, me, 'shared'), (me, inv.user_id, lvl);
  else
    select * into c from public.challenges ch where ch.id = inv.challenge_id for update;
    if c.id is null then return 'gone'; end if;
    if not exists (select 1 from public.challenge_members where challenge_id = c.id and user_id = inv.user_id) then return 'gone'; end if;
    if exists (select 1 from public.challenge_members where challenge_id = c.id and user_id = me) then return 'already'; end if;
    if c.ends < current_date then return 'ended'; end if;
    if (select count(*) from public.challenge_members where challenge_id = c.id) >= 10 then return 'full'; end if;
    if (select count(*) from public.challenge_members where user_id = me) >= 20 then return 'full'; end if;
    insert into public.challenge_members (challenge_id, user_id) values (c.id, me);
  end if;
  update public.invites set used_at = now() where token_hash = inv.token_hash;
  return 'ok';
end $$;

-- ---------- Reading a buddy ----------
-- Your buddies: their tag, what each side shares, their figures and the first month of theirs you
-- can open, only while they share with you.
create function public.my_buddies()
returns table (
  buddy uuid, tag_name text, tag_code text, since timestamptz,
  my_level text, my_names boolean, their_level text, their_names boolean,
  as_of date, week_done int, week_due int, prev_done int, prev_due int, month_done int, month_due int, run int,
  first_month date
)
language sql stable security definer set search_path = '' as $$
  select m.buddy_id, p.tag_name, p.tag_code, m.created_at,
         m.level, m.names, o.level, o.level = 'shared' and o.names,
         case when o.level = 'shared' then f.as_of end,
         case when o.level = 'shared' then f.week_done end,
         case when o.level = 'shared' then f.week_due end,
         case when o.level = 'shared' then f.prev_done end,
         case when o.level = 'shared' then f.prev_due end,
         case when o.level = 'shared' then f.month_done end,
         case when o.level = 'shared' then f.month_due end,
         case when o.level = 'shared' then f.run end,
         case when o.level = 'shared' then (
           select min(hm.month) from public.habit_months hm
           join public.habits h on h.user_id = hm.user_id and h.slug = hm.slug
           where hm.user_id = o.user_id and not h.private) end
  from public.buddies m
  join public.buddies o on o.user_id = m.buddy_id and o.buddy_id = m.user_id
  join public.profiles p on p.id = m.buddy_id
  left join public.buddy_figures f on f.user_id = m.buddy_id
  where m.user_id = (select auth.uid())
  order by m.created_at, p.tag_name
$$;

-- One year of a buddy's tracker, as their Month and Year tabs read it: for each month and habit,
-- the habit as set up that month (name if shown, colour, goal, first day, schedule, order) and the
-- days ticked. Never times, wishes or private habits.
-- With names hidden, habits are numbered by when they were added, then where they first sit in the
-- list, then colour: the id (made from the name) decides only an exact tie, so the numbers don't
-- give away the names' alphabetical order (security review, 2 Dec 2026).
create function public.buddy_year(p_buddy uuid, p_year int)
returns table (
  month date, habit text, name text, color text, goal smallint, start_day smallint, cadence text,
  weekdays smallint[], times_per_week smallint, "position" smallint, days smallint[]
)
language sql stable security definer set search_path = '' as $$
  with shared as (
    select hm.user_id, hm.slug, hm.month, hm.name, hm.goal, hm.start_day, hm.cadence, hm.weekdays,
           hm.times_per_week, hm.position, h.color, h.created_at as added, o.names,
           first_value(hm.position) over (partition by hm.slug order by hm.month) as first_position
    from public.buddies m
    join public.buddies o on o.user_id = m.buddy_id and o.buddy_id = m.user_id
    join public.habit_months hm on hm.user_id = o.user_id
    join public.habits h on h.user_id = hm.user_id and h.slug = hm.slug
    where m.user_id = (select auth.uid())
      and m.buddy_id = p_buddy
      and o.level = 'shared'
      and not h.private
      and p_year between 1900 and extract(year from current_date)::int + 1
      and hm.month >= make_date(p_year, 1, 1) and hm.month < make_date(p_year + 1, 1, 1)
  ),
  numbered as (
    select s.*, dense_rank() over (order by s.added, s.first_position, s.color, s.slug) as n from shared s
  )
  select x.month,
         case when x.names then x.slug else x.n::text end,
         case when x.names then x.name end,
         x.color, x.goal, x.start_day, x.cadence, x.weekdays, x.times_per_week, x.position,
         coalesce((select array_agg(extract(day from t.day)::smallint order by t.day)
                   from public.ticks t
                   where t.user_id = x.user_id and t.slug = x.slug and t.month = x.month), '{}')
  from numbered x
  order by x.month, x.position, x.n
$$;

revoke all on function public.my_buddies(), public.buddy_year(uuid, int) from public, anon;
grant execute on function public.my_buddies(), public.buddy_year(uuid, int) to authenticated;

-- ---------- Tidying (2 Dec 2026) ----------
-- Cards that were used, declined or ran out: the privacy notice says a card's hash is kept only
-- until then. From now on the reminder job clears them on every run, with its own old logs.
delete from public.invites where used_at is not null or expires_at < now();
-- Figures nobody can be shown any more: their owner shares with no buddy at 'shared'.
delete from public.buddy_figures f
  where not exists (select 1 from public.buddies b where b.user_id = f.user_id and b.level = 'shared');
