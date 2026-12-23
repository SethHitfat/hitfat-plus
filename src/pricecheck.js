/* Prints the app's price list as JSON so build.py can compare it against
   deploy/_shared/catalogue.ts. Run against the freshly built plus_body.js. */
var all = readFile("stubp.js") + "\n" + readFile("plus_body.js") + "\n" + `
var out = {};
out[BUNDLE_SKU] = String(BUNDLE_PRICE);
PROGRAMS.concat(RECOVERY_LIVE?[]:REHAB_PLANS).filter(isPaidProgram).forEach(function(p){ out['prog_'+p.id] = String(programPrice(p)); });
/* AYAH2FIT 30 joins PROGRAMS only for the accounts that can see it (ayEnsure) */
out['prog_'+AY30_ID] = String(programPrice(AY30));
/* StartFIT the same way (mfEnsure) */
out['prog_'+MF_ID] = String(programPrice(MF));
/* HITFAT SYNC 30 is sold on its own page, not among PROGRAMS */
if (typeof SYNC_PRICE !== 'undefined') out['prog_'+SYNC_ID] = String(SYNC_PRICE);
/* RAMADHAN FIT 30 is a page of its own too */
if (RF_PRICE) out['prog_'+RF_ID] = String(RF_PRICE);
/* a course sold on its own is not among PROGRAMS (it is not a training plan) */
if (typeof D6 !== 'undefined') out['prog_'+D6.id] = String(D6.price);
SCAN_PRODUCTS.forEach(function(s){ out[s.sku] = String(s.price); });
SUB_PLANS.forEach(function(s){ out[s.sku] = String(s.price); });
print(JSON.stringify(out));
`;
(0, eval)(all);
