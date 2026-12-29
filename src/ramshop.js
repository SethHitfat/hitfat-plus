/* ═══════════════ RAMADHAN FIT 30 · on sale ═══════════════
   24 Dec 2026, Seth: "harga asal rm 99, sekarang rm 79". RM79 is the launch
   price and RM99 the price after it, from RF_RISE (ramadhan.js). The server's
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
function rfPriceHTML(){ var p=rfPrice(); return p ? '<b>RM'+p+'</b>'+(RF_WAS>p?'<s aria-label="Harga biasa RM'+RF_WAS+'">RM'+RF_WAS+'</s>':'') : ''; }

/* [picture, title, one line]: pictures first, few words ("mcm kene baca je", 24 Dec) */
function rfShopHas(){ return [
  ['/img/p/ram/m-after-a.jpg','Train around your fast','Ringan sebelum berbuka. Yang berat hanya waktu malam, selepas makan turun.','center 62%'],
  ['/ladies/img/menu/'+RN_D.suptempe.i+'.jpg','30 days of meals','Sahur, berbuka dan malam. Makanan kita, porsi ikut tahap anda.'],
  ['/img/p/bazar/percik.jpg','Bazar Mode','Pergi bazar macam biasa. Pilih 1 lauk, 1 kuih, 1 air, dan coach tunjuk cara makannya.'],
  ['/img/p/ram/w-stand.jpg','A coach every day','Satu pelajaran pendek dan satu misi sehari. Ada soalan? Tanya dalam Team Chat.'],
  ['/img/p/ram/m-raya.jpg','Ready for Raya','Kiraan 30 · 21 · 14 · 7. Workout baru dibuka ikut tarikh.']]; }
/* the answer goes by the day it is read */
function rfWhen(){
  var k=ramK(), d='Ramadhan dijangka '+ramNice(ramBase())+', ikut pengumuman rasmi.';
  if(k>=RAM_DAYS) return 'Ramadhan tahun ini dah tamat.';
  if(k>=0) return 'Hari ini juga. Anda terus masuk Hari '+(k+1)+' bersama semua orang, dan hari sebelum ini masih boleh dibuka.';
  if(k>=-RAM_PREP) return 'Hari ini juga. Prep 2 minggu dah bermula. '+d;
  return 'Hari ini juga, dengan Early Start: 3 sesi penuh seminggu ikut tahap anda, dan 5 minit pada hari lain. Prep 2 minggu mula '+ramNice(ramAdd(ramBase(),-RAM_PREP))+'. '+d;
}
function rfShopQA(){ return [
  ['Bila mula?',rfWhen()],
  ['Tak pernah bersenam. Boleh?','Boleh. Pilih Beginner: 10–12 minit, tiada lompat, coach tunjuk satu-satu.'],
  ['Perlu gym atau alat?','Tak perlu gym. Sesetengah sesi guna barang rumah: kerusi, beg galas atau botol air.'],
  ['Dah ada HITFAT+?','Program ini dijual berasingan. Tidak termasuk dalam langganan HITFAT+ atau All Access.'],
  ['Sampai bila boleh guna?','Selamanya. Bayar sekali, tiada bayaran bulanan. Habis raya, workout dan resepi masih ada. Ramadhan tahun depan, program mula semula tanpa bayar lagi.'],
  ['Ada penyakit, hamil atau menyusu?','Tanya doktor dulu sebelum mula atau berpuasa.']]; }
function rfSalesHTML(){
  var lv=RAM_TIERS.slice(0,3).map(function(t){ return '<div><b>'+t.n+'</b><span>'+t.m[0]+'</span></div>'; }).join('');
  return '<div class="lx-hd lx-over"><button class="lx-ic" aria-label="Close" onclick="rfShopX()">'+ruI('x')+'</button></div>'+
    '<div class="rs-hero"><i style="background-image:url(\'/img/p/ram/w-hero.jpg\')"></i><i class="m" style="background-image:url(\'/img/p/ram/m-hero.jpg\')"></i>'+
      '<div><span class="lx-w">'+RF_NAME+'</span><p>'+hesc(RF_SUB)+'. Di rumah, untuk lelaki dan wanita.</p></div></div>'+
    (RF_PRICE?'<div class="rs-price">'+rfPriceHTML()+'<span>'+(rfPrice()<RF_WAS?'Harga pelancaran<br>':'')+'Bayar sekali, guna selamanya</span></div>':'')+
    '<div class="rs-facts"><div><b>30</b><span>days</span></div><div><b>'+RF_WK.length+'</b><span>workouts</span></div><div><b>3</b><span>levels</span></div></div>'+
    rfShopHas().map(function(x){ return '<div class="rs-has"><i style="background-image:url(\''+x[0]+'\')'+(x[3]?';background-position:'+x[3]:'')+'"></i><div><b>'+x[1]+'</b><span>'+x[2]+'</span></div></div>'; }).join('')+
    '<h2 class="rs-h">Pick your level</h2><div class="rs-lv">'+lv+'</div>'+
    (ramK()<0?'<div class="rs-bonus"><b>Bonus: 2-week Prep</b><span>Sesi ikut tahap anda sebelum puasa bermula, supaya badan dah sedia pada hari pertama.</span></div>':'')+
    '<h2 class="rs-h">Questions</h2><div class="rs-qa">'+rfShopQA().map(function(q){ return '<details><summary>'+q[0]+ruI('down')+'</summary><p>'+q[1]+'</p></details>'; }).join('')+'</div>'+
    '<p class="rs-fine">Bayaran selamat melalui Bayarcash: FPX atau DuitNow QR. Semua bayaran muktamad.</p>';
}
/* the button that stays at the bottom */
function rfShopNav(){
  var el=$('ramnav'); if(!el) return;
  if(!rfSelling() && !rfPeek){ el.innerHTML='<button class="lx-start off" disabled>Closed for this Ramadhan</button>'; return; }
  el.innerHTML='<button class="lx-start rs-buy" onclick="rfBuy()">'+(RF_PRICE?'Join now · RM'+rfPrice():rfPriceLabel())+'</button>';
}
function rfBuy(){
  if(!ramLive() || (!rfSelling() && !rfPeek)) return;
  if(!RF_PRICE){ toast(RF_NAME+': harga akan diumumkan tidak lama lagi 🌙'); return; }
  startCheckout(RF_SKU);
}

/* ── ?tebus=ramfit (25 Dec 2026): paid on app.hitfat.io/ramadhan (landing-pay → Bayarcash), back here with the
   order number. The order is claimed on whichever account signs in, as THE START does (mula.js mfTebus). ── */
function rfOrderNo(v){ var o=String(v||'').trim(), hl=/^HL[A-Z0-9]+/i.exec(o); return hl?hl[0].toUpperCase():o; }
function rfTebus(tries){
  tries=tries||0;
  var o=''; try{ o=rfOrderNo(localStorage.getItem('hf_tebus_o')); }catch(e){}
  var claim=(typeof sb!=='undefined' && sb && HF.userId) ? sb.rpc('plus_claim_landing', o?{p_order:o}:{}) : Promise.resolve(null);
  function after(){
    if(owns(RF_SKU)){
      try{ localStorage.removeItem('hf_tebus_o'); }catch(e){}
      closeProduct(); openRam(); toast('Payment confirmed. '+RF_NAME+' is yours 🌙'); return;
    }
    if(tries<2){ if(!tries) rfTebusSheet('wait',o); setTimeout(function(){ rfTebus(tries+1); },4000); return; }
    rfTebusSheet('miss',o);
  }
  Promise.resolve(claim).then(loadEntitlement,loadEntitlement).then(after,after);
}
function rfTebusSheet(state,o){
  var h='<div class="pwtop"><span></span><button class="pwx" aria-label="Close" onclick="closeProduct()">✕</button></div>';
  if(state==='wait') h+='<div class="co co-done"><div class="co-badge co-wait"><span class="co-dot"></span><span class="co-dot"></span><span class="co-dot"></span></div>'+
    '<div class="coh">Checking your payment</div><div class="co-s">Usually just a few seconds.</div></div>';
  else h+='<div class="co co-done"><div class="co-badge co-late">'+glyph('clock')+'</div>'+
    '<div class="coh">We have not found your payment yet</div>'+
    '<div class="co-s">If you paid with another email, enter the order number from your Bayarcash receipt.</div></div>'+
    '<div class="wl-claim"><div class="wl-claim-f"><input id="rf-order" aria-label="Order number" placeholder="Order number" autocomplete="off" value="'+hesc(o||'')+'"><button onclick="rfClaim()">Open</button></div></div>'+
    '<button class="bigbtn lb-btn" onclick="rfTebus(1)">Try again</button>'+
    '<a class="authalt" style="display:block;text-align:center" target="_blank" rel="noopener" href="https://wa.me/60178040920?text='+encodeURIComponent('Hai HITFAT, saya dah bayar '+RF_NAME+' tapi belum terbuka.')+'">Still locked? <b>WhatsApp us</b></a>';
  $('pw-body').innerHTML=h; $('pwm').classList.add('on');
}
function rfClaim(){
  var o=rfOrderNo(($('rf-order')||{}).value);
  if(!o) return toast('Enter the order number from your receipt');
  if(typeof sb==='undefined' || !sb || !HF.userId) return toast('Sign in first');
  sb.rpc('plus_claim_landing',{p_order:o}).then(function(r){ if(r.error) throw r.error; return loadEntitlement(); }).then(function(){
    if(owns(RF_SKU)){ try{ localStorage.removeItem('hf_tebus_o'); }catch(e){} closeProduct(); openRam(); toast('Unlocked. Welcome to '+RF_NAME+' 🌙'); }
    else toast('No paid order with that number. Check the receipt, or message us.');
  })['catch'](function(){ toast('That order could not be checked. Try again shortly.'); });
}
