/* ═══════════════ THE COACH IN YOUR EAR (18 Oct 2026) ═══════════════
   Seth: "aku nak biar ada music … dengan command voice. Ready, 3, 2, 1, go.
   Okay, squat … nak habis 5, 4, 3, 2, 1, rest. Macam coach tengah bercakap."

   Voice: short clips made once with an AI voice (Higgsfield / ElevenLabs
   preset "Marcus", Seth's pick on 18 Oct; not anyone's cloned voice), one per
   cue and one per exercise name, under /sfx/coach/<voice>/ and
   /sfx/coach/<voice>/n/<slug>. Each clip is compressed and brought up loud
   (_projek/workout_music/punch.swift) so the coach cuts through the music.
   A name without a clip is read by the phone's own voice instead.
   Music (27 Dec 2026, "aku nak music yang rancak"): two 138 bpm songs made for
   HITFAT with Suno, cut to 48-bar loops that join on the beat. They take turns:
   the song changes at a rest, and the next workout opens with the other one.

   Both are fetched only when a workout opens, mixed in Web Audio, and the
   music dips under the coach. With our music on, the phone plays it like a
   music app (the silent switch doesn't mute it); with it off, the coach
   mixes over the member's own Spotify. */
const CO_VOICE='v2';
const CO_TRACKS={surge:{n:'Surge',u:'/sfx/music/surge.m4a',loop:83.478261},
                 charge:{n:'Charge',u:'/sfx/music/charge.m4a',loop:83.478261}};
const CO_LIST=Object.keys(CO_TRACKS), CO_TURN=150;     /* seconds of one song before the next rest changes it */
const CO_CUES=['ready','c5','c4','c3','c2','c1','go','rest','rest1','rest2','rest3','next','first',
  'half1','half2','half3','ten1','ten2','last','round','lastround','done'];
const CO_SAY={'Step Up Box or Chair':'Step Ups','SLDL':'Single Leg Deadlift','RDL':'Romanian Deadlift','IC Warm':'Warm Up',
  '90/90 Hip Switch':'Ninety Ninety Hip Switch','Childs Pose':"Child's Pose",'Kettlebell Bend Over Row':'Kettlebell Bent Over Row',
  'Tricep Dip Chair':'Chair Tricep Dips','Sprint On Spot':'Sprint On The Spot'};
let co={buf:{}, q:[], src:null, vEnd:0, mSrc:null, mGain:null, vGain:null, mAt:0, mOff:0, mKey:null, n:0, tr:0, mSg:null, mT:0, mSum:0};

/* a workout under way: moving or resting, not paused, not finished */
function coLive(){ return !!(pl && pl.started && !pl.finished && (pl.running || pl.resting)); }
function coPrefs(){ const p=(HF.data&&HF.data.prefs)||{}; return {voice:p.coachVoice!==false, music:p.music==='off'?'off':'on'}; }
function coTrack(){ return coPrefs().music==='off'?null:CO_TRACKS[CO_LIST[co.tr%CO_LIST.length]]; }
function coSet(k,v){
  HF.data.prefs=HF.data.prefs||{}; HF.data.prefs[k]=v; HF.save();
  if(k==='music'){ coMusicStop(); co.mOff=0; if(coLive()) coMusicPlay(); else if(coTrackUrl()) coLoad(coTrackUrl()); }
  if(k==='coachVoice' && !v) coHush();
  coSession(); coPanelPaint(); coReadyLine();
}
/* the name as it is shown → the clip it is kept under */
function coNorm(n){ return String(n||'').replace(/\(.*?\)/g,'').replace(/\s+\d+$/,'').replace(/\s+/g,' ').trim(); }
function coSlug(n){ return coNorm(n).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }
function coSpoken(n){ const k=coNorm(n); return CO_SAY[k]||k.replace(/\bALT\b/g,'Alternating'); }
function coCueUrl(k){ return '/sfx/coach/'+CO_VOICE+'/'+k+'.m4a'; }
function coNameUrl(n){ return '/sfx/coach/'+CO_VOICE+'/n/'+coSlug(n)+'.m4a'; }

/* fetched once, kept decoded; null while on its way, false when missing */
function coLoad(u){
  const ac=typeof hfAC==='function'?hfAC():null;
  if(!ac || co.buf[u]!==undefined || typeof fetch!=='function') return;
  co.buf[u]=null;
  fetch(u).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); })
    .then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no)))
    .then(b=>{ co.buf[u]=b; if(u===coTrackUrl() && coLive() && !co.mSrc) coMusicPlay(); },()=>{ co.buf[u]=false; });
}
function coTrackUrl(){ const t=coTrack(); return t?t.u:null; }
function coNextUrl(){ return CO_TRACKS[CO_LIST[(co.tr+1)%CO_LIST.length]].u; }
/* when a workout opens: every cue, this workout's names, the chosen track */
function coPrep(exs){
  const p=coPrefs(); co.tr=(co.tr+1)%CO_LIST.length; co.mSum=0;
  if(p.voice && !(typeof rcHushed==='function' && rcHushed())){ CO_CUES.forEach(k=>coLoad(coCueUrl(k))); (exs||[]).forEach(e=>coLoad(coNameUrl(e.n))); }
  if(coTrackUrl()) coLoad(coTrackUrl());
}
/* iPhone: our music plays like a music app; the coach alone mixes with the member's own */
function coSession(on){
  try{
    if(typeof navigator==='undefined' || !navigator.audioSession) return;
    const live=on!==undefined?on:!!(pl && !pl.finished);
    navigator.audioSession.type=(live && coTrackUrl())?'playback':'ambient';
  }catch(e){}
}
function coAC(){
  const ac=typeof hfAC==='function'?hfAC():null; if(!ac) return null;
  if(ac.state!=='running' && ac.resume){ try{ ac.resume(); }catch(e){} }
  if(!co.vGain){ co.vGain=ac.createGain(); co.vGain.gain.value=1; co.vGain.connect(ac.destination);
                 co.mGain=ac.createGain(); co.mGain.gain.value=0; co.mGain.connect(ac.destination);
                 /* the equalizer listens to both, music and coach */
                 try{ co.an=ac.createAnalyser(); co.an.fftSize=64; co.an.smoothingTimeConstant=.72; co.fd=new Uint8Array(co.an.frequencyBinCount);
                   const z=ac.createGain(); z.gain.value=0; co.mGain.connect(co.an); co.vGain.connect(co.an); co.an.connect(z); z.connect(ac.destination); }catch(e){ co.an=null; } }
  return ac;
}

/* ── the voice: a queue, so "Next up" and the name follow each other ── */
function coSay(keys,cut){
  if(!coPrefs().voice) return;
  if(typeof rcSay==='function' && rcSay(keys,cut)) return;     /* a woman's Ramadhan coach is not Marcus */
  if(cut) coHush();
  co.q=co.q.concat(keys.filter(Boolean));
  if(!co.src && !co.speaking) coNext();
}
function coHush(){
  co.q=[];
  if(co.src){ try{ co.src.onended=null; co.src.stop(); }catch(e){} co.src=null; }
  try{ if(co.speaking && window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
  co.speaking=false; coDuck(false);
}
/* a cue is 'c3' or 'go'; a name is {n:'Squat Jump'} */
function coNext(){
  const ac=coAC(); const k=co.q.shift();
  if(k===undefined){ coDuck(false); return; }
  if(!ac){ co.q=[]; return; }
  const u=typeof k==='string'?coCueUrl(k):coNameUrl(k.n), b=co.buf[u];
  if(b){
    const s=ac.createBufferSource(); s.buffer=b; s.connect(co.vGain);
    s.onended=()=>{ if(co.src===s){ co.src=null; coNext(); } };
    co.src=s; coDuck(true); s.start();
    return;
  }
  /* no clip yet: a name goes to the phone's own voice; a cue still loading is skipped */
  if(typeof k!=='string' && coSpeak(coSpoken(k.n))) return;
  coNext();
}
function coSpeak(t){
  try{
    if(typeof window==='undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance==='undefined') return false;
    const u=new SpeechSynthesisUtterance(t); u.lang='en-US'; u.rate=1.05;
    u.onend=u.onerror=()=>{ co.speaking=false; coNext(); };
    co.speaking=true; coDuck(true); speechSynthesis.speak(u);
    return true;
  }catch(e){ co.speaking=false; return false; }
}

/* ── the music: a seamless loop that dips under the coach and in the rest ── */
function coLevel(){ return (pl && pl.resting)?0.32:0.5; }
function coDuck(on){
  const ac=typeof hfAC==='function'?hfAC():null; if(!ac || !co.mGain || !co.mSrc) return;
  const t=ac.currentTime, g=co.mGain.gain, v=coLevel()*(on?0.3:1);
  try{ g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(v,t+(on?0.08:0.45)); }catch(e){ g.value=v; }
}
function coMusicPlay(){
  const u=coTrackUrl(); if(!u) return;
  const ac=coAC(), b=co.buf[u];
  if(!ac) return;
  if(!b){ coLoad(u); return; }
  if(co.mSrc && co.mKey===u) return;
  coMusicStop();
  const tr=coTrack(), s=ac.createBufferSource(), sg=ac.createGain(), t=ac.currentTime;
  s.buffer=b; s.loop=true;
  /* each file carries half a second of the loop on both sides, so wherever a phone's
     decoder puts its start the join lands on the same music */
  const L=tr.loop, h=0.25; s.loopStart=h; s.loopEnd=h+L;
  /* each song fades in on its own gain, so one can leave while the next arrives */
  s.connect(sg); sg.connect(co.mGain); sg.gain.setValueAtTime(0,t); sg.gain.linearRampToValueAtTime(1,t+0.6);
  co.mGain.gain.cancelScheduledValues(t);
  co.mGain.gain.setValueAtTime(coLevel()*(co.src||co.speaking?0.3:1),t);
  const off=co.mKey===u?(co.mOff%L):0;
  s.start(0,h+off); co.mSrc=s; co.mSg=sg; co.mKey=u; co.mAt=ac.currentTime-off; co.mT=ac.currentTime;
  coEq(true); coLoad(coNextUrl());
}
/* how long this song has been on, and the change to the other one */
function coPlayed(){ const ac=typeof hfAC==='function'?hfAC():null; return co.mSum+(co.mSrc&&ac?ac.currentTime-co.mT:0); }
function coMusicNext(){
  const ac=typeof hfAC==='function'?hfAC():null, s=co.mSrc, g=co.mSg;
  if(s && !co.buf[coNextUrl()]){ coLoad(coNextUrl()); return false; }     /* not here yet: the song goes on */
  if(s && ac){ const t=ac.currentTime; try{ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(1,t); g.gain.linearRampToValueAtTime(0,t+0.8); s.stop(t+0.9); }catch(e){} co.mSrc=null; }
  co.tr=(co.tr+1)%CO_LIST.length; co.mOff=0; co.mSum=0;
  if(coLive()) coMusicPlay();
  return true;
}
function coSkipSong(){ coMusicNext(); coPanelPaint(); coReadyLine(); }
/* ── the equalizer on the sound button: four bars that move with the music and the coach ── */
const CO_EQ_BINS=[1,3,6,11];
function coEq(on){
  const b=$('pl-sndb'); if(b && b.classList) b.classList.toggle('eq',!!on);
  if(!on){ if(co.raf && typeof cancelAnimationFrame==='function') cancelAnimationFrame(co.raf); co.raf=0; return; }
  if(!co.raf && typeof requestAnimationFrame==='function') co.raf=requestAnimationFrame(coEqTick);
}
function coEqTick(){
  co.raf=0;
  if(!co.mSrc || !pl) return coEq(false);
  const bars=document.querySelectorAll('#pl-sndb .pl-eq i');
  if(co.an && bars.length){
    co.an.getByteFrequencyData(co.fd);
    for(let i=0;i<bars.length;i++){ const v=co.fd[CO_EQ_BINS[i]]||0; bars[i].style.transform='scaleY('+(0.18+0.82*Math.pow(v/255,1.4)).toFixed(3)+')'; }
  }
  co.raf=requestAnimationFrame(coEqTick);
}
function coMusicStop(){
  const ac=typeof hfAC==='function'?hfAC():null;
  coEq(false);
  if(!co.mSrc) return;
  if(ac){ co.mOff=ac.currentTime-co.mAt; co.mSum+=ac.currentTime-co.mT; }
  try{ co.mSrc.stop(); }catch(e){}
  co.mSrc=null;
}

/* ── the moments, called from the player ── */
/* each second of a move: halfway, ten to go, then the count out */
function coWorkTick(){
  if(!pl || !coPrefs().voice) return;
  const left=pl.left, len=pl.len||left, half=Math.floor(len/2);
  if(left>=1 && left<=5) coSay(['c'+left],true);
  else if(len>=30 && left===half && half>10) coSay([['half1','half2','half3'][(co.n++)%3]]);
  else if(len>=25 && left===10) coSay([['ten1','ten2'][(co.n++)%2]]);
}
function coRestStart(n){
  if(!pl) return;
  if(co.mSrc && coPlayed()>=CO_TURN) coMusicNext();
  coDuck(false);
  const last=!(n.i+1<pl.exs.length || n.round<pl.rounds);
  const k=[(co.n++)%2?'rest1':'rest'];
  if(n.round!==pl.round) k.push(n.round===pl.rounds?'lastround':'round');
  k.push('next',{n:pl.exs[n.i].n});
  if(last) k.push('last');
  coSay(k,true);
}
function coRestTick(){
  if(!pl || !pl.rest || !coPrefs().voice) return;
  const l=pl.rest.left;
  if(l>=1 && l<=3) coSay(['c'+l],true);
  else if(l===0) coSay(['go'],true);
  else if(l===12 && pl.rest.total>=20 && !co.src) coSay([(co.n++)%2?'rest2':'rest3']);
}
function coCountdown(c){ if(c===4) coSay(['ready'],true); else if(c>0) coSay(['c'+c],true); else coSay(['go',{n:pl&&pl.exs[pl.i].n}],true); }
/* iPhone lets the phone's own voice speak later only if it first spoke inside a tap */
function coUnlock(){
  coAC();
  try{ if(coPrefs().voice && window.speechSynthesis && typeof SpeechSynthesisUtterance!=='undefined' && !co.su){ co.su=1; const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); } }catch(e){}
}
function coPause(){ coHush(); coMusicStop(); }
function coResume(){ coMusicPlay(); }
function coFinish(){ coMusicStop(); co.mOff=0; coSay(['done'],true); coSession(false); }
function coExit(){ coHush(); coMusicStop(); co.mOff=0; co.mKey=null; coSession(false); }

/* ── the controls: a speaker in the player's top bar and a line on the ready screen ── */
function coSummary(){
  const p=coPrefs();
  return (p.voice?'Coach voice on':'Coach voice off')+' · '+(coTrack()?'Music on':'No music');
}
function coReadyLine(){
  const b=$('pl-rdsnd'); if(b) b.innerHTML='<svg class="gly" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg><span>'+coSummary()+'</span>';
}
function coPanel(){
  let el=$('pl-snd');
  if(!el){
    el=document.createElement('div'); el.id='pl-snd'; el.className='pl-snd';
    el.onclick=e=>{ if(e.target===el) coPanelClose(); };
  }
  /* over the player, or over the workout's page before it starts */
  const on=$('play')&&$('play').classList.contains('on'); (on?$('play'):document.body).appendChild(el); el.classList.toggle('pg',!on);
  coPanelPaint(); el.classList.add('on');
}
function coPanelClose(){ const el=$('pl-snd'); if(el) el.classList.remove('on'); }
function coPanelPaint(){
  const el=$('pl-snd'); if(!el) return;
  const p=coPrefs();
  const chip=(on,lab,js)=>'<button class="'+(on?'on':'')+'" onclick="'+js+'">'+lab+'</button>';
  el.innerHTML='<div class="pl-sndc">'+
    '<div class="h"><b>Sound</b><button class="x" onclick="coPanelClose()" aria-label="Close">✕</button></div>'+
    '<div class="r"><span>Coach voice</span><div class="seg">'+chip(p.voice,'On','coSet(\'coachVoice\',true)')+chip(!p.voice,'Off','coSet(\'coachVoice\',false)')+'</div></div>'+
    '<div class="s">Ready, 3-2-1, go · the move\'s name · 5-4-3-2-1, rest · what\'s next</div>'+
    '<div class="r"><span>Music</span><div class="seg">'+
      chip(!!coTrack(),'On','coSet(\'music\',\'on\')')+chip(!coTrack(),'Off','coSet(\'music\',\'off\')')+'</div></div>'+
    '<div class="s">'+(coTrack()?'Now: <b>'+coTrack().n+'</b><button class="nx" onclick="coSkipSong()">Next song ›</button>':'Play your own music; the coach talks over it.')+'</div>'+
  '</div>';
}
