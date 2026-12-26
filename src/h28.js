/* ═══════════════ HITFAT 28 (26 Dec 2026) ═══════════════
   The class challenge for the month before Ramadhan 2027: 28 days, three
   things a week, a squad of four, rewards and no prizes. Seth: "Aku nak kau
   buat dulu … Klien semua tak nampak." A PREVIEW: H28_LIVE=false, only the
   tester accounts see it (ramTester). "HITFAT 28" is a working name.

   The squads, the board, the nudge, the bonus points and the winners need the
   server and it is not built: what this file shows of other people is a
   SAMPLE. H28_LIVE must stay false until h28Mates(), h28Teams() and h28Win()
   read real people.

   HF.data.prefs.h28 = {tr:'fat'|'weight'|'stamp', nm:bool, j:iso,
     k: the test day (0…27), c:[day…], w:{day:kg}, f:[day…], nud:day, m: the missions (h28m.js)}
   With a test day set, c, w and f are the tester's own play and nothing goes
   into their real weight or food. Without one, the days are the real ones:
   the kiosk's check-ins, the weight log and the food log. */
var H28_LIVE=false, H28_DAY1='2027-01-11', H28_N=28;
function h28On(){ return H28_LIVE || (typeof ramTester==='function' && ramTester()); }
function h28D(){ var p=HF.data.prefs=HF.data.prefs||{}; return p.h28=p.h28||{}; }
function h28Test(){ return !H28_LIVE && typeof h28D().k==='number'; }
function h28K(){ return h28Test()?h28D().k:ramDiff(H28_DAY1,ramToday()); }   // 0 is the first day
function h28Man(){ return ((HF.data.nutrition||{}).gender||(HF.data.prefs||{}).gender)==='male'; }
function h28Date(k,o){ return ramDate(ramAdd(H28_DAY1,k)).toLocaleDateString('en-GB',o||{day:'numeric',month:'short'}); }

/* ── what was done, by day ── */
function h28My(){
  var d=h28D(), o={c:[],w:{},f:[]}, i, k;
  function ms(o){ var m=h28Md(), q=h28SqK(o.c); o.m={}; ['t1','fr','t4'].forEach(function(x){ if(m[x] && typeof m[x].k==='number') o.m[x]=m[x]; }); if(q!==null) o.m.sq={k:q}; return o; }
  if(h28Test()) return ms({c:(d.c||[]).slice(),w:Object.assign({},d.w),f:(d.f||[]).slice()});
  function put(a,day){ var n=ramDiff(H28_DAY1,day); if(n>=0 && n<H28_N && a.indexOf(n)<0) a.push(n); }
  var ck=(typeof Kelas!=='undefined' && Kelas.data && Kelas.data.checkins)||[];
  for(i=0;i<ck.length;i++) put(o.c,new Date(Date.parse(ck[i])+288e5).toISOString().slice(0,10));
  (HF.data.weight||[]).forEach(function(x){ var n=ramDiff(H28_DAY1,x.iso); if(n>=0 && n<H28_N) o.w[n]=+x.kg; });
  for(k in (HF.data.meals||{})) if((HF.data.meals[k]||[]).length) put(o.f,k);
  return ms(o);
}
/* the four weeks up to day k. Three things make a stamp; a week that was
   missed comes back when the next one is done with a fourth class. */
function h28Weeks(me,k){
  var W=[], w, i;
  for(w=0;w<4;w++){
    var a=w*7, b=Math.min(a+6,k), seen={}, x={c:0,w:0,f:0};
    function inn(n){ return n>=a && n<=b; }
    me.c.forEach(function(n){ if(inn(n) && !seen[n]){ seen[n]=1; x.c++; } });
    for(i in me.w) if(inn(+i)) x.w=1;
    seen={}; me.f.forEach(function(n){ if(inn(n) && !seen[n]){ seen[n]=1; x.f++; } });
    x.ok=x.c>=3 && x.w && x.f>=4; x.p=Math.min(3,x.c)*10+x.w*10+Math.min(4,x.f)*5; W.push(x);
  }
  for(w=0;w<3;w++) if(!W[w].ok && W[w+1].ok && W[w+1].c>=4) W[w].back=1;
  return W;
}
function h28Sum(me,k){
  var W=h28Weeks(me,k), s={W:W,c:0,p:0,st:0,now:Math.max(0,Math.min(3,Math.floor(k/7)))};
  W.forEach(function(x){ s.c+=x.c; s.p+=x.p; if(x.ok||x.back) s.st++; });
  s.m=h28MN(me.m,k); s.p+=s.m*H28_MP;
  s.bonus=s.st*100+(s.st===4?650:0);
  return s;
}

/* ── SAMPLES: the squad, the other squads, the winners ── */
var H28_S={m:{t1:{k:2,r:92},fr:{k:11,i:1},sq:{k:17,v:17},t4:{k:23,r:113}},c:[0,2,4,8,11,13,14,17,19,21,23,25,26],w:{0:0,7:-.6,15:-1.4,21:-1.9},f:[0,1,2,4,5,7,9,11,12,14,15,16,18,19,21,22,23,25]};
function h28Kg0(){ return h28Man()?82:68.4; }
function h28Mates(){
  var m=h28Man(), N=m?['Hafiz','Amir','Danial']:['Siti','Farah','Mira'], nud=h28D().nud,
    c=[0,3,5,15,17,19,22,24,26], late=c.slice(); if(typeof nud==='number') late.push(nud+1); var sq=h28SqDay(); if(sq===null) sq=17;
  return [{n:N[0],col:'#2563EB',me:{m:{t1:{k:2},fr:{k:8},sq:{k:sq},t4:{k:23}},c:[0,2,4,7,8,9,14,15,17,19,21,23,24,25],w:{1:1,7:1,14:1,22:1},f:[0,1,3,5,12,13,14,16,17,19,21,22,24,26]}},
    {n:N[1],col:'#15803D',me:{m:{t1:{k:3},sq:{k:sq},t4:{k:24}},c:[1,3,5,7,9,12,15,17,19,22,24,26],w:{1:1,8:1,16:1,23:1},f:[1,2,4,6,8,11,12,13,15,17,18,20,22,23,24,26]}},
    {n:N[2],col:'#6B7280',late:1,me:{m:{t1:{k:5},sq:{k:sq}},c:late,w:{2:1,15:1,22:1},f:[1,3,4,6,15,16,18,19,22,24,25,26]}}];
}
function h28Teams(k){
  var A=[['Iron Four',1180],['Kaki Lompat',1125],['Team Subuh',985],['Besi & Kopi',880]].map(function(t){ return {n:t[0],p:Math.round(t[1]*(k+1)/H28_N/5)*5}; });
  var p=h28Sum(h28My(),k).p; h28Mates().forEach(function(m){ p+=h28Sum(m.me,k).p; });
  A.push({n:'Geng 8 Malam',p:p,me:1}); A.sort(function(a,b){ return b.p-a.p || (a.me?-1:1); }); return A;
}
function h28Win(){ return [['Fat loss',[['Siti N.','Women','−2.9%','#2563EB'],['Hafiz R.','Men','−3.2%','#475569']]],['Weight loss',[['Laila M.','Women','−3.6%','#15803D'],['Amir Z.','Men','−3.9%','#E30613']]]]; }
/* the two official scans: the first week and the last days */
function h28Scans(){
  if(h28Test()){ var m=h28Man(), a=m?{weight:82,pbf:27,bfm:22.1,smm:33.9}:{weight:68.4,pbf:34.2,bfm:23.4,smm:24.6}, b=m?{weight:79.8,pbf:24.8,bfm:19.8,smm:34.2}:{weight:66.1,pbf:31.6,bfm:20.9,smm:24.8};
    return h28K()>=26?[a,b]:h28K()>=0?[a]:[]; }
  var S=(typeof kelasIBs==='function'?kelasIBs():[]).map(function(s){ return {s:s,n:ramDiff(H28_DAY1,String(s.scan_date).slice(0,10))}; });
  var s0=S.filter(function(x){ return x.n>=-7 && x.n<7; }).pop(), s1=S.filter(function(x){ return x.n>=24 && x.n<=28; })[0];
  return (s0?[s0.s]:[]).concat(s0&&s1?[s1.s]:[]);
}

/* ── small parts ── */
var H28_I={x:'<path d="M6 6l12 12M18 6L6 18"/>',re:'<path d="M5 12a7 7 0 1 0 2.3-5.2M5 4.5v4h4"/>',l:'<path d="M15 5l-7 7 7 7"/>',r:'<path d="M9 5l7 7-7 7"/>',kb:'<path d="M9 8.5a3 3 0 1 1 6 0"/><path d="M8.5 9.5h7a6 6 0 1 1-7 0z"/>',sc:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a5 5 0 0 1 7 0l-2 2h-3z"/>',fd:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3"/>',ck:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',tr:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>',lk:'<rect x="6" y="11" width="12" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',sh:'<path d="M12 15V4M8 7.500L12 4l4 3.500M6 12v7h12v-7"/>',st:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M12 3v3"/>',fr:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M18.5 8v6M15.5 11h6"/>',gp:'<circle cx="12" cy="8" r="3"/><path d="M6.5 19a5.5 5.5 0 0 1 11 0M5 6.500a2.5 2.5 0 0 0 0 5M2 17a4 4 0 0 1 2.5-3M19 6.500a2.5 2.5 0 0 1 0 5M22 17a4 4 0 0 0-2.5-3"/>',up:'<path d="M4 17l5.5-5.5 4 4L20.5 8M15 8h5.500v5.5"/>',pl:'<path d="M12 5v14M5 12h14"/>',mn:'<path d="M5 12h14"/>',i:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.2"/>'};
function h28Ic(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+H28_I[k]+'</svg>'; }
function h28Img(n){ return '/img/p/class/'+n+'.jpg'; }
function h28Pic(n){ return h28Img((h28Man()?'mens':'ladies')+(n===2?'-2':'')); }
function h28Av(n,c){ return '<i class="h28-av" style="background:'+c+'">'+hesc(n.charAt(0).toUpperCase())+'</i>'; }
function h28Nm(){ var n=String((HF.data.prefs||{}).name||(typeof Kelas!=='undefined'&&Kelas.data&&Kelas.data.name)||HF.name||'You').trim().split(/\s+/)[0]; return n||'You'; }
function h28Bara(t,img){ return '<div class="h28-ba"><img src="/img/mascot/anim/'+(img||'cheer')+'.png" alt="" width="66" height="66"><p><b>BARA</b>'+t+'</p></div>'; }
function h28Dots(s,k){ return '<div class="h28-st" role="img" aria-label="'+s.st+' of 4 stamps">'+s.W.map(function(x,i){ return '<em class="'+(x.ok||x.back?'g':i===s.now&&k<H28_N?'c':'')+'">'+(x.ok||x.back?h28Ic('ck'):i+1)+'</em>'; }).join('')+'<span>'+s.st+' of 4 stamps</span></div>'; }

/* ── the frame: a layer of its own over the app, light or dark as the app is ── */
var h28Sc='wk', h28Tmp=null;
function h28El(){ var e=$('h28'); if(!e){ e=document.createElement('div'); e.id='h28'; e.setAttribute('role','dialog'); e.setAttribute('aria-label','HITFAT 28'); document.body.appendChild(e); } return e; }
function openH28(){
  if(!h28On()) return;
  h28El().className='on'; document.documentElement.classList.add('h28-on'); h28Go(h28D().j?'wk':'join');
}
function h28Close(){
  h28RunOff();
  var e=$('h28'); if(e){ e.className=''; e.innerHTML=''; } document.documentElement.classList.remove('h28-on');
  if(typeof renderHome==='function' && $('home') && $('home').style.display!=='none') renderHome();
  if(typeof renderKelas==='function' && $('kelas-body') && $('kelas-body').innerHTML) renderKelas();
}
function h28Go(sc,keep){
  var old=keep&&$('h28')&&$('h28').querySelector('.h28-pg'), y=old?old.scrollTop:0;
  h28RunOff(); h28Sc=sc; if(sc==='join' && !h28Tmp) h28Tmp={tr:h28D().tr||'fat',nm:!!h28D().nm}; if(sc!=='join' && sc!=='how') h28Tmp=null;
  var tabs=/^(wk|sq|bd)$/.test(sc);
  h28El().innerHTML='<div class="h28-pg is-'+sc+(H28_LIVE?'':' tst')+'">'+(tabs?'<div class="h28-hd">'+h28Top()+h28Tabs(sc)+'</div>':'')+
    (sc==='join'?h28JoinHTML():sc==='how'?h28HowHTML():sc==='sq'?h28SqHTML():sc==='bd'?h28BdHTML():sc==='ms'?h28MsHTML():h28WkHTML())+'</div>'+(H28_LIVE?'':h28Bar());
  if(y) $('h28').querySelector('.h28-pg').scrollTop=y;
}
function h28Top(){ return '<header class="h28-top"><button class="h28-ib" aria-label="Close" onclick="h28Close()">'+h28Ic('x')+'</button><b class="h28-w">HITFAT 28</b><button class="h28-ib" aria-label="How it works" onclick="h28Go(\'how\')">'+h28Ic('i')+'</button></header>'; }
function h28Tabs(sc){ return '<div class="h28-tb">'+[['wk','My week'],['sq','Squad'],['bd','Board']].map(function(t){ return '<button'+(t[0]===sc?' class="on" aria-current="page"':'')+' onclick="h28Go(\''+t[0]+'\')">'+t[1]+'</button>'; }).join('')+'</div>'; }

/* ── the test bar: walk through the 28 days ── */
function h28Bar(){
  var t=h28Test(), k=h28K();
  return '<div class="h28-bar"><div><button aria-label="Day before" onclick="h28Step(-1)"'+(t?'':' disabled')+'>'+h28Ic('l')+'</button><b>'+(t?'Day '+(k+1):'Today')+'<small>'+(/^(sq|bd)$/.test(h28Sc)?'Nama contoh':'Ujian')+'</small></b><button aria-label="Next day" onclick="h28Step(1)"'+(t&&k>=H28_N-1?' disabled':'')+'>'+h28Ic('r')+'</button></div>'+
    '<nav><button aria-label="Next week" onclick="h28Jump('+(t?Math.min(27,k+7):0)+')"'+(t&&k>=27?' disabled':'')+'>+1<span> week</span></button><button aria-label="Day 28" onclick="h28Jump(27)"><span>Day </span>28</button><button aria-label="Start again" onclick="h28Jump(-1)">'+h28Ic('re')+'</button></nav></div>';
}
function h28Step(n){
  var d=h28D(); if(H28_LIVE) return; if(!d.j){ d.j=ramToday(); d.tr=d.tr||'fat'; }
  if(typeof d.k!=='number'){ if(n<0) return; d.k=0; d.c=[]; d.w={}; d.f=[]; delete d.m; delete d.nud; }
  else if(d.k+n<0) delete d.k; else d.k=Math.min(H28_N-1,d.k+n);
  HF.save(); h28Go(/^(sq|bd|ms)$/.test(h28Sc)?h28Sc:'wk',1);
}
/* a jump fills the days before with a sample and keeps what the tester did
   (26 Dec 2026: going to day 11 and back had wiped day 1) */
function h28Jump(k){
  if(H28_LIVE) return; var p=HF.data.prefs, d=h28D(), i;
  if(k<0){ delete p.h28; HF.save(); h28Tmp=null; h28Go('join'); return; }
  d.j=d.j||ramToday(); d.tr=d.tr||'fat'; d.k=k; delete d.nud; d.w=d.w||{};
  function fill(a,b){ a=(a||[]).slice(); b.forEach(function(n){ if(n<k && a.indexOf(n)<0) a.push(n); }); return a; } d.c=fill(d.c,H28_S.c); d.f=fill(d.f,H28_S.f);
  var m=d.m=d.m||{}; for(i in H28_S.m) if(H28_S.m[i].k<k && !(m[i]&&(typeof m[i].k==='number'||typeof m[i].v==='number'))) m[i]=i==='sq'?{v:17}:Object.assign(i==='fr'?{n:h28Man()?'Zul':'Nina'}:{},H28_S.m[i]);
  for(i in H28_S.w) if(+i<k && !d.w[i]) d.w[i]=Math.round((h28Kg0()+H28_S.w[i])*10)/10;
  HF.save(); h28Go('wk');
}

/* ── 1 · join ── */
function h28JoinHTML(){
  var t=h28Tmp;
  function tk(v,a,b,s){ return '<button class="h28-tk" aria-pressed="'+(t.tr===v)+'" onclick="h28Tmp.tr=\''+v+'\';h28Go(\'join\',1)"><b class="h28-w">'+a+'<br>'+b+'</b><small>'+s+'</small></button>'; }
  function sw(on,js,a,b){ return '<button class="h28-sw" role="switch" aria-checked="'+on+'" onclick="'+js+';h28Go(\'join\',1)"><span>'+a+'<small>'+b+'</small></span><i></i></button>'; }
  return '<div class="h28-hero" style="background-image:url(\''+h28Img('active')+'\')"><div class="h28-ht"><button class="h28-ib" aria-label="Close" onclick="'+(h28D().j?'h28Go(\'wk\')':'h28Close()')+'">'+h28Ic('x')+'</button><span>'+h28Date(0)+' – '+h28Date(27)+'</span></div>'+
    '<div class="h28-hb"><i class="h28-k">Class challenge</i><h1 class="h28-w">HITFAT<br>28</h1><p>28 hari sebelum puasa. Tiga benda seminggu, satu squad.</p></div></div>'+
    '<div class="h28-pd"><h2>Pick your track</h2><div class="h28-2">'+tk('fat','Lose','fat','Ikut % lemak')+tk('weight','Lose','weight','Ikut % berat')+'</div>'+
    '<div class="h28-cd h28-sws">'+sw(t.nm,'h28Tmp.nm=!h28Tmp.nm','Show my name if I win','Berat awak tetap rahsia')+
    sw(t.tr==='stamp','h28Tmp.tr=h28Tmp.tr===\'stamp\'?\'fat\':\'stamp\'','Stamps only','Mengandung, menyusu atau ada masalah kesihatan')+'</div>'+
    '<button class="h28-btn" onclick="h28Join()">'+(h28D().j?'Save':'Join HITFAT 28')+'</button><button class="h28-lk" onclick="h28Go(\'how\')">How it works</button></div>';
}
function h28Join(){ var d=h28D(); d.tr=h28Tmp.tr; d.nm=h28Tmp.nm; d.j=d.j||ramToday(); HF.save(); h28Go('wk'); }

/* ── how it works, and the rewards ── */
function h28HowHTML(){
  function li(a){ return a.map(function(x){ return '<div class="h28-li">'+(H28_I[x[0]]?h28Ic(x[0]):'<em>'+x[0]+'</em>')+'<p><b>'+x[1]+'</b>'+x[2]+'</p></div>'; }).join(''); }
  return '<header class="h28-top"><button class="h28-ib" aria-label="Back" onclick="h28Go(h28D().j?\'wk\':\'join\')">'+h28Ic('l')+'</button><b class="h28-w">How it works</b><span class="h28-ib0"></span></header><div class="h28-pd">'+
    '<div class="h28-cd"><h2>Every week</h2>'+li([['kb','3 classes','Scan QR di kiosk'],['sc','1 weigh-in','Timbang sekali, dalam app'],['fd','4 food days','Log apa awak makan']])+'<p class="h28-nt">Siap tiga-tiga, dapat satu stamp. Terlepas? Siapkan minggu depan dengan 4 kelas, stamp lama kembali.</p></div>'+
    '<div class="h28-cd"><h2>One mission a week</h2>'+li(H28_M.map(function(m){ return [m.ic,m.t,m.s]; }))+'<p class="h28-nt">+'+H28_MP+' untuk squad setiap misi. Bonus sahaja, tak wajib.</p></div>'+
    '<div class="h28-cd"><h2>Rewards</h2>'+li([['+100','Every stamp','HITFAT Points'],['+650','All 4 stamps','Dan badge Finisher'],['tr','4 champions','Kad ahli emas dan nama di TV gym']])+'</div>'+
    '<div class="h28-cd"><h2>To win</h2>'+li([['10','Classes','Dalam 28 hari'],['3','Stamps','Daripada 4'],['2','InBody scans','Minggu pertama, dan '+h28Date(25)+' – '+h28Date(26)]])+'<p class="h28-nt">Fat loss: beza % lemak. Weight loss: % berat, dikira sampai 4% sahaja. Tak payah berlapar.</p></div>'+
    '<button class="h28-btn" onclick="h28Go(h28D().j?\'wk\':\'join\')">Got it</button></div>';
}

/* ── 2 · my week ── */
function h28Ring(p,ic,done){ var c=2*Math.PI*31; return '<span class="h28-rg'+(done?' dn':'')+'"><svg viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="31"/><circle cx="37" cy="37" r="31" stroke-dasharray="'+(c*Math.min(1,p)).toFixed(1)+' 999" transform="rotate(-90 37 37)"'+(p?'':' style="stroke:transparent"')+'/></svg><i>'+h28Ic(ic)+'</i></span>'; }
function h28WkHTML(){
  var k=h28K(), me=h28My(), h='<div class="h28-pd">';
  if(k<0){
    return h+'<div class="h28-dk h28-tall" style="background-image:url(\''+h28Img('active-2')+'\')"><i class="h28-k">You are in</i><b class="h28-w h28-big">'+(-k)+(k===-1?' day':' days')+'</b><span>to '+h28Date(0,{weekday:'long',day:'numeric',month:'long'})+'</span></div>'+
      '<div class="h28-cd"><h2>Before day 1</h2><div class="h28-li">'+h28Ic('sc')+'<p><b>First InBody scan</b>Di HITFAT, minggu pertama</p></div><div class="h28-li">'+h28Ic('kb')+'<p><b>Keep coming to class</b>Badan panas, mula senang</p></div></div>'+
      h28Bara('Squad awak keluar hari pertama. Jumpa di kelas!')+'<button class="h28-lk" onclick="h28Go(\'join\')">Change my track</button></div>';
  }
  var s=h28Sum(me,Math.min(k,27)), w=s.W[s.now];
  if(k>=H28_N-1) return h+h28EndHTML(s)+'</div>';
  var today={c:me.c.indexOf(k)>=0,f:me.f.indexOf(k)>=0}, left=7*(s.now+1)-1-k;
  /* one thing to do next, the ring that is furthest behind */
  var act=!w.w?['w','Weigh in']:w.c<3&&!today.c?['c','Check in to class']:w.f<4&&!today.f?['f','Log today\'s food']:null;
  h+='<div class="h28-dk h28-tall" style="background-image:url(\''+[h28Pic(2),h28Pic(1),h28Img('active'),h28Img('active-2')][s.now]+'\')"><i class="h28-k">Week '+(s.now+1)+' of 4</i><b class="h28-w h28-big">Day '+(k+1)+'</b>'+h28Dots(s,k)+'</div>'+
    '<div class="h28-cd"><div class="h28-hr"><h2>This week</h2><small>'+(left?left+(left===1?' day':' days')+' left':'Last day')+'</small></div><div class="h28-3">'+
    '<button onclick="h28Do(\'c\')">'+h28Ring(w.c/3,'kb',w.c>=3)+'<b>'+w.c+'/3</b><small>Classes</small></button><button onclick="h28Do(\'w\')">'+h28Ring(w.w,'sc',w.w)+'<b>'+(w.w?'Done':'0/1')+'</b><small>Weigh-in</small></button><button onclick="h28Do(\'f\')">'+h28Ring(w.f/4,'fd',w.f>=4)+'<b>'+w.f+'/4</b><small>Food days</small></button></div>'+
    (act?'<button class="h28-btn" onclick="h28Do(\''+act[0]+'\')">'+act[1]+'</button>':'<p class="h28-ok">'+h28Ic('ck')+(w.ok?'Stamp '+(s.now+1)+' is yours':'Done for today')+'</p>')+'</div>';
  var miss=s.now&&!s.W[s.now-1].ok&&!s.W[s.now-1].back;
  h+=h28MCard(me,k); var mo=!h28MOk(me.m,H28_M[s.now].id,k);
  h+=h28Bara(s.now===2&&mo&&h28SqDay()===k&&!today.c?'Hari ni squad day! Semua tunggu awak di kelas.':w.ok?(miss&&w.c<4?'Satu kelas lagi minggu ni, stamp minggu lepas kembali!':'Minggu ni siap. Tengok squad, siapa perlukan awak?')
    :miss?'Minggu lepas terlepas, tak apa. 4 kelas minggu ni, stamp tu kembali.'
    :!w.w?'Mula dengan yang senang: timbang seminit je.'
    :act&&act[0]==='f'&&w.c<3?'Kelas hari ni dah masuk! Log satu makan, siap untuk hari ni.'
    :!act?(mo?'Siap untuk hari ni. Dah tengok misi minggu ni?':'Siap untuk hari ni. Jumpa esok!')
    :w.c<3?(3-w.c===1?'Satu kelas lagi je!':(3-w.c)+' kelas lagi. Squad tunggu awak!')
    :'Kelas dah cukup! Log makan '+(4-w.f)+' hari lagi, stamp jadi milik awak.');
  return h+'</div>';
}
function h28Do(a){
  var d=h28D(), k=h28K(), t=h28Test(), s0=h28Sum(h28My(),k), b=s0.st; if(k<0 || k>=H28_N) return;
  if(a==='w'){ h28WeighOpen(); return; }
  if(!t){ if(a==='c'){ if(typeof kelasQRFull==='function') kelasQRFull(); } else { h28Close(); switchTab('eat'); } return; }
  if((d[a]||[]).indexOf(k)>=0){ toast(a==='c'?'Class done today':'Food logged today'); return; }
  d[a]=(d[a]||[]).concat([k]); HF.save(); h28After(b,a,s0.m);
}
function h28After(b,a,mb){
  var s=h28Sum(h28My(),h28K()), w=s.W[s.now], r; h28Go('wk',1); if(s.st>b){ h28Stamp(s); return; }
  if(a==='c' && s.m>mb){ h28MPop('sq','All together','Satu squad, satu kelas. Ambil gambar!'); return; }
  r=$('h28').querySelectorAll('.h28-rg')[{c:0,w:1,f:2}[a]]; if(r) r.className+=' pop';
  toast(a==='c'?'Class counted · '+Math.min(3,w.c)+' of 3':a==='w'?'Weigh-in saved':'Food logged · '+Math.min(4,w.f)+' of 4');
  if(typeof hfSound==='function') try{ hfSound('giggle'); }catch(e){}
}
/* at the top of the screen: the phone's keypad covers the lower half, and on
   26 Dec 2026 Seth typed 1000 because the number was under it */
var h28Sure=0;
function h28WeighOpen(){
  var me=h28My(), ks=Object.keys(me.w).map(Number).filter(function(n){ return n<=h28K(); }).sort(function(a,b){ return a-b; }), L=(HF.data.weight||[]).slice(-1)[0], last=ks.length?me.w[ks[ks.length-1]]:L?+L.kg:'';
  h28Sure=0;
  h28Sheet('<form novalidate onsubmit="h28Weigh();return false"><div class="h28-wt"><h2>Weigh in</h2><button type="button" class="h28-ib" aria-label="Cancel" onclick="h28Unsheet()">'+h28Ic('x')+'</button></div><label class="h28-kg"><input id="h28-kg" type="text" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="0.0" data-last="'+last+'" value="'+last+'" oninput="h28Sure=0;h28Err(\'\')" aria-label="Weight in kg" aria-describedby="h28-er"><span>kg</span></label><p id="h28-er" role="alert"></p><button class="h28-btn" id="h28-sv">Save</button><p class="h28-pr">Hanya awak nampak nombor ni.</p></form>','top');
  try{ $('h28-kg').focus({preventScroll:true}); $('h28-kg').select(); }catch(e){}
}
function h28Err(t,b){ var e=$('h28-er'); if(e) e.textContent=t; e=$('h28-sv'); if(e) e.textContent=b||'Save'; }
function h28Weigh(){
  var i=$('h28-kg')||{}, t=String(i.value||'').replace(',','.').trim(), v=/^\d+(\.\d*)?$/.test(t)?Math.round(parseFloat(t)*10)/10:0, d=h28D(), k=h28K(), b=h28Sum(h28My(),k).st, last=+((i.getAttribute&&i.getAttribute('data-last'))||0);
  if(!(v>=30 && v<=250)){ h28Err(t?'Semak nombor tu. Contoh: 68.4':'Isi berat awak dulu.'); return; }
  if(last && Math.abs(v-last)>5 && h28Sure!==v){ h28Sure=v; h28Err('Beza '+Math.abs(v-last).toFixed(1)+' kg dari kali lepas. Betul?','Yes, save '+v+' kg'); return; }
  if(h28Test()){ d.w=d.w||{}; d.w[k]=v; HF.save(); } else logWeight(v);
  h28Unsheet(); h28After(b,'w');
}
function h28Sheet(h,c){ h28Unsheet(); var e=document.createElement('div'); e.className='h28-sh '+(c||''); e.id='h28-sh'; e.innerHTML='<div class="h28-sb" role="dialog" aria-modal="true">'+h+'</div>'; e.onclick=function(x){ if(x.target===e) h28Unsheet(); }; h28El().appendChild(e); }
function h28Unsheet(){ var e=$('h28-sh'); if(e && e.parentNode) e.parentNode.removeChild(e); }
function h28Stamp(s){
  var c='', i; for(i=0;i<22;i++) c+='<i style="left:'+((i*37)%100)+'%;background:'+['#E30613','#FFC20E','#FFFFFF','#22C55E'][i%4]+';animation-delay:'+(i%8)*.16+'s"></i>';
  h28Sheet('<div class="scc-conf">'+c+'</div><div class="h28-sm">'+h28Ic('ck')+'</div><i class="h28-k">'+(s.st===4?'All 4 stamps':'Stamp '+s.st+' of 4')+'</i><b class="h28-w">'+(s.st===4?'Finisher':'Week done')+'</b><p>+'+(s.st===4?750:100)+' HITFAT Points'+(H28_LIVE?'':'<small>Contoh. Points sebenar belum diberi.</small>')+'</p><button class="h28-btn" onclick="h28Unsheet()">Nice</button>','pop');
  if(typeof hfSound==='function') try{ hfSound('cheer'); }catch(e){}
}

/* ── day 28: their own report ── */
function h28N(n,u){ return (n>0?'+':n<0?'−':'')+Math.abs(Math.round(n*10)/10).toFixed(1)+(u||''); }
function h28EndHTML(s){
  var S=h28Scans(), a=S[0], b=S[1], fin=s.st===4, tr=h28D().tr, h;
  h='<div class="h28-dk h28-tall" style="background-image:url(\''+h28Pic(1)+'\')"><i class="h28-k">28 days done</i><b class="h28-w h28-big">'+(fin?'Finisher':'You did it')+'</b>'+h28Dots(s,28)+'</div>';
  if(b){
    var wt=tr==='weight', p=wt?(b.weight-a.weight)/a.weight*100:b.pbf-a.pbf;
    h+='<div class="h28-cd"><div class="h28-hr"><h2>Your change</h2><small>Only you see this</small></div><div class="h28-ch"><b class="h28-w">'+h28N(p,'%')+'</b><span>'+(wt?'body weight<br>'+(+a.weight).toFixed(1)+' → '+(+b.weight).toFixed(1)+' kg':'body fat<br>'+(+a.pbf).toFixed(1)+' → '+(+b.pbf).toFixed(1)+'%')+'</span></div>'+
      '<div class="h28-2 h28-mm"><div><small>Fat</small><b>'+h28N(b.bfm-a.bfm,' kg')+'</b></div><div><small>Muscle</small><b>'+h28N(b.smm-a.smm,' kg')+'</b></div></div></div>';
  } else h+='<div class="h28-cd"><h2>Your change</h2><p class="h28-nt">'+(a?'Tinggal scan InBody terakhir. Jumpa coach di HITFAT.':'Perlu dua scan InBody untuk nampak perubahan.')+'</p></div>';
  h+='<div class="h28-cd h28-3 h28-tt"><div><b>'+s.c+'</b><small>classes</small></div><div><b>'+s.st+'/4</b><small>stamps</small></div><div><b>+'+kelasN(s.bonus)+'</b><small>points</small></div></div>'+h28MEnd(h28My())+
    h28Bara((fin?'Empat stamp, '+s.c+' kelas. ':'Awak datang '+s.c+' kali. ')+'Bara bangga dengan awak!','juara')+'<button class="h28-btn" onclick="h28Share()">'+h28Ic('sh')+'Share my card</button>';
  return h;
}
function h28Share(){ var s=h28Sum(h28My(),27); Kelas.share={kind:'h28',st:s.st,n:s.c,g:h28Gain(h28My().m),name:h28Nm()}; openShare('kelas'); }
function h28Draw(x,W,H,cx,F,S){
  x.fillStyle='#0B0B0D'; x.fillRect(0,0,W,H);
  var g=x.createRadialGradient(cx,H*.4,0,cx,H*.4,W); g.addColorStop(0,'rgba(227,6,19,.75)'); g.addColorStop(1,'rgba(227,6,19,0)'); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.textAlign='center'; x.fillStyle='#FFFFFF'; x.font=F(900,64); x.fillText('HITFAT+',cx,230);
  x.font=F(900,150); x.fillText('HITFAT 28',cx,640); x.fillStyle='#FF6B6B'; x.font=F(900,84); x.fillText(S.st===4?'FINISHER':'28 DAYS DONE',cx,760);
  for(var i=0;i<4;i++){ var a=cx-315+i*210; x.beginPath(); x.arc(a,960,78,0,Math.PI*2); x.fillStyle=i<S.st?'#16A34A':'rgba(255,255,255,.16)'; x.fill(); if(i<S.st){ x.strokeStyle='#FFFFFF'; x.lineWidth=15; x.lineCap=x.lineJoin='round'; x.beginPath(); x.moveTo(a-32,962); x.lineTo(a-8,988); x.lineTo(a+34,934); x.stroke(); } }
  x.fillStyle='#FFFFFF'; x.font=F(900,220); x.fillText(String(S.n),cx,1330); x.font=F(700,46); x.fillStyle='rgba(255,255,255,.8)'; x.fillText('classes in 28 days',cx,1405); if(S.g>0){ x.fillStyle='#FFC20E'; x.font=F(900,58); x.fillText('+'+S.g+'% MORE REPS',cx,1492); }
  x.fillStyle='#FFFFFF'; x.font=F(900,66); x.fillText(String(S.name||'').toUpperCase().slice(0,18),cx,1600); x.fillStyle='rgba(255,255,255,.75)'; x.font=F(700,34); x.fillText('app.hitfat.io',cx,H-110);
}

/* ── 3 · the squad ── */
function h28SqHTML(){
  var k=Math.min(h28K(),27), h='<div class="h28-pd">'; if(k<0) return h+'<div class="h28-dk h28-mid" style="background-image:url(\''+h28Pic(1)+'\')"><i class="h28-k">Your squad</i><b class="h28-w">Four people<br>one score</b></div><p class="h28-pv">Squad keluar pada '+h28Date(0)+'.</p></div>';
  var T=h28Teams(k), at=T.findIndex(function(t){ return t.me; })+1, wn=Math.floor(k/7), mates=h28Mates(), nud=h28D().nud;
  function row(n,c,me,you){ var w=h28Weeks(me,k)[wn]; function tk(y,l){ return '<u class="'+(y?'y':'')+'"><span class="h28-sr">'+l+(y?' done':' not yet')+'</span>'+(y?h28Ic('ck'):'')+'</u>'; }
    return '<div class="h28-mr">'+h28Av(n,c)+'<p><b>'+hesc(n)+(you?' · you':'')+'</b><small>'+(w.c?w.c+(w.c===1?' class':' classes'):'No class yet')+'</small></p>'+tk(w.c>=3,'Class')+tk(w.w,'Weigh-in')+tk(w.f>=4,'Food')+'</div>'; }
  var lag=mates.filter(function(m){ return !h28Weeks(m.me,k)[wn].c; })[0];
  h+='<div class="h28-dk h28-mid" style="background-image:url(\''+h28Pic(1)+'\')"><i class="h28-k">Your squad</i><b class="h28-w">Geng<br>8 Malam</b><span>#'+at+' of '+T.length+' squads · '+T[at-1].p+' points</span></div>'+
    '<div class="h28-cd h28-rows"><div class="h28-hr"><h2>This week</h2><small>Class · Weigh · Food</small></div>'+row(h28Nm(),'#E30613',h28My(),1)+mates.map(function(m){ return row(m.n,m.col,m.me); }).join('')+'</div>'+(k<27?h28MSquad(k):'');
  if(lag && k%7>=2 && k<27) h+='<div class="h28-nd"><p><b class="h28-w">Bring '+hesc(lag.n)+' back</b><small>Seorang datang, satu squad naik</small></p>'+(nud===k?'<em>'+h28Ic('ck')+'Sent</em>':'<button onclick="h28Nudge()">Nudge</button>')+'</div>';
  return h+h28Bara(lag&&k%7>=2?(nud===k?'Bagus! Esok kita tengok '+hesc(lag.n)+' datang ke tak.':'Satu mesej pun cukup. Ajak '+hesc(lag.n)+'!'):'Semua dah bergerak. Teruskan!')+'</div>';
}
function h28Nudge(){ if(!h28Test()) return; h28D().nud=h28K(); HF.save(); toast('Contoh: tak dihantar'); h28Go('sq',1); }

/* ── 4 · the board ── */
function h28BdHTML(){
  var k=Math.min(h28K(),27), h='<div class="h28-pd">'; if(k<0) return h+'<p class="h28-pv">Board bermula '+h28Date(0)+'.</p></div>';
  var T=h28Teams(k), max=T[0].p||1, me=h28Sum(h28My(),k), sc=h28Scans().length, end=k>=27;
  var sq='<div class="h28-cd"><div class="h28-hr"><h2>Squads</h2><small>'+(end?'Final':'Week '+(me.now+1))+'</small></div>'+T.map(function(t,i){ return '<div class="h28-sq'+(t.me?' me':'')+'"><i>'+(i+1)+'</i><p><b>'+hesc(t.n)+'</b><u><s style="width:'+Math.max(3,Math.round(t.p/max*100))+'%"></s></u></p><em>'+t.p+'</em></div>'; }).join('')+'</div>';
  if(end){
    h+='<div class="h28-dk h28-mid" style="background-image:url(\''+h28Img('active')+'\')"><i class="h28-k">'+h28Date(27,{day:'numeric',month:'long'})+'</i><b class="h28-w">The<br>champions</b></div>'+
      h28Win().map(function(g){ return '<h2 class="h28-h">'+g[0]+'</h2><div class="h28-2">'+g[1].map(function(w){ return '<div class="h28-cd h28-wn">'+h28Av(w[0],w[3])+'<small>'+w[1]+'</small><b>'+w[0]+'</b><strong class="h28-w">'+w[2]+'</strong></div>'; }).join('')+'</div>'; }).join('')+
      '<h2 class="h28-h">Biggest jump</h2><div class="h28-cd h28-mw">'+h28Av('F','#7C3AED')+'<p><b>Farid K.</b><small>Ujian 5 minit, 71 ke 98 reps</small></p><strong class="h28-w">+38%</strong></div>'+
      '<h2 class="h28-h">Your card if you win</h2><div class="h28-au"><div><b>HITFAT<i>+</i></b><span>28 Champion</span></div><strong class="h28-w">'+hesc(h28Nm())+'</strong><small>Gold member · sampai challenge seterusnya</small></div>'+sq;
    return h+'</div>';
  }
  var ql=[[me.c,10,'classes'],[me.st,3,'stamps'],[sc,2,'scans']];
  h+=sq+(k>=6?'<div class="h28-cd h28-mw">'+h28Av('N','#E30613')+'<p><i class="h28-k">Member of the week</i><b>Nadia R.</b><small>4 classes · 6 food days</small></p>'+h28Ic('tr')+'</div>':'');
  h+=h28D().tr==='stamp'?h28Bara('Awak kumpul stamp sahaja. Tak perlu fikir pasal berat.'):
    '<div class="h28-dk h28-ql" style="background-image:url(\''+h28Img('mens-2')+'\')"><i class="h28-k">'+h28Ic('lk')+(h28D().tr==='weight'?'Weight loss':'Fat loss')+'</i><b class="h28-w">Revealed<br>'+h28Date(27,{day:'numeric',month:'long'})+'</b><div>'+ql.map(function(q){ return '<p'+(q[0]>=q[1]?' class="y"':'')+'><b>'+Math.min(q[0],q[1])+'<small>/'+q[1]+'</small></b>'+q[2]+'</p>'; }).join('')+'</div><span>Cukupkan tiga ni untuk layak menang</span></div>';
  return h+'</div>';
}

/* ── the way in, on Home and on the Class screen: testers only ── */
function h28Card(){
  if(!h28On()) return '';
  var j=h28D().j, k=h28K(), s=j&&k>=0?h28Sum(h28My(),Math.min(k,27)):null;
  return '<div class="h28-hc" role="button" tabindex="0" onclick="openH28()" onkeydown="if(event.key===\'Enter\')openH28()" style="background-image:url(\''+h28Img('active-2')+'\')"><i class="h28-k">Class challenge'+(H28_LIVE?'':' · Preview')+'</i><b class="h28-w">'+(s?k>=27?'28 days done':'Day '+(k+1)+' of 28':'HITFAT 28')+'</b><div><span>'+(s?s.st+' of 4 stamps':j?'Starts '+h28Date(0):h28Date(0)+' – '+h28Date(27))+'</span><em>'+(j?'Open':'Join')+'</em></div></div>';
}
