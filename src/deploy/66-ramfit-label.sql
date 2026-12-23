-- 66 · RAMADHAN FIT 30 goes on sale in the app (24 Dec 2026)
-- Seth: "harga asal rm 99, sekarang rm 79". The price is in _shared/catalogue.ts
-- (pay-create, pay-callback and pay-status carry it); this only names the SKU
-- in the sale push. Copied from the live definition with one entry added.
-- No affiliate rate: it pays no commission until Seth chooses one.
create or replace function public.plus_sku_label(p text)
returns text language sql immutable as $$
  select case p
    when 'prog_lad4'     then 'MAK2FIT 30'
    when 'prog_mula'     then 'THE START'
    when 'prog_sync30'   then 'HITFAT SYNC 30'
    when 'prog_ramfit'   then 'RAMADHAN FIT 30'
    when 'prog_ay30'     then 'AYAH2FIT 30'
    when 'prog_wl30'     then 'BURN30'
    when 'prog_d6'       then 'DIET 6 MINGGU 6KG'
    when 'bundle_all'    then 'All programs bundle'
    when 'sub_plus_6m'   then 'HITFAT+ 6 bulan'
    when 'sub_plus_12m'  then 'HITFAT+ 12 bulan'
    when 'sub_coach_6m'  then 'HITFAT+ Coach 6 bulan'
    when 'sub_coach_12m' then 'HITFAT+ Coach 12 bulan'
    when 'scan_d3'       then 'Meal Scan 3/hari'
    when 'scan_d6'       then 'Meal Scan 6/hari'
    when 'scan_dx'       then 'Meal Scan Unlimited'
    else p end
$$;
