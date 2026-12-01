// npm run db:audit: prints a read-only SQL query to paste into the Supabase SQL editor. It compares
// the live database with what supabase/migrations creates (applied here to PGlite, as the schema
// checks do), and lists anything extra or missing, plus counts of rows that should have gone.
// Nothing is changed by running it; whatever it finds is cleared by a new migration, reviewed first.
import { supabaseStandIn } from './lib/supabase-stand-in.mjs';

const KINDS = {
  table: `select table_schema || '.' || table_name from information_schema.tables where table_schema in ('public', 'private')`,
  column: `select table_schema || '.' || table_name || '.' || column_name from information_schema.columns where table_schema in ('public', 'private')`,
  function: `select n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private')`,
  trigger: `select distinct event_object_schema || '.' || event_object_table || ':' || trigger_name from information_schema.triggers where event_object_schema in ('public', 'private')`,
  policy: `select schemaname || '.' || tablename || ':' || policyname from pg_policies where schemaname in ('public', 'private')`,
  index: `select schemaname || '.' || indexname from pg_indexes where schemaname in ('public', 'private')`,
};

const { db } = await supabaseStandIn();
const expected = [];
for (const [kind, sql] of Object.entries(KINDS)) {
  for (const row of (await db.query(`${sql} order by 1`)).rows) expected.push([kind, Object.values(row)[0]]);
}
await db.close();

const quote = (s) => `'${String(s).replace(/'/g, "''")}'`;
// Each live query returns one column; wrapped, they union into (kind, name).
const liveSql = Object.entries(KINDS).map(([kind, sql]) => `  select ${quote(kind)} as kind, x as name from (${sql}) as t(x)`).join('\n  union all\n');

console.log(`-- One More Fold: database audit (read-only). Made by npm run db:audit from supabase/migrations.
-- Paste into the Supabase SQL editor and run. "extra": in the live database but not in the
-- migrations; "missing": in the migrations but not live; "stale": rows that should have gone.
with expected(kind, name) as (values
${expected.map(([k, n]) => `  (${quote(k)}, ${quote(n)})`).join(',\n')}
),
live as (
${liveSql}
)
select 'extra' as status, kind, name from (select kind, name from live except select kind, name from expected) e
union all
select 'missing', kind, name from (select kind, name from expected except select kind, name from live) m
union all
select 'stale', 'invites', count(*)::text || ' used or expired cards' from public.invites where used_at is not null or expires_at < now()
union all
select 'stale', 'buddy_figures', count(*)::text || ' figures nobody is shown' from public.buddy_figures f
  where not exists (select 1 from public.buddies b where b.user_id = f.user_id and b.level = 'shared')
union all
select 'stale', 'push_log', count(*)::text || ' reminder log rows older than 14 days' from public.push_log where day < current_date - 14
union all
select 'stale', 'push_actions', count(*)::text || ' expired reminder codes' from public.push_actions where expires_at < now()
union all
select 'stale', 'challenges', count(*)::text || ' gangs with nobody in them' from public.challenges c
  where not exists (select 1 from public.challenge_members m where m.challenge_id = c.id)
order by 1, 2, 3;`);

