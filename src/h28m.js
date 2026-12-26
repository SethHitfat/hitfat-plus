/* ═══════════════ HITFAT 28 · one mission a week (26 Dec 2026) ═══════════════
   Seth: "nak, bagi full dan best la". The four weeks were the same week four
   times. Now each has one thing of its own, done in class:
     1 t1  the test      5 minutes, rounds of 28 reps, a score to beat
     2 fr  a friend      one friend in one class
     3 sq  squad day     the squad votes for a class and comes together
     4 t4  the retest    the same test, and how far they came
   A mission is a bonus: 20 points for the squad. It is never part of a stamp,
   so nobody loses a week over it.

   HF.data.prefs.h28.m (a test day) or .rm (real days) =
     {t1:{k:day,r:reps,kn:knee push-ups}, fr:{i:invited,k,n:name}, sq:{v:day}, t4:{k,r}}
   Before H28_LIVE the server must count the friend and the squad's votes, and
   the test belongs in the real class of weeks 1 and 4. The class days and the
   hour below are a SAMPLE. */
var H28_M=[
  {id:'t1',ic:'st',t:'The test',s:'5 minutes. Count every rep.',p:'Lima minit, kira semua rep. Minggu 4 kita buat semula dan tengok beza.'},
  {id:'fr',ic:'fr',t:'Bring a friend',s:'One friend, one class.',p:'Ajak seorang kawan datang satu kelas dengan awak.'},
  {id:'sq',ic:'gp',t:'Squad day',s:'Pick one class. Come together.',p:'Pilih satu kelas, dan datang sama-sama.'},
  {id:'t4',ic:'up',t:'The retest',s:'Same 5 minutes. Beat your score.',p:'Ujian yang sama. Kali ni lawan skor sendiri.'}], H28_MP=20;
/* one round is 28 reps, all of it on the spot, so a full class can do it */
var H28_T=[['Air Squat',10,'1183237084'],['Push Up',6,'1183253182'],['Mountain Climber',12,'1183253091']], H28_KN=['Knee Push Up',6,'1183277738'], H28_SEC=300;
var H28_SD=[15,17,19], H28_SH='8 pm';
function h28Md(){ var d=h28D(), n=h28Test()?'m':'rm'; return d[n]=d[n]||{}; }
function h28MAt(id){ for(var i=0;i<4;i++) if(H28_M[i].id===id) return i; return -1; }
function h28MOk(m,id,k){ return !!(m && m[id] && typeof m[id].k==='number' && m[id].k<=k); }
function h28MN(m,k){ return H28_M.filter(function(x){ return h28MOk(m,x.id,k); }).length; }
function h28MPic(i){ return '/img/p/class/m'+(i+1)+(h28Man()?'-m':'-w')+'.jpg'; }
function h28MMoves(kn){ return H28_T.map(function(t,i){ return i===1&&kn?H28_KN:t; }); }
/* the open mission: this week's. A test missed in week 1 stays open in week 2 */
function h28MOpen(id,k){ var i=h28MAt(id), w=Math.floor(k/7); return k>=0 && k<H28_N && (w===i || (id==='t1' && w===1)); }

/* ── squad day: two of the squad have voted; the most votes win, a tie is the member's ── */
var H28_SV=[17,17,15];
function h28SqDay(){
  var v=(h28Md().sq||{}).v, n={}, best, i; if(typeof v!=='number') return null;
  H28_SV.concat([v]).forEach(function(x){ n[x]=(n[x]||0)+1; }); best=v; for(i in n) if(n[i]>n[best]) best=+i;
  return best;
}
/* the squad came together: the member and at least two more, on the day they picked */
function h28SqK(c){ var d=h28SqDay(); return d!==null && c.indexOf(d)>=0 && h28Mates().filter(function(m){ return m.me.c.indexOf(d)>=0; }).length>=2 ? d : null; }

/* ── on My week ── */
function h28MCard(me,k){
  var i=Math.min(3,Math.floor(k/7)), M=H28_M[i], ok=h28MOk(me.m,M.id,k), h, d=h28SqDay();
  if(ok) h='<button class="h28-cd h28-md" onclick="h28MGo(\''+M.id+'\')"><i>'+h28Ic('ck')+'</i><p><b>'+M.t+'</b><small>'+h28MSay(me.m,M.id)+'</small></p>'+h28Ic('r')+'</button>';
  else h='<button class="h28-dk h28-mc" style="background-image:url(\''+h28MPic(i)+'\')" onclick="h28MGo(\''+M.id+'\')"><i class="h28-k">Week '+(i+1)+' mission</i><b class="h28-w">'+M.t+'</b><span>'+(M.id==='sq'&&d!==null&&d>=k?(d===k?'Today, '+H28_SH:h28Date(d,{weekday:'long'})+', '+H28_SH):M.s)+'</span><em>+'+H28_MP+' squad</em></button>';
  if(i===1 && !h28MOk(me.m,'t1',k)) h+='<button class="h28-cd h28-md" onclick="h28MGo(\'t1\')"><i class="o">'+h28Ic('st')+'</i><p><b>The test is still open</b><small>Buat minggu ni, sebelum terlepas</small></p>'+h28Ic('r')+'</button>';
  return h;
}
function h28MSay(m,id){
  var x=m[id]; if(id==='t1') return x.r+' reps. Skor ni kita lawan minggu 4';
  if(id==='fr') return hesc(x.n)+' datang dengan awak'; if(id==='sq') return 'Satu squad, satu kelas';
  return x.r+' reps'+(m.t1&&x.r>m.t1.r?', '+(x.r-m.t1.r)+' lebih banyak':'');
}
/* the four of them, side by side */
function h28MDots(m,k){ return '<div class="h28-m4">'+H28_M.map(function(x){ var y=h28MOk(m,x.id,k); return '<div class="'+(y?'y':'')+'"><i>'+h28Ic(y?'ck':x.ic)+'</i><small>'+x.t+'<span class="h28-sr">'+(y?' done':' not done')+'</span></small></div>'; }).join('')+'</div>'; }

/* ── a mission's own page ── */
var h28Mid='t1';
function h28MGo(id){ h28Mid=id; h28Go('ms'); }
function h28MsHTML(){
  var id=h28Mid, i=h28MAt(id), M=H28_M[i], k=h28K(), me=h28My(), ok=h28MOk(me.m,id,k);
  return '<div class="h28-hero h28-mh" style="background-image:url(\''+h28MPic(i)+'\')"><div class="h28-ht"><button class="h28-ib" aria-label="Back" onclick="h28Go(\'wk\')">'+h28Ic('l')+'</button><span>'+(ok?'Done':'+'+H28_MP+' squad points')+'</span></div>'+
    '<div class="h28-hb"><i class="h28-k">Week '+(i+1)+' mission</i><h1 class="h28-w">'+M.t+'</h1><p>'+M.p+'</p></div></div><div class="h28-pd">'+
    (id==='fr'?h28FrHTML(me,ok):id==='sq'?h28SdHTML(me,k,ok):h28TsHTML(id,me,k,ok))+'</div>';
}

/* 1 and 4 · the test */
function h28Bars(a,b){ var x=Math.max(a,b)||1; function r(l,n,c){ return '<div class="'+c+'"><small>'+l+'</small><u><s style="width:'+Math.max(6,Math.round(n/x*100))+'%"></s></u><b>'+n+'</b></div>'; } return '<div class="h28-bs">'+r('Week 1',a,'')+r('Week 4',b,'n')+'</div>'; }
function h28Gain(m){ return m.t1&&m.t4&&m.t1.r?Math.round((m.t4.r-m.t1.r)/m.t1.r*100):0; }
function h28TsHTML(id,me,k,ok){
  var m=me.m, x=m[id]||{}, kn=h28Kn(), a=m.t1, h='', re=id==='t4';
  if(ok){
    h='<div class="h28-cd h28-sc"><small>Your score</small><b class="h28-w">'+x.r+'</b><span>reps in 5 minutes</span>'+(re&&a?h28Bars(a.r,x.r):'')+'</div>'+
      h28Bara(!re?'Dah simpan! Jangan risau nombor ni besar atau kecil. Minggu 4 baru kita banding.':!a?'Siap! Awak dah habiskan ujian minggu terakhir.':x.r>a.r?(x.r-a.r)+' rep lebih banyak! Awak memang makin kuat.':'Awak tetap habiskan lima minit. Itu pun dah menang.','juara');
    return h+'<button class="h28-btn" onclick="h28Go(\'wk\')">Back to my week</button><button class="h28-lk" onclick="h28ScOpen(\''+id+'\')">Fix my score</button>';
  }
  if(!h28MOpen(id,k)) return h28Bara(h28MAt(id)>Math.floor(k/7)?'Ujian ni dibuka pada minggu '+(h28MAt(id)+1)+'.':'Ujian ni dah tutup. Tak apa, stamp awak tak terjejas.')+'<button class="h28-btn" onclick="h28Go(\'wk\')">Back to my week</button>';
  if(re&&a) h+='<div class="h28-cd h28-bt"><p><small>Score to beat</small><b class="h28-w">'+a.r+'</b></p>'+h28Ic('up')+'</div>';
  h+='<div class="h28-cd"><div class="h28-hr"><h2>One round</h2><small>28 reps</small></div>'+h28MMoves(kn).map(function(t){ return '<button class="h28-mv" onclick="h28Clip(\''+t[2]+'\',\''+t[0]+'\')"><img src="/img/mv/'+t[2]+'.jpg" alt="" width="58" height="69"><p><b>'+t[0]+'</b><small>Tap to watch</small></p><em class="h28-w">'+t[1]+'</em></button>'; }).join('')+
    '<button class="h28-sw" role="switch" aria-checked="'+kn+'" onclick="h28KnSet()"><span>Knee push ups<small>'+(re&&a&&!!a.kn!==kn?'Minggu 1 awak buat '+(a.kn?'dengan lutut':'push up penuh'):'Sama nilai, pilih yang sesuai')+'</small></span><i></i></button></div>'+
    '<button class="h28-btn" onclick="h28Run(\''+id+'\')">'+h28Ic('st')+'Start 5 minutes</button><button class="h28-lk" onclick="h28ScOpen(\''+id+'\')">Coach ran the clock? Add my score</button>'+
    '<p class="h28-sf">'+(h28D().tr==='stamp'?'Tanya coach dulu sebelum buat. Misi ni tak wajib.':'Ikut rentak sendiri. Pening atau sakit, berhenti.')+'</p>';
  return h;
}
function h28Kn(){ var m=h28Md(); return typeof m.kn==='boolean'?m.kn:!!(m.t1&&m.t1.kn); }
function h28KnSet(){ h28Md().kn=!h28Kn(); HF.save(); h28Go('ms',1); }
function h28Clip(v,n){ h28Sheet('<div class="h28-wt"><h2>'+n+'</h2><button class="h28-ib" aria-label="Close" onclick="h28Unsheet()">'+h28Ic('x')+'</button></div><div class="h28-cl" style="background-image:url(\'/img/mv/'+v+'.jpg\')"><iframe src="https://player.vimeo.com/video/'+v+'?background=1&autoplay=1&loop=1&muted=1&dnt=1&playsinline=1" allow="autoplay" title="'+n+'"></iframe></div>'); }

/* the five minutes: a layer over the page. The clock follows the real time, so a
   locked phone or another app does not stop it */
var h28R=null, h28Rt=null, h28Rw=null;
function h28Run(id){
  h28RunOff(); var mv=h28MMoves(h28Kn()), c=2*Math.PI*88, e=document.createElement('div'), a=id==='t4'&&h28My().m.t1;
  h28R={id:id,ph:'cd',t:Date.now()+5000,rd:0,s:0,bt:a?a.r:0}; e.id='h28-run'; e.className='h28-run cd'; e.style.backgroundImage="url('"+h28MPic(h28MAt(id))+"')";
  e.innerHTML='<div class="h28-rh"><button class="h28-ib" aria-label="Stop the test" onclick="h28RunOff()">'+h28Ic('x')+'</button>'+(a?'<span>Beat '+a.r+'</span>':'<span>The test</span>')+(H28_LIVE?'<i class="h28-ib0"></i>':'<button class="h28-rk" onclick="h28RunSkip()">Skip</button>')+'</div>'+
    '<div class="h28-rc"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle id="h28-rr" cx="100" cy="100" r="88" stroke-dasharray="'+c.toFixed(1)+'" transform="rotate(-90 100 100)"/></svg><p><b class="h28-w" id="h28-rt" role="timer">5</b><small id="h28-rl">Get ready</small></p></div>'+
    '<div class="h28-rm">'+mv.map(function(t){ return '<p><b class="h28-w">'+t[1]+'</b>'+t[0]+'s</p>'; }).join('')+'</div>'+
    '<div class="h28-rf"><button class="h28-rb" onclick="h28RunTap(1)"><b class="h28-w" id="h28-rn">0</b><span>rounds<small>Tap after every round</small></span></button><button class="h28-lk" onclick="h28RunTap(-1)">Undo</button></div>';
  h28El().appendChild(e);
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l){ if(h28R) h28Rw=l; else l.release(); },function(){}); }catch(x){}
  try{ hfAC(); }catch(x){} h28Rt=setInterval(h28RunTick,200);
}
function h28RunOff(){ if(h28Rt) clearInterval(h28Rt); h28Rt=null; try{ if(h28Rw) h28Rw.release(); }catch(x){} h28Rw=null; h28R=null; var e=$('h28-run'); if(e&&e.parentNode) e.parentNode.removeChild(e); }
function h28Snd(n){ if(typeof hfSound==='function') try{ hfSound(n); }catch(x){} }
function h28RunTick(){
  var R=h28R, L, e; if(!R) return; L=Math.max(0,Math.ceil((R.t-Date.now())/1000));
  if(L!==R.l){ R.l=L; if(L>0 && L<=3) h28Snd('pop'); e=$('h28-rt'); if(e) e.textContent=R.ph==='cd'?(L||'Go'):Math.floor(L/60)+':'+('0'+L%60).slice(-2); }
  if(R.ph==='go'){ e=$('h28-rr'); if(e) e.style.strokeDashoffset=(2*Math.PI*88*(1-Math.max(0,R.t-Date.now())/(H28_SEC*1000))).toFixed(1); }
  if(L>0) return;
  if(R.ph==='cd'){ R.ph='go'; R.t+=H28_SEC*1000; R.l=-1; h28Snd('bell'); e=$('h28-run'); if(e) e.className='h28-run'; e=$('h28-rl'); if(e) e.textContent='left'; h28RunTick(); return; }
  var id=R.id, rd=R.rd; h28Snd('bell'); h28RunOff(); h28ScOpen(id,rd,1);
}
function h28RunTap(n){ var R=h28R, e; if(!R || R.ph!=='go') return; if(n>0 && Date.now()-R.s<700) return; if(n>0) R.s=Date.now(); R.rd=Math.max(0,Math.min(15,R.rd+n)); e=$('h28-rn'); if(e) e.textContent=R.rd; e=$('h28-rl'); if(e) e.textContent=R.rd?R.rd*28+' reps':'left'; if(n>0) h28Snd('pop'); }
function h28RunSkip(){ if(H28_LIVE || !h28R) return; if(h28R.ph==='cd') h28R.t=Date.now(); else h28R.t=Date.now()+4000; h28RunTick(); }

/* the score: rounds and the reps after them, with buttons and no keypad */
var h28Sv=null;
function h28ScOpen(id,rd,end){ var x=h28Md()[id]; h28Sv={id:id,end:end,a:rd!=null?rd:x&&x.r?Math.floor(x.r/28):0,b:rd!=null?0:x&&x.r?x.r%28:0}; h28ScDraw(); }
function h28ScDraw(){
  var v=h28Sv, t=v.a*28+v.b;
  function st(k,l,s,n,mx){ return '<div class="h28-sp"><p><b>'+l+'</b><small>'+s+'</small></p><button aria-label="'+l+' minus" onclick="h28ScAdd(\''+k+'\',-1)"'+(n<=0?' disabled':'')+'>'+h28Ic('mn')+'</button><em class="h28-w">'+n+'</em><button aria-label="'+l+' plus" onclick="h28ScAdd(\''+k+'\',1)"'+(n>=mx?' disabled':'')+'>'+h28Ic('pl')+'</button></div>'; }
  h28Sheet('<div class="h28-wt"><h2>'+(v.end?'Time!':'My score')+'</h2><button class="h28-ib" aria-label="Close" onclick="h28Unsheet()">'+h28Ic('x')+'</button></div>'+
    st('a','Rounds','28 reps each',v.a,15)+st('b','Extra reps','Pusingan yang tak habis',v.b,27)+'<div class="h28-tl"><b class="h28-w">'+t+'</b><span>reps</span></div><button class="h28-btn" onclick="h28ScSave()"'+(t?'':' disabled')+'>Save '+(t||'my score')+'</button>');
}
function h28ScAdd(k,n){ var v=h28Sv, mx=k==='a'?15:27; v[k]=Math.max(0,Math.min(mx,v[k]+n)); h28ScDraw(); }
function h28ScSave(){
  var v=h28Sv, t=v?v.a*28+v.b:0, m=h28Md(), x, a, nw; if(!t) return;
  x=m[v.id]; nw=!x; m[v.id]={k:x?x.k:h28K(),r:t,kn:h28Kn()}; HF.save(); h28Unsheet(); h28Mid=v.id; h28Go('ms');
  a=m.t1; if(nw) h28MPop(v.id,t+' reps',v.id==='t4'&&a?(t>a.r?'+'+(t-a.r)+' berbanding minggu 1!':'Awak habiskan. Itu yang penting.'):'Minggu 4 kita lawan skor ni.');
}
function h28MPop(id,big,say){
  var c='', i; for(i=0;i<22;i++) c+='<i style="left:'+((i*37)%100)+'%;background:'+['#E30613','#FFC20E','#FFFFFF','#22C55E'][i%4]+';animation-delay:'+(i%8)*.16+'s"></i>';
  h28Sheet('<div class="scc-conf">'+c+'</div><div class="h28-sm">'+h28Ic(H28_M[h28MAt(id)].ic)+'</div><i class="h28-k">Mission done</i><b class="h28-w">'+big+'</b><p>'+say+'<small>+'+H28_MP+' untuk squad'+(H28_LIVE?'':' (contoh)')+'</small></p><button class="h28-btn" onclick="h28Unsheet()">Nice</button>','pop'); h28Snd('cheer');
}

/* 2 · the friend */
var H28_INV='Jom ikut aku satu kelas di HITFAT minggu ni. Kita buat sama-sama, first time pun tak apa. Coach ada, dan semua ikut kemampuan sendiri. Hari apa kau free?';
function h28FrHTML(me,ok){
  var f=h28Md().fr||{};
  if(ok) return '<div class="h28-cd h28-pr2"><div>'+h28Av(h28Nm(),'#E30613')+h28Av(me.m.fr.n,'#2563EB')+'</div><b class="h28-w">'+hesc(h28Nm())+' + '+hesc(me.m.fr.n)+'</b><small>'+h28Date(me.m.fr.k,{weekday:'long',day:'numeric',month:'long'})+'</small></div>'+h28Bara('Kelas pertama paling susah nak pergi seorang. Awak dah tolong '+hesc(me.m.fr.n)+'!','juara')+'<button class="h28-btn" onclick="h28Go(\'wk\')">Back to my week</button>';
  if(!h28MOpen('fr',h28K())) return h28Bara(h28K()<7?'Misi ni dibuka pada minggu 2.':'Misi ni dah tutup, tapi kawan awak tetap boleh datang bila-bila.')+'<button class="h28-btn" onclick="h28Go(\'wk\')">Back to my week</button>';
  function li(n,a,b,y){ return '<div class="h28-li h28-ls'+(y?' y':'')+'"><em>'+(y?h28Ic('ck'):n)+'</em><p><b>'+a+'</b>'+b+'</p></div>'; }
  return '<div class="h28-cd">'+li(1,'Invite','Mesej dah siap, awak hantar je',f.i)+li(2,'Come together','Datang kelas yang sama')+li(3,'Tell us who','Kaunter sahkan kawan awak')+'</div>'+
    (f.i?'<button class="h28-btn" onclick="h28FrName()">My friend is here</button><button class="h28-lk" onclick="h28FrInv()">Invite again</button>':'<div class="h28-ms"><small>Your message</small><p>'+H28_INV+'</p></div><button class="h28-btn" onclick="h28FrInv()">'+h28Ic('sh')+'Invite on WhatsApp</button><button class="h28-lk" onclick="h28FrName()">My friend is already here</button>');
}
function h28FrInv(){ var m=h28Md(); (m.fr=m.fr||{}).i=1; HF.save(); h28Go('ms',1); window.open('https://wa.me/?text='+encodeURIComponent(H28_INV),'_blank','noopener'); }
function h28FrName(){
  h28Sheet('<form novalidate onsubmit="h28FrSave();return false"><div class="h28-wt"><h2>Who came with you?</h2><button type="button" class="h28-ib" aria-label="Cancel" onclick="h28Unsheet()">'+h28Ic('x')+'</button></div><label class="h28-kg h28-nmi"><input id="h28-fn" type="text" maxlength="16" autocomplete="off" autocapitalize="words" placeholder="First name" aria-label="Your friend\'s first name" aria-describedby="h28-er"></label><p id="h28-er" role="alert"></p><button class="h28-btn" id="h28-sv">Save</button></form>','top');
  try{ $('h28-fn').focus({preventScroll:true}); }catch(e){}
}
function h28FrSave(){
  var n=String(($('h28-fn')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,16), m=h28Md(); if(!n){ h28Err('Tulis nama kawan awak.'); return; }
  m.fr={i:1,k:h28K(),n:n}; HF.save(); h28Unsheet(); h28Go('ms'); h28MPop('fr',hesc(n)+' is in',"Seorang lagi dah mula bergerak sebab awak.");
}

/* 3 · squad day */
function h28SdHTML(me,k,ok){
  var day=h28SqDay(), v=(h28Md().sq||{}).v, M=h28Mates(), back='<button class="h28-btn" onclick="h28Go(\'wk\')">Back to my week</button>';
  function faces(a,d){ return '<div class="h28-fc">'+a.map(function(x){ return '<span class="'+(d===undefined||x[2]?'y':'')+'">'+h28Av(x[0],x[1])+'</span>'; }).join('')+'</div>'; }
  var all=[[h28Nm(),'#E30613',ok]].concat(M.map(function(m){ return [m.n,m.col,day!==null&&k>=day&&m.me.c.indexOf(day)>=0]; }));
  if(ok) return '<div class="h28-cd h28-pr2">'+faces(all,1)+'<b class="h28-w">'+all.filter(function(x){ return x[2]; }).length+' of 4 came</b><small>'+h28Date(day,{weekday:'long',day:'numeric',month:'long'})+'</small></div>'+h28Bara('Satu squad penuh! Ambil gambar sama-sama tak tadi?','juara')+back;
  if(!h28MOpen('sq',k)) return h28Bara(k<14?'Undi dibuka pada minggu 3.':'Squad day dah lepas. Minggu ni fokus ujian semula!')+back;
  if(day!==null && day>=k){
    var n=day-k;
    return '<div class="h28-cd h28-pr2"><small>'+(n?'In '+n+(n===1?' day':' days'):'Today')+'</small><b class="h28-w h28-bd">'+h28Date(day,{weekday:'long'})+'<br>'+H28_SH+'</b>'+faces(all,1)+'<small>'+h28Date(day,{day:'numeric',month:'long'})+'</small></div>'+
      h28Bara(n?'Dah pilih! Tiga orang datang pun dah kira. Empat orang lagi best.':'Hari ni harinya! Semua tunggu awak di kelas.')+
      (n?back:'<button class="h28-btn" onclick="h28Do(\'c\')">Check in to class</button>')+'<button class="h28-lk" onclick="h28Vote(-1)">Change my vote</button>';
  }
  var left=H28_SD.filter(function(d){ return d>=k; });
  if(!left.length) return h28Bara('Tak sempat kali ni, tak apa. Minggu depan ujian semula!')+back;
  return '<div class="h28-cd"><div class="h28-hr"><h2>Pick a class</h2><small>Undi terbanyak menang</small></div>'+left.map(function(d){
      var w=M.filter(function(m,i){ return H28_SV[i]===d; }).map(function(m){ return [m.n,m.col]; });
      return '<button class="h28-vt" onclick="h28Vote('+d+')"><p><b>'+h28Date(d,{weekday:'long'})+'</b><small>'+h28Date(d)+', '+H28_SH+'</small></p>'+(w.length?faces(w):'')+'<em>Vote</em></button>'; }).join('')+'</div>'+
    h28Bara(day!==null?'Kelas tu dah lepas. Pilih satu lagi, squad masih boleh.':M[0].n+' dan '+M[1].n+' dah undi. Awak bila?');
}
function h28Vote(d){ var m=h28Md(); if(d<0) delete m.sq; else m.sq={v:d}; HF.save(); h28Go('ms',1); if(d>=0) h28Snd('pop'); }

/* ── on Squad, and at the end ── */
function h28MSquad(k){
  var i=Math.floor(k/7), M=H28_M[i], P=[{n:h28Nm(),col:'#E30613',me:h28My()}].concat(h28Mates()), n=0;
  var f=P.map(function(p){ var y=h28MOk(p.me.m,M.id,k); if(y) n++; return '<span class="'+(y?'y':'')+'">'+h28Av(p.n,p.col)+(y?'<u>'+h28Ic('ck')+'</u>':'')+'</span>'; }).join('');
  return '<button class="h28-cd h28-ss" onclick="h28MGo(\''+M.id+'\')"><p><i class="h28-k">Week '+(i+1)+' mission</i><b>'+M.t+'</b><small>'+n+' of 4 done</small></p><div class="h28-fc">'+f+'</div></button>';
}
function h28MEnd(me){
  var m=me.m, g=h28Gain(m), h='<div class="h28-cd"><div class="h28-hr"><h2>Missions</h2><small>'+h28MN(m,27)+' of 4</small></div>'+h28MDots(m,27)+'</div>';
  if(!m.t1 || !m.t4) return h;
  return '<div class="h28-cd"><div class="h28-hr"><h2>Your test</h2><small>Reps in 5 minutes</small></div>'+(g>0?'<div class="h28-ch"><b class="h28-w h28-gn">+'+g+'%</b><span>'+(m.t4.r-m.t1.r)+' more reps<br>than week 1</span></div>':'')+h28Bars(m.t1.r,m.t4.r)+'</div>'+h;
}
