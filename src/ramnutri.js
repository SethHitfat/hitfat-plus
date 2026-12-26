/* ═══════════════ RAMADHAN FIT 30: NUTRITION ═══════════════
   23 Dec 2026, Seth: "Bina semula Nutrition". The tab was a list of words with
   ten guides under it, the same menu for a beginner and for someone doing Power 26.

   Now: today's three meals as pictures, the one that is next on top; a portion
   for the member's level, in palms and fists; Swap, Ate this, the recipe; a
   shopping list for the week; and the guides behind one button.

   The dishes are the app's own: photographs in ladies/img/menu, recipes in
   content/recipes.js (written for 1 palm and 1 fist a person).
   Rules the menu keeps (tbody.js checks them):
   · every sahur has protein, and none is cooked with kicap or sauce
   · the main meal is never the same protein as that day's sahur
   · more rice only on the night of a strong session
   No calories and no promise about weight. Portions are a general guide. ES5. */

/* id: name, picture, [book, recipe], protein, carb, how much green, what is bought
   pr = what it is (also what "I don't eat" goes by) · pu = 'palm' or 'egg'
   ba = palms a person in the recipe, when it is not 1 · add = its eggs are boiled, on the side */
var RN_D={
  dadar:{n:'Telur Dadar Sayur',i:'d14',r:['bekal',3],pr:'telur',pu:'egg',c:'nasi',v:'1',sh:['V:Lobak','V:Kobis','V:Timun']},
  rebus:{n:'Telur Rebus & Roti Mil',i:'d01',r:['sarapan',0],pr:'telur',pu:'egg',c:'roti',v:'t',sh:['V:Timun','V:Tomato']},
  oat:{n:'Oat Susu & Pisang',i:'d02',r:['sarapan',1],pr:'telur',no:['susu'],pu:'egg',c:'oat',v:'b',add:1,sh:['V:Pisang','P:Susu']},
  roti:{n:'Roti Telur',i:'d04',r:['sarapan',2],pr:'telur',pu:'egg',c:'roti',v:'t',sh:['V:Daun bawang','V:Tomato']},
  lempeng:{n:'Lempeng Pisang & Telur',i:'d06',r:['sarapan',4],pr:'telur',pu:'egg',c:'lempeng',v:'b',add:1,sh:['V:Pisang']},
  bubur:{n:'Bubur Nasi Ayam',i:'d07',r:['sarapan',5],pr:'ayam',ba:.5,c:'bubur',v:'t',sh:['V:Daun bawang','D:Halia']},
  tuna:{n:'Sandwic Tuna',i:'n02',r:['sarapan',7],pr:'ikan',sp:'Tuna tin (dalam air)',c:'roti',v:'t',sh:['V:Timun','V:Salad','P:Yogurt asli']},
  suptempe:{n:'Sup Ayam & Tempe',i:'d22',r:['keluarga',1],pr:'ayam',no:['kacang'],c:'nasi',v:'1',sh:['P:Tempe','V:Lobak','V:Daun sup'],eve:1},
  bakar:{n:'Ikan Bakar & Kangkung',i:'d12',r:['bekal',1],pr:'ikan',c:'nasi',v:'2',sh:['V:Kangkung','V:Limau']},
  supdaging:{n:'Sup Daging & Sayur',i:'d18',r:['bekal',6],pr:'daging',c:'nasi',v:'2',sh:['V:Lobak','V:Kobis','V:Kentang'],eve:1},
  panggang:{n:'Ayam Panggang & Ulam',i:'d23',r:['keluarga',2],pr:'ayam',c:'nasi',v:'2',sh:['V:Ulam','V:Timun']},
  kukus:{n:'Ikan Kukus Halia',i:'d24',r:['keluarga',3],pr:'ikan',c:'nasi',v:'2',sh:['V:Sawi','D:Halia']},
  misup:{n:'Mi Sup Ayam',i:'d13',r:['bekal',2],pr:'ayam',c:'mi',v:'2',sh:['V:Sawi']},
  merah:{n:'Daging Masak Merah',i:'d15',r:['bekal',4],pr:'daging',c:'nasi',v:'2',sh:['V:Sawi','D:Cili kisar']},
  pedas:{n:'Asam Pedas Ikan',i:'d21',r:['keluarga',0],pr:'ikan',c:'nasi',v:'2',sh:['V:Bendi','V:Bayam','D:Asam jawa']},
  gulai:{n:'Gulai Ayam',i:'d25',r:['keluarga',4],pr:'ayam',c:'nasi',v:'2',sh:['V:Timun','V:Tomato','D:Santan','D:Rempah kari']},
  sumbat:{n:'Tauhu Sumbat & Sup Sayur',i:'d26',r:['keluarga',5],pr:'kacang',sp:'Tauhu',c:'nasi',v:'2',sh:['V:Taugeh','V:Timun','V:Lobak']},
  udang:{n:'Udang Masak Merah',i:'d30',r:['keluarga',9],pr:'laut',sp:'Udang',c:'nasi',v:'2',sh:['V:Taugeh','D:Cili kisar']},
  sotong:{n:'Sotong Sambal Kurang Minyak',i:'d28',r:['keluarga',7],pr:'laut',sp:'Sotong',c:'nasi',v:'2',sh:['V:Kacang panjang','D:Cili kisar']},
  halia:{n:'Ayam Masak Halia',i:'d27',r:['keluarga',6],pr:'ayam',c:'nasi',v:'2',sh:['V:Kailan','D:Halia']},
  bistik:{n:'Telur Bistik & Sayur',i:'d29',r:['keluarga',8],pr:'telur',pu:'egg',c:'nasi',v:'2',sh:['V:Lobak','V:Kentang']},
  nasiayam:{n:'Nasi Ayam & Sup',i:'n06',r:['bekal',8],pr:'ayam',c:'nasi',v:'2',sh:['V:Timun','V:Sawi']},
  tempe:{n:'Tempe & Tauhu Sambal',i:'n09',r:['bekal',9],pr:'kacang',sp:'Tempe',c:'nasi',v:'2',sh:['P:Tauhu','V:Lobak','V:Kobis','D:Cili kisar']},
  lemak:{n:'Ikan Masak Lemak Cili Api',i:'d19',r:['bekal',7],pr:'ikan',c:'nasi',v:'2',sh:['V:Kacang buncis','D:Santan']},
  yogurt:{n:'Yogurt & Betik',i:'n16',r:['snek',5],pr:'susu',am:'1 small cup',sh:['P:Yogurt asli','V:Betik']},
  jagung:{n:'Jagung Rebus',i:'n20',r:['snek',1],pr:'',am:'1 cob',sh:['V:Jagung']},
  ubi:{n:'Ubi Keledek Rebus',i:'n21',r:['snek',2],pr:'',am:'1 fist',sh:['V:Ubi keledek']},
  tembikai:{n:'Tembikai & Badam',i:'n25',r:['snek',7],pr:'kacang',am:'1 small bowl',sh:['V:Tembikai','D:Badam']},
  telur:{n:'Telur Rebus & Timun',i:'n32',r:['snek',9],pr:'telur',am:'1 egg',sh:['V:Timun','P:Telur']},
  jambu:{n:'Jambu Batu & Telur',i:'n19',r:['snek',4],pr:'telur',am:'1 egg, half a guava',sh:['V:Jambu batu','P:Telur']},
  pisang:{n:'Pisang & Kacang',i:'n15',r:['snek',8],pr:'kacang',am:'1 banana, small handful of nuts',sh:['V:Pisang','D:Kacang tanah']},
  bubkac:{n:'Bubur Kacang Hijau',i:'n31',r:['snek',0],pr:'kacang',am:'1 small bowl',sh:['D:Kacang hijau']},
  susu:{n:'Susu Suam',i:'n27',pr:'susu',am:'1 glass',sh:['P:Susu'],how:'Panaskan segelas susu dengan api kecil. Tak perlu gula.'},
  kuih:{n:'Moreh: Satu Kuih',i:'n23',pr:'',am:'1 piece',sh:[],how:'Pilih satu yang awak paling suka. Duduk, makan perlahan, dan minum air kosong.'}
};
var RN_SET={
  s:['dadar','bubur','rebus','bakar','oat','suptempe','roti','tuna','lempeng','supdaging'],
  m:['panggang','sumbat','supdaging','kukus','nasiayam','udang','merah','pedas','halia','tempe','misup','lemak','gulai','sotong','bistik','bakar','suptempe'],
  n:['yogurt','jagung','telur','tembikai','susu','ubi','pisang','kuih','bubkac','jambu']};
/* the small first step of iftar */
var RN_FIRST=['Kurma 3 biji, air kosong','Kurma 2 biji, air, sup kosong','Kurma 2 biji, air, tembikai','Kurma 2 biji, air','Kurma 1 biji, air, betik','Kurma 2 biji, air, sup sayur'];
var RN_SLOT={s:'Sahur',m:'Iftar',n:'Night'};
var RN_BUY={ayam:'Ayam',ikan:'Ikan',daging:'Daging lembu'};
var RN_CARB={nasi:['Rice','D:Beras'],mi:['Noodles','D:Mi kuning'],roti:['Bread','D:Roti mil','2 slices'],oat:['Oats','D:Oat','1 bowl'],bubur:['Porridge','D:Beras','1 bowl'],lempeng:['Pancakes','D:Tepung gandum','2 pieces']};

/* ── what someone doesn't eat: a filter for taste, never sold as an allergy check ── */
var RN_NO=[['ayam','Chicken'],['daging','Beef'],['ikan','Fish'],['laut','Prawn & squid'],['telur','Egg'],['susu','Milk'],['kacang','Nuts, tofu & tempe']];
function rnNo(){ return ramData().no||{}; }
function rnOk(id){ var d=RN_D[id], no=rnNo(); return !(d.pr&&no[d.pr]) && !(d.no||[]).some(function(x){ return no[x]; }); }
function rnList(s){ var L=RN_SET[s].filter(rnOk); return L.length?L:RN_SET[s]; }
function rnToggleNo(k){ var r=ramData(), no=r.no||(r.no={}); if(no[k]) delete no[k]; else no[k]=1; HF.save(); rnKeep(); }
function rnKeep(){ var s=$('screen'), y=s?s.scrollTop:0; renderRam(); if(s) s.scrollTop=y; }

/* ── the 30 days: worked out in one go, so a dish rests for days before it returns
   and the main meal is another protein than that day's sahur ── */
var _rnP={};
function rnPlan(){
  var key=RN_NO.map(function(x){ return rnNo()[x[0]]?1:0; }).join(''), P=_rnP[key]; if(P) return P;
  P=[]; var last={s:{},m:{},n:{}}, used={s:{},m:{},n:{}}, i;
  function pick(s,i,bad){
    var L=rnList(s), best='', bs=1e9;
    L.forEach(function(id,j){
      var gap=last[s][id]===undefined?99:i-last[s][id], c=(used[s][id]||0)*8+((j-i)%L.length+L.length)%L.length*.1;
      if(gap<4) c+=(4-gap)*40; bad.forEach(function(b){ if(b[0]===id) c+=200; if(b[0] && RN_D[b[0]].pr && RN_D[b[0]].pr===RN_D[id].pr) c+=b[1]; });
      if(c<bs){ bs=c; best=id; } });
    last[s][best]=i; used[s][best]=(used[s][best]||0)+1; return best;
  }
  for(i=0;i<RAM_DAYS;i++){ var y=P[i-1]||{}, d={};
    d.s=pick('s',i,[[y.s,3]]); d.m=pick('m',i,[[d.s,400],[y.m,30]]); d.n=pick('n',i,[[d.s,4]]); P.push(d); }
  return (_rnP[key]=P);
}
function rnDayOf(k){ return Math.min(RAM_DAYS-1,Math.max(0,k==null?ramK():k)); }
function rnMeal(k,s){ var w=((ramData().sw||{})[k]||{})[s]; return w && RN_D[w] && rnOk(w) ? w : rnPlan()[k][s]; }

/* ── the portion ── */
function rnLv(){ var t=ramTier(); return t==='fit'?2:t==='reg'?1:0; }
function rnStrong(k){ return ramPhase(k)==='ram' && /[HX]$|^(after|power|chal)$/.test(ramSessKey(k)); }
function rnHalf(n){ return n===.5?'½':n%1?Math.floor(n)+'½':String(n); }
function rnPalms(){ return [1,1.5,rcC()==='w'?1.5:2][rnLv()]; }
function rnEggs(){ return rnLv()===2?3:2; }
function rnFists(k,s){ return s==='m' && rnLv()>0 && rnStrong(k) ? 1.5 : 1; }
/* a glass of milk where the plate alone is short: egg sahurs, and the night of a strong session */
function rnExtra(id,k,s){
  var d=RN_D[id], drink=!rnNo().susu?'a glass of milk':!rnNo().kacang?'a glass of soy milk':'';
  if(!rnLv() || !drink || id==='susu' || id==='yogurt') return '';
  return (s==='s'&&d.pu==='egg'&&id!=='oat') || (s==='n'&&rnStrong(k)) ? drink : '';
}
/* [icon, amount, word] for the three parts of the plate */
function rnPart(id,k,s){
  var d=RN_D[id]; if(d.am) return [];
  var c=RN_CARB[d.c], f=rnFists(k,s), p=d.pu==='egg'?[rnEggs(),'eggs']:[rnPalms(),rnPalms()>1?'palms':'palm'];
  return [['palm',rnHalf(p[0])+' '+p[1],'Protein'],['fist',c[2]||rnHalf(f)+' '+(f>1?'fists':'fist'),c[0]],
    ['leaf',d.v==='b'?'1 piece':d.v==='t'?'A handful':d.v==='1'?'1 fist':'2 fists',d.v==='b'?'Fruit':'Greens']];
}
function rnWhy(k,s){
  var S=RAM_SESS[ramSessKey(k)];
  if(s==='m' && rnFists(k,s)>1) return 'Malam ini '+S.n+'. Tambah separuh genggam nasi untuk tenaga.';
  if(s==='n' && rnLv() && rnStrong(k)) return 'Lepas '+S.n+', protein sikit bantu otot pulih.';
  return '';
}
var RN_ICON={palm:'<path d="M7 11.5V6.2a1.4 1.4 0 0 1 2.8 0V11M9.8 10V4.200a1.4 1.4 0 0 1 2.8 0V10M12.6 10V5a1.4 1.4 0 0 1 2.8 0v6M15.4 11V7.500a1.4 1.4 0 0 1 2.8 0V14c0 4-2.5 6.5-6 6.5-3 0-4.5-1.5-6-4l-2-3.500c-.8-1.5 1-2.7 2.2-1.500L7 12.5"/>',
  fist:'<path d="M4 12.500h16a8 8 0 0 1-5 7.500H9a8 8 0 0 1-5-7.500zM6 12.500c0-2.5 1.5-4 3.5-4 .8-1.5 4.2-1.5 5 0 2 0 3.5 1.5 3.5 4"/>',
  leaf:'<path d="M5 19c0-9 5-14 14.5-14C20 14 15 19.5 8 18.500M5 20c1.5-5 4.5-8 9-10"/>',cart:'<path d="M3 4.500h2.500L8 15.500h9.500l2.5-8H6.5"/><circle cx="9" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',swap:'<path d="M4 9h14l-3.5-3.500M20 15H6l3.5 3.5"/>',cam:'<path d="M4 8h3.500L9 5.500h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>'};
function rnI(k){ return RN_ICON[k]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+RN_ICON[k]+'</svg>':ruI(k); }
function rnPic(id){ return 'background-image:url(\'/ladies/img/menu/'+RN_D[id].i+'.jpg\')'; }
function rnPartHTML(id,k,s){
  var P=rnPart(id,k,s), d=RN_D[id], x=rnExtra(id,k,s), y=(d.add?'Boiled eggs on the side':'')+(x?(d.add?', and ':'+ ')+x:'');
  return (P.length?'<div class="rn-por">'+P.map(function(p){ return '<div>'+rnI(p[0])+'<b>'+p[1]+'</b><span>'+p[2]+'</span></div>'; }).join('')+'</div>':'<div class="rn-por one"><div>'+rnI('plate')+'<b>'+d.am+'</b></div></div>')+
    (y?'<div class="rn-add">'+hesc(y)+'</div>':'');
}

/* ── eaten: iftar is the same tick as step 2 of Iftar in 2 Steps ── */
function rnAte(s){ var o=ramDay(); return s==='m' ? !!((o.i||0)&2) : !!((o.e||0)&(s==='s'?1:2)); }
/* nobody ticks iftar while still fasting */
function rnCan(s){ return ramPhase()==='ram' && (s==='s' || rnAte(s) || ramNowH()>=ramTimes().maghrib); }
function rnAteN(){ return ['s','m','n'].filter(rnAte).length; }
function rnTick(s){
  if(!rnCan(s)) return;
  if(s==='m') ramIftarTap(1); else { var o=ramDay(null,1); o.e=(o.e||0)^(s==='s'?1:2); HF.save(); rnKeep(); }
  if(rnAte(s) && rnAteN()===3 && typeof scBanner==='function') scBanner('3 / 3 meals 🍽️','Sahur, iftar dan malam, semua cukup. Bara bangga!');
}
/* which meal is next: by the clock, and past one already eaten. 't' = tomorrow's sahur */
function rnNow(){
  if(ramPhase()!=='ram') return 's';
  var T=ramTimes(), h=ramNowH();
  if(h<T.imsak && !rnAte('s')) return 's';
  if(h<T.maghrib+2.5 && !rnAte('m')) return 'm';
  return rnAte('n') ? 't' : 'n';
}
var rnK=0, rnS='m';
function rnOpen(id,s,k){ rnS=s; rnK=k; ramSet('d:'+id); }
function rnSwapOpen(s,k){ rnS=s; rnK=k; ramSet('sw:'+s); }
function rnSwap(id){
  var r=ramData(), w=r.sw||(r.sw={}), o=w[rnK]||(w[rnK]={}); if(!RN_D[id]) return;
  if(rnPlan()[rnK][rnS]===id) delete o[rnS]; else o[rnS]=id;
  if(!Object.keys(o).length) delete w[rnK];
  HF.save(); toast(RN_SLOT[rnS]+': '+RN_D[id].n); ramSet(rnFrom);
}

/* ── a meal: the big card, and a small one ── */
var rnFrom='makan';
function rnWhen(s){ var T=ramTimes(); return s==='s'?'before '+ramClock(T.imsak):s==='m'?ramClock(T.maghrib):'after terawih'; }
function rnMin(id){ var d=RN_D[id], r=d.r&&rbRec(d.r[0],d.r[1]); return r?'Recipe · '+r.min+' min':'How to'; }
function rnBig(k,s,tick,kick){
  var z=s==='m'?bzAt(k):null, id=rnMeal(k,s), y=z&&!bzRice(z.m)?'':rnWhy(k,s), on; tick=tick&&rnCan(s); on=tick&&rnAte(s);
  return '<div class="rn-big"><button class="rn-ph" style="'+(z?bzPic(z.m):rnPic(id))+'" onclick="'+(z?'bzOpen()':'rnOpen(\''+id+'\',\''+s+'\','+k+')')+'"><em>'+kick+'</em><span><b>'+hesc(z?BZ_D[z.m].n:RN_D[id].n)+'</b><i>'+(z?'From the bazar':rnMin(id))+ruI('go')+'</i></span></button><div class="rn-b">'+
    (s==='m'?'<div class="rn-first" onclick="ramSet(\'buka\')"><b>First</b><span>'+hesc(RN_FIRST[k%RN_FIRST.length])+'</span>'+ruI('go')+'</div>':'')+
    (z?bzPartHTML(z.m,k)+bzSideHTML(z):rnPartHTML(id,k,s))+(y?'<div class="rn-why">'+rcFace()+'<span>'+hesc(y)+'</span></div>':'')+
    '<div class="rn-act">'+(tick?'<button class="go'+(on?' on':'')+'" onclick="rnTick(\''+s+'\')">'+ruI('check')+(on?'Eaten':'Ate this')+'</button>':'')+
    '<button onclick="'+(z?'bzOpen()':'rnSwapOpen(\''+s+'\','+k+')')+'">'+rnI('swap')+(z?'Change':'Swap')+'</button></div></div></div>';
}
function rnSmall(k,s,tick,kick){
  var z=s==='m'?bzAt(k):null, id=rnMeal(k,s), nm=hesc(z?BZ_D[z.m].n:RN_D[id].n), go=z?'bzOpen()':'rnOpen(\''+id+'\',\''+s+'\','+k+')', on; tick=tick&&rnCan(s); on=tick&&rnAte(s);
  return '<div class="rn-sm"><button class="ph" style="'+(z?bzPic(z.m):rnPic(id))+'" aria-label="'+nm+'" onclick="'+go+'"></button>'+
    (tick?'<button class="tk'+(on?' on':'')+'" aria-label="'+(on?'Eaten':'Ate this')+'" aria-pressed="'+!!on+'" onclick="rnTick(\''+s+'\')">'+ruI('check')+'</button>':'')+
    '<div onclick="'+go+'"><i>'+(kick||RN_SLOT[s])+(z?' · Bazar':'')+'</i><b>'+nm+'</b></div></div>';
}

/* ── one line from the coach, by the hour. Each opens the guide behind it ── */
var RN_TIP={
  s:[['Minum segelas air dulu, baru makan.','air'],['Makan telur, ayam atau tempe dulu, nasi kemudian. Kenyang lebih lama.','g:sahur'],['Kurangkan kicap dan ikan masin pagi ini, supaya haus lambat datang.','g:garam'],['Lambat bangun? Telur rebus dan roti pun cukup.','g:sahur']],
  d:[['Nak ke bazar? 1 lauk, 1 kuih, 1 air. Pilih dulu di sini.','bazar'],['Potong sayur sekarang. Separuh pinggan malam ini dah siap.','g:porsi'],['Tulis senarai sebelum keluar rumah. Masa lapar, semua nampak sedap.','beli'],['Letih? Lelap 15 minit kalau sempat.','g:tidur'],['Kurma dan air dulu nanti. Solat Maghrib, baru makan utama.','buka']],
  b:[['Kurma dan air dulu. Solat Maghrib, baru makan utama.','buka'],['Habis satu pinggan? Tunggu 20 minit sebelum tambah.','g:kawal'],['Ambil sayur dulu, kemudian lauk, nasi akhir sekali.','g:porsi'],['Air manis segelas cukup. Lepas itu air kosong.','air']],
  n:[['Rebus telur malam ini. Sahur esok lebih cepat siap.','g:sahur'],['Moreh? Pilih satu, makan perlahan.','g:bazar'],['Letak sebotol air di tepi katil untuk sahur.','air'],['Tidur awal sikit malam ini. Bangun sahur lebih mudah.','g:tidur']],
  p:[['Mula kurangkan manis dari sekarang, sikit-sikit. Ramadhan nanti lebih senang.','g:manis'],['Cuba satu menu sahur ini hujung minggu. Tengok berapa lama awak kenyang.','g:sahur']]};
function rnTip(){
  var T=ramTimes(), h=ramNowH(), L=RN_TIP[ramPhase()!=='ram'?'p':h<T.imsak?'s':h<T.maghrib?'d':h<T.maghrib+2.5?'b':'n'], k=ramK();
  return L[((k%L.length)+L.length)%L.length];
}
var RN_CARE='Porsi ini panduan umum. Kencing manis, sakit buah pinggang, hamil atau menyusu? Ikut nasihat doktor atau pakar pemakanan awak.';
function rnRow(ic,t,s,go){ return '<button class="rn-row" onclick="'+go+'"><span>'+rnI(ic)+'</span><div><b>'+t+'</b><i>'+s+'</i></div>'+ruI('go')+'</button>'; }

/* her scans left, when they are the program's 30 (scanAccess) */
function rnScanSub(){ var a=typeof scanAccess==='function'?scanAccess():null; return a&&a.ladies&&a.left>0&&(_ent.welcomeName==='RAMADHAN FIT 30'||_ent.welcomeCarry>0) ? a.left+' of '+a.of+' scans left' : 'Check your plate with the camera'; }
function rnTodayHTML(){
  rnFrom='makan';
  var live=ramPhase()==='ram', k=rnDayOf(), at=rnNow(), tm=at==='t', s=tm?'s':at, bk=tm?rnDayOf(k+1):k, tip=rnTip(), buy=rnBuyList(rnWeek(k)), left=buy.filter(function(x){ return !rnBought(rnWeek(k),x.n); }).length, h;
  if(tm && k===RAM_DAYS-1){ tm=false; s='n'; bk=k; }
  h='<div class="lx-nu rn-nu"><b class="lx-w">Fuel your<br>fast</b><div class="rn-day"><span>'+(live?'Day '+(k+1):'Preview · Day '+(k+1))+' · '+(RL_NAME[ramTier()]||'Beginner')+'</span>'+(live?'<span class="n">'+rnAteN()+' / 3 meals</span>':'')+'</div>'+
    rnBig(bk,s,live&&!tm,tm?'Tomorrow · Sahur':(live?'Next · ':'')+RN_SLOT[s]+(live?' · '+rnWhen(s):''))+
    '<div class="rn-two">'+['s','m','n'].filter(function(x){ return tm?x!=='s':x!==s; }).map(function(x){ return rnSmall(k,x,live); }).join('')+'</div></div>';
  h+=bzRowHTML();
  h+='<div class="rn-tip" onclick="'+(tip[1]==='bazar'?'bzOpen()':'ramSet(\''+tip[1]+'\')')+'">'+rcSays(tip[0])+'</div>';
  h+='<div class="rn-wg">'+ruWidgets()+'</div>';
  h+='<div class="rn-rows">'+rnRow('cart','Shopping list',left?left+' to buy this week':'All bought for this week','ramSet(\'beli\')')+rnRow('plan','30-day menu','See ahead and swap','rnMenuOpen()')+
    rnRow('book','Guides','Portions, bazar, salt, sleep','ramSet(\'panduan\')')+rnRow('cam','Scan my meal',rnScanSub(),'openScan(\'meal\')')+'</div>';
  return h+'<div class="ram-note">'+RN_CARE+'</div>';
}

/* ── the 30 days ── */
var rnPick=null;
function rnMenuOpen(){ rnPick=null; ramSet('menu'); }
function rnGo(i){ rnPick=i; rnKeep(); }
function rnMenuHTML(){
  rnFrom='menu';
  var now=rnDayOf(), live=ramPhase()==='ram', d=rnPick===null?now:rnPick, i, h='<div class="ram-h">30-day menu</div><div class="rf-chips">';
  for(i=0;i<RAM_DAYS;i++) h+='<button class="'+(i===d?'on':'')+(live&&i===now?' now':'')+'" aria-label="Day '+(i+1)+'" onclick="rnGo('+i+')">'+(i+1)+'</button>';
  h+='</div><div class="rn-dayh"><b>Day '+(d+1)+'</b><span>'+ramNice(ramAdd(ramBase(),d))+'</span></div>';
  h+=['s','m','n'].map(function(s){ var z=s==='m'?bzAt(d):null; if(z){ var go=d===now?'bzOpen()':''; return '<div class="rn-ln"><button class="ph" style="'+bzPic(z.m)+'" aria-label="'+BZ_D[z.m].n+'" onclick="'+go+'"></button><div onclick="'+go+'"><i>Iftar · Bazar</i><b>'+BZ_D[z.m].n+'</b><span>'+hesc(bzNames(z).slice(1).join(', '))+'</span></div></div>'; }
    var id=rnMeal(d,s), P=rnPart(id,d,s), x=rnExtra(id,d,s);
    return '<div class="rn-ln"><button class="ph" style="'+rnPic(id)+'" aria-label="'+hesc(RN_D[id].n)+'" onclick="rnOpen(\''+id+'\',\''+s+'\','+d+')"></button><div onclick="rnOpen(\''+id+'\',\''+s+'\','+d+')"><i>'+RN_SLOT[s]+'</i><b>'+hesc(RN_D[id].n)+'</b><span>'+(P.length?P[0][1]+(RN_D[id].pu==='egg'?'':' protein')+' · '+P[1][1]+' '+P[1][2].toLowerCase():RN_D[id].am)+(x?' + '+x:'')+'</span></div>'+
      '<button class="sw" aria-label="Swap '+RN_SLOT[s]+'" onclick="rnSwapOpen(\''+s+'\','+d+')">'+rnI('swap')+'</button></div>'; }).join('');
  return h+rnNoHTML()+'<div class="ram-note">'+RN_CARE+'</div>';
}
function rnNoHTML(){
  return '<div class="ram-sec">I don\'t eat</div><div class="rn-no">'+RN_NO.map(function(x){ var on=!!rnNo()[x[0]]; return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="rnToggleNo(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'+
    '<div class="ram-note">Menu 30 hari terus ikut pilihan ini. Ada alahan? Semak bahan setiap resipi juga: kicap ada soya, dan sos tiram ada tiram.</div>';
}

/* ── swap ── */
function rnSwapHTML(s){
  if(!RN_SET[s]) s='m';
  var cur=rnMeal(rnK,s), L=rnList(s);
  return '<div class="ram-h">Swap '+RN_SLOT[s].toLowerCase()+'</div><div class="ram-p">Day '+(rnK+1)+'. Tap the one you want.</div><div class="rn-grid">'+L.map(function(id){
    return '<button class="'+(id===cur?'on':'')+'" onclick="rnSwap(\''+id+'\')"><span class="ph" style="'+rnPic(id)+'">'+(id===cur?ruI('check'):'')+'</span><b>'+hesc(RN_D[id].n)+'</b><i>'+rnMin(id).replace('Recipe · ','').replace('How to','No cooking')+'</i></button>'; }).join('')+'</div>'+rnNoHTML();
}

/* ── one dish: the portion first, then the app's own recipe ── */
function rnDishHTML(id){
  var d=RN_D[id]; if(!d) return rnTodayHTML();
  var r=d.r&&rbRec(d.r[0],d.r[1]), b=d.r&&rbFind(d.r[0]), n=r?rbSrv(b,r):1, base=d.ba||1, mine=rnPalms(), w=rnWhy(rnK,rnS), h;
  h='<div class="rn-hero" style="'+rnPic(id)+'"></div><div class="rn-dh"><b>'+hesc(d.n)+'</b><span>'+RN_SLOT[rnS]+(r?' · '+r.min+' min · '+rbServes(n):'')+'</span></div>'+
    '<div class="ram-sec">Your portion</div><div class="rn-card">'+rnPartHTML(id,rnK,rnS)+(w?'<div class="rn-why">'+rcFace()+'<span>'+hesc(w)+'</span></div>':'')+'</div>';
  if(!r) return h+'<div class="ram-sec">How to</div><div class="rn-card"><p>'+hesc(d.how||'')+'</p></div>';
  if(!d.am && d.pu!=='egg' && mine!==base) h+='<div class="ram-note">Resipi ini kira '+rnHalf(base)+' tapak tangan lauk seorang. Bahagian awak '+rnHalf(mine)+', jadi lebihkan lauk, bukan kuah.</div>';
  if(rnS==='s' && d.eve) h+='<div class="ram-note">Masak malam sebelumnya, simpan dalam peti sejuk, dan panaskan masa sahur.</div>';
  if(rnS==='s' && id==='bakar') h+='<div class="ram-note">Untuk sahur, tinggalkan sos tiram. Kurang masin, kurang haus.</div>';
  h+='<div class="ram-sec">Ingredients</div><div class="rn-card rn-ing">'+r.bahan.map(function(x,i){ var k=d.r[0]+':'+d.r[1]+':'+i, on=!!rbTick[k]; return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="rnIng(\''+k+'\')"><u>'+(on?ruI('check'):'')+'</u>'+hesc(x)+'</button>'; }).join('')+'</div>'+
    '<div class="ram-sec">Method</div><ol class="rn-card rn-how">'+r.cara.map(function(x){ return '<li>'+hesc(x)+'</li>'; }).join('')+'</ol>'+(r.tip?'<div class="ram-note">'+hesc(r.tip)+'</div>':'');
  return h;
}
function rnIng(k){ rbTick[k]=!rbTick[k]; rnKeep(); }

/* ── the week's shopping. Counted for the member's own portion; anyone else at
   the table is counted as one palm ── */
var rnW=null, RN_CAT=[['P','Protein & dairy'],['V','Vegetables & fruit'],['D','Rice, bread & pantry']];
function rnWeek(k){ return Math.floor(rnDayOf(k)/7); }
function rnFor(){ return ramData().fam||1; }
function rnSetFor(d){ ramData().fam=Math.min(8,Math.max(1,rnFor()+d)); HF.save(); rnKeep(); }
function rnBuyList(w){
  var M={}, ppl=rnFor(), k, a=w*7, z=Math.min(RAM_DAYS,a+7);
  function put(c,n,amt,u){ var o=M[n]||(M[n]={c:c,n:n,x:0,a:0,u:u||''}); o.x++; if(amt){ o.a+=amt; o.u=u; } }
  function meal(k,s){
    var id=rnMeal(k,s), d=RN_D[id], x=rnExtra(id,k,s), z=s==='m'?bzAt(k):null;
    if(z){ if(bzRice(z.m)) put('D','Beras'); if(BZ_D[z.m].v) put('V','Timun'); return; }   /* a bazar night: only what is added at home */
    d.sh.forEach(function(q){ var n=q.slice(2); put(q.charAt(0),n,n==='Telur'?ppl:0,'egg'); });
    if(d.pu==='egg') put('P','Telur',rnEggs()+(ppl-1)*2,'egg');
    else if(!d.am) put('P',d.sp||RN_BUY[d.pr],(rnPalms()+ppl-1)*120,'g');
    if(d.c) put('D',RN_CARB[d.c][1].slice(2));
    if(/soy/.test(x)) put('P','Air soya'); else if(x) put('P','Susu');
  }
  put('D','Kurma'); for(k=a;k<z;k++){ meal(k,'s'); meal(k,'m'); meal(k,'n'); }
  return Object.keys(M).map(function(n){ return M[n]; }).sort(function(p,q){ return q.x-p.x || (p.n<q.n?-1:1); });
}
/* on the page in English, in the message to WhatsApp in BM */
function rnAmt(x,bm){
  if(x.a) return x.u==='egg'?x.a+(bm?' biji':' eggs'):(bm?'lebih kurang ':'± ')+(x.a>900?(Math.ceil(x.a/100)/10)+' kg':Math.ceil(x.a/100)*100+' g');
  return bm?'':x.n==='Kurma'?'every day':x.x>1?x.x+' meals':'1 meal';
}
function rnBought(w,n){ return !!(((ramData().buy||{})[w]||{})[n]); }
function rnBuy(w,i){ var x=rnBuyList(w)[i], r=ramData(), b=r.buy||(r.buy={}), o=b[w]||(b[w]={}); if(!x) return; if(o[x.n]) delete o[x.n]; else o[x.n]=1; HF.save(); rnKeep(); }
function rnWeekGo(w){ rnW=w; rnKeep(); }
function rnDays(w){ return (w*7+1)+'–'+Math.min(RAM_DAYS,w*7+7); }
function rnBuyText(w){
  var L=rnBuyList(w).filter(function(x){ return !rnBought(w,x.n); });
  return 'Senarai barang Ramadhan, hari '+rnDays(w)+' (HITFAT+)\nUntuk '+rnFor()+' orang\n'+RN_CAT.map(function(c){ var q=L.filter(function(x){ return x.c===c[0]; });
    return q.length?'\n'+q.map(function(x){ return '• '+x.n+(x.a?', '+rnAmt(x,1):''); }).join('\n'):''; }).join('\n');
}
function rnBuyHTML(){
  var w=rnW===null?rnWeek():rnW, L=rnBuyList(w), i, h='<div class="ram-h">Shopping list</div><div class="rn-wk">';
  for(i=0;i<Math.ceil(RAM_DAYS/7);i++) h+='<button class="'+(i===w?'on':'')+'" onclick="rnWeekGo('+i+')">Day '+rnDays(i)+'</button>';
  h+='</div><div class="rn-for"><span>How many people?</span><button aria-label="Less" onclick="rnSetFor(-1)">−</button><b>'+rnFor()+'</b><button aria-label="More" onclick="rnSetFor(1)">+</button></div>';
  RN_CAT.forEach(function(c){ h+='<div class="ram-sec">'+c[1]+'</div><div class="rn-card rn-ing">'+L.map(function(x,j){ if(x.c!==c[0]) return ''; var on=rnBought(w,x.n);
    return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="rnBuy('+w+','+j+')"><u>'+(on?ruI('check'):'')+'</u>'+hesc(x.n)+'<i>'+rnAmt(x)+'</i></button>'; }).join('')+'</div>'; });
  return h+'<a class="ram-go rn-wa" href="https://wa.me/?text='+encodeURIComponent(rnBuyText(w))+'" target="_blank" rel="noopener">'+ruI('share')+'Send to WhatsApp</a>'+
    '<div class="ram-note">Anggaran berat isi mentah, ikut menu dan porsi awak. Bawang, minyak dan rempah asas tak disenaraikan.</div>';
}

/* ── the guides, all behind one button ── */
var RN_GUIDES=[['buka','🍽️','Iftar in 2 Steps','Buka kecil, Maghrib, makan utama'],['air','💧','Water 6 points','Dari sahur sampai tidur'],['g:porsi','✋','Porsi 3 cara','Tapak tangan, pinggan, sukatan'],['g:sahur','🍳','Sahur Kilat','5 pilihan siap dalam 10 minit'],
  ['g:kawal','⏱️','Makan secukupnya','20 minit, bufet, separuh'],['g:garam','🧂','Masin & haus','Kenapa cepat dahaga'],['g:bazar','🛍️','Bazar & moreh','Peraturan Satu'],['g:manis','🧋','Kurangkan manis','Pelan 2 minggu sebelum puasa'],['g:timbang','⚖️','Berat & air','Turun cepat, naik semula'],['g:tidur','😴','Tidur & rehat','Bila sahur dan terawih potong tidur']];
function rnGuidesHTML(){
  return '<div class="ram-h">Nutrition guides</div><div class="ram-p">Baca bila perlu. Coach akan ingatkan satu setiap hari.</div><div class="ram-card">'+RN_GUIDES.map(function(x){
    return '<div class="ram-li" onclick="ramSet(\''+x[0]+'\')"><span class="ram-ico">'+x[1]+'</span><div class="ram-li-b"><b>'+x[2]+'</b><span>'+x[3]+'</span></div>'+ruI('go')+'</div>'; }).join('')+'</div>'+ramBaraHTML('meal','Satu pinggan, makan perlahan. Bara pun ikut!');
}
