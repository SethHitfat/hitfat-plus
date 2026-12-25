-- 69 · RAMADHAN FIT 30 sells from its own page, app.hitfat.io/ramadhan (25 Dec 2026)
-- plus_landing_sku lets plus_claim_landing open the program for whoever paid
-- there; copied from the live definition of 25 Dec 2026 with one entry added.
-- landing-pay refuses every order until plus_settings has 'ramfit_sale':
--   'uji:<code>'  only the page opened with ?uji=<code> (8 characters or more; keep it out of this repo)
--   'all'         everyone. Set it only when Seth says the sale is open.
-- No affiliate rate: it pays no commission until Seth chooses one.
create or replace function public.plus_landing_sku(p_sku text)
returns boolean language sql immutable set search_path = public as $$
  select p_sku in ('prog_wl30', 'prog_d6', 'prog_lad4', 'prog_mula', 'prog_sync30', 'prog_ramfit');
$$;
