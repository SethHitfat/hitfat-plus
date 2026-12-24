/* ═══════════════ TRAIN · Fitness+ structure ═══════════════
   Four segments behind a pill control, and each section built to the pattern it
   copies: sampler strip, activity tiles, big programs, gradient browse tiles,
   and a workout list. Content is HITFAT+'s own.                               */

let trSeg='explore', _trPick=false, _trAuto=false;
/* (24 Dec 2026) with a plan under way the first look at Train is For You, where that plan is; without one, Explore.
   Once a pill is tapped the choice is theirs. */
function trOpen(){
  if(_trPick || trSeg!=='explore') return;
  if(contentOpen() && trainingPlans().some(p=>progDone(p.id)>0&&progDone(p.id)<progDays(p))){ trSeg='foryou'; _trPick=_trAuto=true; }
}
const TR_SEGS=[['foryou','For You'],['explore','Explore'],['plans','Plans'],['recovery','Recovery'],['bar','HITFAT BAR'],['library','Library']]
  .filter(s=>BAR_ENABLED || s[0]!=='bar');
function setTrSeg(s){
  /* Remember where we came from BEFORE overwriting trSeg — openStore() runs
     after this assignment and would only ever see 'store'. */
  if(s==='store' && trSeg!=='store') _storeBackSeg=trSeg;
  _trPick=true; _trAuto=false;
  trSeg=s; renderTrain(); $('screen').scrollTop=0;
}

function fsec(title,sub,chev){
  return '<div class="fsec"><div class="ft">'+title+(chev?'<span class="cv">›</span>':'')+'</div>'+
         (sub?'<div class="fs">'+sub+'</div>':'')+'</div>';
}
function grad(p){ return 'radial-gradient(circle at 78% 16%,'+hexA(p.ac||p.c1,.34)+',transparent 58%),'+
                         'linear-gradient(158deg,'+(p.c1||'#222')+','+(p.c2||'var(--cardbot)')+')'; }
/* how long a plan runs: weeks, or the days a program sold on its own is named for */
function planLenShort(p){ return p.oneTime ? progDays(p)+' days' : p.weeks.length+' wk'; }
function metaOf(p){ return p.weeks ? (planLenShort(p)+' · '+p.level) : (p.dur+'min · '+p.level); }

/* landscape card — image on top, title and meta UNDER it (the sampler pattern) */
function flandCard(p,badge){
  return '<div class="fland" onclick="openProgram(\''+p.id+'\')">'+
    '<div class="im">'+hpoArt(p,{ar:FA.card})+(badge?'<span class="fnew">'+badge+'</span>':'')+lockTag(p)+'</div>'+
    '<div class="t">'+p.name+'</div><div class="m">'+metaOf(p)+'</div></div>';
}
/* This Week, without people (16 Oct): a typographic tile in one of the
   studio backdrop colours, so the row reads as "this week's sessions" and
   the photo rows below stay the premium ones. Name big, then minutes,
   level, moves and kit; the goal's glyph large and faint in the corner. */
const FWEEK={'Fat Loss':[['#B3121B','#FFFFFF'],['#C4561E','#FFFFFF']],
             'Strength':[['#3A3A3E','#FFFFFF'],['#2F4A68','#FFFFFF'],['#4A5240','#FFFFFF']],
             'Core':[['#D8C3A0','#1A1A1A'],['#C9962E','#1A1A1A']]};
function fweekKit(p){
  const kit={}; (p.ex||[]).forEach(n=>{ const e=(typeof DB!=='undefined')&&DB.find(x=>x.n===n); const q=e&&e.eq; if(q && !/body ?weight|none/i.test(q)) kit[q]=1; });
  const k=Object.keys(kit); return k.length?k.slice(0,2).join(' & '):'No equipment';
}
function fweekCard(p,badge,i){
  const set=FWEEK[p.goal]||[['#2F4A68','#FFFFFF']], c=set[i%set.length];
  const ic={'Fat Loss':'flame','Strength':'workout','Core':'target'}[p.goal]||'sunrise';
  const n=(p.ex||[]).length;
  return '<div class="fweek" onclick="openProgram(\''+p.id+'\')" style="--wk:'+c[0]+';--wkt:'+c[1]+'">'+
    '<span class="fw-ic">'+glyph(ic)+'</span>'+
    '<div class="fw-top">'+(badge?'<span class="fw-new">'+badge+'</span>':'<span></span>')+lockTag(p)+'</div>'+
    '<div class="fw-b"><div class="fw-g">'+(p.goal||'Workout').toUpperCase()+'</div>'+
    '<div class="fw-t">'+p.name+'</div>'+
    '<div class="fw-m"><b>'+p.dur+'</b> min <span class="fw-lv fw-'+String(p.level||'').toLowerCase()+'">'+p.level+'</span></div>'+
    '<div class="fw-k">'+(n?n+' moves · ':'')+fweekKit(p)+'</div></div></div>';
}
/* tall activity tile — photo with a light label bar across the bottom */
function factCard(a){
  return '<div class="fact" onclick="openActivity(\''+a.k+'\')">'+
    '<div class="im" style="background-image:url(\''+a.img+'\')"></div>'+
    '<div class="lb">'+a.n+'</div></div>';
}
/* big program card — title over the image */
/* Top Programs as tall posters (16 Oct): the studio photo, a HITFAT ORIGINAL
   tag on the signature plans, the name, how long and how often, the level
   pill, and once started the week it is on with a bar. A program whose own
   picture is a poster with words on it shows its clean card picture here. */
const FBIG_IMG={wl30:'/img/p/wl30-card.jpg'};
function fbigCard(p){
  const img=FBIG_IMG[p.id]||progImg(p), sig=/^sig\d/.test(p.id);
  const tot=progDays(p), done=progDone(p.id), on=done>0 && done<tot;
  const len=p.oneTime ? (p.sub||(tot+' days')) : p.weeks ? p.weeks.length+' weeks · '+planPerWeek(p)+'x a week' : p.dur+' min';
  const lv=String(p.level||'');
  let foot;
  if(on){ const wk=p.weeks?Math.min(p.weeks.length,Math.floor(done/Math.max(1,(p.weeks[0].days||[]).length))+1):0;
    foot='<div class="fp-bar"><i style="width:'+Math.round(done/tot*100)+'%"></i></div><div class="fp-m">'+(wk?'WEEK '+wk+' OF '+p.weeks.length:'DAY '+(done+1)+' OF '+tot)+'</div>'; }
  else foot='<div class="fp-m">'+(lv?'<span class="fw-lv fw-'+lv.toLowerCase()+'">'+lv+'</span> ':'')+(p.weeks?planSessions(p)+' workouts':'')+'</div>';
  return '<div class="fbig fbp2" onclick="openProgram(\''+p.id+'\')" style="background-image:url(\''+img+'\')'+(FBIG_IMG[p.id]?';background-position:50% 20%':hasPhoto(p)?';'+imgPos(p,FA.poster):'')+'">'+
    '<div class="ov"></div>'+(sig?'<span class="fp-tag">HITFAT ORIGINAL</span>':p.oneTime?'<span class="fp-tag">PROGRAM</span>':'')+lockTag(p)+
    '<div class="in"><div class="t">'+p.name+'</div><div class="s">'+len+'</div>'+foot+'</div></div>';
}
/* Training days, not calendar days: what "18 EPISODES" counts on Fitness+. */
function planSessions(p){ let n=0; (p.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>{ if(!d.rest) n++; })); return n; }
function planPerWeek(p){ const w=(p.weeks||[])[0]; return w ? (w.days||[]).filter(d=>!d.rest).length : 0; }

/* ── Browse Programs: the bright category tiles ── */
const BROWSE=[
  {k:'Fat Loss',  n:'Fat Loss',          g:'linear-gradient(135deg,#8A0F12 0%,#E0341E 55%,#FF8A3D 100%)', ic:'flame'},
  {k:'Strength',  n:'Strength',          g:'linear-gradient(135deg,#1C1C1E 0%,#5A0A0E 55%,#DC1A22 100%)', ic:'workout'},
  {k:'Core',      n:'Core & Abs',        g:'linear-gradient(135deg,#3A2600 0%,#A87400 55%,#FFC21A 100%)', ic:'target'},
  {k:'Beginner',  n:'Easy to Start',     g:'linear-gradient(135deg,#2C2C2E 0%,#5A4A1E 55%,#D9A21A 100%)', ic:'sunrise'},
  {k:'Short',     n:'Four Weeks or Less',g:'linear-gradient(135deg,#2A0608 0%,#8E1218 55%,#E8424A 100%)', ic:'clock'},
  {k:'Long',      n:'The Long Game',     g:'linear-gradient(135deg,#0B0B0C 0%,#3A3A3C 55%,#8E8E93 100%)', ic:'trophy'}
];
function planGroup(k){
  const all=trainingPlans().filter(p=>p.id!=='custom');
  if(k==='Short') return all.filter(p=>p.weeks.length<=4).sort((a,b)=>a.weeks.length-b.weeks.length);
  if(k==='Long')  return all.filter(p=>p.weeks.length>=6);
  if(k==='Beginner') return all.filter(p=>p.level==='Beginner');
  return all.filter(p=>p.goal===k);
}
function fcat(b){
  return '<div class="ftile fcat" onclick="openPlanGroup(\''+b.k+'\')" style="background:'+b.g+'">'+
    '<div class="t">'+b.n+'</div><div class="ic">'+glyph(b.ic)+'</div></div>';
}
function openPlanGroup(k){
  const b=BROWSE.filter(x=>x.k===k)[0]||{n:k}, list=planGroup(k);
  let h='<div class="hgroup"><div class="k">Programs</div><h2>'+b.n+'</h2><p>'+list.length+' '+
        (list.length===1?'program':'programs')+'</p></div>';
  h+= list.length ? list.map(p=>frow(p)).join('') : '<div class="empty">Nothing here yet.</div>';
  $('lib-body').innerHTML=h;
  hidePanels(); $('library').style.display='block'; $('screen').scrollTop=0;
}

/* ── Workouts: columns of three rows, paged sideways ── */
function fwRow(p,badge){
  return '<div class="fwr" onclick="openProgram(\''+p.id+'\')">'+
    '<div class="th" style="background-image:url(\''+progImg(p)+'\');'+thumbCrop(p.name,p)+'">'+
      (badge?'<span class="fnew">'+badge+'</span>':'')+lockTag(p)+'</div>'+
    '<div class="tx"><div class="t">'+p.name+'</div><div class="m">'+p.dur+'min · '+(p.goal||p.level)+'</div></div></div>';
}
function fwCols(list){
  let h='<div class="hscroll fwcols">';
  for(let i=0;i<list.length;i+=3)
    h+='<div class="fwcol">'+list.slice(i,i+3).map((p,j)=>fwRow(p,i+j<2?'NEW':'')).join('')+'</div>';
  return h+'</div>';
}

/* ── Collections: the challenges, as big cards ── */
function fcoll(c){
  /* a challenge, Nike-style (16 Oct): its clean studio photo, the length as one
     big number, the name and the daily minutes at the foot; once started, the
     day it is on and a bar */
  const days=c.days||progDays(c), done=progDone(c.id), on=done>0 && done<days;
  return '<div class="fcoll fc2" onclick="openProgram(\''+c.id+'\')" style="background:'+grad(c)+'">'+
    (hasPhoto(c)?'<div class="ph" style="background-image:url(\''+progImg(c)+'\');'+imgPos(c,FA.poster)+'"></div>':'')+
    '<div class="fc-num"><b>'+days+'</b><span>DAY<br>CHALLENGE</span></div>'+
    '<div class="fc-foot"><div class="t">'+c.name+'</div>'+
    (on?'<div class="fc-bar"><i style="width:'+Math.round(done/days*100)+'%"></i></div><div class="m">DAY '+(done+1)+' OF '+days+'</div>'
       :done>=days?'<div class="m">✓ COMPLETED</div>'
       :'<div class="m">'+(c.dur||'')+' MIN A DAY · '+(c.period==='WEEKLY'?'THIS WEEK':'THIS MONTH')+'</div>')+
    '</div></div>';
}

/* ── Plans: Made For You, the way Fitness+ lays a plan out ── */
const PLAN_GRADS={
  'Fat Loss':'linear-gradient(118deg,#2A0C10 0%,#8E1E2C 42%,#F06A4E 78%,#FFB28A 100%)',
  'Strength':'linear-gradient(118deg,#141414 0%,#4A0C10 42%,#B81A1F 72%,#F2645A 100%)',
  'Core':    'linear-gradient(118deg,#1A1406 0%,#5A4206 45%,#B88A12 75%,#F2C94C 100%)'
};
function fplanCard(p){
  const done=progDone(p.id), tot=progDays(p), going=done>0&&done<tot;
  /* its studio photo when it has one (16 Oct), the words on the left over a soft fade */
  const ph=FBIG_IMG[p.id]||(hasPhoto(p)?progImg(p):'');
  const lv=String(p.level||'');
  return '<div class="fmade'+(ph?' fmp':'')+'"'+(ph?'':' style="background:'+(PLAN_GRADS[p.goal]||PLAN_GRADS.Strength)+'"')+'>'+
    (ph?'<div class="fm-ph" style="background-image:url(\''+ph+'\')"></div>':'')+lockTag(p)+
    (/^sig\d/.test(p.id)?'<span class="fp-tag">HITFAT ORIGINAL</span>':'')+
    '<div class="t">'+p.name+'</div>'+
    '<div class="s">'+(p.goal||'')+(lv?' <span class="fw-lv fw-'+lv.toLowerCase()+'">'+lv+'</span>':'')+'</div>'+
    '<div class="mt">'+planPerWeek(p)+' DAYS A WEEK · '+p.dur+'MIN/DAY</div>'+
    (going?'<div class="pb"><i style="width:'+Math.round(done/tot*100)+'%"></i></div>':'')+
    '<button class="fglass" onclick="openProgram(\''+p.id+'\')">'+glyph('calendar')+
      (going?'Continue · Day '+(done+1):'Plan Preview')+'</button></div>';
}
/* ── Program posters, after FIIT (16 Oct: "aku nak vibe poster betul2 hidup") ──
   The athlete cut out of the studio photo (a mask made once per photo with
   Vision, img/p/mask/<id>.png), toned in the poster's colour, a neon edge
   on one side, on a bright gradient; the name big and heavy in the middle,
   how long top left, the level bottom left. The words are live text, not
   baked into a picture, so they stay sharp and can change. Each plan keeps
   its own colour wherever it shows.
   (24 Dec 2026, Seth: "buat lagi lawa, lagi nampak canggih", after Ladder) the
   photo is shown as it was shot now, toned down a little, and the words sit
   bottom left, off the face; no cut-out and no neon edge. The palette stays
   for the posters that have no photo. See "Studio posters" in design.css. */
const HPO_PAL={red:['#FF4A3D','#B3121B','#5E070C','#FFC21A'], orange:['#FF8A2A','#D9480F','#6A2604','#FFE14D'],
  magenta:['#F0509E','#9C1A72','#4A0A36','#3EE6CF'], charcoal:['#4A4A50','#151517','#000000','#E30613'],
  blue:['#4D78FF','#1B2FA8','#0E1A60','#3EE6CF'], purple:['#8A5CFF','#3A1C9C','#1E0F55','#FF4D8D'],
  teal:['#3FD3C9','#0E7C86','#073F44','#FF4D8D'], green:['#36D884','#0F7A4A','#073F26','#FFE14D'],
  gold:['#F5C042','#B5790A','#5A3A03','#E30613'], start:['#FF7A35','#EE4E12','#5C1A03','#EE4E12']};
const HPO_OF={mula:'start',hx12:'charcoal',hx8:'charcoal',hxft:'charcoal',c1:'red',c2:'teal',c3:'charcoal',wl30:'red',sig1:'red',sig3:'orange',sig4:'magenta',fl30:'red',lad4:'magenta',hiit4:'orange',am21:'red',mch:'orange',m1:'magenta',m3:'red',m4:'orange',
  sig2:'charcoal',men6:'blue',f40:'purple',bws8:'charcoal',min3:'blue',reset12:'purple',mkb:'charcoal',mdb:'blue',m2:'purple',core14:'teal'};
const HPO_GOAL={'Fat Loss':['red','orange','magenta'],'Strength':['charcoal','blue','purple'],'Core':['teal','green']};
function hpoPal(p){
  if(HPO_OF[p.id]) return HPO_PAL[HPO_OF[p.id]];
  const set=HPO_GOAL[p.goal]||['blue'], n=String(p.id).split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  return HPO_PAL[set[n%set.length]];
}
/* the pictures that have a mask (img/p/mask/<picture>.png), by file name */
const HPO_MASK=new Set(('wl30 sig1 sig2 sig3 sig4 fl30 lad4 men6 f40 core14 bws8 hiit4 min3 am21 reset12 mkb mdb mch m1 m2 m3 m4 '+
  'kb1 kb2 kb3 db1 db2 db3 bt1 bt2 ch1 ch2 tw1 tw2 p1 p2 p4 p5 p6 p7 p9 p10 p11 p12 p13 p14 p15 p16 p17 p18 p19 p20 '+
  'p21 p22 p23 p24 p25 p26 p27 p28 p29 p30 p31 p32 p33 p34 c1 c2 c3 hx12 hx8 hxft mula').split(' '));
function hpoPic(p){ return String(progImg(p)).split('/').pop().replace(/\.\w+(\?.*)?$/,''); }
function hpoLen(p){ return p.len ? String(p.len).replace(/ sesi$/,' sessions') : typeof p.days==='number' ? p.days+' days' : p.oneTime ? progDays(p)+' days' : p.weeks ? (p.weeks.length===1?'1 week':p.weeks.length+' weeks') : p.dur+' min'; }
/* the day a plan is on: the next one to train, as Home says it. Counting the days ticked off said Day 11 here and Day 12 there, around a rest day (24 Dec 2026) */
function hpoDay(p,done){ const gi=p.weeks?nextSession(p):-1; return gi>=0?gi+1:done+1; }
function hpoCard(p,o){
  o=o||{};
  const c=hpoPal(p), pic=hpoPic(p), cut=hasPhoto(p) && HPO_MASK.has(pic);
  const pos=hasPhoto(p)?(imgPos(p,o.wide?1.78:/hpo-sq/.test(o.cls||'')?.8:1.6,true)||'').replace(/;$/,''):'';
  const tot=typeof p.days==='number'?p.days:(p.weeks||p.oneTime)?progDays(p):0, done=tot?progDone(p.id):0, going=done>0&&done<tot, fin=tot>0&&done>=tot;
  return '<div class="hpo'+(o.wide?' hpo-w':'')+(o.cls?' '+o.cls:'')+(cut?'':' hpo-flat')+'" onclick="openProgram(\''+p.id+'\')" style="--a:'+c[0]+';--b:'+c[1]+';--rim:'+c[3]+'">'+
    (hasPhoto(p)?'<div class="hpo-fig"><div class="hpo-ph" style="background-image:url(\''+progImg(p)+'\')'+(pos?';'+pos:'')+'"></div></div>':'')+
    (function(){ const L=o.len!==undefined?o.len:hpoLen(p), k=[o.kick,L].filter(Boolean).join(' · '); return k?'<span class="hpo-len">'+hesc(k)+'</span>':''; })()+lockTag(p)+(o.badge?'<span class="hpo-new">'+o.badge+'</span>':'')+
    '<div class="hpo-t'+(p.name.length>14?' sm':'')+'">'+hesc(p.name)+'</div>'+
    (going?'<div class="hpo-go"><span>'+(o.ms?(o.ms===true?'Hari':o.ms)+' '+(done+1)+' / '+tot:'Day '+hpoDay(p,done)+' of '+tot)+'</span><i><b style="width:'+Math.round(done/tot*100)+'%"></b></i></div>'
          :'<span class="hpo-lv">'+(fin?'✓ Completed':(p.level||''))+'</span>')+
    (o.start||o.go?'<button class="hpo-play" aria-label="Start '+hesc(p.name)+'" onclick="event.stopPropagation();'+(o.go||'playSingle(\''+p.id+'\')')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button>':'')+'</div>';
}
/* the poster look without its words (18 Oct). Seth: "gambar semua ni tak
   kemas, tak masuk dengan gambar yang cover". The program's own palette and
   its athlete cut out with the neon edge, so a row, a Related card and the
   big picture inside a program all match the cover that was tapped. A
   program with no studio photo gets its palette and a big faint glyph. */
const HPO_GLY={'Fat Loss':'flame','Strength':'workout','Core':'target','Recovery':'leaf','Mobility':'leaf'};
function hpoArt(p,o){
  o=o||{};
  const c=hpoPal(p), pic=hpoPic(p), cut=hasPhoto(p) && HPO_MASK.has(pic);
  const pos=hasPhoto(p)?(imgPos(p,o.ar||FA.row)||'').replace(/;$/,''):'';
  const fig=cut?'<div class="hpo-fig"><div class="hpo-ph" style="background-image:url(\''+progImg(p)+'\')'+(pos?';'+pos:'')+'"></div></div>'
           :'<span class="hpo-gly">'+glyph(HPO_GLY[p.goal]||'bolt')+'</span>';
  return '<div class="hpo hpo-art'+(o.cls?' '+o.cls:'')+(cut?'':' hpo-flat')+'" style="--a:'+c[0]+';--b:'+c[1]+';--rim:'+c[3]+'">'+fig+'</div>';
}
/* any poster that is not a program (16 Oct): a title, a kicker, a foot line,
   a palette, and either a photo cut out by its mask or a big faint glyph */
function hpoTile(o){
  const c=HPO_PAL[o.pal]||HPO_PAL.blue, pos=o.pos||'50% 40%';
  const ph=o.img?'<div class="hpo-fig"><div class="hpo-ph" style="background-image:url(\''+o.img+'\');background-position:'+pos+'"></div></div>'
    : (o.glyph?'<span class="hpo-gly">'+glyph(o.glyph)+'</span>':'');
  return '<div class="hpo '+(o.cls||'hpo-sq hpo-br')+(o.img&&!o.pic?' hpo-flat':'')+'" onclick="'+o.go+'" style="--a:'+c[0]+';--b:'+c[1]+';--rim:'+c[3]+'">'+ph+
    (o.kick?'<span class="hpo-len">'+hesc(o.kick)+'</span>':'')+
    '<div class="hpo-t'+(o.t.length>14?' sm':'')+'">'+hesc(o.t)+'</div>'+
    (o.lv?'<span class="hpo-lv">'+hesc(o.lv)+'</span>':'')+
    (o.btn?'<button class="hpo-play hpo-btn" aria-label="'+hesc(o.btn.label||o.t)+'" onclick="event.stopPropagation();'+o.btn.go+'">'+glyph(o.btn.ic||'play')+'</button>':'')+'</div>';
}
/* a Browse category as a poster (16 Oct): its studio photo cut out and toned,
   the name big, how many programs, what it is for */
const HPO_BR={'Fat Loss':'red','Strength':'charcoal','Core':'teal','Beginner':'blue','Equipment':'purple','Quick':'orange','Recovery':'green'};
function hpoBrowse(a){
  const n=PROGRAMS.filter(p=>activityMatch(a.k,p)).length, c=HPO_PAL[HPO_BR[a.k]||'blue'];
  const pic=String(a.br||'').split('/').pop().replace(/\.\w+$/,''), cut=a.br && HPO_MASK.has(pic);
  return '<div class="hpo hpo-sq hpo-br'+(cut?'':' hpo-flat')+'" onclick="openActivity(\''+a.k+'\')" style="--a:'+c[0]+';--b:'+c[1]+';--rim:'+c[3]+'">'+
    (a.br?'<div class="hpo-fig"><div class="hpo-ph" style="background-image:url(\''+a.br+'\');background-position:92% 14%"></div></div>':'')+
    '<span class="hpo-len">'+n+' programs</span><div class="hpo-t">'+hesc(a.n)+'</div><span class="hpo-lv">'+hesc(a.s||'')+'</span></div>';
}
function madeForYou(){
  const lvl=(HF.data.prefs&&HF.data.prefs.level)||'Beginner';
  const goal=(HF.data.prefs&&HF.data.prefs.goal)||'';
  const want=/fat|lose/i.test(goal)?'Fat Loss':/strong|strength/i.test(goal)?'Strength':/core|abs/i.test(goal)?'Core':'';
  const all=trainingPlans().filter(p=>p.id!=='custom');
  const going=all.filter(p=>progDone(p.id)>0&&progDone(p.id)<progDays(p));
  const score=p=>(going.indexOf(p)>=0?-10:0)+(want&&p.goal===want?0:3)+(p.level===lvl?0:2)+(/^sig/.test(p.id)?0:1);
  return all.slice().sort((a,b)=>score(a)-score(b)).slice(0,6);
}

/* gradient browse tile — the coloured Strength / Pilates blocks */
function ftile(p){
  return '<div class="ftile" onclick="openProgram(\''+p.id+'\')" style="background:'+grad(p)+'">'+
    '<div class="t">'+p.name+'</div><div class="ic">'+glyph((p.icon||''))+'</div>'+lockTag(p)+'</div>';
}

const ACTIVITIES=[
  {k:'Fat Loss',  n:'Fat Loss',  img:'/img/p/act-fatloss.jpg',   ic:'flame',   br:'/img/p/br-fatloss.jpg',   bg:'#B3121B', s:'Burn more'},
  {k:'Strength',  n:'Strength',  img:'/img/p/act-strength.jpg',  ic:'workout', br:'/img/p/br-strength.jpg',  bg:'#3A3A3E', s:'Build muscle'},
  {k:'Core',      n:'Core',      img:'/img/p/act-core.jpg',      ic:'target',  br:'/img/p/br-core.jpg',      bg:'#D8C3A0', s:'Abs & stability', dk:1},
  {k:'Beginner',  n:'Beginner',  img:'/img/p/act-beginner.jpg',  ic:'sunrise', br:'/img/p/br-beginner.jpg',  bg:'#2F4A68', s:'Start here'},
  {k:'Equipment', n:'Equipment', img:'/img/p/act-equipment.jpg', ic:'bag',     br:'/img/p/br-equipment.jpg', bg:'#4A5240', s:'Bells, bands, chairs'},
  {k:'Quick',     n:'Quick',     img:'/img/p/act-fatloss.jpg',   ic:'clock',   br:'/img/p/br-quick.jpg',     bg:'#C4561E', s:'20 min or less'},
  {k:'Recovery',  n:'Recovery',  img:'/img/p/act-recovery.jpg',  ic:'leaf',    br:'/img/p/br-recovery.jpg',  bg:'#8FA38A', s:'Stretch & reset', dk:1}
];
/* Browse, in Explore: one grid of dark tiles in place of the white photo
   cards and the gradient category row, which said the same thing twice. */
function fbrowse(a){
  const n=PROGRAMS.filter(p=>activityMatch(a.k,p)).length;
  /* a studio photo per category, the athlete on the right, the words on the left (16 Oct) */
  if(a.br) return '<div class="fbr fbp'+(a.dk?' dk':'')+'" onclick="openActivity(\''+a.k+'\')" style="background:'+a.bg+' url(\''+a.br+'\') right center/cover no-repeat">'+
    '<div class="tx"><div class="t">'+a.n+'</div><div class="s">'+a.s+'</div><div class="m">'+n+' programs</div></div></div>';
  return '<div class="fbr" onclick="openActivity(\''+a.k+'\')"><span class="ic">'+glyph(a.ic)+'</span>'+
    '<div class="tx"><div class="t">'+a.n+'</div><div class="m">'+n+'</div></div></div>';
}
function activityMatch(k,p){
  if(k==='Beginner')  return p.level==='Beginner';
  if(k==='Quick')     return !p.weeks && p.dur<=20;
  if(k==='Equipment') return /Kettlebell|KB |Dumbbell|Chair|Towel|Bottle/i.test(p.name);
  /* was a name regex, which swept up chair workouts, "Beginner Foundations"
     and even "BAR Foundations" — none of them recovery work. Now the tile
     matches the real recovery programs and nothing else. */
  if(k==='Recovery')  return p.goal==='Recovery';
  return p.goal===k;
}

/* T42 has a seat in Train, not only a banner on Home: when an edition is
   open (or one has finished for this member), it is the first chip and the
   first card. It opens the T42 panel — the challenge lives there. */
function t42InTrain(){
  return T42_LIVE && typeof T42!=='undefined' && T42.state==='ready' && !!(T42.challenge||T42.past);
}
function renderTrain(){
  trOpen();
  if(trSeg==='t42'){ trSeg='foryou'; if(typeof openT42==='function') openT42(); return; }
  const segs=(t42InTrain()?[['t42','T42']]:[]).concat(TR_SEGS.filter(s=>RECOVERY_LIVE||s[0]!=='recovery'));
  /* The large title over the pills, as Fitness+ puts its name over For You,
     Explore, Plans and Library. The date is on Home only (24 Dec 2026). */
  $('tr-segs').innerHTML='<div class="hsum"><div class="hsum-l"><div class="t">Train</div></div></div>'+
    '<div class="segs">'+segs.map(s=>
    '<button class="seg'+(trSeg===s[0]?' on':'')+'" onclick="setTrSeg(\''+s[0]+'\')">'+s[1]+'</button>').join('')+'</div>';
  /* More pills than fit: bring the chosen one into view, so Library (the
     last) is never selected off the edge of the screen. */
  try{
    const row=$('tr-segs').querySelector('.segs'), on=row&&row.querySelector('.seg.on');
    if(row && on && typeof on.offsetLeft==='number'){
      const want=on.offsetLeft-(row.clientWidth-on.offsetWidth)/2;
      row.scrollLeft=Math.max(0,want);
    }
  }catch(e){}
  if(trSeg==='store'){ openStore('programs'); return; }
  if(trSeg==='bar' && BAR_ENABLED) return trBar();
  if(trSeg==='recovery') return trRecovery();
  if(trSeg==='foryou')  return trForYou();
  if(trSeg==='plans')   return trPlans();
  if(trSeg==='library') return trLibrary();
  trExplore();
}

/* ── FOR YOU ── */
function fqCard(){
  /* (16 Oct) a poster like the rest of Train: an athlete cut out on HITFAT red,
     the words big, the button that starts the four questions */
  const c=HPO_PAL.red, n=PROGRAMS.filter(p=>p.weeks).length;
  return '<div class="hpo hpo-w hpo-fq fqcta" onclick="openFinder()" style="--a:'+c[0]+';--b:'+c[1]+';--rim:'+c[3]+'">'+
    '<div class="hpo-fig"><div class="hpo-ph" style="background-image:url(\'/img/p/br-beginner.jpg\');background-position:80% 30%"></div></div>'+
    '<span class="hpo-len">4 questions · '+n+' programs</span>'+
    '<div class="hpo-t">Find my program</div>'+
    '<span class="hpo-lv">One match for your goal</span>'+
    '<button class="hpo-play" aria-label="Find my program" onclick="event.stopPropagation();openFinder()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button></div>';
}
/* ── For You, after Fitness+ ──
   Someone who is not a member meets the membership first, on a collage of
   the programs it opens. A member meets their plan: today's session and
   the button that starts it. Then what suits them, short sessions, and the
   programs most people start with. */
function fyJoinCard(){
  /* the program sold on its own has its own card; the membership shows the rest */
  const pics=[], seen=[]; trainingPlans().concat(PROGRAMS.filter(p=>!p.weeks)).forEach(p=>{
    if(p.oneTime) return;
    const u=progImg(p); if(seen.indexOf(u)<0){ seen.push(u); pics.push({u,p}); } });
  const m=(SUB_PLANS[0].price/12).toFixed(2);
  return '<div class="fyjoin"><div class="fyjoin-grid">'+pics.slice(0,6).map(x=>
      '<div style="background-image:url(\''+x.u+'\');'+imgPos(x.p,FA.join)+'"></div>').join('')+'</div>'+
    '<div class="fyjoin-b"><div class="t">Join HITFAT+</div>'+
    '<div class="s">Every program, meal plan and AI meal scan — designed for all levels.</div>'+
    '<button class="bigbtn" onclick="openPaywall()">See Membership</button>'+
    '<div class="f">From RM'+m+' a month on the 12-month plan. No auto-renew.</div>'+
    '<button class="fyjoin-alt" onclick="openPaywall();pwSetPlan(\'sub_plus_6m\')">or the 6-month plan '+glyph('chevleft')+'</button>'+
    '</div></div>';
}
function nextSession(p){
  const done=progDone(p.id); let c=0, gi=-1;
  (p.weeks||[]).forEach(w=>w.days.forEach(d=>{ if(gi<0 && c>=done && !d.rest) gi=c; c++; }));
  return gi;
}
function sessionAt(p,gi){
  let c=0, out=null;
  (p.weeks||[]).forEach((w,wi)=>w.days.forEach(d=>{ if(c===gi) out={day:d,week:wi+1}; c++; }));
  return out;
}
function fyPlanCard(p){
  const done=progDone(p.id), tot=progDays(p), gi=nextSession(p), at=gi>=0?sessionAt(p,gi):null;
  return '<div class="fmade fyplan" style="background:'+(PLAN_GRADS[p.goal]||PLAN_GRADS.Strength)+'">'+
    '<div class="t">'+p.name+'</div>'+
    '<div class="s">'+(at?'Week '+at.week+' · ':'')+'Day '+Math.min(done+1,tot)+' of '+tot+'</div>'+
    '<div class="pb"><i style="width:'+Math.round(done/tot*100)+'%"></i></div>'+
    (at?'<div class="fyplan-next"><div class="k">Up Next</div><div class="n">'+(at.day.name||'Workout')+'</div>'+
        '<div class="m">'+(at.day.ex?at.day.ex.length:0)+' exercises · '+p.dur+' min</div></div>'+
        '<button class="bigbtn" onclick="openDay(\''+p.id+'\','+gi+')">'+glyph('play')+'Start Day '+(gi+1)+'</button>'
      :'<div class="fyplan-next"><div class="n">Every day done.</div></div>')+
    '<button class="fglass" onclick="openProgram(\''+p.id+'\')">'+glyph('calendar')+'View Plan</button></div>';
}
/* For You's hero: the studio photo, a TODAY'S PICK tag, the name, minutes, level and kit, Start and Details */
function fyHero(p){
  const lv=String(p.level||'');
  return '<div class="fyh" onclick="openProgram(\''+p.id+'\')" style="background-image:url(\''+progImg(p)+'\')'+(hasPhoto(p)?';'+imgPos(p,FA.card):'')+'">'+
    '<div class="ov"></div><span class="fp-tag">TODAY\'S PICK</span>'+lockTag(p)+
    '<div class="in"><div class="t">'+p.name+'</div>'+
    '<div class="m"><b>'+p.dur+'</b> min'+(lv?' <span class="fw-lv fw-'+lv.toLowerCase()+'">'+lv+'</span>':'')+' · '+fweekKit(p)+'</div>'+
    '<div class="bt"><button class="go" onclick="event.stopPropagation();playSingle(\''+p.id+'\')">▶ Start</button>'+
    '<button class="dt" onclick="event.stopPropagation();openProgram(\''+p.id+'\')">Details</button></div></div></div>';
}
/* More for You (16 Oct): a tall photo card that says why it was picked, the
   minutes big, the level pill, and a round Start button right on the card */
function fyWhy(p,goalKey,lvl){
  const kit=fweekKit(p);
  if(goalKey && p.goal===goalKey) return ['flame','For your goal'];
  if(kit==='No equipment') return ['home','No equipment'];
  if(p.dur<=15) return ['clock','Only '+p.dur+' min'];
  if(p.level===lvl) return ['target','Your level'];
  return ['star','Something new'];
}
function fyMoreCard(p,goalKey,lvl){
  const w=fyWhy(p,goalKey,lvl), lv=String(p.level||'');
  return '<div class="fmc" onclick="openProgram(\''+p.id+'\')">'+
    '<div class="im" style="background-image:url(\''+progImg(p)+'\')'+(hasPhoto(p)?';'+imgPos(p,FA.tall):'')+'"></div><div class="ov"></div>'+
    '<span class="why">'+glyph(w[0])+w[1]+'</span>'+lockTag(p)+
    '<div class="in"><div class="t">'+p.name+'</div>'+
    '<div class="m"><b>'+p.dur+'</b> min'+(lv?' <span class="fw-lv fw-'+lv.toLowerCase()+'">'+lv+'</span>':'')+'</div></div>'+
    '<button class="go" aria-label="Start '+p.name+'" onclick="event.stopPropagation();playSingle(\''+p.id+'\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button></div>';
}
/* a quick workout as one tidy row, like All Plans */
function fyQuickRow(p){
  return '<div class="plr" onclick="openProgram(\''+p.id+'\')"><div class="th" style="'+plThumb(p)+'"></div>'+
    '<div class="tx"><div class="eb">'+(p.goal||'Workout')+'</div><div class="t">'+p.name+'</div><div class="m">'+plMeta(p,fweekKit(p))+'</div></div>'+
    lockTag(p)+'<span class="ch">›</span></div>';
}
/* the six sessions in Explore's This Week, worked out as trExplore does */
function trWeekIds(){
  const singles=PROGRAMS.filter(p=>!p.weeks), wk=Math.floor(new Date().getTime()/6048e5);
  let rotated=singles.map((_,i)=>singles[(wk+i)%singles.length]);
  if(Object.keys(HF.data.sessions||{}).length<3){ const lv={Beginner:0,Intermediate:1,Advanced:2};
    rotated=rotated.map((p,i)=>[p,i]).sort((a,b)=>((lv[a[0].level]??1)-(lv[b[0].level]??1))||(a[1]-b[1])).map(x=>x[0]); }
  return new Set(rotated.slice(0,6).map(p=>p.id));
}
/* ── Your recommended challenge, after FIIT (16 Oct) ──
   Once, to a member on For You: the challenge that fits their goal, its
   poster, how long, why it was picked, a key to success, and Join or Maybe
   later. Not while one is going; after Maybe later, not for 14 days. No
   member counts or success rates: HITFAT+ does not have those numbers yet. */
function chRecPick(){
  const g=String((HF.data.prefs&&HF.data.prefs.goal)||'');
  const id=/strong|strength|muscle/i.test(g)?'c3':/core|abs/i.test(g)?'c2':'c1';
  return CHALLENGES.find(c=>c.id===id)||CHALLENGES[0];
}
function chRecMaybe(){
  try{
    if(!contentOpen() || !HF.data.onboarded || !CHALLENGES.length) return;
    if(_trAuto || CHALLENGES.some(c=>progDone(c.id)>0)) return;   /* not on opening Train: only once they tap For You */
    const last=HF.data.chOffer; if(last && Date.now()-last<14*864e5) return;
    if(!$('train') || $('train').style.display==='none' || trSeg!=='foryou') return;
    chRecShow();
  }catch(e){}
}
function chRecShow(){
  const c=chRecPick(), days=c.days||progDays(c), g=String((HF.data.prefs&&HF.data.prefs.goal)||'').toLowerCase();
  HF.data.chOffer=Date.now(); HF.save();
  let el=$('chrec'); if(!el){ el=document.createElement('div'); el.id='chrec'; el.className='chrec'; document.body.appendChild(el); }
  el.innerHTML='<div class="chrec-in"><button class="chrec-x" aria-label="Close" onclick="chRecClose()">'+glyph('chevleft')+'</button>'+
    '<div class="chrec-t">Your recommended challenge</div>'+
    hpoCard(c,{wide:true,kick:'Challenge',cls:'fcoll'})+
    '<div class="chrec-m">'+days+'-day challenge · '+(c.dur||15)+' min a day</div>'+
    '<div class="chrec-why">'+glyph('target')+(g?'Picked for your goal: '+hesc(g):'A good first challenge')+'</div>'+
    '<div class="chrec-key"><b>Key to success 💡</b><span>Small and daily wins. One short session a day for '+days+' days builds the habit faster than a long one now and then. Miss a day? Just carry on the next.</span></div>'+
    '<div class="chrec-b"><button class="chrec-go" onclick="chRecJoin(\''+c.id+'\')">Join</button>'+
    '<button class="chrec-later" onclick="chRecClose()">Maybe later</button></div></div>';
  el.classList.add('on');
}
function chRecClose(){ const el=$('chrec'); if(el) el.classList.remove('on'); }
function chRecJoin(id){
  chRecClose();
  const c=findProg(id); if(!c) return;
  const gi=typeof nextSession==='function'?nextSession(c):0;
  if(gi>=0) openDay(id,gi); else openProgram(id);
}
/* the days after the next one, small, under the plan's poster: the line above promises the rest of the week */
function trNextDays(p,today){
  const gi=nextSession(p), tot=progDays(p); let out='', i, at;
  if(gi<0) return '';
  for(i=gi+1;i<tot&&i<gi+5;i++){ at=sessionAt(p,i); if(!at) break; out+=wkCard(p,i,{at:at,cls:'soon',tag:i===gi+1&&!today?'Tomorrow':'Upcoming'}); }
  return out?'<div class="wkrow wkrow-s">'+out+'</div>':'';
}
function trForYou(){
  const goal=(HF.data.prefs&&HF.data.prefs.goal)||'';
  const lvl=(HF.data.prefs&&HF.data.prefs.level)||'Beginner';
  const going=trainingPlans().filter(p=>progDone(p.id)>0&&progDone(p.id)<progDays(p));
  const goalKey=/fat|lose/i.test(goal)?'Fat Loss':/strong|strength/i.test(goal)?'Strength':/core|abs/i.test(goal)?'Core':'';
  const singles=PROGRAMS.filter(p=>!p.weeks&&!p.rehab);
  /* What the line under the title promises is what the row holds: goal and
     level when there are enough of those, then level alone, then a mix —
     never "matched to your level" over sessions at another level. */
  /* leave out what Explore's This Week already shows, while three or more remain */
  const wkIds=trWeekIds(), fresh=a=>{ const b=a.filter(p=>!wkIds.has(p.id)); return b.length>=3?b:a; };
  const byGoal=goalKey?fresh(singles.filter(p=>activityMatch(goalKey,p)&&p.level===lvl)):[];
  const byLvl=fresh(singles.filter(p=>p.level===lvl));
  let pick, pickSub;
  if(byGoal.length>=3){ pick=byGoal.slice(0,8); pickSub='For your goal: '+goal.toLowerCase()+' · '+lvl; }
  else if(byLvl.length>=3){ pick=byLvl.slice(0,8); pickSub='Matched to your level · '+lvl; }
  else { pick=singles.slice(0,8); pickSub='A mix to start with'; }
  const lvR={Beginner:0,Intermediate:1,Advanced:2};
  /* the member's own level first, then the nearest */
  /* not the sessions Explore's This Week already shows this week (16 Oct): the
     two rows were five of the same posters */
  const quick=singles.filter(p=>p.dur<=20&&pick.indexOf(p)<0&&!wkIds.has(p.id))
    .map((p,i)=>[p,i]).sort((a,b)=>(Math.abs((lvR[a[0].level]??1)-(lvR[lvl]??0))-Math.abs((lvR[b[0].level]??1)-(lvR[lvl]??0)))||(a[1]-b[1])).map(x=>x[0]).slice(0,9);

  let h='';
  /* (4 Nov 2026, Seth) a MAK2FIT buyer came to Train first and found only
     locked programs: hers goes above the HITFAT+ offer */
  const lbc=typeof lbHomeCard==='function'?lbHomeCard():'';
  if(lbc) h+=fsec('Program Anda','MAK2FIT 30 milik anda. Mula di sini.')+lbc;
  /* (9 Nov 2026) another program bought on its own gets the same place */
  const pk=typeof packProg==='function'?packProg():null;
  if(pk && !lbc && pk.id!==LB30_ID) h+=fsec('Program Anda',pk.name+' milik anda. Mula di sini.')+hpoCard(pk,{wide:true});
  if(pk) h+=packStrip('train');
  if(!contentOpen()) h+=fyJoinCard();
  if(t42InTrain()) h+=t42HomeCard();

  if(going.length){
    const today=scWorkouts(iso(0))>0;
    h+=fsec('Your Plan',going.length>1?'You have '+going.length+' plans going.':'Today, and the rest of the week.');
    /* (16 Oct, after FIIT) the plan under way is its poster: where it is, and the next day starts from the button */
    h+='<div class="hpo-stack">'+going.map(p=>{ const gi=nextSession(p), at=gi>=0?sessionAt(p,gi):null;
      return hpoCard(p,{wide:true,len:'',kick:at?(going.length>1?'Up Next · ':today?'Trained today ✓ · Next: ':'Today · ')+(at.day.name||'Day '+(gi+1)):'Every day done',go:at?"openDay('"+p.id+"',"+gi+")":''}); }).join('')+'</div>';
    if(going.length===1) h+=trNextDays(going[0],today);
  } else {
    h+=fsec('Find Your Plan','Four questions, one match.');
    h+=fqCard();
  }
  /* Today's pick (16 Oct): one session, big, with Start right there; a new one each day */
  const day=Math.floor(Date.now()/864e5), hero=pick.length?pick[day%pick.length]:null;
  /* (16 Oct, after FIIT) Today's Pick and More for You are posters, with Start on them */
  if(hero){ h+=fsec("Today's Pick",pickSub); h+=hpoCard(hero,{wide:true,kick:"Today's pick",start:true,cls:'fyh'}); }
  const rest=pick.filter(p=>p!==hero);
  if(rest.length){ h+=fsec('More for You','Picked for your goal and level.'); h+='<div class="hscroll hpo-row fmore">'+rest.map(p=>hpoCard(p,{kick:fyWhy(p,goalKey,lvl)[1],start:true})).join('')+'</div>'; }
  if(typeof hxTrainRow==='function') h+=hxTrainRow();   // HYROX, from HITFAT Hybrid (19 Oct 2026)
  if(quick.length){
    h+=fsec('Quick Workouts','Twenty minutes or less.');
    h+='<div class="hscroll hpo-row">'+quick.slice(0,6).map(p=>hpoCard(p,{start:true})).join('')+'</div>';
  }
  $('tr-body').innerHTML=h;
  setTimeout(chRecMaybe,700);
}

/* ── EXPLORE ──
   Each section claims its cards and the next one takes what is left. Without
   this the same pool of single sessions feeds three strips and the page shows
   the same workout three times — the exact fault found in Hybrid's Explore. */
function trExplore(){
  const singles=PROGRAMS.filter(p=>!p.weeks);
  const multi=trainingPlans();
  const used=new Set();
  const take=(pool,n)=>{ const out=[];
    for(const p of pool){ if(out.length>=n) break; if(used.has(p.id)) continue; used.add(p.id); out.push(p); }
    return out; };

  // deterministic weekly rotation so the sampler changes but never mid-session
  const wk=Math.floor(new Date().getTime()/6048e5);
  let rotated=singles.map((_,i)=>singles[(wk+i)%singles.length]);
  /* new to HITFAT+ (under 3 workouts done): the easy ones first */
  const fresh=Object.keys(HF.data.sessions||{}).length<3;
  if(fresh){ const lv={Beginner:0,Intermediate:1,Advanced:2}; rotated=rotated.map((p,i)=>[p,i]).sort((a,b)=>((lv[a[0].level]??1)-(lv[b[0].level]??1))||(a[1]-b[1])).map(x=>x[0]); }

  let h=(typeof packStrip==='function'?packStrip('train'):'')+(contentOpen()?'':fyJoinCard())+(t42InTrain()?t42HomeCard():'');
  h+=fsec('This Week',fresh?'New here? The easy ones come first.':'A new set of sessions every week.');
  h+='<div class="hscroll hpo-row">'+take(rotated,6).map((p,i)=>hpoCard(p,{badge:i<2?'New':'',start:true})).join('')+'</div>';

  h+=fsec('Top Programs','HITFAT signature programs first',true);
  h+='<div class="hscroll hpo-row">'+take(multi,5).map(p=>hpoCard(p)).join('')+'</div>';

  h+=fsec('Browse');
  h+='<div class="hpo-grid">'+ACTIVITIES.filter(a=>PROGRAMS.some(p=>activityMatch(a.k,p))).map(hpoBrowse).join('')+'</div>';

  h+=fsec('Collections','Challenges with a finish line',true);
  h+='<div class="hscroll hpo-row">'+CHALLENGES.map(c=>hpoCard(c,{kick:'Challenge',cls:'fcoll'})).join('')+'</div>';
  $('tr-body').innerHTML=h;
}

/* ── PLANS · Netflix-style browse ──
   A billboard for the one plan we think fits you, then rows of posters to scan
   sideways. Picking a plan should feel like picking something to watch.       */
function ncard(p,rank){
  const done=progDone(p.id), tot=progDays(p), pct=tot?Math.round(done/tot*100):0;
  return '<div class="ncard'+(rank?' ranked':'')+'" onclick="openProgram(\''+p.id+'\')">'+
    (rank?'<div class="rk">'+rank+'</div>':'')+
    '<div class="im" style="background-image:url(\''+(FBIG_IMG[p.id]||progImg(p))+'\');'+(FBIG_IMG[p.id]?'background-position:55% 20%':imgPos(p,FA.tall))+'">'+
      '<div class="ov"></div>'+lockTag(p)+
      (done>0?'<div class="pb"><i style="width:'+pct+'%"></i></div>':'')+
      '<div class="in"><div class="t">'+p.name+'</div>'+
      '<div class="m">'+planLenShort(p)+' · '+p.dur+' min</div></div>'+
    '</div></div>';
}
/* Netflix repeats a title across rows on purpose — different lens, same
   catalogue. What it never does is show two rows with the SAME list, or bury a
   plan in every row. Both are capped here. */
let _rowSeen={}, _rowSigs=new Set();
function nrow(title,list,ranked,sub){
  list=(list||[]).filter(p=>ranked || (_rowSeen[p.id]||0)<3);
  if(!list.length) return '';
  const sig=list.map(p=>p.id).join(',');
  if(_rowSigs.has(sig)) return '';          // an identical row already exists
  _rowSigs.add(sig);
  list.forEach(p=>{ _rowSeen[p.id]=(_rowSeen[p.id]||0)+1; });
  /* the same section head as every other row in the app: Title Case, a line under it */
  return '<div class="nrow">'+fsec(title,sub||'')+
    '<div class="hscroll">'+list.map((p,i)=>ncard(p,ranked?i+1:0)).join('')+'</div></div>';
}
/* ── All Plans: filter chips and one tidy list ── */
const PL_FILTERS=[['all','All'],['Fat Loss','Fat Loss'],['Strength','Strength'],['Core','Core'],['beg','Beginner'],['short','4 weeks or less'],['long','6+ weeks']];
let _plF='all';
function plMatch(p,f){
  if(f==='all') return true;
  if(f==='beg') return p.level==='Beginner';
  if(f==='short') return (p.weeks||[]).length<=4;
  if(f==='long') return (p.weeks||[]).length>=6;
  return p.goal===f;
}
function plChipsHTML(){
  return PL_FILTERS.map(f=>'<button class="'+(_plF===f[0]?'on':'')+'" onclick="plFilter(\''+f[0]+'\')">'+f[1]+'</button>').join('');
}
/* a square thumb zoomed to the upper body, from the photo's focal point */
function plThumb(p){
  const img=FBIG_IMG[p.id]||progImg(p), f=(typeof FOCAL!=='undefined')&&hasPhoto(p)&&!FBIG_IMG[p.id]&&FOCAL[p.id];
  if(!f) return 'background-image:url(\''+img+'\');background-size:cover;background-position:50% 25%';
  /* a square thumb: a wide photo shows whole at its height; an upright or square one zooms in a little */
  const ar=f[2], z=ar>1.2?1:1.35;
  return 'background-image:url(\''+img+'\');background-size:'+(ar>=1?'auto '+Math.round(z*100)+'%':Math.round(z*100)+'% auto')+
    ';background-position:'+f[0]+'% '+Math.max(0,f[1]-6)+'%';
}
const LV_DOT={Beginner:'#2E9E5B',Intermediate:'#E0A100',Advanced:'#E30613'};
function plMeta(p,len){
  const lv=String(p.level||'');
  return len+' · '+p.dur+' min'+(lv?' · <span class="lvd" style="--d:'+(LV_DOT[lv]||'#999')+'">'+lv+'</span>':'');
}
function plRow(p){
  const done=progDone(p.id), tot=progDays(p), on=done>0&&done<tot;
  const wk=(p.weeks||[]).length, len=p.oneTime?(tot+' days'):wk+(wk===1?' week':' weeks');
  const eb=/^sig\d/.test(p.id)?'<b>HITFAT ORIGINAL</b> · '+(p.goal||''):(p.goal||'Program');
  return '<div class="plr" onclick="openProgram(\''+p.id+'\')">'+
    '<div class="th" style="'+plThumb(p)+'"></div>'+
    '<div class="tx"><div class="eb">'+eb+'</div><div class="t">'+p.name+'</div>'+
    '<div class="m">'+plMeta(p,len)+'</div>'+
    (on?'<div class="pb"><i style="width:'+Math.round(done/tot*100)+'%"></i></div>':'')+'</div>'+
    lockTag(p)+'<span class="ch">›</span></div>';
}
function plListHTML(multi){
  const list=(multi||trainingPlans().filter(p=>p.id!=='custom')).filter(p=>plMatch(p,_plF));
  return list.length?list.map(plRow).join(''):'<div class="pl-none">No plans here yet.</div>';
}
function plFilter(f){
  _plF=f;
  const c=$('pl-chips'), l=$('pl-list');
  if(c) c.innerHTML=plChipsHTML();
  if(l) l.innerHTML=plListHTML(trainingPlans().filter(p=>p.id!=='custom'));
}
/* a plan counts as "use what you have" only if its sessions really call for kit */
function usesEquipment(p){
  const names=[];
  (p.weeks||[]).forEach(w=>w.days.forEach(d=>{ if(d.ex) names.push.apply(names,d.ex); }));
  return names.some(n=>{ const e=DB.find(x=>x.n===n); return e && e.eq!=='Bodyweight'; });
}
function trPlans(){
  _rowSeen={}; _rowSigs=new Set();
  const multi=trainingPlans().filter(p=>p.id!=='custom');
  const lvl=(HF.data.prefs&&HF.data.prefs.level)||'Beginner';
  const goal=(HF.data.prefs&&HF.data.prefs.goal)||'';
  const goalKey=/fat|lose/i.test(goal)?'Fat Loss':/strong|strength/i.test(goal)?'Strength':/move|mobil|core|abs/i.test(goal)?'Core':'';

  /* Made For You: big plan cards, the one in progress first, then the
     ones matched to this member's goal and level. */
  let h='';
  const mfy=madeForYou();
  h+=fsec('Made For You','Matched to your goal and level.');
  if(mfy[0]){ const p=mfy[0], gi=progDone(p.id)>0?nextSession(p):-1; h+=hpoCard(p,{wide:true,kick:gi>=0?'Your plan now':'For you',go:gi>=0?"openDay('"+p.id+"',"+gi+")":''}); }
  /* every plan once, by goal, as posters (16 Oct, after FIIT) */
  [['Lose fat','Fat Loss'],['Build strength','Strength'],['Core','Core']].forEach(r=>{
    const ps=multi.filter(p=>p.goal===r[1]); if(!ps.length) return;
    h+=fsec(r[0],ps.length+(ps.length>1?' plans':' plan'));
    h+='<div class="hscroll hpo-row">'+ps.map(p=>hpoCard(p)).join('')+'</div>';
  });
  const other=multi.filter(p=>['Fat Loss','Strength','Core'].indexOf(p.goal)<0);
  if(other.length){ h+=fsec('More plans',''); h+='<div class="hscroll hpo-row">'+other.map(p=>hpoCard(p)).join('')+'</div>'; }

  /* Build Your Own: the custom plan, a poster like the plans above it (24 Dec 2026) */
  const own=hasCustom(), cc=HPO_PAL.charcoal;
  h+=fsec('Build Your Own',own?'Change it any time. Your progress carries over.':'Your activities, your days, your equipment.');
  h+='<div class="hpo hpo-w bldy" onclick="openCustom()" style="--a:'+cc[0]+';--b:'+cc[1]+';--rim:'+cc[3]+'">'+
     '<div class="hpo-fig"><div class="hpo-ph" style="background-image:url(\'/img/p/br-'+(meWoman()?'equipment':'strength')+'.jpg\');background-position:80% 22%"></div></div>'+
     '<div class="hpo-t">'+(own?'Your Custom Plan':'Custom Plan')+'</div><span class="hpo-lv">'+(own?'Edit My Plan':'Pick what you like, we build the weeks')+'</span>'+
     '<button class="hpo-play hpo-btn" aria-label="'+(own?'Edit my plan':'Build your own plan')+'" onclick="event.stopPropagation();openCustom()">'+glyph('sliders')+'</button></div>'+
     (own?'<button class="bldy-x" onclick="cpDelete()">Delete this plan</button>':'');

  /* (16 Oct) the goal rows above hold every plan once; the old All Plans list
     with its filters (plChipsHTML, plListHTML) is no longer shown here */
  $('tr-body').innerHTML=h;
}

/* ── LIBRARY ── */
/* ── Library, after Fitness+ ──
   One grouped list in the accent colour — what HITFAT+ holds and what is
   yours in it, each with its count — then what you trained last, or the
   empty state that says it will appear there. */
function trLibrary(){
  const singles=PROGRAMS.filter(p=>!p.weeks&&!p.rehab);
  const plans=trainingPlans().filter(p=>p.id!=='custom');
  const going=trainingPlans().filter(p=>progDone(p.id)>0&&progDone(p.id)<progDays(p));
  const done=trainingPlans().filter(p=>progDone(p.id)>=progDays(p)&&progDays(p)>0);
  /* the catalogue as four pictures, like Browse in Explore (24 Dec 2026; four grey boxes with a number until then) */
  const w=meWoman();
  const cat=[
    ['Workouts',singles.length+' sessions','One at a time',"openLibList('workouts')",w?'p30':'p27'],
    ['Programs',plans.length+' plans','Week by week',"openLibList('programs')",w?'p14':'p32'],
    ['Exercises',libDB().filter(hasClip).length+' moves','Each with a video',"openLibrary()",w?'rh3':'p28'],
    ['Collections',CHALLENGES.length+' challenges','With a finish line',"openLibList('collections')",w?'rh4':'p33']];
  let h='<div class="lib-cat">'+cat.map(c=>
    '<div class="lib-p" onclick="'+c[3]+'" style="background-image:url(\'/img/p/'+c[4]+'.jpg\')"><small>'+c[1]+'</small><b>'+c[0]+'</b><span>'+c[2]+'</span></div>').join('')+'</div>';
  /* plans on the go, ready to pick up */
  if(going.length) h+=fsec('Continue','Pick up where you left off.')+'<div class="pl-list">'+going.map(plRow).join('')+'</div>';
  /* the member's own things */
  const mine=[
    ['repeat','In Progress',going.length,"openActivity('Started')",'#E30613'],
    ['medal','Finished',done.length,"openActivity('Finished')",'#C9962E'],
    ['star','Saved Meals',(HF.data.favs||[]).length,"switchTab('eat')",'#2E9E5B']];
  h+=fsec('Yours','')+'<div class="lib-mine">'+mine.map(r=>
    '<div class="row" onclick="'+r[3]+'"><span class="ic" style="--c:'+r[4]+'">'+glyph(r[0])+'</span>'+
    '<span class="lb">'+r[1]+'</span><span class="ct">'+r[2]+'</span><span class="cv">›</span></div>').join('')+'</div>';

  /* what you trained last */
  const recent=Object.keys(HF.data.sessions||{}).map(k=>Object.assign({key:k},HF.data.sessions[k]))
    .filter(x=>x&&x.date).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5);
  if(!recent.length){
    h+='<div class="flib-empty">'+glyph('clock')+'<div class="t">Your Recently Trained</div>'+
       '<div class="s">Workouts you finish will show up in your Library.</div></div>';
  } else {
    h+=fsec('Recently Trained','The last sessions you finished.');
    h+='<div class="pdx-eps lib-rec">'+recent.map(x=>{
      const pid=String(x.key).replace(/-d\d+$/,'').replace(/-\d{4}-\d\d-\d\d$/,'');
      const p=findProg(pid);
      const when=new Date(x.date); const d=isNaN(when)?'':when.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
      return '<div class="fwr"'+(p?' onclick="openProgram(\''+p.id+'\')"':'')+'>'+
        /* a plan's days by the kind of training: its cover five times over said nothing (24 Dec 2026) */
        '<div class="th" style="'+(p&&!p.weeks?'background-image:url(\''+progImg(p)+'\');'+thumbCrop(x.name||'',p):'background-image:url(\''+wkPic({name:x.name||''},0)+'\')')+'"></div>'+
        '<div class="tx"><div class="t">'+(x.name||'Workout')+'</div>'+
        '<div class="m">'+[d, x.mins?x.mins+' min':''].filter(Boolean).join(' · ')+(p&&p.name!==x.name?'<br>'+p.name:'')+'</div></div></div>';
    }).join('')+'</div>';
  }
  $('tr-body').innerHTML=h;
}
/* The catalogue lists the Library rows open onto. */
/* ── Filter, after FIIT (16 Oct) ──
   A sheet from the foot of the Library's Workouts and Programs: duration,
   done or not, goal, level, the body part the moves work, and equipment.
   Within a group any ticked choice matches; across groups all must. The
   Apply button counts what will show as choices change. */
const LF_SECS=[
  ['dur','Duration',[['s','15 min or less'],['m','16–25 min'],['l','26 min +']]],
  ['done','Done workouts',[['y','Done'],['n','Not done']]],
  ['goal','Goal',[['Fat Loss','Fat Loss'],['Strength','Strength'],['Core','Core']]],
  ['lv','Level',[['Beginner','Beginner'],['Intermediate','Intermediate'],['Advanced','Advanced']]],
  ['body','Target body part',[['Chest','Chest'],['Arms','Arms'],['Shoulders','Shoulders'],['Back','Back'],['Core','Core'],['Legs','Legs'],['Glutes','Glutes']]],
  ['eq','Equipment',[['none','No equipment'],['Dumbbell','Dumbbell'],['Kettlebell','Kettlebell'],['other','Chair, towel, bottle']]]];
let _lfK='', _lf={}, _lfDraft={};
function lfExs(p){
  const names=[]; (p.ex||[]).forEach(n=>names.push(n));
  (p.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>(d.ex||[]).forEach(n=>names.push(n))));
  return names.map(n=>DB.find(e=>e.n===n)).filter(Boolean);
}
const LF_BODY={Arms:['Arms','Triceps'],Legs:['Legs','Calves'],Core:['Core'],Chest:['Chest'],Shoulders:['Shoulders'],Back:['Back'],Glutes:['Glutes']};
function lfDone(p){
  if(p.weeks) return progDone(p.id)>0;
  return Object.keys(HF.data.sessions||{}).some(k=>k===p.id||k.indexOf(p.id+'-')===0);
}
function lfTest(p,key,v){
  if(key==='dur'){ const m=p.dur||0; return v==='s'?m<=15:v==='m'?(m>15&&m<=25):m>25; }
  if(key==='done') return v==='y'?lfDone(p):!lfDone(p);
  if(key==='goal') return p.goal===v;
  if(key==='lv') return p.level===v;
  const ex=lfExs(p);
  if(key==='body') return ex.some(e=>(LF_BODY[v]||[v]).indexOf(e.m)>=0);
  if(key==='eq'){
    const kit=ex.map(e=>String(e.eq||'')).filter(q=>q && !/body ?weight|none/i.test(q));
    if(v==='none') return !kit.length;
    if(v==='other') return kit.some(q=>/chair|towel|bottle/i.test(q));
    return kit.some(q=>q.toLowerCase().indexOf(v.toLowerCase())>=0);
  }
  return true;
}
function lfMatch(p,sel){ return Object.keys(sel).every(key=>!sel[key]||!sel[key].length||sel[key].some(v=>lfTest(p,key,v))); }
function lfCount(sel){ return Object.keys(sel).reduce((n,k)=>n+((sel[k]||[]).length),0); }
function lfPool(k){ return k==='programs'?trainingPlans().filter(p=>p.id!=='custom'):PROGRAMS.filter(p=>!p.weeks&&!p.rehab); }
function lfOpen(){
  _lfDraft=JSON.parse(JSON.stringify(_lf));
  let el=$('lfs'); if(!el){ el=document.createElement('div'); el.id='lfs'; el.className='lfs'; document.body.appendChild(el); }
  lfPaint(); el.classList.add('on');
}
function lfPaint(){
  const el=$('lfs'); if(!el) return;
  const n=lfPool(_lfK).filter(p=>lfMatch(p,_lfDraft)).length;
  el.innerHTML='<div class="lfs-bg" onclick="lfClose()"></div><div class="lfs-sh"><div class="lfs-grab"></div><div class="lfs-t">Filter</div>'+
    '<div class="lfs-body">'+LF_SECS.filter(sc=>!(_lfK==='programs'&&sc[0]==='done')).map(sc=>'<div class="lfs-k">'+sc[1]+'</div><div class="lfs-chips">'+
      sc[2].map(c=>{ const on=(_lfDraft[sc[0]]||[]).indexOf(c[0])>=0;
        return '<button class="'+(on?'on':'')+'" onclick="lfTick(\''+sc[0]+'\',\''+c[0]+'\')">'+c[1]+'</button>'; }).join('')+'</div>').join('')+'</div>'+
    '<div class="lfs-foot"><button class="lfs-reset" onclick="lfReset()">Reset</button>'+
    '<button class="lfs-go'+(n?'':' off')+'" onclick="lfApply()">'+(n?'Apply ('+n+')':'Nothing matches')+'</button></div></div>';
}
function lfTick(key,v){
  const a=_lfDraft[key]=_lfDraft[key]||[], i=a.indexOf(v);
  if(i>=0) a.splice(i,1); else a.push(v);
  lfPaint();
}
function lfReset(){ _lfDraft={}; lfPaint(); }
function lfClose(){ const el=$('lfs'); if(el) el.classList.remove('on'); }
function lfApply(){
  if(!lfPool(_lfK).some(p=>lfMatch(p,_lfDraft))) return;
  _lf=_lfDraft; lfClose(); openLibList(_lfK);
}
function openLibList(k){
  const T={workouts:['Workouts',PROGRAMS.filter(p=>!p.weeks&&!p.rehab)],
           programs:['Programs',trainingPlans().filter(p=>p.id!=='custom')],
           collections:['Collections',CHALLENGES]}[k];
  if(!T) return;
  if(_lfK!==k){ _lfK=k; _lf={}; }
  const canF=k!=='collections', list=canF?T[1].filter(p=>lfMatch(p,_lf)):T[1], nf=lfCount(_lf);
  let h='<div class="hgroup"><div class="k">Library</div><h2>'+T[0]+'</h2><p>'+(nf?list.length+' of '+T[1].length:T[1].length+' in HITFAT+')+'</p></div>';
  if(canF) h+='<div class="lf-bar"><button class="lf-btn'+(nf?' on':'')+'" onclick="lfOpen()">'+glyph('sliders')+'Filter'+(nf?' · '+nf:'')+'</button>'+
    (nf?'<button class="lf-clear" onclick="_lf={};openLibList(\''+k+'\')">Clear</button>':'')+'</div>';
  /* Collections are posters wherever they appear, as in Explore and in
     Fitness+ — here stacked full width rather than as rows. */
  /* (16 Oct, after FIIT) the Library's shelves are posters: collections
     full width, workouts and programs two to a row */
  h+= k==='collections' ? '<div class="hpo-stack">'+T[1].map(c=>hpoCard(c,{wide:true,kick:'Challenge',cls:'fcoll'})).join('')+'</div>'
                        : (list.length?'<div class="hpo-grid">'+list.map(p=>hpoCard(p,{cls:'hpo-sq'})).join('')+'</div>'
                                      :'<div class="pl-none">Nothing matches these filters.</div>');
  $('lib-body').innerHTML=h;
  hidePanels(); $('library').style.display='block'; $('screen').scrollTop=0;
}

/* ── filtered program list (activity tiles + library rows land here) ── */
let curActivity='';
function openActivity(k){
  if(k==='Recovery' && !RECOVERY_LIVE){ switchTab('train'); setTrSeg('recovery'); return; }
  curActivity=k;
  let list;
  if(k==='Started')       list=PROGRAMS.filter(p=>progDone(p.id)>0);
  else if(k==='Finished') list=PROGRAMS.filter(p=>p.weeks&&progDone(p.id)>=progDays(p));
  else                    list=PROGRAMS.filter(p=>activityMatch(k,p));
  /* Started and Finished are reached from the Library and are named there
     In Progress and Finished; the activity tiles keep their own names. */
  const fromLib=(k==='Started'||k==='Finished');
  const plans=list.filter(p=>p.weeks), singles=list.filter(p=>!p.weeks), split=!fromLib && plans.length && singles.length;
  const nm=(n,a,b)=>n+' '+(n===1?a:b);
  let h='<div class="hgroup"><div class="k">'+(fromLib?'Library':'Activity')+'</div><h2>'+(k==='Started'?'In Progress':k)+'</h2><p>'+
        (split?nm(plans.length,'program','programs')+' · '+nm(singles.length,'workout','workouts'):nm(list.length,'program','programs'))+'</p></div>';
  if(k==='Recovery'){
    h+='<div class="today"><div class="tk"><span style="color:var(--hyrox);font-weight:800;">● IN BUILD</span></div>'+
       '<div class="tt">Knee Strength &amp; Mobility</div>'+
       '<div class="tm">Mobility &amp; activation → basic strength → progressive strength → return to movement.</div>'+
       '<div style="font-size:13px;color:#8a8a8a;margin-top:6px;line-height:1.6;">Ships with a short screening step first, because some knees should see a physio before any program.</div></div>';
  }
  if(!list.length) h+='<div class="empty">Nothing here yet.</div>';
  /* (24 Dec 2026) posters, two to a row, as the Library's shelves are; what is under way full width, to carry on */
  else if(fromLib) h+='<div class="hpo-stack">'+list.map(p=>{ const gi=k==='Started'&&p.weeks?nextSession(p):-1; return hpoCard(p,{wide:true,go:gi>=0?"openDay('"+p.id+"',"+gi+")":''}); }).join('')+'</div>';
  else { const grid=a=>'<div class="hpo-grid">'+a.map(p=>hpoCard(p,{cls:'hpo-sq'})).join('')+'</div>';
    h+=!split?grid(list):fsec('Programs','Multi-week plans')+grid(plans)+fsec('Workouts','Single sessions')+grid(singles); }
  if(k==='Recovery'){
    const mob=libDB().filter(e=>e.m==='Mobility'||e.t==='hold');
    h+=fsec('Mobility &amp; holds')+'<div style="display:flex;flex-direction:column;gap:9px;">'+
      mob.slice(0,14).map(e=>'<div class="wrow"><div class="tx"><div class="t">'+e.n+'</div>'+
      '<div class="m">'+e.m+' · '+(e.dur||40)+'s hold</div></div></div>').join('')+'</div>'+
      '<p style="font-size:13px;color:var(--dim2);line-height:1.7;margin-top:22px;">HITFAT+ is not medical care. '+
      'If a joint is swollen, gives way, locks, or hurts after an injury or surgery, see a doctor or physiotherapist before training it.</p>';
  }
  $('lib-body').innerHTML=h;
  hidePanels(); $('library').style.display='block'; $('screen').scrollTop=0;
}

/* ── HITFAT BAR ──
   Free, whether or not the buyer owns the bar. The sessions are what sell it,
   so putting them behind anything would be working against the sale. */
function trBar(){
  const bp=PROGRAMS.filter(isBarProgram);
  const started=bp.filter(p=>progDone(p.id)>0 && progDone(p.id)<progDays(p));
  let h='';

  /* ── the hero ── the bar is a physical product, so the top of this screen
     has one job: make somebody want it, and give somebody who owns it a way
     straight back into training. */
  h+='<div class="barhero" onclick="openStore(\'bar\')">'+
     '<div class="bh-k">HITFAT BAR</div>'+
     '<div class="bh-t">A gym that folds<br>into a drawer</div>'+
     '<div class="bh-s">A bar and five bands. Squat, hinge, press, row and carry — '+
     'the five patterns, in the space of a doorway.</div>'+
     '<div class="bh-row">'+
       (ownsBar()
         ? '<span class="bh-own">You own the bar</span>'
         : '<span class="bh-cta">Get the bar · RM'+BAR_PRICE+'</span><span class="bh-was">RM'+BAR_WAS+'</span>')+
     '</div>'+
     '<div class="bh-f">'+bp.length+' programs · '+BAR_DB.length+' movements · free for everyone</div>'+
     '</div>';

  /* Filming is not finished. Saying so here costs a little polish and buys
     the one thing a training app cannot recover from being wrong about. */
  if(!barFootageReady()){
    const fc=barFootageCount();
    h+='<div class="mpnote" style="border-color:rgba(245,158,11,.35);color:var(--note-amber);">'+
       (fc.have
         ? fc.have+' of '+fc.total+' movements are filmed. The rest are still being shot — '+
           'each one says so in the player rather than showing you a different exercise.'
         : 'Sets and sessions are ready to follow now. The clips are still being filmed — '+
           'each movement says so in the player rather than showing you a different exercise.')+
       '</div>';
  }

  if(started.length){
    h+=fsec('Pick up where you left off','');
    h+='<div class="hscroll barrow">'+started.map(p=>barCard(p,true)).join('')+'</div>';
  }

  h+=fsec('Start here','Two weeks to learn the five patterns');
  const first=bp.filter(p=>p.id==='bar1');
  h+='<div class="hscroll barrow">'+(first.length?first:bp.slice(0,1)).map(p=>barCard(p)).join('')+'</div>';

  const byGoal={};
  bp.forEach(p=>{ (byGoal[p.goal]=byGoal[p.goal]||[]).push(p); });
  Object.keys(byGoal).forEach(g=>{
    h+=fsec(g,byGoal[g].length+' program'+(byGoal[g].length===1?'':'s'));
    h+='<div class="hscroll barrow">'+byGoal[g].map(p=>barCard(p)).join('')+'</div>';
  });

  h+=fsec('Under 20 minutes','For the days there is no time');
  const quick=bp.filter(p=>(p.dur||99)<=20);
  h+= quick.length
      ? '<div class="hscroll barrow">'+quick.map(p=>barCard(p)).join('')+'</div>'
      : '<div class="mpnote">No short programs yet.</div>';

  h+=fsec('Every movement',BAR_DB.length+' in the library');
  h+='<div class="flib">'+['hinge','squat','push','pull','full','core'].map(t=>{
      const n=BAR_DB.filter(e=>e.t===t).length; if(!n) return '';
      const label={hinge:'Hinge',squat:'Squat & lunge',push:'Press',pull:'Row & pull',
                   full:'Full body',core:'Core & carry'}[t];
      return '<div class="row" onclick="openLibrary(BAR_EQ)"><b>'+label+'</b>'+
             '<span>'+n+'</span><i class="chev">›</i></div>';
    }).join('')+'</div>';

  $('tr-body').innerHTML=h;
}

/* One poster. Netflix works because a shelf of distinct covers can be read at
   a glance; five identical rectangles cannot. Until the shoot happens these
   are built from each program's own colour and mark rather than the same
   placeholder photograph repeated five times. */
function barCard(p,showProgress){
  const done=progDone(p.id), total=progDays(p);
  const pct=total?Math.round(done/total*100):0;
  return '<div class="barcard" onclick="openProgram(\''+p.id+'\')" '+
    'style="background:linear-gradient(160deg,'+(p.c1||'#241a12')+' 0%,'+(p.c2||'#0b0906')+' 92%);">'+
    '<div class="bc-ic" style="color:'+(p.ac||'var(--hitfat)')+'">'+glyph((p.icon||'🏋️'))+'</div>'+
    '<div class="bc-b">'+
      '<div class="bc-k" style="color:'+(p.ac||'var(--hitfat)')+'">'+(p.level||'')+'</div>'+
      '<div class="bc-n">'+p.name+'</div>'+
      '<div class="bc-m">'+(p.oneTime?planLenShort(p):((p.weeks||[]).length||p.wk||'')+' wk')+' · '+p.dur+' min</div>'+
      (showProgress
        ? '<div class="bc-bar"><i style="width:'+pct+'%;background:'+(p.ac||'var(--hitfat)')+'"></i></div>'+
          '<div class="bc-m">'+done+' of '+total+' days</div>'
        : '')+
    '</div></div>';
}

/* ── RECOVERY ──
   Prehab: building range and joint resilience before something complains.
   Not treatment, and the notice below says so once rather than hedging in
   every description. */
/* Coming soon: what is on the way, nothing that opens. */
/* Coming soon, as Fitness+ would put it: a poster in the recovery colour
   (HITFAT's yellow) with the promise on it, then what is on the way as
   Fitness+ lists a series — each one marked Soon, none of them opening. */
function trRecoverySoon(){
  let h='<div class="rcpost">'+
     '<span class="rcpost-pill">Coming Soon</span>'+
     '<div class="rcpost-ic" aria-hidden="true">'+glyph('leaf')+'</div>'+
     '<div class="t">Recovery &amp; Prehab</div>'+
     '<div class="s">Joint-by-joint programs for knees, shoulders, hips and the back a desk gives you. '+
     'We are filming every movement now — they open here when the videos are ready.</div>'+
     '<div class="m">'+REHAB_PLANS.length+' programs · '+REHAB_PLANS.reduce((t,p)=>t+progDays(p),0)+' sessions</div></div>';
  h+=fsec('What Is Coming',REHAB_PLANS.length+' programs, filming now.');
  h+='<div class="pdx-eps">'+REHAB_PLANS.map(p=>
    '<div class="fwr pdx-ep soon"><div class="th" style="background-image:url(\''+progImg(p)+'\');'+thumbCrop(p.name,p)+'"></div>'+
    '<div class="tx"><div class="t">'+p.name+'</div>'+
    '<div class="m">'+(p.oneTime?p.sub:wks(p.weeks.length)+' · '+progDays(p)+' days')+'</div>'+
    '<span class="soon-tag">Soon</span></div></div>').join('')+'</div>';
  $('tr-body').innerHTML=h;
}

function trRecovery(){
  if(!RECOVERY_LIVE) return trRecoverySoon();
  const rh=PROGRAMS.filter(isRehabProgram);
  let h='';
  h+='<div class="ecta" style="background:'+egrad('#0f1f22','#07090a','#38bdf8')+';">'+
     '<div class="ic">'+glyph('leaf')+'</div><div class="t">Recovery &amp; prehab</div>'+
     '<div class="s">Joint-by-joint work for knees, shoulders, hips, ankles and the back a desk gives you. '+
     REHAB_DB.length+' movements, '+rh.length+' programs.</div></div>';
  h+='<div class="mpnote" style="border-color:rgba(56,189,248,.35);color:var(--note-sky);">'+
     'This is training to build resilience, not treatment for an injury. If a movement hurts, '+
     'stop doing it — and if something is already painful, see a doctor or physiotherapist first.</div>';
  if(!rehabFootageReady())
    h+='<div class="mpnote" style="border-color:rgba(245,158,11,.35);color:var(--note-amber);">'+
       'Sets and reps are ready to follow. Most clips are still being filmed — the player says which, '+
       'rather than showing you a different movement.</div>';

  h+=fqCard();
  h+=fsec('Where does it bother you?','Pick the joint, not the workout');
  h+='<div class="hscroll">'+REHAB_JOINTS.map(j=>
    '<div class="eslot" onclick="openJoint(\''+j.k+'\')" style="width:172px;">'+
    '<div class="e">'+glyph(j.e)+'</div><div class="n">'+j.n+'</div>'+
    '<div class="v" style="font-size:20px;">'+rehabFor(j.k).length+'</div>'+
    '<div class="m" style="line-height:1.35;">'+j.d+'</div></div>').join('')+'</div>';

  h+=fsec('Recovery programs','Start with Daily Mobility 10 if you are not sure');
  h+=rh.map(p=>frow(p)).join('');
  $('tr-body').innerHTML=h;
}

/* One joint, every movement for it — the filmed ones included. */
function openJoint(k){
  if(!RECOVERY_LIVE){ toast('Recovery is coming soon'); return; }
  const j=REHAB_JOINTS.filter(x=>x.k===k)[0]; if(!j) return;
  const names=rehabFor(k);
  hidePanels(); $('library').style.display='block';
  $('lib-body').innerHTML='<div class="hgroup"><div class="k">Recovery</div><h2>'+j.n+'</h2>'+
    '<p>'+j.d+'.</p></div>'+
    '<div class="mpnote" style="border-color:rgba(56,189,248,.35);color:var(--note-sky);">'+
    'If a movement hurts, stop. Prehab should feel like work, never like pain.</div>'+
    '<div class="flib">'+names.map(n=>{
      const e=DB.filter(x=>x.n===n)[0]; if(!e) return '';
      return '<div class="row" onclick="playExercise(\''+n.replace(/'/g,"\\'")+'\')">'+
        '<div class="ic">'+(e.v?'▶':'○')+'</div><div class="lb">'+n+'</div>'+
        '<div class="ct">'+e.sets+'×'+e.reps+'</div><div class="cv">›</div></div>';
    }).join('')+'</div>'+
    '<button class="bigbtn sec" onclick="switchTab(\'train\')">Back to Recovery</button>';
  $('screen').scrollTop=0;
}


