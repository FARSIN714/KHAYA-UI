-- Tiny stand-in for the pgTAP functions used by security_tests.sql (plan, ok, is, isnt, throws_ok, lives_ok, finish).
-- Used ONLY when real pgTAP is not installed (it was not available in the Phase 00 sandbox).
-- On a real Supabase project run the same test file with `supabase test db` and skip this shim.
create schema if not exists tests;
grant usage on schema tests to public;
create table tests.results(n serial, ok boolean, descr text, detail text);
grant all on tests.results to public; grant all on sequence tests.results_n_seq to public;

create function tests.plan(int) returns text language sql as $$ select '1..' || $1 $$;
create function tests._rec(p_ok boolean, p_desc text, p_detail text default null) returns text language plpgsql as $$
declare v_n int;
begin
  insert into tests.results(ok, descr, detail) values (coalesce(p_ok,false), p_desc, p_detail) returning n into v_n;
  return case when coalesce(p_ok,false) then 'ok ' else 'not ok ' end || v_n || ' - ' || coalesce(p_desc,'') ||
         case when coalesce(p_ok,false) then '' else E'\n#   ' || coalesce(p_detail,'') end;
end $$;
create function tests.ok(boolean, text default '') returns text language sql as $$ select tests._rec($1, $2, 'expected true, got ' || coalesce($1::text,'NULL')) $$;
create function tests.is(anyelement, anyelement, text default '') returns text language sql as $$
  select tests._rec($1 is not distinct from $2, $3, 'have: ' || coalesce($1::text,'NULL') || ' want: ' || coalesce($2::text,'NULL')) $$;
create function tests.isnt(anyelement, anyelement, text default '') returns text language sql as $$
  select tests._rec($1 is distinct from $2, $3, 'both: ' || coalesce($1::text,'NULL')) $$;
create function tests.lives_ok(text, text default '') returns text language plpgsql as $$
begin execute $1; return tests._rec(true, $2);
exception when others then return tests._rec(false, $2, 'threw ' || sqlstate || ': ' || sqlerrm); end $$;
create function tests.throws_ok(text, text, text default null, text default '') returns text language plpgsql as $$
begin execute $1; return tests._rec(false, $4, 'expected ' || $2 || ' but nothing was thrown');
exception when others then
  return tests._rec(sqlstate = $2 and ($3 is null or sqlerrm like $3), $4, 'got ' || sqlstate || ': ' || sqlerrm || ' (wanted ' || $2 || ')');
end $$;
create function tests.finish() returns text language sql as $$
  select '# ran ' || count(*) || ', failed ' || count(*) filter (where not ok) from tests.results $$;
