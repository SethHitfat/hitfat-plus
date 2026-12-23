/* ═══ PLAY ON TV: THE PHONE'S SIDE (24 Dec 2026) ═══
   Seth: "aku nak try apps ni kat tv". A smart TV opens app.hitfat.io/play
   (tvpage.html) and shows a QR code and a six-letter code; a phone that is
   signed in scans one or types the other. From then on the player on the
   phone runs as it always has (the clock, the coach's voice, the rests, the
   log), and the TV shows the same moment big: the clip, the move, the time,
   what is next. The TV can pause and skip; only the phone can start, because
   a phone lets a page speak only after a tap on it.
   The code pairs once: the phone sends a long secret, both keep it, and all
   that follows goes on a line only those two know. No table, no login on the
   TV, nothing kept on the server. What is sent: the workout on the screen
   and a first name. Testers only while it is tried (tvCan). ES5. */
var TV_ADDR='app.hitfat.io/play';
var tv={link:null, pair:null, on:0, st:'', msg:'', key:'', at:0, l:0, n:0, open:false, lock:null, t:null};
function tvCan(){ return typeof ramTester==='function' && ramTester(); }
function tvKey(){ try{ var k=localStorage.getItem('hf_tv')||''; return /^[a-z0-9]{32}$/.test(k)?k:''; }catch(e){ return ''; } }
function tvLive(){ return !!(tv.link && tv.link.up && Date.now()-tv.on<50000); }

/* ── pairing ── */
function tvPair(code){
  code=tvCode(code);
  if(!code){ tv.msg='The code on the TV has 6 letters and numbers.'; return tvPaint(); }
  tvPairStop();
  var k=tvRand(32,'abcdefghijklmnopqrstuvwxyz234567'), n=0, me=String((HF.data.prefs&&HF.data.prefs.name)||'').trim().split(/\s+/)[0].slice(0,20);
  tv.st='pairing'; tv.msg='';
  tv.pair=tvLink(SUPA_URL,SUPA_KEY,'hftv-'+code,function(ev,p){
    if(ev!=='ok' || p.k!==k) return;
    tvPairStop();
    try{ localStorage.setItem('hf_tv',k); }catch(e){}
    tvDrop(); tvJoin(); tv.on=Date.now(); tv.st=''; tvPaint(); toast('Connected to your TV 📺');
  });
  tv.pair.t=setInterval(function(){
    if(!tv.pair) return;
    if(++n>12){ tvPairStop(); tv.st=''; tv.msg='No TV answered. Check the code, and that the TV still shows it.'; return tvPaint(); }
    tv.pair.send('pair',{k:k,n:me});
  },900);
  tvPaint();
}
function tvPairStop(){ if(tv.pair){ clearInterval(tv.pair.t); tv.pair.close(); tv.pair=null; } }

/* ── the line ── */
function tvJoin(){
  var k=tvKey(); if(!k || !tvCan()) return;
  if(!tv.link) tv.link=tvLink(SUPA_URL,SUPA_KEY,'hftv-'+k,tvHear,function(up){ tv.key=''; if(up) tv.link.send('ask',{}); tvPaint(); });
  else if(tv.link.up) tv.link.send('ask',{});
  if(!tv.t) tv.t=setInterval(tvBeat,400);
}
function tvDrop(){ if(tv.link){ tv.link.close(); tv.link=null; } if(tv.t){ clearInterval(tv.t); tv.t=null; } tv.on=0; tv.key=''; tvLock(false); }
function tvHear(ev,p){
  var was=tvLive();
  if(ev==='bye'){ try{ localStorage.removeItem('hf_tv'); }catch(e){} tvDrop(); tvPaint(); toast('TV disconnected'); return; }
  tv.on=Date.now();
  if(ev==='here'){ if(p.want) tv.key=''; }
  else if(ev==='c') tvCmd(String(p.a||''));
  if(!was) tvPaint();
}
function tvOff(){ if(tv.link) tv.link.send('bye',{}); try{ localStorage.removeItem('hf_tv'); }catch(e){} setTimeout(function(){ tvDrop(); tvPaint(); },250); }
/* the TV's own remote */
function tvCmd(a){
  if(!pl || pl.finished || !pl.started || document.hidden) return;
  var P=$('play'), why=$('pl-why');
  if(P.classList.contains('counting') || (why && why.classList.contains('on'))) return;
  if(P.classList.contains('briefing')){ if(a!=='prev') rcBriefEnd(); }
  else if(pl.resting){ if(a!=='prev') plSkipRest(); }
  else if(a==='toggle') plToggle();
  else if(a==='next') plNext();
  else if(a==='prev') plPrev();
  tvBeat();
}

/* ── what the TV shows ── */
function tvTxt(id){ var e=$(id); return e?String(e.textContent||'').trim():''; }
function tvClip(v){ var i; for(i=0;pl&&i<pl.exs.length;i++) if(pl.exs[i].v===v) return [String(v),String(pl.exs[i].h||'')]; return null; }
function tvSnap(){
  var s={m:'idle',co:rcC()}, P, ex, n, nx, x;
  if(!pl) return s;
  P=$('play'); ex=pl.exs[pl.i]; n=plNextIndex(); nx=n?pl.exs[n.i]:null;
  s.t=(pl.meta&&pl.meta.name)||ex.n;
  if(pl.finished){ s.m='done'; s.min=tvTxt('pl-dn-min'); s.mv=pl.exs.length; s.kc=plKcal(); return s; }
  s.c=tvClip(pl.clip);
  if(!pl.started){ s.m='ready'; s.sub=tvTxt('pl-rdm'); s.n=ex.n; return s; }
  if(P.classList.contains('briefing') && rc.B){
    x=rc.B.lines[rc.i]||{}; s.m='brief'; s.h=rc.B.title; s.say=x.t||''; s.on=typeof x.m==='number'?x.m:-1;
    s.L=rc.B.moves.map(function(e){ return [e.n,(e.rn>1?e.rn+' × ':'')+e.dur+' s']; }); return s;
  }
  if(P.classList.contains('counting')){ s.m='count'; s.n=ex.n; s.cd=tvTxt('pl-cdn'); return s; }
  s.tot=plTotalLeft(); s.sg=tvSegs();
  if(pl.resting && pl.rest){
    x=pl.exs[pl.rest.n.i]; s.m='rest'; s.l=pl.rest.left; s.len=pl.rest.total; s.run=1; s.n=x.n; s.sub=tvTxt('pl-restmeta'); s.say=rcOn()?rcRestLine():plCue(x); return s;
  }
  s.m='work'; s.l=pl.left; s.len=pl.len; s.run=pl.running?1:0; s.wait=pl.waiting?1:0; s.n=ex.n; s.ph=tvTxt('pl-ph'); s.sub=tvTxt('pl-mv');
  s.say=rcOn()?(rc.say||''):plCue(ex); s.nx=nx?nx.n:''; if(nx && nx.v) s.nc=[String(nx.v),String(nx.h||'')];
  return s;
}
/* one bar a block, as on the phone: [how long, how much of it is done] */
function tvSegs(){
  var B=[], i, e;
  for(i=0;i<pl.exs.length;i++){ e=pl.exs[i]; if(!B.length||B[B.length-1].b!==e.rb) B.push({b:e.rb,n:0,d:0}); B[B.length-1].n++; if(i<pl.i) B[B.length-1].d++; }
  return B.slice(0,12).map(function(b){ return [b.n,Math.round(b.d/b.n*100)]; });
}
/* Sent when something changes, not every second: the TV counts by itself and
   is put right when it drifts. Every message is paid for on the server's plan. */
function tvBeat(){
  if(!tv.link || !tv.link.up) return;
  var s, now=Date.now(), k, drift;
  try{ s=tvSnap(); }catch(e){ return; }
  if(document.hidden) s.hid=1;
  k=JSON.stringify([s.m,s.t,s.n,s.c,s.nc,s.ph,s.sub,s.say,s.on,s.h,s.cd,s.run,s.wait,s.len,s.sg,s.hid,s.co,s.min]);
  drift=typeof s.l==='number' ? Math.abs((s.run?tv.l-(now-tv.at)/1000:tv.l)-s.l)>1.6 : false;
  if(k===tv.key && !drift && now-tv.at<(pl?10000:3e7)) return tvKeep(now);
  if(tv.link.send('s',s)){ tv.key=k; tv.at=now; tv.l=s.l||0; }
  tvKeep(now);
}
function tvKeep(now){
  if((pl||tv.open) && now-tv.n>20000){ tv.n=now; tv.link.send('ask',{}); }
  var live=tvLive(); tvLock(!!pl && live && !document.hidden);
  if(live!==tv.was){ tv.was=live; tvPaint(); if(pl && !pl.started) plSkin('ready'); }
}
/* nobody touches the phone while the TV is on, and a phone that sleeps pauses the workout */
function tvLock(on){
  if(on===!!tv.lock) return;
  if(!on){ var l=tv.lock; tv.lock=null; try{ if(l && l.release) l.release(); }catch(e){} return; }
  tv.lock={};
  try{ navigator.wakeLock.request('screen').then(function(l){ if(!tv.lock) return l.release(); tv.lock=l; l.addEventListener('release',function(){ if(tv.lock===l) tv.lock=null; }); }).catch(function(){}); }catch(e){}
}

/* ── the sheet ── */
function tvOpen(){ if(!tvCan()) return; tv.open=true; tv.msg=''; tvJoin(); tvPaint(); }
function tvClose(){ tv.open=false; tvPairStop(); tv.st=''; tvPaint(); }
function tvGo(){ var i=$('tv-in'); tvPair(i?i.value:''); }
function tvPaint(){
  var b=$('pl-rdtv'), P=$('play'), live=tvLive(), o=$('tvm'), h, typed=$('tv-in');
  if(b) b.innerHTML=(typeof ruI==='function'?ruI('tv'):'')+(live?'Playing on your TV':'Play on TV');
  if(P){ P.classList.toggle('tvlive',live); if(live && pl) plWake(); }
  if(!o){ if(!tv.open || !document.body || !document.body.appendChild) return; o=document.createElement('div'); o.id='tvm'; o.onclick=function(e){ if(e.target===o) tvClose(); }; document.body.appendChild(o); }
  o.className=tv.open?'on':'';
  if(!tv.open){ o.innerHTML=''; return; }
  typed=typed?typed.value:'';
  if(live) h='<b class="tv-t">Connected to your TV</b><p>'+(pl?'Press Start here. The workout plays on the TV, and this phone is the remote.':'Open a workout and press Start. It plays on the TV.')+'</p>'+
      '<p class="tv-s">Keep HITFAT+ open on this phone. The coach\'s voice and the music come from here.</p>'+
      '<button class="tv-go" onclick="tvClose()">'+(pl?'Back to the workout':'Done')+'</button><button class="tv-x" onclick="tvOff()">Disconnect TV</button>';
  else if(tv.st==='pairing') h='<b class="tv-t">Looking for your TV</b><div class="rk-spin tv-sp"></div><button class="tv-x" onclick="tvClose()">Cancel</button>';
  else h='<b class="tv-t">Play on TV</b><ol><li><span>Open the browser on your TV and go to <b>'+TV_ADDR+'</b></span></li><li><span>Type the code the TV shows</span></li></ol>'+
      '<input id="tv-in" type="text" inputmode="text" maxlength="8" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="ABC 234" aria-label="Code on the TV" value="'+hesc(typed)+'" onkeydown="if(event.key===\'Enter\')tvGo()">'+
      (tv.msg?'<p class="tv-e" role="alert">'+hesc(tv.msg)+'</p>':'')+
      '<button class="tv-go" onclick="tvGo()">Connect</button>'+(tvKey()?'<p class="tv-s">Used this TV before? Open the same page on it and it connects by itself.</p>':'')+
      '<button class="tv-x" onclick="tvClose()">Close</button>';
  o.innerHTML='<div role="dialog" aria-label="Play on TV"><div class="lx-grab"></div>'+h+'</div>';
}
/* the player's first screen (rcPl 'ready') */
function tvReady(){ if(tvCan()){ if(tvKey()) tvJoin(); tvPaint(); } }

/* ── the QR: app.hitfat.io/?tv=ABC234, kept through the sign-in like ?beli= (store.js) ── */
function tvParam(){
  try{
    var c=tvCode(new URLSearchParams(location.search).get('tv')); if(!c) return;
    localStorage.setItem('hf_tvc',c+'.'+Date.now()); localStorage.setItem('hf_buy','tv');
    history.replaceState(null,'',location.pathname+location.hash);
  }catch(e){}
}
function tvFromQR(){
  var v=''; try{ v=localStorage.getItem('hf_tvc')||''; localStorage.removeItem('hf_tvc'); }catch(e){}
  if(!tvCan()) return;
  openRam('hari'); tv.open=true; tvPaint();
  if(Date.now()-(+v.split('.')[1]||0)<9e5) tvPair(v.split('.')[0]);
}
if(typeof document!=='undefined' && document.addEventListener) document.addEventListener('visibilitychange',function(){
  if(!tv.link) return;
  if(!document.hidden) tv.link.fresh();
  tvBeat();
});
