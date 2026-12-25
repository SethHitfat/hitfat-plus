/* ═══════════════ RAMADHAN FIT 30 · on sale ═══════════════
   24 Dec 2026, Seth: "harga asal rm 99, sekarang rm 79". RM79 is the launch
   price and RM99 the price after it: what is struck through here must become
   the real price, on a date Seth chooses (as SYNC's RM59 did). The server's
   price is in deploy/_shared/catalogue.ts; build.py refuses a difference.

   Sold on its own, one payment, through the app's own checkout (store.js →
   pay-create → Bayarcash). This page is what someone who has not bought it
   sees; a tester opens it from Edit Plan → Demo → Sales page. ES5. */
var rfPeek=false;
function rfShopOn(){ return !rfOwned() || rfPeek; }
/* sold until the last day of Ramadhan: a 30-day fasting program is not sold in Syawal */
function rfSelling(){ return ramK()<RAM_DAYS; }
function rfPeekGo(){ rfPeek=true; renderRam(); try{ $('screen').scrollTop=0; }catch(e){} }
function rfShopX(){ if(rfPeek){ rfPeek=false; ramSet('latih'); } else ramBack(); }
function rfPriceHTML(){ return RF_PRICE ? '<b>RM'+RF_PRICE+'</b>'+(RF_WAS>RF_PRICE?'<s aria-label="Harga biasa RM'+RF_WAS+'">RM'+RF_WAS+'</s>':'') : ''; }

/* [picture, title, one line]: pictures first, few words ("mcm kene baca je", 24 Dec) */
function rfShopHas(){ return [
  ['/img/p/ram/m-after-a.jpg','Train around your fast','Ringan sebelum berbuka. Yang berat hanya waktu malam, selepas makan turun.','center 62%'],
  ['/ladies/img/menu/'+RN_D.suptempe.i+'.jpg','30 days of meals','Sahur, berbuka dan malam. Makanan kita, porsi ikut tahap awak.'],
  ['/img/p/bazar/percik.jpg','Bazar Mode','Pergi bazar macam biasa. Pilih 1 lauk, 1 kuih, 1 air, dan coach tunjuk cara makannya.'],
  ['/img/p/ram/w-stand.jpg','A coach every day','Satu pelajaran pendek dan satu misi sehari. Ada soalan? Tanya dalam Team Chat.'],
  ['/img/p/ram/m-raya.jpg','Ready for Raya','Kiraan 30 · 21 · 14 · 7. Workout baru dibuka ikut tarikh.']]; }
/* the answer goes by the day it is read */
function rfWhen(){
  var k=ramK(), d='Ramadhan dijangka '+ramNice(ramBase())+', ikut pengumuman rasmi.';
  if(k>=RAM_DAYS) return 'Ramadhan tahun ini dah tamat.';
  if(k>=0) return 'Hari ini juga. Awak terus masuk Hari '+(k+1)+' bersama semua orang, dan hari sebelum ini masih boleh dibuka.';
  if(k>=-RAM_PREP) return 'Hari ini juga. Prep 2 minggu dah bermula. '+d;
  return 'Prep 2 minggu mula '+ramNice(ramAdd(ramBase(),-RAM_PREP))+'. '+d;
}
function rfShopQA(){ return [
  ['Bila mula?',rfWhen()],
  ['Tak pernah bersenam. Boleh?','Boleh. Pilih Beginner: 10–12 minit, tiada lompat, coach tunjuk satu-satu.'],
  ['Perlu gym atau alat?','Tak perlu gym. Sesetengah sesi guna barang rumah: kerusi, beg galas atau botol air.'],
  ['Dah ada HITFAT+?','Program ini dijual berasingan. Tidak termasuk dalam langganan HITFAT+ atau All Access.'],
  ['Ada bayaran bulanan?','Tiada. Bayar sekali sahaja.'],
  ['Ada penyakit, hamil atau menyusu?','Tanya doktor dulu sebelum mula atau berpuasa.']]; }
function rfSalesHTML(){
  var lv=RAM_TIERS.slice(0,3).map(function(t){ return '<div><b>'+t.n+'</b><span>'+t.m[0]+'</span></div>'; }).join('');
  return '<div class="lx-hd lx-over"><button class="lx-ic" aria-label="Close" onclick="rfShopX()">'+ruI('x')+'</button></div>'+
    '<div class="rs-hero"><i style="background-image:url(\'/img/p/ram/w-hero.jpg\')"></i><i class="m" style="background-image:url(\'/img/p/ram/m-hero.jpg\')"></i>'+
      '<div><span class="lx-w">'+RF_NAME+'</span><p>'+hesc(RF_SUB)+'. Di rumah, untuk lelaki dan wanita.</p></div></div>'+
    (RF_PRICE?'<div class="rs-price">'+rfPriceHTML()+'<span>Harga pelancaran<br>Bayar sekali sahaja</span></div>':'')+
    '<div class="rs-facts"><div><b>30</b><span>days</span></div><div><b>'+RF_WK.length+'</b><span>workouts</span></div><div><b>3</b><span>levels</span></div></div>'+
    rfShopHas().map(function(x){ return '<div class="rs-has"><i style="background-image:url(\''+x[0]+'\')'+(x[3]?';background-position:'+x[3]:'')+'"></i><div><b>'+x[1]+'</b><span>'+x[2]+'</span></div></div>'; }).join('')+
    '<h2 class="rs-h">Pick your level</h2><div class="rs-lv">'+lv+'</div>'+
    (ramK()<0?'<div class="rs-bonus"><b>Bonus: 2-week Prep</b><span>Sesi 5 minit sebelum puasa bermula, supaya badan dah sedia pada hari pertama.</span></div>':'')+
    '<h2 class="rs-h">Questions</h2><div class="rs-qa">'+rfShopQA().map(function(q){ return '<details><summary>'+q[0]+ruI('down')+'</summary><p>'+q[1]+'</p></details>'; }).join('')+'</div>'+
    '<p class="rs-fine">Bayaran selamat melalui Bayarcash: FPX atau DuitNow QR. Semua bayaran muktamad.</p>';
}
/* the button that stays at the bottom */
function rfShopNav(){
  var el=$('ramnav'); if(!el) return;
  if(!rfSelling() && !rfPeek){ el.innerHTML='<button class="lx-start off" disabled>Closed for this Ramadhan</button>'; return; }
  el.innerHTML='<button class="lx-start rs-buy" onclick="rfBuy()">'+(RF_PRICE?'Join now · RM'+RF_PRICE:rfPriceLabel())+'</button>';
}
function rfBuy(){
  if(!ramLive() || (!rfSelling() && !rfPeek)) return;
  if(!RF_PRICE){ toast(RF_NAME+': harga akan diumumkan tidak lama lagi 🌙'); return; }
  startCheckout(RF_SKU);
}
