/* ═══════════════ BARA · the weight-loss coach, HITFAT+ VIP (ES5) ═══════════════
   After the preview the user approved (22 Dec 2026, RestOrTrain style):
   the VIP page with three packages, four onboarding questions, then three
   tabs. Coach: chat, the daily check-in, moving a session by asking. Jadual:
   the week and the three Ramadan phases. Progres: weight, check-ins, usage.

   A subscription (3, 6 or 12 months), never once and for all, because every
   answer costs tokens. The bara edge function (deploy/bara) is what decides
   who may ask, holds the 20 messages a day and logs the tokens of each
   member; nothing here can be edited to get past it.

   How it is sold (23 Dec 2026, after RestOrTrain: try it, then subscribe):
   anyone may set Bara up and ask 5 things a month. The sixth question, the
   check-in review and the Ramadan plan open the VIP page; a package is paid
   once through Bayarcash (store.js payNow, sku vip_3m/6m/12m) for its whole
   length, never renews by itself, and paying again adds to the end date.

   Hidden (BARA_LIVE=false): only the listed accounts see the door, and
   pay-create sells it to nobody else (hold, in deploy/_shared/catalogue.ts).
   The prices are the preview's samples, not final.

   What is kept: HF.data.bara (answers, the week, the talk, check-ins). The
   weight is the app's own log and a finished session is one of the app's
   own sessions, so Progress, the streak and the HITFAT Score all count them. */

var BARA_LIVE=false, BARA_TESTERS=['sethnasser1991@gmail.com','hitfat91@gmail.com'];
var BARA_CAP=20, BARA_FREE=5, BARA_ROUNDS=3;
var BARA_PKGS=[
  {id:'vip_3m', name:'3 bulan', price:149, per:50, days:92, note:''},
  {id:'vip_6m', name:'6 bulan', price:249, per:42, days:183, note:'Paling popular'},
  {id:'vip_12m', name:'12 bulan', price:399, per:33, days:365, note:'Paling jimat'}
];
/* Ramadan and Raya are estimates until announced; also in deploy/bara/brain.ts */
var BARA_PHASES=[
  {name:'Pra-Ramadan: asas dan tabiat', a:'2027-01-11', z:'2027-02-07', note:'4 kali seminggu, defisit ringan, protein tiap hidangan'},
  {name:'Ramadan: kekal bergerak', a:'2027-02-08', z:'2027-03-10', note:'20 min lepas berbuka atau lepas tarawih, sahur protein'},
  {name:'Syawal: kawal lepas Raya', a:'2027-03-11', z:'2027-04-07', note:'Balik ke 4 sesi, kawal kuih raya, timbang tiap minggu'}
];
var BARA_DAYS=['Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu','Ahad'];
var BARA_MON=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
var BARA_COL={str:'#ff7a3d', cardio:'#3d8bff', walk:'#8a8a95'};
var BARA_EQ={Bodyweight:'Tanpa alat', Chair:'Kerusi', Towel:'Tuala', Bottle:'Botol', Dumbbell:'Dumbbell', Kettlebell:'Kettlebell'};
var BARA_AREA={legs:'Kaki', glutes:'Glute', core:'Core', chest:'Dada', back:'Belakang', shoulders:'Bahu', arms:'Lengan', full_body:'Seluruh badan', mobility:'Mobiliti'};
var BARA_LVL={beginner:'Beginner', intermediate:'Intermediate', advanced:'Advanced'};
var BARA_LIM={knee:'Lutut', back:'Belakang', shoulder:'Bahu'};
var BARA_MODE={fit:'FITNESS', nut:'NUTRISI', rec:'RECOVERY'};
var BARA_ACT={
  scan_food:['Scan makanan','Snap pinggan, kira kalori dan protein'],
  meal_plan:['Pelan makan kau','Buka pelan makan'],
  recipes:['Buku resipi','Resipi protein tinggi, makanan Malaysia'],
  log_weight:['Log berat hari ni','Satu nombor, 5 saat']
};
/* technique, from THE START (mula.js): [how, the usual mistake, an easier way] */
var BARA_CUES={
  squat:[['Kaki selebar bahu.','Tolak punggung ke belakang seperti nak duduk.','Bangun dengan menolak lantai.'],'Lutut masuk ke dalam','Kerusi lebih tinggi, tangan pada peha'],
  push:[['Badan lurus dari kepala ke tumit.','Siku 45 darjah, bukan terkeluar ke tepi.','Hembus nafas semasa menolak.'],'Pinggang jatuh','Berdiri lebih dekat dinding'],
  bridge:[['Tumit dekat punggung.','Ketatkan punggung, angkat pinggul.','Tahan 1 saat di atas.'],'Melengkungkan pinggang','Angkat separuh sahaja'],
  hinge:[['Lutut bengkok sedikit.','Tolak punggung ke belakang, belakang lurus.','Rasa tarikan di belakang peha.'],'Membongkok belakang','Gerak lebih pendek'],
  pull:[['Bahu turun, jauh dari telinga.','Rapatkan bilah bahu.','Gerak perlahan.'],'Mengangkat bahu','Buat tanpa tuala atau botol'],
  core:[['Pinggang rapat ke lantai, atau belakang neutral.','Gerak perlahan.','Bernafas biasa, jangan tahan.'],'Menahan nafas','Gerakkan tangan sahaja, atau kaki sahaja'],
  cardio:[['Badan tegak.','Ikut rentak sendiri.','Boleh bercakap, tapi tak boleh menyanyi.'],'Terlalu laju di awal','Lebih perlahan, separuh masa']
};

/* this visit only */
var _ba={view:'', tab:'coach', pkg:'vip_6m', srv:null, busy:false, err:'', quick:[], ob:null, ci:null, flash:{}, usage:null, uid:null};

/* ── the library, joined to the app's own videos ── */
var _baLib=null;
function baraLib(){
  if(_baLib) return _baLib;
  var by={}, L={list:[], ex:{}, prog:{}}, i, r, d, e;
  for(i=0;i<DB.length;i++) if(!by[DB[i].n+'|'+DB[i].eq]) by[DB[i].n+'|'+DB[i].eq]=DB[i];
  for(i=0;i<BARA_EX.length;i++){
    r=BARA_EX[i]; d=by[r[0]+'|'+r[1]]; if(!d || !d.v) continue;
    e={id:baraSlug(r[0])+'--'+baraSlug(r[1]), n:r[0], eq:r[1], area:r[2].split(' '), level:r[3], impact:r[4],
       avoid:r[5]?r[5].split(' '):[], cue:r[6], goal:r[7].split(' '), db:d};
    L.list.push(e); L.ex[e.id]=e;
  }
  for(i=0;i<BARA_PROG.length;i++) L.prog[BARA_PROG[i][0]]=1;
  return (_baLib=L);
}
function baraSlug(s){ return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
function baraHas(a,v){ return !!a && a.indexOf(v)>=0; }

/* ── who sees the door ── */
function baraTester(){ return !!HF.email && baraHas(BARA_TESTERS,String(HF.email).toLowerCase()); }
function baraVisible(){ return BARA_LIVE || baraTester(); }
/* The function's word when it has answered; a tester may look around before it is deployed. */
function baraMay(){ return _ba.srv ? !!_ba.srv.allowed : baraVisible(); }
function baraAdmin(){ return _ba.srv ? !!_ba.srv.admin : baraTester(); }
/* the date VIP runs to, or '' */
function baraVip(){
  var a=_ba.srv&&_ba.srv.vip?_ba.srv.vip.until:'', b=_ent.vipUntil||'';
  if(!liveDate(a)) a=''; if(!liveDate(b)) b='';
  return a&&b?(new Date(a)>new Date(b)?a:b):a||b;
}
/* 'vip', 'admin' (the full coach, unpaid) or 'free' (5 messages a month) */
function baraMode(){ return baraVip()?'vip':baraAdmin()&&baraS().in!=='free'?'admin':'free'; }
function baraFree(){ return baraMode()==='free'; }
function baraCap(){ return baraFree()?BARA_FREE:BARA_CAP; }
function baraKey(){ return baraFree()?iso(0).slice(0,7):iso(0); }     /* free counts the month */
function baraDaysLeft(){ var v=baraVip(); return v?Math.max(0,Math.ceil((new Date(v)-new Date())/864e5)):0; }

/* ── the member ── */
function baraS(){
  var d=HF.data;
  if(!d.bara || d.bara.v!==1) d.bara={v:1, me:{}, onb:false, wk:'', week:[], hist:[], checks:[], plan:false, used:{d:'',n:0}, undo:null};
  return d.bara;
}
function baraR1(x){ return Math.round(x*10)/10; }
function baraMe(){
  var S=baraS(), m=S.me, p=HF.data.prefs||{}, n=HF.data.nutrition||{}, w=weightLog(), t=mealTotals(iso(0));
  var eq=/Home basics/.test(p.equip)?['Bodyweight','Chair','Towel','Bottle']:/Dumbbell/.test(p.equip)?['Bodyweight','Chair','Dumbbell','Kettlebell']:['Bodyweight','Chair'];
  return {name:m.name||String(p.name||'').split(/\s+/)[0]||'kawan', level:String(p.level||'beginner').toLowerCase(), goal:m.goal||'turun berat',
    limits:m.limits||[], days:m.days||4, equipment:eq, gender:n.gender||'', age:n.a||null, heightCm:n.h||null,
    weightKg:w.length?w[w.length-1].kg:(n.w||null), startKg:m.startKg||(w.length?w[0].kg:null), goalKg:m.goalKg||HF.data.goalKg||null,
    proteinTarget:n.pt||null, proteinToday:Math.round(t.p||0), calTarget:n.cal||null, calToday:Math.round(t.kcal||0),
    checkStreak:baraStreak(), plan:!!S.plan};
}
function baraStreak(){
  var c=baraS().checks, n=0, k;
  for(k=0;k<400;k++){ if(baraHas(c,iso(-k))) n++; else if(k>0) break; }
  return n;
}
function baraChecked(){ return baraHas(baraS().checks,iso(0)); }
function baraUsed(){ var u=baraS().used; return u && u.d===baraKey() ? u.n : 0; }

/* ── the week ── */
function baraToday(){ return (new Date().getDay()+6)%7; }
function baraDate(s){ return new Date(s+'T00:00:00'); }
function baraDayISO(k){ return iso(k-baraToday()); }
function baraNice(s){ var d=baraDate(s); return d.getDate()+' '+BARA_MON[d.getMonth()]; }
function baraPhase(day){
  for(var i=0;i<BARA_PHASES.length;i++) if(day>=BARA_PHASES[i].a && day<=BARA_PHASES[i].z) return i;
  return -1;
}
function baraMins(ids){
  var L=baraLib(), t=0, i;
  for(i=0;i<ids.length;i++) t+=(L.ex[ids[i]].db.dur||45)+(typeof REST_SECS!=='undefined'?REST_SECS:20);
  return Math.max(1,Math.round(BARA_ROUNDS*t/60));
}
/* gentle moves that suit her: no jumping, nothing her limits rule out, the
   beginner's ones first for a beginner */
function baraPick(me,f,n,seed){
  var L=baraLib().list, easy=[], rest=[], seen={}, out=[], i, j, e, bad, pool;
  for(i=0;i<L.length;i++){
    e=L[i]; bad=e.level==='advanced' || e.impact==='high' || !baraHas(me.equipment,e.eq) || seen[e.n] || !f(e);
    for(j=0;j<me.limits.length && !bad;j++) bad=baraHas(e.avoid,me.limits[j]);
    if(bad) continue;
    seen[e.n]=1; (me.level!=='beginner' || e.level==='beginner' ? easy : rest).push(e.id);
  }
  while(out.length<n && (easy.length||rest.length)){ pool=easy.length?easy:rest; out.push(pool.splice((seed*7+out.length*3)%pool.length,1)[0]); }
  return out;
}
function baraArea(a){ return function(e){ for(var i=0;i<a.length;i++) if(baraHas(e.area,a[i])) return true; return false; }; }
function baraBuild(mon,me){
  var no=Math.round(baraDate(mon).getTime()/6048e5), ph=baraS().plan?baraPhase(mon):-1, days=ph>=0?4:me.days;
  function S(t,kind,ex,min){ return {t:t, kind:kind, ex:ex, min:ex.length?baraMins(ex):min}; }
  var lower=S(baraHas(me.limits,'knee')?'Lower body mesra lutut':'Lower body','str',baraPick(me,baraArea(['legs','glutes']),6,no+1)),
      walk=S('Jalan pantas','walk',[],30),
      upper=S('Upper body dan core','str',baraPick(me,baraArea(['chest','back','shoulders','arms','core']),6,no+2)),
      full=S('Full body bakar lemak','cardio',baraPick(me,function(e){ return baraHas(e.goal,'fat_loss')||baraHas(e.area,'full_body'); },6,no+3)),
      card=S('Kardio impak rendah','cardio',baraPick(me,function(e){ return baraHas(e.goal,'fat_loss'); },5,no+4));
  var w=[lower, days>=4?walk:null, upper, null, full, days>=5?card:null, null], i;
  for(i=0;i<7;i++) if(w[i]){ w[i].k='bara-'+mon+'-'+i; if(ph===1) w[i].puasa=1; }
  return w;
}
/* A new week every Monday. The first one starts today, so nobody begins with sessions already missed. */
function baraWeek(){
  var S=baraS(), mon=weekStartISO(), t=baraToday(), me, first, old, spare, i;
  if(S.wk!==mon || !S.week || S.week.length!==7){
    me=baraMe(); first=!S.wk; old=first?S.week||[]:[]; S.week=baraBuild(mon,me); S.wk=mon; S.undo=null;
    if(first){
      spare=S.week[0]; for(i=0;i<t;i++) S.week[i]=null; if(!S.week[t] && t>0) S.week[t]=spare;
      /* answers changed mid-week: what is already done this week stays */
      for(i=0;i<old.length;i++) if(old[i] && old[i].k.indexOf('bara-'+mon)===0 && baraDone(old[i])) S.week[i]=old[i];
    }
    HF.save();
  }
  return S.week;
}
function baraDone(s){ return !!s && (!!s.done || HF.isDone(s.k)); }
function baraCount(){
  var w=baraWeek(), r={n:0,done:0,min:0,mdone:0}, i;
  for(i=0;i<7;i++) if(w[i]){ r.n++; r.min+=w[i].min; if(baraDone(w[i])){ r.done++; r.mdone+=w[i].min; } }
  return r;
}
/* the same rule as the function: a finished session stays, and nothing unfinished lands on a day gone by */
function baraCanSwap(a,b){
  var w=baraWeek(), t=baraToday();
  if(a===b || !(a>=0&&a<7&&b>=0&&b<7) || (!w[a]&&!w[b]) || baraDone(w[a]) || baraDone(w[b])) return false;
  return !(w[a] && b<t) && !(w[b] && a<t);
}
function baraSwap(a,b){ var w=baraWeek(), x=w[a]; w[a]=w[b]; w[b]=x; _ba.flash[a]=_ba.flash[b]=1; }
function baraMove(moves){
  var did=[], i;
  for(i=0;i<moves.length;i++) if(baraCanSwap(moves[i].from,moves[i].to)){ baraSwap(moves[i].from,moves[i].to); did.push({from:moves[i].from,to:moves[i].to}); }
  return did;
}
function baraMoveHint(){
  var w=baraWeek(), a, b;
  for(a=baraToday();a<7;a++) if(w[a] && !baraDone(w[a])) for(b=a+1;b<7;b++) if(!w[b]) return BARA_DAYS[a]+' aku outstation, alih ke '+BARA_DAYS[b];
  return '';
}

/* ── talking to the function ── */
function baraCall(body){
  if(baraS().in==='free' && !baraVip()) body.as='free';
  return scanToken().then(function(tk){
    if(!tk) throw {msg:'Log masuk dulu untuk guna Bara.'};
    return fetch(SUPA_URL+'/functions/v1/bara',{method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk,'apikey':SUPA_KEY}, body:JSON.stringify(body)});
  }).then(function(r){
    return r.json().catch(function(){ return {}; }).then(function(j){
      if(!r.ok || !j.ok) throw {msg:j.error||'Bara belum dapat dihubungi. Cuba lagi sekejap.', code:j.code, used:j.used};
      return j;
    });
  }).catch(function(e){ throw (e&&e.msg)?e:{msg:'Tiada sambungan ke Bara. Semak internet dan cuba lagi.'}; });
}
function baraStatus(){
  var uid=HF.userId;
  return baraCall({action:'status'}).then(function(j){
    if(uid!==HF.userId) return;
    _ba.srv=j; if(typeof j.used==='number') baraS().used={d:baraKey(),n:j.used};
    if(_ba.view) baraShow();
  },function(){ /* not deployed yet, or no signal: the page still opens for a tester */ });
}
function baraContext(){
  var w=baraWeek(), h=baraS().hist, wk=[], hs=[], i;
  for(i=0;i<7;i++) wk.push(w[i]?{t:w[i].t,min:w[i].min,done:baraDone(w[i])}:null);
  for(i=Math.max(0,h.length-8);i<h.length;i++) hs.push({r:h[i].r,t:h[i].t});
  return {member:baraMe(), week:wk, hist:hs};
}
function baraPush(x){ var S=baraS(); S.hist.push(x); if(S.hist.length>30) S.hist=S.hist.slice(-30); }

/* a message, or a check-in (ci) */
function baraSend(text,ci){
  var S=baraS(), body, uid=HF.userId;
  text=String(text||'').replace(/^\s+|\s+$/g,'').slice(0,500);
  if((!text && !ci) || _ba.busy) return;
  if(!ci && baraUsed()>=baraCap() && baraFree()){ _ba.err=BARA_FREE+' mesej percuma bulan ni dah habis.'; _ba.up='cap'; return baraChat(); }
  if(!ci && baraUsed()>=BARA_CAP){ _ba.err='Had '+BARA_CAP+' mesej hari ni dah habis. Esok had baru. Check-in harian masih boleh, tak dikira dalam had.'; return baraChat(); }
  body=baraContext();
  if(ci){ body.action='checkin'; body.check=ci; } else { body.action='chat'; body.text=text; }
  baraPush({r:'u', t:ci?baraCiText(ci):text});
  _ba.busy=true; _ba.err=''; _ba.up=''; _ba.quick=[]; if($('ba-msg') && !ci) $('ba-msg').value='';
  baraChat();
  return baraCall(body).then(function(j){
    if(uid!==HF.userId) return;
    var r=j.reply, did=r.moves&&r.moves.length?baraMove(r.moves):[], m={r:'b', t:r.text, m:r.mode, s:r.safety};
    if(did.length){ m.mv=did; m.mt=baraMvText(did); S.undo={wk:S.wk,mv:did}; }
    else if(r.moves&&r.moves.length) m.mx=1;
    if(r.review) m.rv=r.review;
    if(r.show_plan) m.pl=1;
    if(r.cards&&r.cards.length) m.c=r.cards;
    baraPush(m); _ba.quick=r.quick||[];
    if(typeof j.used==='number') S.used={d:baraKey(),n:j.used};
    _ba.busy=false; HF.save(); baraChat();
  },function(e){
    if(uid!==HF.userId) return;
    _ba.busy=false; _ba.err=(ci?'Check-in kau dah disimpan. ':'')+e.msg;
    if(typeof e.used==='number') S.used={d:baraKey(),n:e.used};
    if(e.code==='free' || e.code==='vip') _ba.up=e.code==='vip'?'checkin':'cap';
    /* the words go back in the box, so nothing has to be typed again */
    if(!ci){ S.hist.pop(); if($('ba-msg') && !$('ba-msg').value) $('ba-msg').value=text; }
    HF.save(); baraChat();
  });
}
function baraSendBox(){ if($('ba-msg')) baraSend($('ba-msg').value); }
function baraQuick(i){ baraSend(baraQuicks()[i]); }
function baraAsk(q){ _ba.tab='coach'; baraMain(); baraSend(q); }
function baraMvText(did){
  var w=baraWeek(), o=[], i;
  for(i=0;i<did.length;i++) o.push(BARA_DAYS[did[i].to]+': '+(w[did[i].to]?w[did[i].to].t:'Rehat'), BARA_DAYS[did[i].from]+': '+(w[did[i].from]?w[did[i].from].t:'Rehat'));
  return o;
}
function baraUndo(){
  var S=baraS(), u=S.undo, i;
  if(!u || u.wk!==S.wk) return;
  for(i=u.mv.length-1;i>=0;i--) baraSwap(u.mv[i].from,u.mv[i].to);
  S.undo=null;
  for(i=S.hist.length-1;i>=0;i--) if(S.hist[i].mv){ S.hist[i].un=1; break; }
  HF.save(); baraChat();
}
function baraPlan(yes){
  if(yes && baraFree()) return baraSell('plan');
  var S=baraS(); S.plan=!!yes; HF.save();
  toast(yes?'Pelan disimpan':'Okay, tanya bila-bila');
  if(_ba.tab==='week') baraMain(); else baraChat();
}
function baraPlanText(){
  if(!baraS().plan) return '';
  return iso(0)<BARA_PHASES[0].a?'Pelan disimpan. Fasa 1 mula Isnin 11 Jan.':iso(0)>BARA_PHASES[2].z?'Program Ramadan 2027 dah tamat.':'Pelan disimpan. Jadual ikut fasa mulai Isnin depan.';
}

/* ── the check-in ── */
function baraCiText(c){
  var W={siap:'workout siap',separuh:'workout separuh',tak:'tak workout'}, F={ikut:'makan ikut pelan',lebih:'makan lebih sikit',lari:'makan lari jauh'};
  return 'Semalam: '+W[c.w]+', '+F[c.f]+(c.kg?', berat '+c.kg+' kg':'')+(c.note?'. '+c.note:'');
}
function baraCiOpen(){ if(baraFree()) return baraSell('checkin'); _ba.ci={w:'',f:'',err:''}; baraCiPaint(); $('ba-sheet').classList.add('on'); }
function baraCiClose(){ $('ba-sheet').classList.remove('on'); }
function baraCiSet(k,v){ var kg=$('ba-kg').value, nt=$('ba-note').value; _ba.ci[k]=v; baraCiPaint(); $('ba-kg').value=kg; $('ba-note').value=nt; }
function baraCiPaint(){
  var c=_ba.ci;
  function seg(k,list){ return '<div class="ba-segs">'+list.map(function(x){ return '<button class="'+(c[k]===x[0]?'on':'')+'" onclick="baraCiSet(\''+k+'\',\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>'; }
  $('ba-sheet').innerHTML='<div class="ba-sbox" role="dialog" aria-label="Check-in"><h3>Macam mana semalam?</h3>'+
    '<div class="ba-lb">Workout</div>'+seg('w',[['siap','Siap'],['separuh','Separuh'],['tak','Tak buat']])+
    '<div class="ba-lb">Makan</div>'+seg('f',[['ikut','Ikut pelan'],['lebih','Lebih sikit'],['lari','Lari jauh']])+
    '<label class="ba-lb" for="ba-kg">Berat pagi ni (kg, tak wajib)</label><input id="ba-kg" type="text" inputmode="decimal" autocomplete="off" placeholder="contoh 78.2">'+
    '<label class="ba-lb" for="ba-note">Nota (tak wajib)</label><input id="ba-note" type="text" maxlength="140" autocomplete="off" placeholder="contoh kenduri malam tadi">'+
    '<div class="ba-serr" id="ba-cierr"></div>'+
    '<div class="ba-sbtns"><button onclick="baraCiClose()">Batal</button><button class="yes" onclick="baraCiSend()">Hantar ke Bara</button></div></div>';
}
function baraNum(v){ v=parseFloat(String(v||'').replace(',','.')); return v>=30&&v<=300?baraR1(v):0; }
function baraCiSend(){
  var c=_ba.ci, raw=$('ba-kg').value, kg=baraNum(raw), S=baraS(), t=baraToday(), y;
  if(_ba.busy) return;
  if(!c.w || !c.f){ $('ba-cierr').textContent='Pilih workout dan makan dulu.'; return; }
  if(raw && !kg){ $('ba-cierr').textContent='Berat mesti antara 30 dan 300 kg.'; return; }
  /* her own log first: it must not depend on Bara answering */
  if(kg) logWeight(kg);
  if(!baraChecked()){ S.checks.push(iso(0)); S.checks=S.checks.slice(-400); }
  y=t>0?baraWeek()[t-1]:null; if(y && c.w==='siap') y.done=true;
  HF.save(); baraCiClose(); baraHead();
  baraSend('',{w:c.w, f:c.f, kg:kg||null, note:$('ba-note').value.slice(0,140)});
}

/* ── opening things in the app ── */
function baraCard(kind,id){
  if(kind==='exercise') return baraExDetail(id);
  if(kind==='program'){ closeBara(); return openProgram(id); }
  if(id==='scan_food') return openScan('meal');
  if(id==='meal_plan') return openMealPlan();
  if(id==='recipes' && typeof openRecipeBooks==='function'){ closeBara(); return openRecipeBooks(); }
  if(id==='log_weight') return baraWeigh();
}
function baraWeigh(){
  var v=prompt('Berat hari ni (kg)'), kg;
  if(v===null) return;
  kg=baraNum(v); if(!kg) return toast('Isi berat antara 30 dan 300 kg');
  logWeight(kg); toast('Berat disimpan'); if(_ba.tab==='prog') baraMain(); else baraHead();
}
function baraDetail(top,body,btn){
  $('ba-detail').innerHTML='<div class="ba-dtop"><button class="ba-back" aria-label="Kembali" onclick="baraDetailClose()">‹</button></div>'+
    '<div class="ba-dscroll">'+top+'<div class="ba-dbody">'+body+'</div></div>'+btn;
  $('ba-detail').classList.add('on');
}
function baraDetailClose(){ $('ba-detail').classList.remove('on'); }
function baraSec(h,b){ return '<div class="ba-sec"><h4>'+h+'</h4>'+b+'</div>'; }
function baraExDetail(id){
  var x=baraLib().ex[id], c, m;
  if(!x) return;
  c=BARA_CUES[x.cue]; m=[BARA_LVL[x.level],BARA_EQ[x.eq]].concat(x.area.map(function(a){ return BARA_AREA[a]||a; }));
  if(x.impact==='low') m.push('Impak rendah');
  baraDetail('<button class="ba-player" onclick="baraPlay(\''+id+'\')" aria-label="Main video"><span class="ba-play">▶</span></button>',
    '<h2>'+hesc(x.n)+'</h2><div class="ba-meta">'+m.map(function(t){ return '<span>'+hesc(t)+'</span>'; }).join('')+'</div>'+
    baraSec('Dos','<p>'+x.db.sets+' set × '+x.db.reps+(x.db.t==='hold'?' saat':' rep')+'</p>')+
    (c?baraSec('Cara buat','<ul>'+c[0].map(function(t){ return '<li>'+t+'</li>'; }).join('')+'</ul>')+baraSec('Salah biasa','<p>'+c[1]+'</p>')+baraSec('Versi lebih senang','<p>'+c[2]+'</p>'):''),
    '<button class="ba-cta" onclick="baraPlay(\''+id+'\')">Main video</button>');
}
function baraPlay(id){ var x=baraLib().ex[id]; if(x) startWorkout([x.db],{rounds:1, key:'ex-'+x.n+'-'+iso(0), name:x.n, bara:1}); }
function baraDay(k){
  var s=baraWeek()[k], L=baraLib(), done, opts='', i, eq={}, m;
  if(!s) return;
  done=baraDone(s);
  s.ex.forEach(function(id){ if(L.ex[id]) eq[BARA_EQ[L.ex[id].eq]]=1; });
  m=[s.min+' min']; if(s.ex.length) m.push(BARA_ROUNDS+' pusingan'); if(s.puasa) m.push('Lepas berbuka');
  if(baraHas(baraMe().limits,'knee') && s.ex.length) m.push('Mesra lutut');
  m=m.concat(Object.keys(eq));
  if(!done) for(i=baraToday();i<7;i++) if(baraCanSwap(k,i)) opts+='<button onclick="baraShift('+k+','+i+')">'+BARA_DAYS[i]+'</button>';
  baraDetail('<div class="ba-dhead" style="background:linear-gradient(135deg,'+(BARA_COL[s.kind]||'#555')+',#0b0b0d)">'+BARA_DAYS[k]+' '+baraNice(baraDayISO(k))+'</div>',
    '<h2>'+hesc(s.t)+'</h2><div class="ba-meta">'+m.map(function(t){ return '<span>'+hesc(t)+'</span>'; }).join('')+'</div>'+
    (s.ex.length?baraSec('Buat '+BARA_ROUNDS+' pusingan',s.ex.map(function(id,j){ var x=L.ex[id]; return x?'<button class="ba-day" onclick="baraExDetail(\''+id+'\')"><span>'+(j+1)+'. '+hesc(x.n)+'</span><small>'+(x.db.dur||45)+' saat</small></button>':''; }).join('')):
      baraSec('Cara buat','<p>Jalan laju sampai tercungap sikit tapi masih boleh bercakap. Boleh pecah 3 kali 10 minit.</p>'))+
    (opts?baraSec('Alih sesi ni ke','<div class="ba-shift">'+opts+'</div>'):'')+
    (s.ex.length&&!done?'<button class="ba-ghost" onclick="baraMark('+k+')">Tanda siap tanpa video</button>':''),
    done?'<button class="ba-cta off" onclick="baraDetailClose()">✓ Dah siap</button>':
      s.ex.length?'<button class="ba-cta" onclick="baraStart('+k+')">Mula sesi</button>':'<button class="ba-cta" onclick="baraMark('+k+')">Tanda siap</button>');
}
function baraStart(k){
  var s=baraWeek()[k], L=baraLib();
  if(s) startWorkout(s.ex.filter(function(id){ return L.ex[id]; }).map(function(id){ return L.ex[id].db; }),{rounds:BARA_ROUNDS, key:s.k, name:'Bara · '+s.t, bara:1});
}
function baraMark(k){ var s=baraWeek()[k]; if(!s) return; HF.markDone(s.k,{name:'Bara · '+s.t, mins:s.min}); baraDetailClose(); toast('Sesi siap 💪'); baraMain(); }
/* moving by hand: free, no message used */
function baraShift(a,b){
  if(!baraCanSwap(a,b)) return;
  _ba.flash={}; baraSwap(a,b); baraS().undo=null; HF.save(); baraDetailClose(); toast('Jadual dikemas kini'); baraMain();
}
function baraAfterSession(){ baraDetailClose(); if(!_ba.view) return switchTab('home'); baraMain(); }

/* ── small pieces ── */
function baraFace(c){ return '<img class="ba-face '+c+'" src="/img/mascot/m3.png" alt="">'; }
function baraPhases(){
  var now=baraPhase(iso(0));
  return BARA_PHASES.map(function(p,i){ return '<div class="ba-phase"><i class="'+(i===now?'on':'')+'"></i><div><small>'+baraNice(p.a)+' – '+baraNice(p.z)+(i===now?' · sekarang':'')+'</small><b>'+p.name+'</b><p>'+p.note+'</p></div></div>'; }).join('');
}

/* ── the page: VIP, onboarding, or the coach ── */
function openBara(){
  if(!baraVisible()) return;
  if(_ba.uid!==HF.userId){ _ba.uid=HF.userId; _ba.srv=null; _ba.why=''; _ba.up=''; _ba.usage=null; _ba.err=''; _ba.quick=[]; _ba.busy=false; _ba.gate=false; }
  _ba.tab='coach'; _ba.view='open'; $('bara').classList.add('on');
  baraShow(); baraStatus();
}
function closeBara(){
  _ba.view=''; $('bara').classList.remove('on');
  if($('home') && $('home').style.display!=='none') renderHome();
}
function baraShow(){
  /* a VIP that ran out meets the page again, once; the free messages are still there */
  if(_ba.view==='pay') return;
  var S=baraS(), next=!baraMay()||_ba.gate||!(S.in||baraVip())||(S.in==='vip'&&!baraVip())?'gate':!S.onb?'onb':'main';
  if(next===_ba.view){
    if(next==='main') baraHead();
    if(next==='gate' && !$('ba-sheet').classList.contains('on')) baraPkg(_ba.pkg);   /* never under an open checkout */
    return;
  }
  _ba.view=next;
  if(next==='gate') baraGate(); else if(next==='onb') baraOnbStart(); else baraMain();
}
function baraX(){ return '<button class="ba-x" aria-label="Tutup" onclick="closeBara()">✕</button>'; }
function baraLong(d){ d=new Date(d); return d.getDate()+' '+BARA_MON[d.getMonth()]+' '+d.getFullYear(); }
function baraEnds(){ var n=baraDaysLeft(); return n<=1?'VIP kau tamat hari ni':'VIP kau tamat dalam '+n+' hari'; }
function baraPk(){ return BARA_PKGS.filter(function(p){ return p.id===_ba.pkg; })[0]; }
/* why she is looking at this page, said first */
function baraWhy(){
  if(baraVip()) return baraEnds()+'. Sambung sekarang, tempoh baru mula lepas '+baraLong(baraVip())+', jadi baki hari tak hilang.';
  if(_ba.why==='cap') return BARA_FREE+' mesej percuma bulan ni dah habis. Dengan VIP, '+BARA_CAP+' mesej setiap hari.';
  if(_ba.why==='checkin') return 'Check-in harian dengan ulasan Bara untuk ahli VIP.';
  if(_ba.why==='plan') return 'Pelan Ramadan 3 fasa untuk ahli VIP.';
  if(_ent.vipEnded) return 'VIP kau tamat pada '+baraLong(_ent.vipEnded)+'. Jadual, berat dan sembang kau masih ada.';
  return '';
}
function baraGate(){
  var cur=baraPk(), S=baraS(), may=baraMay(), vip=baraVip(), why=baraWhy(), inside=may && S.onb && (vip || (S.in && S.in!=='vip'));
  function row(t,a,b){ return '<tr><th scope="row">'+t+'</th><td>'+a+'</td><td>'+b+'</td></tr>'; }
  $('bara').innerHTML='<div class="ba-scr ba-gate">'+baraX()+'<div class="ba-gface">'+baraFace('big')+'</div><span class="ba-vtag">HITFAT+ VIP</span>'+
    (why?'<p class="ba-why">'+why+'</p>':'')+
    '<h1>Bara, coach peribadi kau dalam poket</h1>'+
    '<p class="ba-gsub">Coach AI yang kenal jadual, berat dan badan kau. Dia susun minggu kau, semak hari semalam, dan ubah pelan bila hidup jadi sibuk.</p>'+
    [['Jadual yang ikut hidup kau','"Rabu aku outstation" dan minggu kau terus disusun semula.'],
     ['Check-in harian 20 saat','Berat, makan, workout. Bara balas apa nak buat esok.'],
     ['Pelan Ramadan 3 fasa','Pra-Ramadan, puasa dan Syawal, supaya kau tak mula semula lepas Raya.'],
     [BARA_EX.length+' video HITFAT+','Setiap sesi guna video sebenar, ikut had lutut, belakang atau bahu kau.']].map(function(f,i){
       return '<div class="ba-feat"><i>'+(i+1)+'</i><div><b>'+f[0]+'</b><small>'+f[1]+'</small></div></div>'; }).join('')+
    '<div class="ba-pkgs">'+BARA_PKGS.map(function(p){
       return '<button class="ba-pkg'+(p.id===_ba.pkg?' on':'')+'" aria-pressed="'+(p.id===_ba.pkg)+'" onclick="baraPkg(\''+p.id+'\')"><span><b>'+p.name+'</b><small>Lebih kurang RM'+p.per+' sebulan</small></span>'+
         '<span class="ba-pr"><b>RM'+p.price+'</b>'+(p.note?'<em>'+p.note+'</em>':'')+'</span></button>'; }).join('')+'</div>'+
    '<button class="ba-gcta" onclick="baraBuy()">'+(vip?'Sambung ':'Langgan ')+cur.name+' · RM'+cur.price+'</button>'+
    '<p class="ba-fine">Bayar sekali untuk '+cur.name+'. Tak auto-renew.</p>'+
    (inside?'<button class="ba-ghost" onclick="baraBack()">Balik ke Bara</button>':
      (may&&!vip?'<button class="ba-ghost" onclick="baraEnter(\'free\')">Cuba dulu, '+BARA_FREE+' mesej percuma sebulan</button>':''))+
    (may&&baraAdmin()&&!vip&&S.in!=='admin'?'<button class="ba-ghost" onclick="baraEnter(\'admin\')">Masuk sebagai admin, tanpa bayaran</button>':
     inside&&baraAdmin()&&S.in==='admin'&&!vip?'<button class="ba-ghost" onclick="baraEnter(\'free\')">Tengok sebagai ahli percuma</button>':'')+
    '<table class="ba-cmp"><tr><td></td><th scope="col">Percuma</th><th scope="col">VIP</th></tr>'+
      row('Mesej dengan Bara',BARA_FREE+' sebulan',BARA_CAP+' sehari')+row('Jadual mingguan','✓','✓')+
      row('Ulasan check-in harian','–','✓')+row('Pelan Ramadan 3 fasa','–','✓')+'</table>'+
    '<div class="ba-how"><h4>Lepas bayar</h4><ol><li>Bayar dengan FPX atau DuitNow QR.</li><li>VIP terbuka terus dalam akaun HITFAT+ kau yang sama.</li><li>'+(S.onb?'Sambung dari jadual kau sekarang.':'Jawab 4 soalan, Bara susun minggu pertama.')+'</li></ol></div>'+
    '<p class="ba-fine">'+(BARA_LIVE?'':'Harga contoh, belum muktamad. Hanya akaun admin boleh bayar sekarang.<br>')+'VIP untuk Bara sahaja, tak termasuk langganan HITFAT+. Bara coach kecergasan, bukan doktor.</p></div><div class="ba-sheet" id="ba-sheet"></div>';
}
function baraPkg(id){ var g=$('bara').querySelector('.ba-gate'), y=g?g.scrollTop:0; _ba.pkg=id; baraGate(); g=$('bara').querySelector('.ba-gate'); if(g) g.scrollTop=y; }
/* the VIP page, from wherever something needed it */
function baraSell(why){ _ba.why=why||''; _ba.gate=true; _ba.view='sell'; baraShow(); }
function baraBack(){ _ba.gate=false; _ba.why=''; baraShow(); }
function baraEnter(as){ if(!baraMay()) return; baraS().in=as==='admin'&&baraAdmin()?'admin':'free'; _ba.gate=false; _ba.why=''; _ba.err=''; _ba.up=''; HF.save(); baraShow(); baraStatus(); }

/* ── paying: what, from when to when, how, one button (store.js payNow does the rest) ── */
function baraBuy(){
  var p=baraPk(), vip=baraVip(), from=vip?new Date(vip):new Date(), to=new Date(from);
  if(!HF.userId) return toast('Log masuk dulu untuk langgan.');
  to.setDate(to.getDate()+p.days);
  if($('pw-body')) $('pw-body').innerHTML='';             /* one #pay-go on the page */
  _paySku=p.id; payChannel=PAY_CHANNELS[0][0];
  function row(a,b){ return '<div class="ba-pay"><span>'+a+'</span><b>'+b+'</b></div>'; }
  $('ba-sheet').innerHTML='<div class="ba-sbox" role="dialog" aria-label="Bayaran"><h3>HITFAT+ VIP '+p.name+'</h3>'+
    row('Mula',vip?baraLong(from):'Hari ni')+row('Tamat',baraLong(to))+row('Auto-renew','Tak. Bayar sekali')+row('Jumlah','RM'+p.price)+
    '<div class="ba-lb">Bayar dengan</div><div class="ba-segs">'+PAY_CHANNELS.map(function(c,i){ return '<button class="paych'+(i?'':' on')+'" onclick="setPayChannel('+c[0]+')">'+c[1]+'</button>'; }).join('')+'</div>'+
    '<p class="ba-legal">Bayaran selamat melalui Bayarcash. Semua pembelian muktamad dan tidak dipulangkan. <a href="/terms" target="_blank" rel="noopener">Terma</a> · <a href="/refund" target="_blank" rel="noopener">Polisi bayaran balik</a></p>'+
    '<div class="ba-sbtns"><button onclick="baraCiClose()">Batal</button><button class="yes" id="pay-go" onclick="payNow()">Bayar RM'+p.price+'</button></div></div>';
  $('ba-sheet').classList.add('on');
}
/* Back from the bank. The date is compared with the one kept before paying, so
   a payment that settled before the app opened is still seen. */
function baraAwaitPay(){
  var from='', n=0, uid=HF.userId;
  try{ from=localStorage.getItem('hf_vip_from')||''; }catch(e){}
  _ba.uid=uid; _ba.srv=null; _ba.gate=false; _ba.why=''; _ba.view='pay'; $('bara').classList.add('on'); baraPaid('wait');
  function look(){
    return refreshPurchases().then(null,function(){}).then(function(){
      if(uid!==HF.userId) return;
      if(liveDate(_ent.vipUntil) && _ent.vipUntil!==from){
        try{ localStorage.removeItem('hf_vip_from'); }catch(e){}
        baraS().in='vip'; HF.save(); _ba.err=''; _ba.up='';
        if(_ba.view==='pay') baraPaid('ok'); else toast('VIP kau dah aktif');
        return;
      }
      if(++n>=9){ if(_ba.view==='pay') baraPaid('late'); return; }
      setTimeout(look,3000);
    });
  }
  return look();
}
function baraPaid(st){
  var S=baraS(), v={
    wait:['…','Mengesahkan bayaran','Biasanya beberapa saat je. Biarkan skrin ni terbuka.',''],
    ok:['✓','Selamat datang ke VIP','Bara terbuka sampai '+baraLong(_ent.vipUntil||new Date())+'. '+BARA_CAP+' mesej setiap hari, check-in dan pelan Ramadan.',
      '<button class="ba-gcta" onclick="baraPayDone()">'+(S.onb?'Sembang dengan Bara':'Mula, 4 soalan je')+'</button>'],
    late:['?','Bayaran belum disahkan','Kalau kau dah bayar, VIP akan terbuka sendiri bila bank sahkan. Jangan bayar dua kali. Kalau tadi kau batalkan, tiada caj dan kau boleh cuba lagi.',
      '<button class="ba-gcta" onclick="baraAwaitPay()">Semak semula</button><button class="ba-ghost" onclick="baraPayDone(1)">Balik ke pakej</button>']
  }[st];
  $('bara').innerHTML='<div class="ba-scr ba-paid">'+baraX()+baraFace('big')+'<div class="ba-badge '+st+'">'+v[0]+'</div><h1 role="status">'+v[1]+'</h1><p class="ba-gsub">'+v[2]+'</p>'+v[3]+'</div>';
}
function baraPayDone(again){ _ba.view='open'; _ba.gate=!!again; _ba.tab='coach'; baraShow(); baraStatus(); }

/* ── four questions ── */
function baraOnbStart(){
  var m=baraS().me, me=baraMe();
  _ba.ob={step:0, goal:m.goal||'turun berat', days:me.days, limits:(m.limits||[]).slice(), kg:me.weightKg||'', goalKg:me.goalKg||'', name:me.name==='kawan'?'':me.name};
  baraOnb();
}
function baraOnb(err){
  var o=_ba.ob, s=o.step, h='';
  function opt(on,go,t,sub){ return '<button class="ba-opt'+(on?' on':'')+'" aria-pressed="'+!!on+'" onclick="'+go+'"><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button>'; }
  if(s===0) h='<h2>Apa matlamat kau?</h2><p>Bara susun semua ikut matlamat ni.</p>'+
    [['turun berat','Turun berat','Buang lemak, badan lebih ringan'],['kekal berat','Kekal berat, lebih fit','Badan lebih kuat dan bertenaga'],['jaga badan masa Ramadan','Jaga badan masa Ramadan','Kekal aktif sampai Raya']]
      .map(function(x){ return opt(o.goal===x[0],"baraOb('goal','"+x[0]+"')",x[1],x[2]); }).join('');
  if(s===1) h='<h2>Berat kau sekarang?</h2><p>Bara guna untuk ukur progres. Disimpan dalam akaun kau.</p>'+
    '<label class="ba-fl" for="ba-obkg">Berat sekarang (kg)</label><input class="ba-in" id="ba-obkg" type="text" inputmode="decimal" autocomplete="off" placeholder="contoh 78.4" value="'+hesc(o.kg)+'">'+
    '<label class="ba-fl" for="ba-obgoal">Berat sasaran (kg)</label><input class="ba-in" id="ba-obgoal" type="text" inputmode="decimal" autocomplete="off" placeholder="contoh 68" value="'+hesc(o.goalKg)+'">';
  if(s===2) h='<h2>Berapa hari seminggu boleh workout?</h2><p>Lebih kurang 20 minit satu sesi, boleh buat di rumah.</p>'+
    [[3,'3 hari','Isnin, Rabu, Jumaat'],[4,'4 hari','Tambah jalan pantas hari Selasa'],[5,'5 hari','Tambah kardio hari Sabtu']]
      .map(function(x){ return opt(o.days===x[0],"baraOb('days',"+x[0]+")",x[1],x[2]); }).join('');
  if(s===3) h='<h2>Ada bahagian badan yang perlu dijaga?</h2><p>Bara elak latihan yang bebankan bahagian ni.</p><div class="ba-lim">'+
    ['knee','back','shoulder'].map(function(k){ return opt(baraHas(o.limits,k),"baraOb('lim','"+k+"')",BARA_LIM[k]); }).join('')+opt(!o.limits.length,"baraOb('lim','')",'Tiada')+'</div>'+
    '<label class="ba-fl" for="ba-obname">Bara nak panggil kau apa?</label><input class="ba-in" id="ba-obname" type="text" maxlength="24" autocomplete="given-name" placeholder="contoh Aina" value="'+hesc(o.name)+'">';
  $('bara').innerHTML='<div class="ba-scr ba-onb"><div class="ba-otop"><div class="ba-dots">'+[0,1,2,3].map(function(i){ return '<i class="'+(i<=s?'on':'')+'"></i>'; }).join('')+
    '</div><button class="ba-skip" onclick="baraOnbSkip()">Langkau</button></div><div class="ba-ostep">'+h+'</div><div class="ba-oerr" role="alert">'+hesc(err||'')+'</div>'+
    '<div class="ba-obtns">'+(s?'<button onclick="baraOnbBack()">Balik</button>':'')+'<button class="yes" onclick="baraOnbNext()">'+(s===3?'Mula dengan Bara':'Seterusnya')+'</button></div></div>';
}
function baraObRead(){
  var o=_ba.ob;
  if(o.step===1){ o.kg=$('ba-obkg').value; o.goalKg=$('ba-obgoal').value; }
  if(o.step===3) o.name=$('ba-obname').value.replace(/^\s+|\s+$/g,'').slice(0,24);
}
function baraOb(k,v){
  var o=_ba.ob, i; baraObRead();
  if(k!=='lim') o[k]=v;
  else if(!v) o.limits=[];
  else { i=o.limits.indexOf(v); if(i<0) o.limits.push(v); else o.limits.splice(i,1); }
  baraOnb();
}
function baraOnbBack(){ baraObRead(); if(_ba.ob.step) _ba.ob.step--; baraOnb(); }
function baraOnbNext(){
  var o=_ba.ob, a, b, h=(HF.data.nutrition||{}).h, low;
  baraObRead();
  if(o.step===1){
    a=baraNum(o.kg); b=baraNum(o.goalKg);
    if(!a || !b) return baraOnb('Isi berat sekarang dan berat sasaran dalam kg.');
    if(o.goal==='turun berat' && b>=a) return baraOnb('Untuk turun berat, sasaran mesti kurang dari berat sekarang.');
    /* a healthy floor, when the app knows her height (BMI 18.5) */
    low=h?Math.ceil(18.5*h*h/10000):0;
    if(low && b<low && b<a) return baraOnb('Sasaran tu terlalu rendah untuk tinggi kau. Paling rendah yang sihat lebih kurang '+low+' kg.');
    o.kg=a; o.goalKg=b;
  }
  if(o.step<3){ o.step++; return baraOnb(); }
  baraOnbDone();
}
function baraOnbDone(){
  var o=_ba.ob, S=baraS(), c, lim;
  S.me={name:o.name, goal:o.goal, days:o.days, limits:o.limits, startKg:S.me.startKg||o.kg, goalKg:o.goalKg};
  logWeight(o.kg); HF.data.goalKg=o.goalKg;
  S.onb=true; S.hist=[]; S.wk=''; S.undo=null;
  c=baraCount(); lim=o.limits.map(function(k){ return BARA_LIM[k].toLowerCase(); });
  baraPush({r:'b', m:'fit', t:baraGreet()+' '+baraMe().name+'! '+(baraVip()?'Selamat datang ke Bara VIP.':'Aku Bara.')+'\n\nAku dah susun '+c.n+' sesi untuk baki minggu ni'+(lim.length?', semua jaga '+lim.join(' dan '):'')+
    '. '+(o.kg===o.goalKg?'Sasaran kau, kekal '+o.kg+' kg':'Sasaran kau '+o.kg+' kg ke '+o.goalKg+' kg')+', langkah demi langkah. Tengok tab Jadual, atau tanya aku apa-apa.'});
  _ba.quick=[]; HF.save(); baraShow();
}
function baraOnbSkip(){ baraS().onb=true; HF.save(); baraShow(); }
function baraGreet(){ var h=new Date().getHours(); return h<12?'Pagi':h<15?'Tengah hari':h<19?'Petang':'Malam'; }

/* ── the three tabs ── */
function baraTab(t){ _ba.tab=t; baraMain(); }
function baraMain(){
  var t=_ba.tab, old=$('ba-msg')?$('ba-msg').value:'';
  if(_ba.view!=='main') return;
  baraWeek();
  $('bara').innerHTML='<div class="ba-scr"><div class="ba-pane" id="ba-pane">'+(t==='coach'?baraCoach():t==='week'?baraJadual():baraProgres())+'</div>'+
    '<div class="ba-tabs">'+[['coach','💬','Coach'],['week','📅','Jadual'],['prog','📈','Progres']].map(function(x){
      return '<button class="'+(t===x[0]?'on':'')+'" onclick="baraTab(\''+x[0]+'\')"><span>'+x[1]+'</span>'+x[2]+'</button>'; }).join('')+'</div></div>'+
    '<div class="ba-scr ba-detail" id="ba-detail"></div><div class="ba-sheet" id="ba-sheet"></div>';
  if(t==='coach'){ $('ba-msg').value=old; baraHead(); baraChat(); }
  _ba.flash={};
}
function baraCoach(){
  return '<div class="ba-hdr">'+baraFace('mid')+'<div><h1>Bara</h1><p>Coach turun berat kau</p></div><button class="ba-use" id="ba-use" onclick="baraFree()?baraSell(\'\'):baraTab(\'prog\')"></button>'+baraX()+'</div>'+
    '<div id="ba-head"></div><div class="ba-chat" id="ba-chat" aria-live="polite"></div><div class="ba-quick" id="ba-quick"></div>'+
    '<div class="ba-inbar"><input id="ba-msg" type="text" maxlength="500" placeholder="Cakap dengan Bara..." autocomplete="off" enterkeyhint="send" onkeydown="if(event.keyCode===13&&!event.isComposing)baraSendBox()">'+
    '<button class="ba-send" aria-label="Hantar" onclick="baraSendBox()">➤</button></div>';
}
/* today at a glance, and the check-in */
function baraHead(){
  var me, s, done, lost, left, k;
  if(!$('ba-head') || _ba.tab!=='coach') return;
  me=baraMe(); k=baraToday(); s=baraWeek()[k]; done=baraDone(s); left=Math.max(0,baraCap()-baraUsed());
  lost=me.startKg&&me.weightKg?baraR1(me.startKg-me.weightKg):0;
  $('ba-use').textContent=left+(baraFree()?' percuma lagi':' mesej lagi'); $('ba-use').className='ba-use'+(left<=(baraFree()?1:3)?' low':'');
  $('ba-head').innerHTML=(baraVip()&&baraDaysLeft()<=7?'<button class="ba-renew" onclick="baraSell(\'renew\')"><span>'+baraEnds()+'</span><b>Sambung ›</b></button>':'')+'<div class="ba-today">'+
    '<button onclick="'+(s?'baraDay('+k+')':"baraTab('week')")+'"><small>Hari ni</small><b>'+(s?hesc(s.t):'Hari rehat')+'</b><span>'+(s?(done?'✓ Siap':s.min+' min ›'):'Tengok jadual ›')+'</span></button>'+
    '<button onclick="'+(me.weightKg?"baraTab('prog')":'baraWeigh()')+'"><small>Berat</small><b>'+(me.weightKg?me.weightKg+' kg':'Belum ada')+'</b><span>'+(!me.weightKg?'Log berat ›':lost>0?'Turun '+lost+' kg ›':me.goalKg?'Sasaran '+me.goalKg+' kg ›':'Progres ›')+'</span></button>'+
    '<button onclick="baraSend(\'Makan apa lagi hari ni untuk cukupkan protein?\')"><small>Protein</small><b>'+me.proteinToday+(me.proteinTarget?' / '+me.proteinTarget:'')+'g</b>'+
      (me.proteinTarget?'<i class="ba-bar"><i style="width:'+Math.min(100,Math.round(100*me.proteinToday/me.proteinTarget))+'%"></i></i>':'')+'<span>Tanya Bara ›</span></button></div>'+
    '<div class="ba-ci'+(baraChecked()?' done':'')+'">'+baraFace('sm')+'<div><b>'+(baraChecked()?'Check-in hari ni siap':'Macam mana semalam?')+'</b><small>'+(baraChecked()?baraStreak()+' hari berturut':'Berat, makan, workout. 20 saat.')+'</small></div>'+
      (baraChecked()?'':'<button onclick="baraCiOpen()">Check-in</button>')+'</div>';
}
function baraQuicks(){
  if(_ba.quick.length) return _ba.quick;
  return [baraMoveHint(),'Workout hari ni','Tunjuk pelan Ramadan aku','Makan apa malam ni?'].filter(function(x){ return !!x; });
}
function baraChat(){
  var S=baraS(), h=S.hist, box=$('ba-chat'), last=-1, i, me;
  if(!box || _ba.view!=='main' || _ba.tab!=='coach') return;
  for(i=0;i<h.length;i++) if(h[i].mv) last=i;
  if(!h.length){ me=baraMe(); h=[{r:'b',m:'fit',t:baraGreet()+' '+me.name+'! Aku boleh alih jadual kau, semak hari semalam, dan susun pelan Ramadan. Tanya je.'}]; }
  box.innerHTML=h.map(function(x,j){ return x.r==='u'?'<div class="ba-row me"><div class="ba-bub">'+hesc(x.t)+'</div></div>':baraSaid(x,j===last && !!S.undo && S.undo.wk===S.wk); }).join('')+
    (_ba.busy?'<div class="ba-row">'+baraFace('sm')+'<div class="ba-bub wait">Bara sedang fikir…</div></div>':'')+
    (_ba.err?'<div class="ba-row">'+baraFace('sm')+'<div class="ba-bub err">'+hesc(_ba.err)+(_ba.up?'<button class="ba-up" onclick="baraSell(\''+_ba.up+'\')">Tengok VIP</button>':'')+'</div></div>':'');
  $('ba-quick').innerHTML=_ba.busy?'':baraQuicks().map(function(t,j){ return '<button onclick="baraQuick('+j+')">'+hesc(t)+'</button>'; }).join('');
  baraHead(); box.scrollTop=box.scrollHeight;
}
function baraSaid(x,undo){
  var doc=x.s==='see_doctor', o='<div class="ba-row">'+baraFace('sm')+'<div class="ba-col">'+
    '<span class="ba-mode '+(doc?'doc':x.m||'fit')+'">'+(doc?'JUMPA PAKAR':BARA_MODE[x.m]||'')+'</span><div class="ba-bub'+(doc?' warn':'')+'">'+hesc(x.t)+'</div></div></div>', L=baraLib(), v, cs='';
  if(x.mv) o+='<div class="ba-moved">'+(x.un?'<b>Okay, jadual balik macam asal.</b>':'<b>Jadual minggu ni dikemas kini</b>'+x.mt.map(function(t){ return '<div>'+hesc(t)+'</div>'; }).join('')+(undo?'<button onclick="baraUndo()">Batal</button>':''))+'</div>';
  if(x.mx) o+='<div class="ba-moved"><b>Jadual tak berubah</b><div>Sesi yang dah siap, atau hari yang dah lepas, tak boleh dialih.</div></div>';
  if((v=x.rv)) o+='<div class="ba-review"><h3>'+hesc(v.headline)+'</h3>'+(v.good?'<p class="g">✓ '+hesc(v.good)+'</p>':'')+(v.fix?'<p class="f">→ '+hesc(v.fix)+'</p>':'')+(v.tomorrow?'<div><small>SETERUSNYA</small>'+hesc(v.tomorrow)+'</div>':'')+'</div>';
  if(x.pl) o+='<div class="ba-plan"><small>PELAN CADANGAN</small><h3>Program Ramadan HITFAT+</h3>'+baraPhases()+'<p class="ba-small">Tarikh Ramadan dan Raya anggaran, ikut pengumuman rasmi.</p>'+
    (baraS().plan?'<b class="ok">✓ '+baraPlanText()+'</b>':'<button class="yes" onclick="baraPlan(1)">Simpan pelan</button>')+'</div>';
  (x.c||[]).forEach(function(c){
    var e, t, tag;
    if(c.kind==='exercise'){ e=L.ex[c.id]; if(!e) return; t=e.n; tag='VIDEO'; }
    else if(c.kind==='program'){ e=L.prog[c.id]&&findProg(c.id); if(!e) return; t=e.name; tag='PROGRAM'; }
    else { e=BARA_ACT[c.id]; if(!e) return; t=e[0]; tag=c.id==='log_weight'?'BERAT':'NUTRISI'; }
    cs+='<button class="ba-card '+hesc(c.kind)+'" onclick="baraCard(\''+hesc(c.kind)+'\',\''+hesc(c.id)+'\')"><span class="ba-th"><em>'+tag+'</em><i>'+(c.kind==='exercise'?'▶':'›')+'</i>'+(c.kind==='exercise'?'<u>'+(e.db.dur||45)+' saat</u>':'')+'</span><b>'+hesc(t)+'</b><small>'+hesc(c.why||(c.kind==='action'?e[1]:''))+'</small></button>';
  });
  return o+(cs?'<div class="ba-cards">'+cs+'</div>':'');
}
function baraJadual(){
  var w=baraWeek(), t=baraToday(), c=baraCount();
  return '<div class="ba-ph"><h2>Jadual</h2>'+baraX()+'</div><div class="ba-pscroll"><div class="ba-week"><div class="ba-wh"><div><b>Minggu ni</b><small>'+c.mdone+' daripada '+c.min+' min · '+c.done+' sesi siap</small></div><span>🔥 '+baraStreak()+' hari</span></div>'+
    w.map(function(s,k){
      var d=baraDone(s), miss=s && !d && k<t;
      return '<button class="ba-wd'+(k===t?' today':'')+(_ba.flash[k]?' moved':'')+'"'+(s?' onclick="baraDay('+k+')"':' disabled')+'><span class="ba-dt"><small>'+BARA_DAYS[k].slice(0,3)+'</small><b>'+baraDate(baraDayISO(k)).getDate()+'</b></span>'+
        (s?'<span class="ba-wb"><b>'+(d?'✓ ':'')+hesc(s.t)+'</b><small>'+s.min+' min'+(s.ex.length?' · '+s.ex.length+' video':'')+(s.puasa?' · lepas berbuka':'')+(miss?' · terlepas, boleh alih':'')+'</small><i style="width:'+Math.min(100,s.min*3)+'%;background:'+(BARA_COL[s.kind]||'#888')+'"></i></span><span class="ba-chev">›</span>':'<span class="ba-wb rest">Rehat</span>')+'</button>';
    }).join('')+'</div><p class="ba-small">Nak alih sesi? Tekan hari tu, atau cakap je dengan Bara di tab Coach.</p>'+
    '<div class="ba-box"><h4>Pelan Ramadan HITFAT+</h4>'+baraPhases()+'<p class="ba-small">'+(baraS().plan?'✓ '+baraPlanText():'Bila disimpan, jadual mingguan kau ikut fasa ni.')+' Tarikh Ramadan dan Raya anggaran, ikut pengumuman rasmi.</p>'+
    '<div class="ba-brow">'+(baraS().plan?'<button onclick="baraPlan(0)">Buang pelan</button>':'<button class="yes" onclick="baraPlan(1)">Simpan pelan</button>')+'<button onclick="baraAsk(\'Tunjuk pelan Ramadan aku\')">Bincang dengan Bara</button></div></div></div>';
}
function baraChart(){
  var me=baraMe(), from=iso(-28), p=weightLog().filter(function(x){ return x.iso>=from; }), W=340, H=150, i, lo, hi, a, span, d='', g=me.goalKg;
  if(!p.length) return '<p class="ba-small">Belum ada berat dalam 4 minggu ni.</p>';
  lo=hi=p[0].kg; for(i=0;i<p.length;i++){ lo=Math.min(lo,p[i].kg); hi=Math.max(hi,p[i].kg); }
  var top=hi, bot=lo; if(g && g<lo && g>lo-4) bot=g; top+=0.5; bot-=0.5;
  a=p[0].iso; span=daysBetween(a,p[p.length-1].iso)||1;
  function X(s){ return p.length<2?W/2:36+(W-50)*daysBetween(a,s)/span; }
  function Y(v){ return 10+(H-36)*(top-v)/(top-bot); }
  for(i=0;i<p.length;i++) d+=(i?'L':'M')+X(p[i].iso).toFixed(1)+' '+Y(p[i].kg).toFixed(1);
  return '<svg class="ba-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Berat dari '+p[0].kg+' kg ke '+p[p.length-1].kg+' kg">'+
    (g && g>bot && g<top?'<path d="M36 '+Y(g).toFixed(1)+'H'+(W-10)+'" stroke="#5fcf6f" stroke-dasharray="4 4"/><text x="'+(W-10)+'" y="'+(Y(g)-4).toFixed(1)+'" fill="#5fcf6f" text-anchor="end">Sasaran '+g+' kg</text>':'')+
    '<path d="'+d+'" fill="none" stroke="#ff7a3d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="'+X(p[p.length-1].iso).toFixed(1)+'" cy="'+Y(p[p.length-1].kg).toFixed(1)+'" r="4.5" fill="#ff7a3d"/>'+
    '<text x="0" y="'+(Y(hi)+4).toFixed(1)+'">'+hi+'</text>'+(hi-lo>0.6?'<text x="0" y="'+(Y(lo)+4).toFixed(1)+'">'+lo+'</text>':'')+
    (p.length>1?'<text x="36" y="'+(H-4)+'">'+baraNice(a)+'</text>':'')+'<text x="'+(W-10)+'" y="'+(H-4)+'" text-anchor="end">'+baraNice(p[p.length-1].iso)+'</text></svg>';
}
function baraProgres(){
  var me=baraMe(), c=baraCount(), lost=me.startKg&&me.weightKg?baraR1(me.startKg-me.weightKg):0, left=me.weightKg&&me.goalKg?baraR1(me.weightKg-me.goalKg):0, cal='', k, u=baraUsed(), cap=baraCap(), mode=baraMode(), ck=baraS().checks;
  for(k=13;k>=0;k--) cal+='<div class="'+(baraHas(ck,iso(-k))?'on':'')+(k?'':' now')+'"><small>'+BARA_DAYS[(baraDate(iso(-k)).getDay()+6)%7].charAt(0)+'</small><b>'+baraDate(iso(-k)).getDate()+'</b></div>';
  return '<div class="ba-ph"><h2>Progres</h2>'+baraX()+'</div><div class="ba-pscroll"><div class="ba-box"><h4>Berat</h4><div class="ba-kg">'+(me.weightKg?me.weightKg+' kg':'–')+'</div><p class="ba-sub">'+
      [me.weightKg&&me.startKg?(lost>0?'Turun '+lost+' kg sejak mula':'Mula '+me.startKg+' kg'):'', me.goalKg?(left>0?left+' kg lagi ke sasaran':'sasaran '+me.goalKg+' kg dah capai'):''].filter(function(x){ return x; }).join(' · ')+'</p>'+baraChart()+
      '<div class="ba-brow"><button onclick="baraWeigh()">Log berat</button><button onclick="baraAsk(\'Macam mana progres aku setakat ni?\')">Tanya Bara</button></div></div>'+
    '<div class="ba-stats"><div><b>'+c.done+'/'+c.n+'</b><small>Sesi minggu ni</small></div><div><b>'+baraStreak()+'</b><small>Hari check-in berturut</small></div><div><b>'+u+'/'+cap+'</b><small>'+(mode==='free'?'Mesej percuma bulan ni':'Mesej hari ni')+'</small></div></div>'+
    '<div class="ba-box"><h4>Check-in 14 hari</h4><div class="ba-cal">'+cal+'</div></div>'+
    '<div class="ba-box"><h4>Langganan</h4><p class="ba-vip">'+(mode==='vip'?'VIP · aktif hingga '+baraLong(baraVip()):mode==='free'?'Percuma':'Akses admin, tiada bayaran')+'</p>'+
      '<i class="ba-bar"><i class="o" style="width:'+Math.min(100,Math.round(100*u/cap))+'%"></i></i><p class="ba-small">'+Math.max(0,cap-u)+(mode==='free'?' mesej percuma lagi bulan ni. VIP dapat '+BARA_CAP+' sehari.':' mesej lagi hari ni. Had baru setiap hari. Check-in tak dikira.')+(mode==='vip'?' Tak auto-renew.':'')+'</p>'+
      '<div class="ba-brow"><button'+(mode==='free'?' class="yes"':'')+' onclick="baraSell(\''+(mode==='vip'?'renew':'')+'\')">'+(mode==='vip'?'Sambung VIP':mode==='free'?'Langgan VIP':'Halaman VIP')+'</button><button onclick="baraRedo()">Ubah jawapan aku</button></div></div>'+
    (_ba.srv&&_ba.srv.admin?'<div class="ba-box" id="ba-cost">'+baraCostHTML()+'</div>':'')+'</div>';
}
function baraRedo(){ baraS().onb=false; HF.save(); baraShow(); }
/* admins: what each member's tokens came to */
function baraCostHTML(){
  var u=_ba.usage;
  return '<h4>Kos token (admin)</h4>'+(!u?'<div class="ba-brow"><button onclick="baraCost()">Tunjuk 30 hari lepas</button></div>':u.err?'<p class="ba-small">'+hesc(u.err)+'</p>':
    !u.rows.length?'<p class="ba-small">Belum ada mesej.</p>':u.rows.map(function(r){
      return '<div class="ba-cost"><span><b>'+hesc(r.email||r.user_id)+'</b><small>'+r.chats+' mesej · '+r.checkins+' check-in'+(+r.failed?' · '+r.failed+' gagal':'')+'</small></span><span><b>US$'+Number(r.cost_usd).toFixed(3)+'</b><small>'+(+r.tokens_in).toLocaleString('en-MY')+' masuk · '+(+r.tokens_out).toLocaleString('en-MY')+' keluar</small></span></div>'; }).join(''));
}
function baraCost(){
  return baraCall({action:'usage'}).then(function(j){ _ba.usage=j; },function(e){ _ba.usage={err:e.msg}; }).then(function(){ if($('ba-cost')) $('ba-cost').innerHTML=baraCostHTML(); });
}

/* ── the doors: Home and Me ── */
function baraHomeCard(){
  if(!baraVisible()) return '';
  var S=baraS(), s=S.onb?baraWeek()[baraToday()]:null;
  return '<div class="ba-home" onclick="openBara()">'+baraFace('mid')+'<div><small>HITFAT+ VIP'+(BARA_LIVE?'':' · admin sahaja')+'</small><b>'+(S.onb?(baraChecked()?(s?hesc(s.t):'Hari rehat'):'Macam mana semalam?'):'Bara, coach turun berat kau')+'</b><span>'+
    (baraVip()&&baraDaysLeft()<=7?baraEnds():S.onb?(baraChecked()?(s?(baraDone(s)?'Siap hari ni':s.min+' min hari ni'):'Tengok jadual minggu ni'):'Check-in 20 saat'):'Jadual, check-in dan pelan Ramadan')+'</span></div><i>›</i></div>';
}
function baraMeRow(){ return baraVisible()?'<div class="glist">'+grow('spark','Bara VIP',BARA_LIVE?'Coach AI':'Admin sahaja','openBara()')+'</div>':''; }

/* iPhone: the keyboard covers a fixed page instead of shrinking it, so the page follows what is really visible */
if(typeof window!=='undefined' && window.visualViewport && window.visualViewport.addEventListener){
  var baraFit=function(){
    var v=window.visualViewport, b=$('bara'), kb=window.innerHeight-v.height>120;
    if(!b || !_ba.view) return;
    b.style.height=kb?v.height+'px':''; b.style.top=kb?v.offsetTop+'px':''; b.style.bottom=kb?'auto':'';
    b.classList.toggle('kb',kb);
    if(kb && $('ba-chat')) $('ba-chat').scrollTop=$('ba-chat').scrollHeight;
  };
  window.visualViewport.addEventListener('resize',baraFit); window.visualViewport.addEventListener('scroll',baraFit);
}
