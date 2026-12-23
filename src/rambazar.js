/* ═══════════════ RAMADHAN FIT 30: BAZAR MODE ═══════════════
   24 Dec 2026, Seth: "kalau bulan Ramadan ramai orang nak beli kat bazar, kan?
   Aku dah ada ke belum macam tu". There was only a page to read. The menu took it
   that everyone cooks; on a bazar night it did not fit.

   Now: pick 1 main, 1 kuih, 1 drink from pictures (Peraturan Satu). Each has how
   often and one line on how to eat it; what to add at home follows the level; and
   that night's iftar in Nutrition, and the week's shopping, follow the pick.

   Nothing is forbidden and there are no calories: every stall cooks its own way.
   No scan either, so it costs nothing to use. The marks are a general guide, for
   a nutritionist to look over with the menu. Pictures: img/p/bazar. ES5. */

/* t: m main · q kuih · d drink.  g: how often (BZ_G).  pr, no: what "I don't eat" goes by
   k (mains): 'l' comes without rice · else what a portion is.  v: fists of greens to add
   x: a boiled egg helps, above Beginner.  sw: sweet.  am: how much */
var BZ_G=[['Any day','g'],['Some days','y'],['Share it','r']];
var BZ_D={
  bakar:{t:'m',n:'Ikan Bakar',g:0,pr:'ikan',k:'l',v:2,s:'Pilihan paling senang. Air asam dicicah, bukan dicurah.'},
  percik:{t:'m',n:'Ayam Percik',g:0,pr:'ayam',k:'l',v:2,s:'Kuahnya santan dan memang sedap. Dua sudu cukup.'},
  sate:{t:'m',n:'Sate Ayam',g:0,pr:'ayam',no:['kacang'],k:'l',v:2,s:'Kuah kacang dicicah sikit. Timun dan bawang tu makan sekali.'},
  golek:{t:'m',n:'Ayam Golek',g:0,pr:'ayam',k:'l',v:2,s:'Isi dulu. Kulit sikit sahaja, sebab situ minyaknya.'},
  kerabu:{t:'m',n:'Nasi Kerabu',g:0,pr:'ikan',no:['telur'],k:'1 pack',v:0,s:'Dah ada nasi, lauk dan ulam. Keropok tu kongsi.'},
  laksa:{t:'m',n:'Laksa',g:1,pr:'ikan',k:'1 bowl',v:1,x:1,s:'Habiskan ikan dan ulam dulu. Tinggalkan separuh kuah, sebab situ masinnya.'},
  goreng:{t:'m',n:'Ayam Goreng Berempah',g:1,pr:'ayam',k:'l',v:2,s:'Ambil ikut porsi, letak balik yang lain. Esok pilih yang bakar pula.'},
  kuetiau:{t:'m',n:'Kuetiau Goreng',g:1,pr:'laut',no:['telur'],k:'1 pack',v:1,x:1,s:'Minta kurang minyak, lebih taugeh. Makan perlahan.'},
  murtabak:{t:'m',n:'Murtabak',g:2,pr:'daging',no:['telur'],k:'Half',v:2,s:'Kongsi dua orang. Di rumah, tambah timun dan salad.'},
  john:{t:'m',n:'Roti John',g:2,pr:'daging',no:['telur'],k:'Half',v:2,s:'Minta sos sikit. Separuh lagi untuk orang rumah.'},

  popia:{t:'q',n:'Popia Basah',g:0,no:['telur','kacang'],am:'2 pieces',s:'Isinya sayur. Kalau ada, pilih ini dulu.'},
  lambuk:{t:'q',n:'Bubur Lambuk',g:0,pr:'daging',am:'1 small bowl',s:'Mangkuk kecil pun dah mengenyangkan. Makan ini dulu, lepas itu lauk.'},
  karipap:{t:'q',n:'Karipap',g:1,am:'2 small',s:'Dua biji kecil. Yang selebihnya untuk orang rumah.'},
  pelita:{t:'q',n:'Tepung Pelita',g:1,sw:1,am:'1 cup',s:'Manis dan bersantan. Satu, makan perlahan.'},
  muka:{t:'q',n:'Seri Muka',g:1,no:['telur'],sw:1,am:'1 piece',s:'Pulut kira macam nasi. Kurangkan nasi dua tiga suap.'},
  keria:{t:'q',n:'Kuih Keria',g:2,sw:1,am:'1 or 2',s:'Goreng dan bersalut gula. Beli sebungkus, kongsi ramai-ramai.'},

  kelapa:{t:'d',n:'Air Kelapa',g:0,am:'1 glass',s:'Minta yang asli, tanpa sirap.'},
  tembikai:{t:'d',n:'Jus Tembikai',g:0,am:'1 glass',s:'Minta tanpa gula dan susu. Tembikai dah cukup manis.'},
  soya:{t:'d',n:'Air Soya',g:1,no:['kacang'],am:'1 glass',s:'Minta kurang manis. Ada protein sikit.'},
  tebu:{t:'d',n:'Air Tebu',g:1,sw:1,am:'1 small glass',s:'Segelas kecil. Lepas itu air kosong.'},
  katira:{t:'d',n:'Air Katira',g:2,pr:'susu',sw:1,am:'Half',s:'Manis dan bersusu. Sebungkus untuk dua orang.'},
  bandung:{t:'d',n:'Sirap Bandung',g:2,pr:'susu',sw:1,am:'Half',s:'Minta kurang manis, dan kongsi sebungkus.'}};
var BZ_T=[['m','1 main'],['q','1 kuih'],['d','1 drink']], bzP=null;

function bzOk(id){ var d=BZ_D[id], no=rnNo(); return !!d && !(d.pr&&no[d.pr]) && !(d.no||[]).some(function(x){ return no[x]; }); }
function bzList(t){ return Object.keys(BZ_D).filter(function(id){ return BZ_D[id].t===t && bzOk(id); }); }
/* what was picked for day k, or null: it needs a main */
function bzAt(k){
  var o=(ramData().bz||{})[k], r={}; if(!o) return null;
  BZ_T.forEach(function(t){ var id=o[t[0]]; if(BZ_D.hasOwnProperty(id) && BZ_D[id].t===t[0] && bzOk(id)) r[t[0]]=id; });
  return r.m?r:null;
}
function bzPic(id){ return 'background-image:url(\'/img/p/bazar/'+id+'.jpg\')'; }
function bzNames(o){ return BZ_T.filter(function(t){ return o[t[0]]; }).map(function(t){ return BZ_D[o[t[0]]].n; }); }
function bzRice(id){ return BZ_D[id].k==='l'; }

/* ── the plate: what comes from the bazar, and what to add at home ── */
function bzPart(id,k){
  var d=BZ_D[id], f=rnFists(k,'m'), P;
  if(d.k==='l') P=[['palm',id==='sate'?rnPalms()*4+2+' sticks':rnHalf(rnPalms())+' '+(rnPalms()>1?'palms':'palm'),'Protein'],['fist',rnHalf(f)+' '+(f>1?'fists':'fist'),'Rice']];
  else P=[['plate',d.k,d.g===2?'Share the rest':'As it comes']];
  if(d.v) P.push(['leaf',d.v+' '+(d.v>1?'fists':'fist'),'Greens']);
  return P;
}
function bzHome(id){
  var d=BZ_D[id], L=[];
  if(d.k==='l') L.push('rice'); if(d.v) L.push('cucumber or ulam');
  if(d.x && rnLv() && !rnNo().telur) L.push('a boiled egg');
  return L.length?'Add at home: '+L.join(', '):'Nothing to add at home';
}
function bzPartHTML(id,k){
  var P=bzPart(id,k);
  return '<div class="rn-por" style="grid-template-columns:repeat('+P.length+',1fr)">'+P.map(function(p){ return '<div>'+rnI(p[0])+'<b>'+p[1]+'</b><span>'+p[2]+'</span></div>'; }).join('')+'</div><div class="rn-add">'+bzHome(id)+'</div>';
}
/* kuih and drink, one line each */
function bzSideHTML(o){
  return ['q','d'].filter(function(t){ return o[t]; }).map(function(t){ var d=BZ_D[o[t]]; return '<div class="bz-side"><i style="'+bzPic(o[t])+'"></i><b>'+d.n+'</b><span>'+d.am+'</span></div>'; }).join('');
}
/* the coach looks at the three together */
function bzSay(o){
  var m=BZ_D[o.m], q=BZ_D[o.q], d=BZ_D[o.d];
  if(!m) return 'Pilih lauk dulu. Kuih dan air lepas itu.';
  if(q && d && q.sw && d.sw) return 'Kuih dan air dua-dua manis. Simpan satu, yang satu lagi tukar kepada '+(bzOk('kelapa')?'air kelapa':'air kosong')+'.';
  if(m.g===2 && q && q.g) return 'Lauk awak dah berat. Simpan kuih untuk lepas terawih, atau tukar kepada '+(bzOk('popia')?'popia basah':'buah')+'.';
  if(!q && !d) return 'Lauk dah ada. Kuih dan air tak wajib, air kosong pun cukup.';
  return m.g===2?'Boleh, sebab awak kongsi. Mula dengan kurma dan air, baru makan.':'Cantik. Beli yang ini sahaja, dan balik sebelum lapar mata.';
}

/* ── picking ── */
function bzOpen(){ var o=bzAt(rnDayOf())||{}; bzP={m:o.m,q:o.q,d:o.d}; ramSet('bazar'); bzShow(); }
/* what was picked before is in view, not off the end of its row */
function bzShow(){
  var L=document.querySelectorAll?document.querySelectorAll('#ramp .bz-sh .on'):[], i;
  for(i=0;i<L.length;i++) L[i].parentNode.scrollLeft=L[i].offsetLeft-L[i].parentNode.offsetLeft-18;
}
function bzKeep(){
  var x=[], i, L=document.querySelectorAll?document.querySelectorAll('#ramp .bz-sh'):[];
  for(i=0;i<L.length;i++) x.push(L[i].scrollLeft);
  rnKeep(); L=document.querySelectorAll?document.querySelectorAll('#ramp .bz-sh'):[];
  for(i=0;i<L.length;i++) L[i].scrollLeft=x[i]||0;
}
function bzPick(id){ var d=BZ_D[id]; if(!d) return; if(!bzP) bzP={}; bzP[d.t]=bzP[d.t]===id?undefined:id; bzKeep(); }
function bzSave(){
  if(ramPhase()!=='ram' || !bzP || !bzP.m) return;
  var r=ramData(), b=r.bz||(r.bz={}), o={}; BZ_T.forEach(function(t){ if(bzP[t[0]]) o[t[0]]=bzP[t[0]]; });
  b[rnDayOf()]=o; HF.save(); toast('Iftar: '+BZ_D[o.m].n); ramSet('makan');
}
function bzCook(){ var b=ramData().bz; if(b){ delete b[rnDayOf()]; HF.save(); } bzP={}; toast('Back to the menu'); ramSet('makan'); }
function bzText(o){ return 'Beli di bazar hari ini:\n'+bzNames(o).map(function(n){ return '• 1 '+n; }).join('\n')+'\nItu sahaja 🌙'; }

function bzCard(id){
  var d=BZ_D[id], on=bzP[d.t]===id, g=BZ_G[d.g];
  return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="bzPick(\''+id+'\')"><span class="ph" style="'+bzPic(id)+'">'+(on?ruI('check'):'')+'</span><b>'+d.n+'</b><i class="bz-g '+g[1]+'">'+g[0]+'</i></button>';
}
function bzHTML(){
  if(!bzP){ var o=bzAt(rnDayOf())||{}; bzP={m:o.m,q:o.q,d:o.d}; }
  BZ_T.forEach(function(t){ if(bzP[t[0]] && !bzOk(bzP[t[0]])) bzP[t[0]]=undefined; });
  var k=rnDayOf(), live=ramPhase()==='ram', n=bzNames(bzP).length, h;
  h='<div class="ram-h">Bazar Mode</div><div class="ram-p">Beli macam biasa. Pilih satu dari setiap baris.</div>';
  h+=BZ_T.map(function(t){ var id=bzP[t[0]], L=bzList(t[0]);
    return '<div class="ram-sec">'+t[1]+'</div>'+(L.length?'<div class="bz-sh">'+L.map(bzCard).join('')+'</div>':'<div class="ram-note">Semua pilihan di sini ada bahan yang awak tak makan.</div>')+
      (id?'<div class="rn-why bz-say">'+rcFace()+'<span>'+hesc(BZ_D[id].s)+'</span></div>':''); }).join('');
  h+='<div class="ram-sec">Tonight\'s plate <span class="bz-n">'+n+' / 3</span></div><div class="rn-card bz-sum">'+
    (bzP.m?'<b class="bz-m">'+BZ_D[bzP.m].n+'</b>'+bzPartHTML(bzP.m,k):'')+bzSideHTML(bzP)+'<div class="rn-why">'+rcFace()+'<span>'+hesc(bzSay(bzP))+'</span></div>'+
    (bzP.m?(live?'<div class="rn-act"><button class="go" onclick="bzSave()">'+ruI('check')+'Make this my iftar</button></div>':'<div class="ram-note">Pilihan boleh disimpan bila Ramadhan bermula.</div>')+
      '<a class="ram-go rn-wa" href="https://wa.me/?text='+encodeURIComponent(bzText(bzP))+'" target="_blank" rel="noopener">'+ruI('share')+'Send list to WhatsApp</a>':'')+'</div>';
  if(live && bzAt(k)) h+='<button class="bz-cook" onclick="bzCook()">Cook at home instead</button>';
  return h+'<div class="ram-note">Setiap gerai masak lain-lain. '+RN_CARE+'</div>';
}

/* ── in Nutrition: the way in, and iftar on a bazar night ── */
function bzRowHTML(){
  if(ramPhase()==='ram' && rnAte('m')) return '';
  var o=bzAt(rnDayOf());
  return '<button class="bz-in" onclick="bzOpen()"><i style="'+bzPic(o?o.m:'percik')+'"></i><i style="'+bzPic(o&&o.q||'popia')+'"></i><i style="'+bzPic(o&&o.d||'kelapa')+'"></i><div><b>'+(o?'Your bazar list':'Buying at the bazar?')+'</b><span>'+(o?hesc(bzNames(o).join(', ')):'1 main, 1 kuih, 1 drink')+'</span></div>'+ruI('go')+'</button>';
}
