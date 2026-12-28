-- RAMADHAN FIT 30 says "anda", as its sales page does (29 Dec 2026, Seth: "Tukar semua ke anda").
-- The app and the receipt email carry their own words; these are the ones kept on the
-- server: the coach's daily questions in Team Chat and three notifications.
-- Only words change. Safe to run twice.
begin;
update public.ram_chat_asks
   set body = regexp_replace(regexp_replace(body, '\mawak\M', 'anda', 'g'), '\mAwak\M', 'Anda', 'g')
 where body ~* '\mawak\M';
-- the same functions with the word changed: signature, owner and grants stay as they are
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.prokind = 'f' and p.proname like 'ram\_chat\_%' and p.prosrc ~ '\mawak\M' loop
    execute regexp_replace(pg_get_functiondef(f), '\mawak\M', 'anda', 'g');
  end loop;
end $$;
commit;
