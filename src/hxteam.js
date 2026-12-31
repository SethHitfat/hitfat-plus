/* ═══════════════ HYROX RACE TEAM (25 Dec 2026) ═══════════════
   HYROX as a program of its own, in the way MAK2FIT is. The user agreed to
   the look on 25 Dec ("Setuju gaya ni") and asked to see it built: "try bina
   dlu, aku nk tgk mcm mana". A PREVIEW: HXT_LIVE=false, only the two tester
   accounts see it (ramTester). "Race Team" is a working name.

   The sessions are HYROX 8-Week Race Prep's own (hyrox.js, parts/hyroxdata.js)
   and a finished one is kept under the same key, so nothing is done twice.
   The coach's whiteboard is text; hxtParse turns it into stations, rests and
   rounds. What it cannot read it does not guess: every line of the board
   becomes a step to tick off, in the coach's own words.

   HF.data.prefs.hxt = {race:'2027-06-12', msg:[…]}; the level is prefs.hxLevel.
   HF.data.sessions[key].sp = [[station key, seconds], …] */
var HXT_LIVE=false, HXT_ID='hx8', HXT_WEEKS=8;
/* (30 Dec 2026) the same screens and player carry a second race, REDLINE
   (redline.js). hxtK is the one that is open: its days, words and look. */
var HXT_KINDS={hx:{id:HXT_ID,cls:'',dir:'hxt',name:'Race Team',short:'HYROX',live:function(){ return HXT_LIVE; },
  d:function(){ var p=HF.data.prefs; return p.hxt && typeof p.hxt==='object' ? p.hxt : (p.hxt={}); },
  weeks:function(){ return hxWeeks(hxtDef()); },lvN:function(){ var l=hxLevel(); return l==='OPEN'?'Open':l==='PRO'?'Pro':l; },
  race0:function(){ return ramAdd(hxtNow(),39); },sync:function(){ hxSync(hxtDef()); },
  tabs:[['today','Today'],['plan','Plan'],['team','Team']],raceCue:'Mulakan lebih perlahan daripada yang anda rasa perlu. Simpan tenaga untuk wall ball.'}};
var hxtK=HXT_KINDS.hx;
function hxtAs(k,fn){ var o=hxtK; hxtK=HXT_KINDS[k]; try{ return fn(); } finally{ hxtK=o; } }
function hxtWeeks(){ return hxtK.weeks(); }
function hxtDoneN(){ var n=0; hxtWeeks().forEach(function(w,i){ w.days.forEach(function(d,j){ if(HF.isDone(hxKey(hxtK.id,i,j))) n++; }); }); return n; }
function hxtOn(){ return hxtK.live() || (typeof ramTester==='function' && ramTester()); }

/* ── the stations: what the board calls them, the picture, HITFAT's own clip and what the coach says ── */
var HXT_ST=[
  ['ski',/\bski\b/i,'SkiErg','ski','1183284106',['Tarik menggunakan badan, bukan tangan sahaja.','Lutut lembut, rentak yang sama.']],
  ['push',/sled (push|sprint)/i,'Sled Push','sled','1183284247',['Pinggul rendah, langkah pendek.','Jangan berhenti. Sukar untuk bergerak semula.']],
  ['pull',/sled pull/i,'Sled Pull','pull','1185408273',['Duduk rendah, tarik guna berat badan.','Jaga tali, jangan sampai terpijak.']],
  ['bbj',/burpee broad/i,'Burpee Broad Jump','turf','1185408651',['Lompat mengikut kemampuan, bukan sejauh mungkin.','Rentak perlahan yang tak berhenti.']],
  ['farmer',/farmer|loaded carry/i,'Farmer Carry','kb','1185408630',['Bahu ke bawah, pandang depan.','Langkah kecil dan laju.']],
  ['bag',/sandbag/i,'Sandbag Lunges','bag','1185408627',['Lutut belakang sentuh lantai.','Dada tegak, nafas setiap langkah.']],
  ['wall',/wall ball/i,'Wall Balls','ball','1185408619',['Tarik nafas di bawah, hembus semasa membaling.','Rehat sebelum terpaksa rehat.']],
  ['trx',/\b(ring|trx)\b/i,'Ring / TRX Row','turf','',['Badan lurus seperti papan.','Tarik dada ke tangan.']],
  ['rdl',/romanian|rdl/i,'Romanian Deadlift','db','1187991614',['Tolak pinggul ke belakang.','Belakang rata sepanjang masa.']],
  ['bdl',/deadlift/i,'KB Deadlift','kb','1187589190',['Dada tegak, tolak lantai dengan kaki.','Belakang rata, perut ketat.']],
  ['kbs',/\bkbs\b|swing/i,'KB Swing','kb','1218622531',['Kuasa dari pinggul, bukan bahu.','Kemam punggung di atas.']],
  ['head',/headcutter/i,'Headcutter','kb','',['Siku dekat badan.','Gerak lancar, jangan hentak.']],
  ['split',/split squat/i,'Split Squat','db','1183237106',['Turun lurus ke bawah.','Berat di tumit kaki depan.']],
  ['lunge',/lunge/i,'Lunge','db','1183237086',['Langkah panjang, dada tegak.','Lutut belakang hampir sentuh lantai.']],
  ['thr',/thruster/i,'DB Thruster','db','1187991590',['Squat dalam, terus tolak ke atas.','Nafas di atas.']],
  ['snatch',/snatch/i,'Alt DB Snatch','db','',['Satu tarikan, lantai ke atas kepala.','Tukar tangan di bawah.']],
  ['clean',/hang clean/i,'DB Hang Clean','db','',['Lompat kecil, tangkap di bahu.','Siku laju ke depan.']],
  ['ppress',/push press/i,'DB Push Press','db','',['Lutut lentur sedikit, tolak dengan kaki.','Perut ketat di atas.']],
  ['spress',/shoulder press/i,'DB Shoulder Press','db','1218622538',['Rusuk ke bawah, jangan lentik pinggang.','Tolak lurus ke atas.']],
  ['bench',/bench press/i,'Bench Press','db','1188118455',['Kaki rapat ke lantai.','Turun perlahan, tolak kuat.']],
  ['devil',/devil/i,'Devils Press','db','',['Dada ke lantai, terus ke atas kepala.','Guna pinggul untuk angkat.']],
  ['curl',/curl/i,'DB Curl','db','1187206228',['Siku tetap di sisi.','Turun perlahan.']],
  ['goblet',/goblet squat/i,'Goblet Squat','kb','1187589194',['Siku di dalam lutut.','Turun dalam, tolak lantai.']],
  ['air',/air squat/i,'Air Squats','turf','1183237084',['Dada tegak, turun dalam.','Rentak yang sama.']],
  ['squat',/squat/i,'Front Squat','db','',['Dada tegak, siku di dalam lutut.','Turun dalam, tolak lantai.']],
  ['chin',/chin up/i,'Chin Ups','turf','',['Tarik dada ke palang.','Turun sampai tangan lurus.']],
  ['wwalk',/wall walk/i,'Wall Walks','turf','',['Perut ketat, langkah kecil.','Jangan lentik pinggang.']],
  ['kpush',/knee.*push up/i,'Push Ups','turf','1183277738',['Lutut di lantai, badan lurus.','Turunkan dada perlahan.']],
  ['pushup',/push up/i,'Push Ups','turf','1183253182',['Badan lurus seperti papan.','Pecahkan set awal, jangan sampai gagal.']],
  ['box',/box (step|jump)/i,'Burpee Box','turf','',['Pijak penuh atas kotak.','Turun satu kaki, jaga lutut.']],
  ['brow',/burpee over row/i,'Burpee Over Rower','row','',['Lompat rendah, jimat tenaga.','Terus sambung.']],
  ['burpee',/burpee/i,'Burpees','turf','1183253168',['Rentak yang sama dari mula.','Hembus nafas semasa berdiri.']],
  ['plank',/plank/i,'Plank','turf','1183253120',['Punggung ketat, pinggang rata.','Nafas macam biasa.']],
  ['dbug',/dead bug/i,'Dead Bug','turf','',['Pinggang rapat ke lantai.','Gerak perlahan.']],
  ['bike',/bike/i,'Bike','bike','',['Tolak dan tarik dengan tangan.','Cari rentak, jangan memecut di awal.']],
  ['row',/\brow\b/i,'Row','row','1183288160',['Kaki dahulu, kemudian belakang, akhirnya tangan.','Tarikan panjang, bukan laju.']],
  ['run',/\brun|stride|pickup|\d ?m (hard|max|steady|build|brisk)/i,'Run','run','',['Bahu santai, langkah pendek.','Mula perlahan, habis kuat.']],
  ['mach',/machine/i,'Machine','bike','',['Rentak yang boleh anda kekalkan.','Bahu santai.']]
];
var HXT_X={}; HXT_ST.forEach(function(x){ HXT_X[x[0]]={k:x[0],n:x[2],img:x[3],v:x[4],cue:x[5]}; });
var HXT_BOARD={k:'board',n:'',img:'room',v:'',cue:['Ikut papan putih coach.','Teknik dahulu, kelajuan kemudian.']};
function hxtStation(t){ for(var i=0;i<HXT_ST.length;i++) if(HXT_ST[i][1].test(t)) return HXT_X[HXT_ST[i][0]]; return null; }
function hxtSt(k){ return HXT_X[k]||HXT_BOARD; }
/* a program in English (Redline Prep, .en) says these in English; the Race Team stays in Malay */
function hxtSay(ms,en){ return hxtK.en?en:ms; }
/* the clip of one station: a program may have its own for it */
function hxtVid(k){ var c=hxtK.vid&&hxtK.vid[k]; return c?c[0][0]:hxtSt(k).v; }
function hxtCue(k){ return hxtK.cue&&hxtK.cue[k]||hxtSt(k).cue; }

/* ── the whiteboard, read ──
   → [{k:'rounds'|'amrap'|'every', n, rest, mins, every, mv:[{s, name, amt, load, by:[per round]}]}] */
function hxtSec(t){ var m=/(\d+):(\d\d)/.exec(t); if(m) return +m[1]*60 + +m[2]; m=/(\d+)\s*(min|sec|s\b)/i.exec(t); return m?+m[1]*(/min/i.test(m[2])?60:1):0; }
/* one line that says what to do → a move; null when it names nothing we know */
function hxtMove(line){
  var t=line.replace(/^\s*(•|\*|\d\))\s*/,'').trim(), st=hxtStation(t), load='', amt='', m; if(!st) return null;
  var name=t;
  if((m=/\(([^)]*kg[^)]*)\)/i.exec(name))){ load=m[1].trim(); name=name.replace(m[0],'').trim(); }
  name=name.replace(/\(([^)]*)\)/g,'').replace(/\s+/g,' ').trim();
  if((m=/^MAX\s+/i.exec(name))){ amt='Max'; name=name.slice(m[0].length); if((m=/×\s*(.+)$/.exec(name))){ amt='Max · '+m[1]; name=name.slice(0,m.index).trim(); } if(/^(easy )?cal /i.test(name)) amt+=' cal'; }
  else if((m=/×\s*(.+)$/.exec(name))){ amt=/^\d+$/.test(m[1])?m[1]+' reps':m[1]; name=name.slice(0,m.index).trim(); }
  else if((m=/^(\d[\d.,]*(?:[-\/]\d[\d.]*)*)\s*(km|K\b|m\b|cal\b|min\b|sec(?:ond)?s?\b)?\s*/i.exec(name)) && m[0]){
    var u=(m[2]||'').toLowerCase(); amt=m[1]+(u?' '+(u==='k'?'km':u):' reps'); name=name.slice(m[0].length).trim(); }
  else if(/^cal\s/i.test(name)) amt='cal';
  name=name.replace(/^(easy )?cal\s+/i,'').replace(/^then\s+/i,'').trim();
  /* our own name for a plain one; the coach's words when they say more ("back rack walking lunge") */
  var words=name.replace(/[^a-z ]/gi,' ').trim().split(/\s+/).length;
  var show=(!name || words<2 || {ski:1,row:1,bike:1,wall:1,push:1,pull:1,farmer:1,bag:1,bbj:1,kbs:1,brow:1}[st.k])?st.n:name.charAt(0).toUpperCase()+name.slice(1);
  if(st.k==='run' && /walk/i.test(name)) show='Run / Walk'; else if(st.k==='run') show='Run';
  if(/\brow\b/i.test(name)){ if(/run/i.test(name)) show='Run or Row'; else if(/\/ski/i.test(name)) show='Row or Ski'; else if(/machine/i.test(name)) show='Row or Machine'; }
  if(/^failure$/i.test(amt)) amt='To failure';
  return {s:st.k, name:show, amt:amt, load:load, raw:t};
}
/* a line the coach broke in two is one line again */
function hxtJoin(txt){ return String(txt||'').replace(/\n\s+(run through|race effort|or run\/walk)/g,' $1'); }
function hxtParse(txt){
  if(txt && typeof txt==='object') return txt;   /* already blocks (redline.js) */
  var L=hxtJoin(txt).split('\n').map(function(x){ return x.trim(); }), B=[], b=null, lad=null, m, i, t, bad=[];
  function nb(o){ b={k:'rounds',n:1,rest:0,mv:[]}; for(var q in o) b[q]=o[q]; B.push(b); lad=null; return b; }
  /* the boards that are a menu or a test: ticked off line by line, as written */
  if(/partition any way|benchmark|light movement/i.test(txt)) return null;
  for(i=0;i<L.length;i++){ t=L[i]; if(!t){ if(b && b.mv.length && !b.sub) b.end=1; continue; }
    if(/^(for time)( \(steady\))?:?$/i.test(t) || /simulation/i.test(t)) continue;
    /* 30 min AMRAP, "machine cals: 10-15-20…, rotate ski / bike / row": the ladder belongs to the three machines */
    if(/^machine cals/i.test(t)) continue;
    if(/^rotate /i.test(t)){ if(!b){ bad.push(t); continue; } var up=(/10-15-20[\d-]*/.exec(txt)||['10-15-20'])[0].replace(/-$/,''); ['ski','bike','row'].forEach(function(q){ b.mv.push({s:q,name:HXT_X[q].n,amt:up+'… cal',load:'',raw:t}); }); continue; }
    if(/^(\d+-){3,}etc/i.test(t)) continue;
    if(/^(every \d.*→|E2MOM)/i.test(t)){ if(!b) nb({}); b.note=t; continue; }
    if(/^\*choose/i.test(t)){ if(!b) nb({}); b.mv.push({s:'board',name:'Your Station',amt:'Pick one',load:'',raw:t}); continue; }
    if((m=/^(.+?) \+ station\(s\):$/i.exec(t))){ var rm=hxtMove(m[1]); if(!b) nb({}); b.mv.push(rm); b.sub=[]; b.mv.push({sub:1}); continue; }
    if(/^\+ /.test(t) && b && b.sub && b.sub.length){ var am=hxtMove(t.slice(2)); if(!am){ bad.push(t); continue; } b.sub[b.sub.length-1].push(am); continue; }
    if(/^\(.*\)$/.test(t)){ var w=/kg/i.test(t)?t.slice(1,-1):''; if(w && b) b.mv.forEach(function(x){ if(!x.load && x.s!=='farmer') x.load=w; }); continue; }
    if((m=/^(\d+)(?::00)?-(\d+)(?::00)? min AMRAP/i.exec(t)) || (m=/^(\d+):00-(\d+):00 AMRAP/i.exec(t))){ nb({k:'amrap',mins:+m[2]-m[1]}); continue; }
    if((m=/^(\d+) × (\d+) min AMRAP/i.exec(t))){ nb({k:'amrap',n:+m[1],mins:+m[2]}); continue; }
    if((m=/^(\d+) min AMRAP/i.exec(t))){ nb({k:'amrap',mins:+m[1]}); continue; }
    if((m=/^(\d+:\d\d) on \/ (\d+:\d\d) off/i.exec(t))){ if(b) b.rest=hxtSec(m[2]); continue; }
    if((m=/^every (\d+:\d\d) × (\d+)/i.exec(t))){ nb({k:'every',every:hxtSec(m[1]),n:+m[2]}); continue; }
    if((m=/^(?:then |into |for time: )?(\d+)\s*(?:×|rft|rounds?)(?: \(steady\))?:?$/i.exec(t))){ nb({n:+m[1]}); continue; }
    if(/^rest|rest( after.*| between.*|$)/i.test(t)){ if(b && !/remain/i.test(t)) b.rest=hxtSec(t)||-1; continue; }
    if(/^\d+ mins? easy between/i.test(t)){ if(b) b.rest=hxtSec(t); continue; }
    /* "R1: 400m ski": what the round's *movement is */
    if((m=/^(?:R|Rounds? )(\d)(?:-(\d))?: (.+)$/i.exec(t))){ if(!b){ bad.push(t); continue; }
      if(m[2]){ for(var r=+m[1];r<=+m[2];r++) b.sub[r-1]=b.sub[r-+m[1]]; continue; }
      var sm=hxtMove(m[3]); if(!sm){ bad.push(t); continue; } if(!sm.amt && b.reps) sm.amt=b.reps+' reps'; b.sub=b.sub||[]; b.sub[+m[1]-1]=[sm]; continue; }
    if(/^\*movement/i.test(t) || (m=/^(\d+) reps$/i.exec(t))){ if(!b) nb({}); if(m && /reps/i.test(t)) b.reps=+m[1]; b.sub=b.sub||[]; b.mv.push({sub:1}); m=null; continue; }
    /* a ladder: the reps of each round for the moves under it */
    if(/^\d+(-\d+)+$/.test(t)){ var l=t.split('-').map(Number); if(!b || b.end || (b.n!==1 && b.n!==l.length)) nb({n:l.length}); else b.n=l.length; lad=l; continue; }
    if((m=/^(\d+(?:-\d+)+)m (run)/i.exec(t))){ if(!b) nb({}); l=m[1].split('-'); b.mv.push({s:'run',name:'Run',amt:l[0]+' m',load:'',by:l.map(function(x){ return x+' m'; }),raw:t}); continue; }
    if(/^\*accumulate|^\*every time|^\(?increase pace|^finish with/i.test(t)){ if(/^finish with/i.test(t) && (m=/(\d+) × (.+)$/i.exec(t))) nb({n:+m[1],mv:[{s:'run',name:'Strides',amt:hxtSec(m[2])+' sec',load:'',raw:m[2]}],rest:-1}); else { if(!b) nb({}); b.note=(b.note?b.note+' ':'')+t.replace(/^\*/,''); } continue; }
    /* "5 × 400m run": the round and its one move on a line */
    if((m=/^(\d+) × (\d.+)$/.exec(t))){ var im=hxtMove(m[2]); if(im){ nb({n:+m[1]}); if(/pickup/i.test(m[2])){ im.name='Pickup'; } b.mv.push(im); continue; } }
    var mv=hxtMove(t); if(!mv){ bad.push(t); continue; }
    if(!b || b.end) nb({});
    if(/after each round/i.test(t)) mv.after=1;
    if(/^optional/i.test(t)){ mv.amt=(/([\d-]+ min)/.exec(t)||['',''])[1]; }
    if(lad && !mv.after && (!mv.amt || mv.amt==='cal')) mv.by=lad.map(function(n){ return n+(mv.amt==='cal'?' cal':' reps'); });
    b.mv.push(mv);
  }
  B=B.filter(function(x){ return x.mv.length; });
  if(!B.length || bad.length) return null;
  B.forEach(function(x){ if(x.sub) x.sub.length=x.n; });
  return B;
}
/* the board as a list to tick, for what the reader above leaves alone */
function hxtLines(txt){
  var pt=/partition/i.test(txt), ld=pt?(/\(([^)]*kg)\)/.exec(String(txt).split('\n').slice(0,2).join(' '))||['',''])[1]:'';
  return hxtJoin(txt).split('\n').map(function(x){ return x.trim(); }).filter(function(x){ return x && !/^(for time|benchmark|warm up|partition|scaled|light movement|\(|then$)/i.test(x); })
    .map(function(x){ x=x.replace(/^(\d\)|•|\*)\s*/,''); var r=/^rest \d|^\d+ min rest/i.test(x), s=r?null:hxtStation(x), pm=pt&&!r?hxtMove(x):null; if(pm && pm.amt){ if(!pm.load && /squat|kbs|swing|headcutter/i.test(x)) pm.load=ld; pm.rest=0; return pm; } return {rest:r?hxtSec(x):0, s:s?s.k:'board', name:x.charAt(0).toUpperCase()+x.slice(1), amt:'', load:'', line:1}; });
}
/* everything in order, one step a screen */
function hxtSteps(txt){
  var B=hxtParse(txt), out=[];
  if(!B){ hxtLines(txt).forEach(function(x){ out.push(x.rest?{k:'rest',sec:x.rest,b:0,r:0,n:1}:{k:'st',b:0,r:0,n:1,m:x}); }); while(out.length && out[out.length-1].k==='rest') out.pop(); return out; }
  B.forEach(function(b,bi){
    for(var r=0;r<b.n;r++){
      if(b.k==='amrap') out.push({k:'amrap',nt:b.note||'',sec:b.mins*60,b:bi,r:r,n:b.n,mv:b.mv});
      else b.mv.forEach(function(x,xi){ (x.sub?b.sub[r]||[]:[x]).forEach(function(m){ out.push({k:'st',nt:b.note||'',b:bi,r:r,n:b.n,every:b.k==='every'?b.every:0,m:{s:m.s,name:m.name,amt:m.by?m.by[r]:m.amt,load:m.load}}); }); if(b.tr && xi<b.mv.length-1) out.push({k:'rest',tr:1,sec:0,b:bi,r:r,n:b.n}); });
      if(r<b.n-1 || (bi<B.length-1 && b.n>1)){ if(b.k==='every') out.push({k:'rest',every:b.every,b:bi,r:r,n:b.n}); else if(b.rest) out.push({k:'rest',sec:b.rest>0?b.rest:0,b:bi,r:r,n:b.n}); }
    }
    if(b.gap && bi<B.length-1) out.push({k:'rest',sec:b.gap,b:bi,r:0,n:1});
  });
  return out;
}

/* ── the days: week 8 is the race week, so week 1 starts on the Monday 7 weeks before it ── */
function hxtD(){ return hxtK.d(); }
function hxtDef(){ return hxDef(HXT_ID); }
function hxtLvN(l){ if(!l) return hxtK.lvN(); return l==='OPEN'?'Open':l==='PRO'?'Pro':l; }
function hxtMon(s){ var d=ramDate(s); return ramAdd(s,-((d.getDay()+6)%7)); }
function hxtNow(){ return ramToday(); }
/* {to: days to the race, w: this week 0-7, d: weekday 0-6, pre: days until the block starts, st: its first Monday} */
function hxtAt(){
  var race=hxtD().race, t=hxtNow(), st=ramAdd(hxtMon(race),-7*(HXT_WEEKS-1)), n=ramDiff(st,t);
  return {race:race, to:ramDiff(t,race), st:st, pre:n<0?-n:0, w:Math.max(0,Math.min(HXT_WEEKS-1,Math.floor(n/7))), d:(ramDate(t).getDay()+6)%7};
}
var HXT_T={'HYROX Complete':'Race Mix','HYROX Aerobic':'Engine Base','HYROX Strength':'Race Strength','HYROX Interval':'Race Intervals','HYROX Run Interval':'Run Intervals','HYROX Engine':'Race Engine','HYROX Benchmark':'Test Day'};
var HXT_BL={Base:'Bina asas dulu. Kemas, bukan laju.',Pace:'Cari rentak yang boleh awak kekalkan.',Accelerate:'Minggu paling kuat. Tidur cukup.',Prime:'Rasa macam race. Jaga peralihan.',Race:'Minggu race. Ringan, tajam, percaya diri.'};
function hxtBl(b){ return (hxtK.bl||HXT_BL)[b]||''; }
function hxtDay(w,d){ var W=hxtWeeks(), x=W[w]&&W[w].days[d]; if(!x) return null;
  if(x.B) return {w:w,d:d,key:hxKey(hxtK.id,w,d),t:x.t,type:x.t,txt:x.B,pre:rlBoard(x.B),notes:x.notes||'',block:W[w].block,test:x.test,img:x.img};
  return {w:w,d:d,key:hxKey(HXT_ID,w,d),t:HXT_T[x.type]||x.type.replace('HYROX ',''),type:x.type,txt:x.workout,notes:x.notes||'',block:W[w].block}; }
function hxtFacts(x){
  var B=hxtParse(x.txt), S=hxtSteps(x.txt), seen={}, st=[], a='';
  S.forEach(function(s){ (s.mv||(s.m?[s.m]:[])).forEach(function(m){ var k=m.s+m.name; if(!seen[k] && m.s!=='board'){ seen[k]=1; st.push(m); } }); });
  if(B) a=B.map(function(b){ return b.k==='amrap'?(b.n>1?b.n+' × ':'')+b.mins+' min':b.n>1?b.n+' rounds':''; }).filter(Boolean).join(' + ');
  if(!a && st.length===1 && B) a=B[0].mv[0].amt;
  var pic=(st.filter(function(m){ return m.s!=='run'; })[0]||{}).s;
  return {B:B, S:S, st:st, a:a||(B?'':'At your pace'), img:x.img?x.img:x.test || x.block==='Race' && !pic?'race':pic?hxtPic(pic):st.length?'run':'room'};
}
/* the picture of one station: a program may have its own for it */
function hxtPic(k){ return hxtK.pic&&hxtK.pic[k]||hxtSt(k).img; }
function hxtImg(n){ return '/img/p/'+hxtK.dir+'/'+n+'.jpg'; }
function hxtClk(s){ s=Math.max(0,Math.round(s)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60); return (h?h+':'+('0'+m).slice(-2):m)+':'+('0'+s%60).slice(-2); }
var HXT_I={lib:'<path d="M4 4.500h4.500v15H4zM8.500 4.500H13v15H8.500zM14.500 6l3.800-1 3 13.800-3.800 1z"/>',crew:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.6-3.600 3.200-5.500 6.500-5.500s5.900 1.900 6.500 5.500M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.500 3.500 5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="M15 5l-7 7 7 7"/>',play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',pause:'<path d="M8.500 6v12M15.500 6v12"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',plus:'<path d="M12 5v14M5 12h14"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  today:'<path d="M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.300-4.100 5.900-.900z"/>',race:'<path d="M6 21V4M6 5h12l-2.500 4L18 13H6"/>',plan:'<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',team:'<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4.500 19.500l1.300-4A7.500 7.500 0 1 1 20 11.500z"/>'};
function hxtIc(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+HXT_I[k]+'</svg>'; }

/* ── the frame: a layer of its own over the app, always dark ── */
var hxtSc='today', hxtSel=null, hxtTmp=null;
function hxtEl(){ var e=$('hxt'); if(!e){ e=document.createElement('div'); e.id='hxt'; e.setAttribute('role','dialog'); document.body.appendChild(e); } return e; }
function openHxt(sc){ hxtOpenAs('hx',sc); }
function hxtOpenAs(k,sc){
  if(!hxtAs(k,hxtOn)) return;
  if(hxtRun) return;
  hxtK=HXT_KINDS[k]; hxtSel=hxtTmp=hxtRes=null; hxtEl().setAttribute('aria-label',hxtK.short+' '+hxtK.name);
  hxtEl().className=(hxtK.cls+' on').trim(); if(hxtK.en) hxtEl().setAttribute('data-noi18n',''); else hxtEl().removeAttribute('data-noi18n'); document.documentElement.classList.add('hxt-on');
  try{ document.querySelector('meta[name="theme-color"]').setAttribute('content','#0A0A0B'); }catch(e){}
  hxtGo(sc||(hxtD().race?'today':hxtK.first?hxtK.first():'join')); hxtAskBack();
}
function hxtClose(){
  hxtStop(); hxtRun=null; var e=$('hxt'); if(e){ e.className=''; e.innerHTML=''; }
  var rl=hxtK===HXT_KINDS.rl; hxtK=HXT_KINDS.hx;
  document.documentElement.classList.remove('hxt-on');
  try{ if(typeof ruPaintTheme==='function') ruPaintTheme(false); }catch(x){}
  if(typeof renderHome==='function' && $('home') && $('home').style.display!=='none') renderHome();
  if(rl && typeof rlLeft==='function') rlLeft();
}
function hxtGo(sc,a){
  hxtSc=sc; if(sc==='wk') hxtSel=a||hxtSel; if(sc==='join' && !hxtTmp) hxtTmp={race:hxtD().race||hxtK.race0()};
  if(sc!=='join') hxtTmp=null;
  hxtEl().innerHTML='<div class="hxt-pg is-'+sc+'">'+(sc==='join'?(hxtK.join||hxtJoinHTML)():hxtK.pages&&hxtK.pages[sc]?hxtK.pages[sc]():sc==='race'?rlRaceHTML():sc==='intro'?rlIntroHTML():sc==='wk'?(hxtK.wk||hxtWkHTML)():sc==='plan'?(hxtK.plan||hxtPlanHTML)():sc==='team'?hxtTeamHTML():sc==='done'?hxtDoneHTML():hxtTodayHTML())+'</div>'+(/^(today|plan|team|race)$/.test(sc)?hxtNav(sc):'');
  if(hxtK.after) hxtK.after(sc);
  if(sc==='team' && !(hxtK.pages&&hxtK.pages.team)){ var g=$('hxt').querySelector('.hxt-pg'); g.scrollTop=g.scrollHeight; }
}
function hxtNav(sc){ return '<nav class="hxt-nav n'+hxtK.tabs.length+'">'+hxtK.tabs.map(function(x){ return '<button class="'+(x[0]===sc?'on':'')+'"'+(x[0]===sc?' aria-current="page"':'')+' onclick="hxtGo(\''+x[0]+'\')">'+hxtIc(x[2]||x[0])+'<span>'+x[1]+'</span></button>'; }).join('')+'</nav>'; }
function hxtTop(t,r){ return '<header class="hxt-top"><button class="hxt-ic" aria-label="Close" onclick="hxtClose()">'+hxtIc('x')+'</button><b class="hxt-w">'+t+'</b>'+(r||'<span class="hxt-ic0"></span>')+'</header>'; }

/* 1 · join */
function hxtJoinHTML(){
  var lv=hxLevel(), r=hxtTmp.race, mem=!!hxtD().race;
  return '<div class="hxt-hero" style="background-image:url(\''+hxtImg('hero')+'\')"></div><button class="hxt-ic hxt-fl" aria-label="Close" onclick="'+(mem?"hxtGo('today')":'hxtClose()')+'">'+hxtIc('x')+'</button>'+
    '<div class="hxt-jn"><i class="hxt-k">8 weeks to HYROX</i><h1 class="hxt-w">Race<br>Team</h1><p>Satu coach. Satu team. Workout baru setiap hari sampai hari race.</p>'+
    '<div class="hxt-lv" role="group" aria-label="Level">'+HX_LEVELS.map(function(l){ return '<button aria-pressed="'+(l===lv)+'" onclick="hxtLevel(\''+l+'\')">'+hxtLvN(l)+'</button>'; }).join('')+'</div>'+
    '<label class="hxt-rd"><span>Race date</span><b>'+ramDate(r).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+'</b><input type="date" aria-label="Race date" min="'+hxtNow()+'" value="'+r+'" onchange="hxtRace(this.value)"></label>'+
    '<button class="hxt-btn" onclick="hxtJoinGo()">'+(mem?'Save':'Join the Team')+'</button><small>Perlu gym dengan alat HYROX. Baru bersenam atau ada kecederaan? Mula di Beginner dan tanya doktor dulu.</small></div>';
}
function hxtLevel(l){ if(HX_LEVELS.indexOf(l)<0) return; HF.data.prefs.hxLevel=l; HF.save(); hxtGo('join'); }
function hxtRace(v){ if(!/^\d{4}-\d\d-\d\d$/.test(v) || v<hxtNow()) return; hxtTmp={race:v}; hxtGo('join'); }
function hxtJoinGo(){ hxtD().race=hxtTmp.race; HF.save(); hxtGo('today'); }

/* 2 · today */
function hxtTodayHTML(){
  if(hxtK.today) return hxtK.today();
  if(!hxtD().race) return hxtTodayNone();
  var A=hxtAt(), W=hxtWeeks(), w=W[A.w], h, i, k;
  h=hxtTop(hxtK.name,'<button class="hxt-pill" onclick="hxtGo(\'join\')">'+hxtLvN()+'</button>');
  if(A.to<0) return h+hxtTodayNone(1);
  h+='<div class="hxt-cd"><b class="hxt-w'+(A.to>99?' s':'')+'">'+A.to+'</b><div><strong class="hxt-w">'+(A.to===1?'Day':'Days')+' to race</strong><span>'+(A.pre?'Week 1 starts '+ramNice(A.st):'Week '+(A.w+1)+' of 8 · '+hesc(w.block))+'</span></div></div>';
  h+='<div class="hxt-wks" aria-hidden="true">';
  for(i=0;i<8;i++) h+='<i><u style="width:'+(A.pre||i>A.w?0:i<A.w?100:Math.round((A.d+1)/7*100))+'%"></u></i>';
  h+='</div><div class="hxt-dys">'+'MTWTFSS'.split('').map(function(c,j){
    var dt=ramDate(ramAdd(A.st,A.w*7+j)).getDate(), x=!!w.days[j], dn=x&&HF.isDone(hxKey(hxtK.id,A.w,j)), td=!A.pre&&j===A.d;
    return '<button'+(x?' onclick="hxtOpen('+A.w+','+j+')"':' disabled')+' class="'+(dn?'dn':'')+(td?' td':'')+'" aria-label="'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][j]+' '+dt+(x?dn?', done':'':', rest')+'"><span>'+c+'</span><em>'+(dn?hxtIc('check'):x?dt:'–')+'</em></button>'; }).join('')+'</div>';
  if(A.to===0) return h+hxtCard({cls:'race',img:'race',tag:'Race day',t:'Go<br>Race',m:'Awak dah buat kerja. Sekarang nikmati.',go:''})+hxtBub(hxtK.raceCue);
  k=!A.pre && !w.days[A.d]?-1:A.pre?0:A.d;
  if(k<0){ var miss=[]; for(i=0;i<w.days.length;i++) if(!HF.isDone(hxKey(hxtK.id,A.w,i))) miss.push(i);
    h+=hxtCard({img:'room',tag:'Rest day',t:'Rest &amp;<br>Reload',m:miss.length?'Ada '+miss.length+' workout belum buat minggu ni':'Semua '+w.days.length+' workout siap. Padu.',go:miss.length?'hxtOpen('+A.w+','+miss[0]+')':''}); }
  else { var x=hxtDay(A.w,k), f=hxtFacts(x), dn=HF.isDone(x.key), s=HF.data.sessions[x.key]||{};
    h+=hxtCard({img:f.img,tag:dn?'Done':A.pre?'Day 1':'Today',tag2:dn?s.res||'':f.a,t:x.t.replace(' ','<br>'),m:f.st.slice(0,5).map(function(m){ return hxtShort(m); }).filter(function(v,q,a){ return a.indexOf(v)===q; }).join(' · '),go:'hxtOpen('+A.w+','+k+')',ok:dn}); }
  return h+hxtBub(hxtBl(w.block));
}
function hxtShort(m){ return ({ski:'Ski',push:'Sled push',pull:'Sled pull',bbj:'Broad jump',farmer:'Farmer',bag:'Sandbag',wall:'Wall balls',kbs:'Swing',bdl:'Deadlift',lunge:'Lunge',run:'Run',row:'Row',bike:'Bike'})[m.s]||hxtSt(m.s).n||m.name; }
function hxtTodayNone(past){ return '<div class="hxt-none"><h2 class="hxt-w">'+(past?'Race done':hxtK.name)+'</h2><p>'+(past?hxtSay('Tahniah. Ambil rehat, kemudian pilih race seterusnya.','Congratulations. Rest up, then pick your next race.'):hxtSay('Pilih tahap dan tarikh race anda dahulu.','Choose your level and race date first.'))+'</p><button class="hxt-btn" onclick="hxtGo(\'join\')">'+(past?'Pick next race':'Start')+'</button></div>'; }
function hxtCard(c){ return '<div class="hxt-card '+(c.cls||'')+'"'+(c.go?' onclick="'+c.go+'" role="button" tabindex="0"':'')+' style="background-image:url(\''+hxtImg(c.img)+'\')"><div class="hxt-tags"><span class="y">'+c.tag+'</span>'+(c.tag2?'<span>'+hesc(c.tag2)+'</span>':'')+'</div><div class="hxt-ct"><b class="hxt-w">'+c.t+'</b><div><span>'+hesc(c.m)+'</span>'+(c.go?'<i class="hxt-go">'+hxtIc(c.ok?'check':'play')+'</i>':'')+'</div></div></div>'; }
function hxtBub(t,cls){ return t?'<div class="hxt-bub '+(cls||'')+'"><i style="background-image:url(\'/img/p/ram/coach-m.jpg\')"></i><p><b>Coach Seth</b>'+hesc(t)+'</p></div>':''; }

/* 3 · the workout */
function hxtOpen(w,d){ var x=hxtDay(w,d); if(x) hxtGo('wk',x); }
function hxtAmt(m){ return [m.by?m.by.map(function(v){ return v.replace(/ (reps|cal|m)$/,''); }).join('-')+' '+(/(reps|cal|m)$/.exec(m.by[0])||[''])[0]:m.amt,m.load?hxtLoad(m.load):''].filter(Boolean).join(' · '); }
function hxtLoad(l){ return l.replace(/(\d)(kg)/g,'$1 $2'); }
function hxtRow(m,x){ return '<div class="hxt-rw"><i style="background-image:url(\''+hxtImg(hxtPic(m.s))+'\')"></i><div><b>'+hesc(m.name)+'</b><span>'+hesc(hxtAmt(m)||x||'')+'</span></div>'+(hxtVid(m.s)?'<em>Video</em>':'')+'</div>'; }
function hxtWkHTML(){
  var x=hxtSel, f=hxtFacts(x), s=HF.data.sessions[x.key], h='';
  h+='<div class="hxt-hero wk" style="background-image:url(\''+hxtImg(f.img)+'\')"></div><button class="hxt-ic hxt-fl" aria-label="Back" onclick="hxtGo(\'today\')">'+hxtIc('back')+'</button>';
  h+='<div class="hxt-wh"><i class="hxt-k">Week '+(x.w+1)+' · Day '+(x.d+1)+' · '+hesc(x.block)+'</i><h1 class="hxt-w">'+x.t.replace(' ','<br>')+'</h1><p>'+[f.a,hxtLvN(),'Gym'].filter(Boolean).map(hesc).join(' · ')+'</p></div>';
  if(s) h+='<div class="hxt-dn">'+hxtIc('check')+'<span>Done '+ramNice(String(s.date).slice(0,10))+'</span><b>'+hesc(s.res||'')+'</b></div>';
  if(f.B) f.B.forEach(function(b,i){
    var t=b.h?b.h:b.k==='amrap'?(b.n>1?b.n+' × ':'')+b.mins+' min AMRAP':b.k==='every'?'Every '+hxtClk(b.every)+' × '+b.n:b.n>1?b.n+' rounds':f.B.length>1?(i?'Then':'First'):'';
    h+='<section class="hxt-bk">'+(t||b.rest?'<h2><b>'+t+'</b>'+(b.rest?'<span>'+(b.rest>0?hxtClk(b.rest)+' rest':'Rest as needed')+'</span>':'')+'</h2>':'');
    b.mv.forEach(function(m){ if(!m.sub){ h+=hxtRow(m); return; } h+=(b.sub||[]).map(function(a,r){ return '<div class="hxt-sr"><u>R'+(r+1)+'</u><div>'+(a||[]).map(function(q){ return hxtRow(q); }).join('')+'</div></div>'; }).join(''); });
    if(b.note) h+='<p class="hxt-nt">'+hesc(b.note.charAt(0).toUpperCase()+b.note.slice(1))+'</p>';
    if(b.gap) h+='<p class="hxt-nt">Rest '+hxtClk(b.gap)+'</p>';
    h+='</section>'; });
  else h+='<section class="hxt-bk">'+hxtLines(x.txt).map(function(m){ return m.rest?'<p class="hxt-nt">Rest '+hxtClk(m.rest)+'</p>':hxtRow(m,'Ikut papan putih'); }).join('')+'</section>';
  h+='<details class="hxt-wb"><summary>Whiteboard</summary><pre>'+hesc(x.pre||x.txt)+'</pre></details>'+hxtBub(x.notes,'nt');
  return h+'<div class="hxt-ft"><button class="hxt-btn" onclick="hxtStart()">'+(s?'Do it again':'Start')+'</button></div>';
}

/* 4 · during the workout */
var hxtRun=null, hxtTm=null, hxtWl=null;
function hxtStart(){
  var x=hxtSel; if(!x) return;
  hxtBoot({x:x,S:hxtSteps(x.txt),i:0,t0:Date.now(),s0:Date.now(),off:0,laps:[],rd:0,rds:[],pz:0,clip:''});
}
function hxtBoot(R,at){
  var rd=R.rd; hxtRun=R; R.clip=''; R.rbh=0;
  hxtSc='run'; hxtEl().innerHTML='<div class="hxt-run"><div class="hxt-rp" id="hxt-rp"></div><div class="hxt-rv" id="hxt-rv"></div><div class="hxt-rs"></div>'+
    '<div class="hxt-rt"><button class="hxt-ic" aria-label="End workout" onclick="hxtQuit()">'+hxtIc('x')+'</button><span class="hxt-pill" id="hxt-rn"></span><button class="hxt-ic" id="hxt-pz" aria-label="Pause" onclick="hxtPause()">'+hxtIc('pause')+'</button></div>'+
    '<div class="hxt-rc"><b class="hxt-w" id="hxt-clk">0:00</b><p id="hxt-gap" hidden></p></div><div class="hxt-rb" id="hxt-rb"></div></div>';
  hxtWake(); try{ if(typeof hfAC==='function') hfAC(); }catch(e){}
  if(R.pz){ $('hxt-pz').innerHTML=hxtIc('play'); $('hxt-pz').setAttribute('aria-label','Resume'); }
  if(hxtTm) clearInterval(hxtTm); hxtTm=setInterval(hxtTick,250); hxtStep(at); hxtRd(rd);
}
function hxtRd(n){ var e=$('hxt-rd'); if(hxtRun && n && e){ hxtRun.rd=n; e.textContent=n; } }
/* the phone drops the lock whenever the app is left (to change a song), so it is asked for again on the way back */
function hxtWake(){ try{ if(!hxtWl && navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l){ if(!hxtRun || hxtWl) return l.release(); hxtWl=l; if(l.addEventListener) l.addEventListener('release',function(){ if(hxtWl===l) hxtWl=null; }); },function(){}); }catch(e){} }

/* a workout under way is kept on this phone, so an app that is closed in the middle of it loses nothing.
   Times are kept as seconds since the start. */
var HXT_KEEP=12*3600, HXT_AWAY=600;
function hxtKey(){ return 'hf_hxt_run_'+(HF.userId||''); }
function hxtKeep(fin){
  var R=hxtRun; if(!R) return; R.kp=Date.now();
  try{ localStorage.setItem(hxtKey(),JSON.stringify({k:hxtK.cls||'hx',x:R.x,i:R.i,n:R.S.length,el:hxtT(),s:(R.s0-R.t0)/1000,ev:R.ev?(R.ev-R.t0)/1000:null,laps:R.laps,rds:R.rds,rd:R.rd,pz:R.pz||fin?1:0,at:R.kp})); }catch(e){}
}
function hxtDrop(){ try{ localStorage.removeItem(hxtKey()); }catch(e){} }
function hxtKept(k){
  var o; try{ o=JSON.parse(localStorage.getItem(hxtKey())||'null'); }catch(e){} var a=o?(Date.now()-o.at)/1000:0;
  return o && o.k===k && o.x && o.x.txt && a>=0 && a<HXT_KEEP && hxtSteps(o.x.txt).length===o.n ? o : null;
}
/* gone for ten minutes or less: the clock ran on, as in a race. Longer: it waits, paused, where it was */
function hxtOn1(o){ return !o.pz && (Date.now()-o.at)/1000<=HXT_AWAY; }
function hxtResume(){
  var o=hxtKept(hxtK.cls||'hx'), n=Date.now(), on, R; if(!o || hxtRun) return; on=hxtOn1(o);
  R={x:o.x,S:hxtSteps(o.x.txt),i:o.i,t0:n-o.el*1000-(on?n-o.at:0),laps:o.laps||[],rds:o.rds||[],rd:o.rd||0,pz:on?0:n};
  R.s0=R.t0+o.s*1000; if(o.ev!==null) R.ev=R.t0+o.ev*1000; hxtSel=o.x; hxtBoot(R,R.s0);
}
function hxtAskBack(){
  var o=hxtKept(hxtK.cls||'hx'), S, n, i, d; if(!o) return; S=hxtSteps(o.x.txt); n=S.filter(function(q){ return q.k!=='rest'; }).length; i=S.slice(0,o.i+1).filter(function(q){ return q.k!=='rest'; }).length;
  d=document.createElement('div'); d.className='hxt-ask'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Resume workout');
  d.innerHTML='<div><b class="hxt-w">'+(o.i>=o.n?'Save your workout?':'Resume workout?')+'</b><p>'+hesc(o.x.t)+(o.i>=o.n?hxtSay(' sudah selesai, ',' is finished, ')+hxtClk(Math.floor(o.el))+hxtSay(', tetapi belum disimpan.',', but not saved yet.'):hxtSay(', bahagian ',', part ')+Math.max(1,i)+hxtSay(' daripada ',' of ')+n+'. '+(hxtOn1(o)?hxtSay('Jam terus berjalan semasa app ditutup.','The clock kept running while the app was closed.'):hxtSay('Jam berhenti di ','The clock stopped at ')+hxtClk(Math.floor(o.el))+'.'))+'</p><button class="hxt-btn" onclick="this.parentNode.parentNode.remove();hxtResume()">'+(o.i>=o.n?'See result':'Resume')+'</button><button class="hxt-btn gh" onclick="this.parentNode.parentNode.remove();hxtDrop()">Delete it</button></div>';
  hxtEl().appendChild(d);
}
if(typeof document!=='undefined' && document.addEventListener) document.addEventListener('visibilitychange',function(){ if(!hxtRun) return; if(document.hidden) hxtKeep(); else { hxtWake(); hxtTick(); } });
/* a tap too soon: the last one can be taken back for half a minute, with the station's clock as if it never happened */
function hxtUndo(){
  var R=hxtRun, u=R&&R.u; if(!u) return; R.u=null; R.i=u.i; R.laps.length=u.l; R.rds.length=u.r; if(u.ev!==null) R.ev=R.t0+u.ev; hxtStep(R.t0+u.s); hxtRd(u.rd); hxtKeep();
}
function hxtUnfinish(){ var R=hxtRes&&hxtRes.R, u=R&&R.u; if(!u) return; hxtRes=null; R.pz=0; R.u=null; R.i=u.i; R.laps.length=u.l; R.rds.length=u.r; R.rd=u.rd; if(u.ev!==null) R.ev=R.t0+u.ev; hxtBoot(R,R.t0+u.s); hxtKeep(); }
function hxtStop(){ if(hxtTm) clearInterval(hxtTm); hxtTm=null; try{ if(hxtWl) hxtWl.release(); }catch(e){} hxtWl=null; }
function hxtT(){ var R=hxtRun; return ((R.pz||Date.now())-R.t0)/1000; }
function hxtST(){ var R=hxtRun; return ((R.pz||Date.now())-R.s0)/1000; }
function hxtPause(){
  var R=hxtRun; if(!R) return; if(R.pz){ var d=Date.now()-R.pz; R.t0+=d; R.s0+=d; if(R.ev) R.ev+=d; R.pz=0; } else R.pz=Date.now();
  $('hxt-pz').innerHTML=hxtIc(R.pz?'play':'pause'); $('hxt-pz').setAttribute('aria-label',R.pz?'Resume':'Pause'); $('hxt').querySelector('.hxt-run').classList.toggle('pz',!!R.pz); hxtKeep();
}
/* the picture first; HITFAT's clip over it where one is filmed, and only once it really plays */
function hxtShow(k){
  var cv=hxtVid(k), R=hxtRun, v=$('hxt-rv'); $('hxt-rp').style.backgroundImage="url('"+hxtImg(hxtPic(k))+"')";
  if(R.clip===cv) return; R.clip=cv; v.innerHTML=''; v.className='hxt-rv';
  if(cv && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) v.innerHTML='<iframe src="https://player.vimeo.com/video/'+cv+'?background=1&autoplay=1&loop=1&muted=1&controls=0&dnt=1&playsinline=1&autopause=0" allow="autoplay" tabindex="-1" aria-hidden="true"></iframe>';
}
window.addEventListener && window.addEventListener('message',function(e){
  if(!hxtRun || e.origin!=='https://player.vimeo.com') return; var v=$('hxt-rv'), f=v&&v.querySelector('iframe'); if(!f || e.source!==f.contentWindow) return;
  var d; try{ d=typeof e.data==='string'?JSON.parse(e.data):e.data; }catch(x){ return; } if(!d) return;
  if(d.event==='ready') ['play','playProgress'].forEach(function(n){ f.contentWindow.postMessage(JSON.stringify({method:'addEventListener',value:n}),'*'); });
  if(d.event==='play' || d.event==='playProgress') v.className='hxt-rv on';
});
function hxtNxt(i){ var S=hxtRun.S; for(i++;i<S.length;i++){ if(S[i].tr) continue; if(S[i].k==='rest') return 'Rest'; if(S[i].k==='amrap') return S[i].mins||'AMRAP'; if(S[i].m) return [S[i].m.amt&&S[i].m.amt.length<9?S[i].m.amt.replace(' reps',''):'',S[i].m.name].filter(Boolean).join(' '); } return 'Finish'; }
function hxtStep(at){
  var R=hxtRun, s=R.S[R.i], h='', n, tot, pos; if(!s) return hxtFinish();
  R.s0=at||R.pz||Date.now(); R.bp=0; R.rd=0;
  tot=R.S.filter(function(q){ return q.b===s.b && q.r===s.r && q.k!=='rest'; }); pos=tot.indexOf(s)+1;
  $('hxt-rn').textContent=s.n>1?'Round '+(s.r+1)+' of '+s.n:'Step '+(R.S.slice(0,R.i+1).filter(function(q){ return q.k!=='rest'; }).length)+' of '+R.S.filter(function(q){ return q.k!=='rest'; }).length;
  $('hxt').querySelector('.hxt-run').className='hxt-run is-'+s.k+(R.pz?' pz':'');
  if(s.every && pos===1) R.ev=R.s0;
  if(s.k==='rest'){
    n=R.S[R.i+1]; if(n) hxtShow(n.m?n.m.s:n.mv[0].s);
    s.left=s.every?Math.max(0,s.every-(R.s0-R.ev)/1000):s.sec;
    h='<i class="hxt-k">Rest</i><h1 class="hxt-w" id="hxt-rest">'+(s.left?hxtClk(s.left):'Rest')+'</h1><p class="hxt-am">'+(s.left?hxtSay('Tarik nafas. Seterusnya:','Breathe. Next:'):hxtSay('Ambil masa anda. Seterusnya:','Take your time. Next:'))+' <b>'+hesc(hxtNxt(R.i))+'</b></p><button class="hxt-btn gh" onclick="hxtNext()">'+(s.left?'Skip rest':'I\'m ready')+'</button>';
    if(s.every && !s.left){ hxtNext(1); return; }
    if(s.tr) h='<i class="hxt-k">Transition</i><h1 class="hxt-w tr" id="hxt-lap">0:00</h1><p class="hxt-am">'+hxtSay('Seterusnya','Next')+': <b>'+hesc(hxtNxt(R.i))+'</b></p><button class="hxt-btn" onclick="hxtNext()">Start Next</button>';
  } else if(s.k==='amrap'){
    hxtShow(s.mv[0].s);
    h='<div class="hxt-ah"><div><i class="hxt-k">Time left</i><h1 class="hxt-w" id="hxt-rest">'+hxtClk(s.sec)+'</h1></div><div><i class="hxt-k">Rounds</i><h1 class="hxt-w y" id="hxt-rd">0</h1></div></div><div class="hxt-al">'+
      s.mv.map(function(m,j){ return '<button onclick="hxtShow(\''+m.s+'\')"><b>'+hesc(m.name)+'</b><span>'+hesc(hxtAmt(m))+'</span></button>'; }).join('')+'</div><button class="hxt-btn" onclick="hxtRound()">'+hxtIc('plus')+'Round Done</button>';
  } else {
    hxtShow(s.m.s); var c=hxtCue(s.m.s);
    if(hxtK.slim) h=hxtSlim(s,c[(s.r+s.b)%c.length],pos,tot.length); else
    h='<div class="hxt-cue"><i style="background-image:url(\'/img/p/ram/coach-m.jpg\')"></i><p>'+hesc(c[(s.r+s.b)%c.length])+'</p></div><i class="hxt-k">'+(tot.length>1?'Station '+pos+' of '+tot.length:hxtDayN(R.x))+'</i><h1 class="hxt-w'+(s.m.name.length>16?' l':'')+'">'+hesc(s.m.name)+'</h1>'+(s.m.amt?'<p class="hxt-am"><b>'+hesc(s.m.amt)+'</b></p>':'')+(s.nt?'<p class="hxt-nt">'+hesc(s.nt.charAt(0).toUpperCase()+s.nt.slice(1))+'</p>':'')+
      '<div class="hxt-ti"><div><i class="hxt-k">'+(s.m.load?'Load':'This station')+'</i><b'+(s.m.load?'':' id="hxt-lap"')+'>'+(s.m.load?hesc(hxtLoad(s.m.load)):'0:00')+'</b></div><div><i class="hxt-k">Next</i><b>'+hesc(hxtNxt(R.i))+'</b></div></div><button class="hxt-btn" onclick="hxtNext()">'+(R.i===R.S.length-1?'Finish':'Station Done')+'</button>';
  }
  $('hxt-rb').innerHTML=h+(R.u?'<button class="hxt-un" id="hxt-un" onclick="hxtUndo()">Undo</button>':''); $('hxt-rb').classList.toggle('un',!!R.u); hxtTick();
}
/* the station with the clip in view (31 Dec 2026, the user's recording: the words lay over half of the athlete).
   What must be read is a low panel under the clip; the coach's cue shrinks to his face after six seconds. */
function hxtSlim(s,cue,pos,n){
  var R=hxtRun, a=[s.m.amt,s.m.load?hxtLoad(s.m.load):''].filter(Boolean).join(' · ');
  return '<button class="hxt-cue" aria-label="Coach: '+hesc(cue)+'" onclick="hxtRun.cu=hxtRun.i;this.classList.toggle(\'sm\')"><i style="background-image:url(\'/img/p/ram/coach-m.jpg\')"></i><p>'+hesc(cue)+'</p></button><i class="hxt-k">'+(s.n>1?'Round '+(s.r+1)+' of '+s.n+' · ':'')+(n>1?'Station '+pos+' of '+n:hxtDayN(R.x))+'</i>'+
    '<div class="hxt-sl"><h1 class="hxt-w'+(s.m.name.length>14?' l':'')+'">'+hesc(s.m.name)+'</h1><b id="hxt-lap" aria-label="This station">0:00</b></div><div class="hxt-sl b"><b>'+hesc(a)+'</b><span>Next: '+hesc(hxtNxt(R.i))+'</span></div>'+(s.nt?'<p class="hxt-nt">'+hesc(s.nt.charAt(0).toUpperCase()+s.nt.slice(1))+'</p>':'')+
    '<button class="hxt-btn" onclick="hxtNext()">'+(R.i===R.S.length-1?'Finish':'Station Done')+'</button>';
}
/* the clip ends where the panel starts */
function hxtFit(R,e){
  var b=$('hxt-rb'), r=$('hxt').querySelector('.hxt-run'), q=b&&b.offsetHeight, c=b&&b.querySelector&&b.querySelector('.hxt-cue');
  if(q && r && q!==R.rbh){ R.rbh=q; r.style.setProperty('--rb',q+'px'); }
  if(c && e>6 && R.cu!==R.i){ R.cu=R.i; c.classList.add('sm'); }
}
function hxtDayN(x){ return x.lib?'Library':'Week '+(x.w+1)+' · Day '+(x.d+1); }
function hxtTick(){
  var R=hxtRun; if(!R || !$('hxt-clk')) return; var s=R.S[R.i], e=hxtST(), el; $('hxt-clk').textContent=hxtClk(Math.floor(hxtT())); if(!s) return;
  if(!R.kp || Date.now()-R.kp>4000) hxtKeep();
  if(R.u && hxtT()-R.u.t>30){ R.u=null; if((el=$('hxt-un'))){ el.remove(); $('hxt-rb').classList.remove('un'); } }
  if((el=$('hxt-lap'))) el.textContent=hxtClk(Math.floor(e));
  if(hxtK.tick) hxtK.tick(R,e);
  if(hxtK.slim) hxtFit(R,e);
  var lim=s.k==='rest'?s.left:s.k==='amrap'?s.sec:0; if(!lim || R.pz) return;
  var left=Math.ceil(lim-e); if((el=$('hxt-rest'))) el.textContent=hxtClk(left);
  if(left<=3 && left>0 && R.bp!==left){ R.bp=left; if(typeof plBeep==='function') plBeep(false); }
  if(left<=0){ if(typeof plBeep==='function') plBeep(true); hxtNext(1); }
}
function hxtRound(){ var R=hxtRun; if(!R || R.pz) return; R.rd++; $('hxt-rd').textContent=R.rd; hxtKeep(); try{ navigator.vibrate&&navigator.vibrate(20); }catch(e){} }
function hxtNext(auto){
  var R=hxtRun; if(!R) return; var s=R.S[R.i], n=Date.now(); if(!auto && R.tap && n-R.tap<350) return; R.tap=n; if(R.pz) hxtPause();
  var at=auto?Math.min(n,R.s0+(s?s.k==='rest'?s.left:s.sec||0:0)*1000):0;   // a rest that ran out while the phone was away ended on time
  if(!auto) R.u={i:R.i,s:R.s0-R.t0,ev:R.ev?R.ev-R.t0:null,l:R.laps.length,r:R.rds.length,rd:R.rd,t:hxtT()}; else if(R.i===R.S.length-1) R.u=null;
  if(s){ if(s.tr) R.laps.push(['_tr',Math.round(hxtST()),'']); if(s.k==='st') R.laps.push([s.m.s,Math.round(hxtST()),s.m.name]); if(s.k==='amrap') R.rds.push(R.rd); }
  R.i++; hxtStep(at); hxtKeep();
}
function hxtQuit(){
  var R=hxtRun; if(!R) return; if(!R.pz) hxtPause();
  var d=document.createElement('div'); d.className='hxt-ask'; d.innerHTML='<div><b class="hxt-w">End workout?</b><p>'+hxtSay('Workout belum selesai. Masa ini tidak akan disimpan.','This workout is not finished. Its time will not be saved.')+'</p><button class="hxt-btn" onclick="this.parentNode.parentNode.remove();hxtPause()">Keep going</button><button class="hxt-btn gh" onclick="hxtEnd()">End</button></div>';
  $('hxt').appendChild(d);
}
function hxtEnd(){ hxtDrop(); hxtStop(); hxtRun=null; hxtOut(); }
function hxtOut(){ hxtGo(hxtSel&&hxtSel.sim?'sim':'wk'); }

/* 5 · done */
var hxtRes=null;
function hxtFinish(){
  var R=hxtRun, by={}, o=[]; hxtKeep(1); hxtStop();
  R.laps.forEach(function(l){ var k=l[2]; if(l[0]==='_tr') return; if(!by[k]) o.push(by[k]={n:k,s:l[0],t:0,c:0}); by[k].t+=l[1]; by[k].c++; });
  hxtRes={x:R.x,t:Math.round(hxtT()),st:o,rds:R.rds,laps:R.laps.length,lap:R.laps,old:HF.data.sessions[R.x.key]||(hxtK.old&&hxtK.old(R.x))||null,R:R}; hxtRun=null; hxtGo('done');
}
function hxtDoneHTML(){
  var r=hxtRes, f=hxtFacts(r.x), mx=1, sum=r.rds.reduce(function(a,b){ return a+b; },0), was=r.old&&r.old.sec, h;
  var L=r.st.map(function(s){ return {n:s.n,a:Math.round(s.t/s.c),c:s.c}; }); L.forEach(function(l){ mx=Math.max(mx,l.a); });
  h='<div class="hxt-hero dn" style="background-image:url(\''+hxtImg(f.img)+'\')"></div>'+(r.R&&r.R.u?'<button class="hxt-pill hxt-nf" onclick="hxtUnfinish()">Not finished? Go back</button>':'')+'<div class="hxt-fh"><i class="hxt-k">Workout done</i><h1 class="hxt-w">'+hxtClk(r.t)+'</h1><p>'+hesc(r.x.t)+(r.x.sim?' · '+rlsCat(r.x.cat):r.x.lib?' · Library':' · Week '+(r.x.w+1)+' Day '+(r.x.d+1))+(was?' · <b class="y">'+(was>r.t?hxtClk(was-r.t)+' faster than last time':'last time '+hxtClk(was))+'</b>':'')+'</p></div>';
  if(sum) h+='<section class="hxt-bx"><h2>Rounds</h2><div class="hxt-rl">'+r.rds.map(function(n,i){ return '<div><b class="hxt-w">'+n+'</b><span>'+(r.rds.length>1?'Block '+(i+1):'rounds')+'</span></div>'; }).join('')+'</div></section>';
  if(hxtK.done) h+=hxtK.done(r);
  if(L.length && !r.x.sim) h+='<section class="hxt-bx"><h2>'+(r.laps>L.length?'Average per station':'Time per station')+'</h2>'+L.map(function(l){ return '<div class="hxt-br"><span>'+hesc(l.n)+'</span><i><u style="width:'+Math.max(4,Math.round(l.a/mx*100))+'%"></u></i><b>'+hxtClk(l.a)+'</b></div>'; }).join('')+'</section>';
  return h+hxtBub(hxtSay('Syabas. Minum air dan berjalan perlahan selama 5 minit sebelum duduk.','Well done. Drink some water and walk slowly for 5 minutes before you sit down.'))+'<div class="hxt-ft two"><button class="hxt-btn" onclick="hxtSave(1)">Save &amp; share'+(hxtK.share?'':' with Team')+'</button><button class="hxt-btn gh" onclick="hxtSave(0)">Save</button><button class="hxt-tx" onclick="hxtDrop();hxtOut()">Don\'t save</button></div>';
}
function hxtSave(share){
  var r=hxtRes; if(!r) return;
  HF.markDone(r.x.key,Object.assign(hxtK.extra?hxtK.extra(r):{},{name:hxtK.short+' · '+r.x.t,mins:Math.max(1,Math.round(r.t/60)),res:hxtClk(r.t),sec:r.t,sp:r.st.map(function(s){ return [s.n,Math.round(s.t/s.c)]; })}));
  hxtK.sync(); if(typeof scEvent==='function') scEvent('workout');
  if(share && !hxtK.share) hxtPost({c:1,t:r.x.t,r:hxtClk(r.t),i:hxtFacts(r.x).img});
  HF.save(); hxtDrop(); hxtRes=null; if(r.x.sim) rlsOpen(r.x.key); else hxtGo(r.x.lib?'lib':share&&!hxtK.share?'team':'today'); if(share && hxtK.share) hxtK.share(r.x.w,r.x.d,r.x);
}

/* 6 · the plan */
function hxtPlanHTML(){
  if(!hxtD().race) return hxtTodayNone();
  var A=hxtAt(), W=hxtWeeks(), n=hxtDoneN(), tot=W.reduce(function(a,w){ return a+w.days.length; },0), last='';
  return hxtTop('Plan','<button class="hxt-pill" onclick="hxtGo(\'join\')">Edit</button>')+'<div class="hxt-pn"><b class="hxt-w">'+n+'</b><span>of '+tot+' workouts done</span></div>'+(hxtK.lead?'<p class="hxt-ld">'+hesc(hxtK.lead)+'</p>':'')+W.map(function(w,i){
    var hd=w.block!==last; last=w.block;
    return (hd?'<div class="hxt-ph"><b class="hxt-w">'+hesc(w.block)+'</b><span>'+hesc(hxtBl(w.block))+'</span></div>':'')+
      '<section class="hxt-pw'+(!A.pre&&i===A.w?' now':'')+'"><h2><b>Week '+(i+1)+'</b><span>'+ramNice(ramAdd(A.st,i*7))+' – '+ramNice(ramAdd(A.st,i*7+6))+'</span></h2>'+w.days.map(function(d,j){ var x=hxtDay(i,j), f=hxtFacts(x), s=HF.data.sessions[x.key];
        return '<button class="hxt-pr'+(s?' dn':'')+(x.test?' ts':'')+'" onclick="hxtOpen('+i+','+j+')"><i style="background-image:url(\''+hxtImg(f.img)+'\')"></i><span><b>'+x.t+'</b><small>'+'Mon Tue Wed Thu Fri'.split(' ')[j]+(f.a?' · '+hesc(f.a):'')+'</small></span><em>'+(s?hxtIc('check'):'')+'</em></button>'; }).join('')+'</section>'; }).join('')+
    '<div class="hxt-rc2" style="background-image:url(\''+hxtImg('race')+'\')"><i class="hxt-k">Race day</i><b class="hxt-w">'+ramDate(A.race).toLocaleDateString('en-GB',{day:'numeric',month:'long'})+'</b></div>';
}

/* 7 · the team. A PREVIEW: nothing is sent, the teammates are examples and say so */
var HXT_EX=[{u:'Aina',c:'#7A5CFF',m:'Coach, wall ball 6 kg saya masih berat. Turun ke 4 boleh?'},{co:1,m:'Boleh. 4 kg dulu dua minggu, jaga squat dalam. Lepas tu kita naik.'},{u:'Hafiz',c:'#0E9F6E',card:1,t:'Race Intervals',r:'44:05',i:'sled'}];
function hxtPost(o){ var d=hxtD(); d.msg=(d.msg||[]).concat([o]).slice(-20); HF.save(); }
function hxtTeamHTML(){
  if(!hxtD().race) return hxtTodayNone();
  var A=hxtAt(), w=hxtWeeks()[A.w], nm=(HF.data.prefs.name||'').split(' ')[0]||'You';
  function card(o,who){ return '<div class="hxt-mc"><i style="background-image:url(\''+hxtImg(o.i)+'\')"></i><div><span>'+hesc(who)+' finished</span><b class="hxt-w">'+hesc(o.t)+'</b><em>'+hesc(o.r)+'</em></div></div>'; }
  return hxtTop('Team')+'<p class="hxt-pv">Preview. Perbualan ni contoh sahaja, dan mesej awak belum dihantar ke sesiapa.</p><div class="hxt-ms">'+hxtBub('Week '+(A.w+1)+', '+w.block+'. '+(hxtBl(w.block)))+
    (hxtK.ex||HXT_EX).map(function(o){ return o.co?hxtBub(o.m):'<div class="hxt-tm"><i style="background:'+o.c+'">'+o.u[0]+'</i><div><b>'+o.u+' <small>Contoh</small></b>'+(o.card?card(o,o.u):'<p>'+hesc(o.m)+'</p>')+'</div></div>'; }).join('')+
    (hxtD().msg||[]).map(function(o){ return '<div class="hxt-me">'+(o.c?card(o,nm):'<p>'+hesc(o.m)+'</p>')+'</div>'; }).join('')+'</div>'+
    '<form class="hxt-in" onsubmit="hxtSend();return false"><input id="hxt-msg" maxlength="300" placeholder="Message the team" autocomplete="off" aria-label="Message the team"><button aria-label="Send">'+hxtIc('up')+'</button></form>';
}
function hxtSend(){ var v=String(($('hxt-msg')||{}).value||'').trim(); if(!v) return; hxtPost({m:v.slice(0,300)}); hxtGo('team'); }

/* ── the way in: a card on Home, for the testers only ── */
function hxtHomeCard(){
  if(!hxtOn()) return '';
  var r=hxtD().race, A=r?hxtAt():null, on=A&&A.to>=0, x=on&&!A.pre&&A.to>0?hxtDay(A.w,A.d):null;
  return '<div class="hxt-hc '+hxtK.cls+'" role="button" tabindex="0" onclick="'+(hxtK.cls?'openRl':'openHxt')+'()" style="background-image:url(\''+hxtImg(x?hxtFacts(x).img:hxtK.home||'sled')+'\')"><i class="hxt-k">'+hxtK.short+' · Preview</i><b class="hxt-w">'+(on?A.to===0?'Race day':A.to+(A.to===1?' day':' days')+' to race':hxtK.name)+'</b><div><span>'+(x?hesc(x.t)+(HF.isDone(x.key)?' · done':''):on?'Week '+(A.w+1)+' of 8':hxtSay('8 minggu ke ','8 weeks to ')+hxtK.short)+'</span><em>'+(hxtKept(hxtK.cls||'hx')?'Resume':on?'Open':'Start')+'</em></div></div>';
}
