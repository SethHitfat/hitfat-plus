/* ── THE NEW PLAYER: a clean clip, one big clock (27 Dec 2026) ──
   Seth compared his player with the way a coached strength app looks and asked for this:
   the clip stays clear, what matters stands at the foot, the coach's face is there in the
   warm-up and the rest, and dumbbell sessions go set by set with the weight kept.
   The engine (clock, clips, voice) is player.js's own; this file only draws and logs.
   Hidden: testers only, until Seth says it goes live. The programs with a player of their
   own (Ramadhan, THE START, MAK2FIT, the fathers' one) keep theirs. */
const PLX_LIVE=false;
function plxCan(m){ m=m||{}; return (PLX_LIVE || (typeof ramTester==='function' && ramTester())) && !(m.ram||m.mf||m.lb||m.ay); }
function plxUp(){ return !!(pl && pl.px); }

/* ── dumbbell sessions, set by set ── */
const PLX_SETS={db1:1,db2:1,db3:1};
const PLX_S={sets:3, reps:10, work:40, rest:60, warm:['IC Warm','Arm Forward Circle','Bodyweight Squat']};
function plxSets(p){ return !!(p && PLX_SETS[p.id] && plxCan({})); }
function plxBuild(p){
  const L=PLX_S.warm.map((n,i)=>tfEx(n,30,i===PLX_S.warm.length-1?15:0,{tfg:'warm',pxg:'warm'}));
  pickEx(p.ex||[],progEq(p)).forEach((e,i)=>{ for(let s=1;s<=PLX_S.sets;s++) L.push(Object.assign({},e,{dur:PLX_S.work,rest:PLX_S.rest,pxg:i+1,pxs:s})); });
  return L;
}
function plxMins(p){ return Math.round(plxBuild(p).reduce((a,e,i,L)=>a+e.dur+(i<L.length-1?plRestOf(e):0),0)/60); }
function plxPlay(p){ startWorkout(plxBuild(p),{rounds:1, key:p.id+'-'+iso(0), name:p.name, pxn:(p.ex||[]).length}); }
/* the program's page, for the same member: what will really be played */
function plxPlanHTML(p){
  return '<div class="fsec"><div class="ft">Class plan</div><div class="fs">'+p.ex.length+' moves · '+PLX_S.sets+' sets each · about '+plxMins(p)+' min</div></div><div class="tf-p">'+
    '<div class="tf-s"><b>Warm-up</b><em>2 min</em><span>'+PLX_S.warm.join(' · ')+'</span></div>'+
    '<div class="tf-b"><div class="tf-h"><b>'+PLX_S.sets+' sets of '+PLX_S.reps+'</b><span>'+PLX_S.rest+'s rest</span></div>'+
    pickEx(p.ex,progEq(p)).map(e=>{ const l=plxLast(e.n); return '<div class="pdx-ex pdx-pl" onclick="playExercise(\''+e.n.replace(/'/g,"\\'")+'\')">'+mvThumb(e)+
      '<div class="tx"><div class="t">'+e.n+'</div><div class="m">'+(l?'Last time: '+plxSet(plxBest(l)):e.m)+'</div></div><span class="pdx-dur">'+PLX_S.sets+' × '+PLX_S.reps+'</span></div>'; }).join('')+'</div></div>';
}

/* ── the log: one row a session for each move, [kg, reps] a set; the last twelve kept ── */
function plxLog(n){ const L=HF.data.lift||(HF.data.lift={}); return Array.isArray(L[n])?L[n]:(L[n]=[]); }
function plxLast(n){ const L=(HF.data.lift||{})[n]||[], id=pl&&pl.t0; for(let i=L.length-1;i>=0;i--) if(L[i].id!==id && L[i].s && L[i].s.length) return L[i]; return null; }
function plxNow(n){ const L=(HF.data.lift||{})[n]||[], id=pl&&pl.t0; return L.filter(x=>x.id===id)[0]||null; }
function plxBest(r){ return r.s.reduce((a,b)=>b[0]>a[0]||(b[0]===a[0]&&b[1]>a[1])?b:a); }
function plxSet(s){ return s[0]+' kg × '+s[1]; }
function plxVal(n){
  const V=pl.px.v; if(V[n]) return V[n];
  const l=plxLast(n); return V[n]={kg:l?plxBest(l)[0]:null, reps:PLX_S.reps};
}
/* a set done to the end (the clock, or the tick) is written down at once, so leaving early loses nothing */
function plxSetDone(auto){
  if(!plxUp() || !auto) return;
  const ex=pl.exs[pl.i]; if(!ex.pxs) return;
  const v=plxVal(ex.n); if(!(v.kg>0)) return;
  const L=plxLog(ex.n); let r=plxNow(ex.n);
  if(!r){ L.push(r={id:pl.t0,d:iso(0),s:[]}); if(L.length>12) L.splice(0,L.length-12); }
  r.s.push([v.kg,v.reps]); HF.save();
}

/* ── where we are ── */
function plxG(ex){ return ex.pxg||ex.tfg||''; }
function plxAt(i,round){
  const ex=pl.exs[i], g=plxG(ex);
  if(g==='warm'||g==='cool') return {list:1, t:g==='warm'?'Warm up':'Cool down'};
  if(g==='test') return {test:1, k:'Fit Test'};
  if(ex.pxs) return {sets:1, s:ex.pxs, of:PLX_S.sets, w:'Set'};
  if(ex.tfs) return {s:ex.tfs, of:pl.meta.tf.tf.s, w:'Set', b:[g,3,'block']};
  return {s:pl.rounds>1?round:0, of:pl.rounds, w:'Round', b:pl.exs.length>1?[i+1,pl.exs.length,'move']:null};
}
/* one bar a block (or a round, or a move), as wide as it is long */
function plxSegs(){
  const G=[], byRound=pl.rounds>1, at=pl.resting&&pl.rest?pl.rest.n:{i:pl.i,round:pl.round};
  const add=(k,done,cur)=>{ let b=G[G.length-1]; if(!b||b.k!==k) G.push(b={k,n:0,d:0,c:0}); b.n++; if(done) b.d++; if(cur) b.c=1; };
  for(let r=1;r<=pl.rounds;r++) pl.exs.forEach((e,i)=>{
    add(byRound?r:(plxG(e)||'m'+i), r<at.round||(r===at.round&&i<at.i), r===at.round&&i===at.i); });
  const p=pl.resting?0:Math.max(0,1-pl.left/Math.max(1,pl.len||pl.left));
  return G.map(b=>'<i class="'+(b.c?'c':'')+'" style="flex:'+b.n+';--b:'+Math.round((b.d+(b.c?p:0))/b.n*100)+'%"></i>').join('');
}
const PLX_TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7.5 12.4l3 3 6-6.600"/></svg>';
const PLX_N=33;
const PLX_ARC=(function(){ let h=''; for(let i=0;i<PLX_N;i++){ const a=Math.PI*(1-i/(PLX_N-1)), c=Math.cos(a), s=Math.sin(a), f=v=>v.toFixed(1); h+='<line x1="'+f(80+62*c)+'" y1="'+f(77-62*s)+'" x2="'+f(80+74*c)+'" y2="'+f(77-74*s)+'"/>'; } return '<svg viewBox="0 0 160 80" aria-hidden="true">'+h+'</svg>'; })();
function plxFace(){ return '<div class="px-co" id="px-co"><i style="background-image:url(\'/img/p/ram/coach-m.jpg\')"></i></div>'; }
function plxBtn(js,l,h,c){ return '<button class="'+(c||'')+'" aria-label="'+l+'" onclick="event.stopPropagation();'+js+'">'+h+'</button>'; }
function plxKg(n){ const v=plxVal(n); return v.kg>0?'<b>'+v.kg+'</b><span>kg</span>':'<b class="add">+</b><span>kg</span>'; }

function plxHost(){
  let o=$('plx'); if(o) return o;
  o=document.createElement('div'); o.id='plx'; $('play').appendChild(o); return o;
}
/* the whole screen for this moment; the clock then only touches what moves */
function plxDraw(){
  if(!plxUp()) return;
  const o=plxHost(), rest=!!(pl.resting&&pl.rest), n=rest?pl.rest.n:{i:pl.i,round:pl.round}, ex=pl.exs[n.i], a=plxAt(n.i,n.round), nm=ex.n;
  let h='<div class="px-top"><b id="px-t"></b>'+plxBtn('plxMenu()','More','<i></i><i></i><i></i>','px-more')+'</div><div class="px-segs" id="px-segs"></div>';
  if(rest){
    const l=ex.pxs?plxLast(nm):null, first=a.sets?a.s===1:a.s<=1;
    h+='<div class="px-card">'+(mvPic(ex)?'<img src="'+mvPic(ex)+'" alt="">':'')+'<div><em>'+(a.list?a.t:a.test?a.k:a.of>1&&a.s?a.w+' '+a.s+' of '+a.of:'Up next')+'</em><b>'+(a.sets?'<u>'+plxVal(nm).reps+'x</u> ':'')+nm+'</b>'+
        (l?'<small>Last time '+plxSet(plxBest(l))+'</small>':'')+'</div>'+(a.sets?plxBtn('plxPick()','Weight and reps',plxKg(nm),'px-kg'):'')+'</div>'+
      (first&&!a.list?'<div class="px-tip">'+plCue(ex)+'</div>':'')+plxFace()+
      '<div class="px-rk">'+plxBtn('plRestAdd(-10)','Ten seconds less','−')+'<b>REST</b>'+plxBtn('plRestAdd(10)','Ten seconds more','+')+'</div><div class="px-big mid" id="px-n"></div>'+
      '<button class="px-bar" onclick="event.stopPropagation();plSkipRest()"><b>Skip rest</b><em>›</em></button>';
  } else if(a.list){
    const g=plxG(ex), L=pl.exs.map((e,i)=>({e,i})).filter(x=>plxG(x.e)===g), x=plNextIndex();
    h+='<div class="px-h">'+a.t+'</div><div class="px-list">'+L.map(y=>'<div class="'+(y.i===pl.i?'on':y.i<pl.i?'ok':'')+'"><b>'+y.e.n+'</b><span>'+y.e.dur+' s</span></div>').join('')+'</div>'+
      plxFace()+'<div class="px-big" id="px-n"></div>'+
      '<button class="px-bar" onclick="event.stopPropagation();plNext(true)"><b>'+(x?'Next':'Finish')+'</b>'+(x?'<span>'+pl.exs[x.i].n+'</span>':'')+'<em>›</em></button>';
  } else {
    const x=plNextIndex(), v=a.sets?plxVal(nm):null, c=(b,s)=>'<div><b>'+b+'</b><span>'+s+'</span></div>', fr=(p,q)=>p+'<s>/'+q+'</s>';
    h+='<div class="px-say'+(a.test?' stay':'')+'"><em>'+(a.test?a.k:a.of>1&&a.s?a.w+' '+a.s+' of '+a.of:'')+'</em><b>'+(v?'<u>'+v.reps+'x</u> ':'')+nm+'</b>'+(a.test?'<small>'+plCue(ex)+'</small>':'')+'</div><div class="px-cap" id="px-cap"></div>'+
      '<div class="px-ctl">'+plxBtn('plPrev()','Previous exercise','<svg viewBox="0 0 24 24"><path d="M6 5v14M19 5.500l-9 6.500 9 6.500z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>')+
        plxBtn('plToggle()','Pause or play',pl.running?PL_ICON_PAUSE:PL_ICON_PLAY,'go')+
        plxBtn('plNext(false)','Next exercise','<svg viewBox="0 0 24 24"><path d="M18 5v14M5 5.500l9 6.500-9 6.500z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>')+'</div>'+
      '<div class="px-dial">'+(v?plxBtn('plxPick()','Reps','<b>'+v.reps+'</b><span>reps</span>'):a.s&&a.of>1?c(fr(a.s,a.of),a.w.toLowerCase()):'<div></div>')+
        '<div class="px-arc">'+PLX_ARC+'<b id="px-n"></b></div>'+
        (v?plxBtn('plxPick()','Weight',plxKg(nm)):a.b?c(fr(a.b[0],a.b[1]),a.b[2]):'<div></div>')+'</div>'+
      '<button class="px-bar" aria-label="Done, next" onclick="event.stopPropagation();plNext(true)">'+PLX_TICK+'<b>'+nm+'</b><em>'+(v?a.s+' of '+a.of:x?'Next ›':'Finish ›')+'</em></button>';
  }
  o.className=rest?'rest':a.list?'list':'work'; o.innerHTML=h; plxTick();
}
function plxTick(){
  if(!plxUp()) return;
  const rest=!!(pl.resting&&pl.rest), t=rest?pl.rest.left:pl.left, el=(pl.work||0)+(pl.restS||0), left=plTotalLeft(), N=$('px-n');
  if(!N) return;
  N.textContent=fmtT(t); if(N.classList) N.classList.toggle('hot',t<=3&&t>0&&(rest||pl.running));
  if($('px-t')) $('px-t').textContent=fmtT(el)+' • '+Math.min(99,Math.floor(el/Math.max(1,el+left)*100))+'%';
  if($('px-segs')) $('px-segs').innerHTML=plxSegs();
  if($('px-co') && $('px-co').classList) $('px-co').classList.toggle('talk',typeof co!=='undefined'&&!!(co.src||co.speaking));
  if(rest) return;
  const p=1-pl.left/Math.max(1,pl.len||pl.left), L=document.querySelectorAll('#plx .px-arc line');
  for(let i=0;i<L.length;i++) L[i].setAttribute('class',i<Math.round(PLX_N*p)?'on':'');
  const go=document.querySelector('#plx .px-ctl .go'); if(go) go.innerHTML=pl.running?PL_ICON_PAUSE:PL_ICON_PLAY;
  const cap=$('px-cap'), half=Math.floor((pl.len||0)/2);
  if(cap) cap.textContent=TF_SIDE.test(pl.exs[pl.i].n)&&pl.left<=half&&pl.left>half-6?'Change sides':'';
}
/* called from the player at each of its moments */
function plxPl(stage){
  if(!plxUp()) return;
  const m=pl.meta||{}, set=(id,h)=>{ const e=$(id); if(e) e.innerHTML=h; };
  if(stage==='work') plxDraw();
  if(!m.pxn) return;
  if(stage==='ready'){
    const s=pl.exs.reduce((a,e,i)=>a+e.dur+(i<pl.exs.length-1?plRestOf(e):0),0);
    set('pl-rds','<div class="pl-chips"><span><b>'+Math.round(s/60)+'</b> min</span><span><b>'+m.pxn+'</b> exercises</span><span><b>'+PLX_S.sets+'</b> sets</span></div>');
    set('pl-rdf','Pick a weight you could lift about 12 times. We do '+PLX_S.reps+'.');
  } else if(stage==='done'){
    set('pl-dn-ex',String(m.pxn)); set('pl-dn-rnd',String(PLX_S.sets)); set('pl-dn-ru','SETS');
    _lastWorkout.exs=m.pxn; _lastWorkout.rounds=PLX_S.sets;
    plxDone();
  }
}
/* the finish: what was lifted, and against last time */
function plxDone(){
  const old=$('px-dn'); if(old && old.remove) old.remove();
  const N=[]; pl.exs.forEach(e=>{ if(e.pxs===1&&plxNow(e.n)) N.push(e.n); });
  const at=$('pl-dn-date'); if(!N.length || !at || !at.insertAdjacentHTML) return;
  at.insertAdjacentHTML('afterend','<div id="px-dn"><b>Your weights</b>'+N.map(n=>{ const b=plxBest(plxNow(n)), l=plxLast(n), d=l?Math.round((b[0]-plxBest(l)[0])*10)/10:0;
    return '<div><span>'+n+'</span><em>'+plxSet(b)+'</em>'+(d>0?'<u>+'+d+' kg</u>':'')+'</div>'; }).join('')+'</div>');
}

/* ── the sheets: weight and reps, and the three dots ── */
function plxSheet(h){
  let o=$('px-sh'); if(!o){ o=document.createElement('div'); o.id='px-sh'; o.onclick=e=>{ e.stopPropagation(); if(e.target===o) plxShut(); }; $('play').appendChild(o); }
  o.innerHTML='<div class="px-s">'+h+'</div>'; o.className='on';
}
function plxShut(){ const o=$('px-sh'); if(o) o.className=''; }
function plxPickN(){ const n=pl.resting&&pl.rest?pl.rest.n.i:pl.i; return pl.exs[n].n; }
function plxPick(){
  if(!plxUp()) return;
  const n=plxPickN(), v=plxVal(n), l=plxLast(n);
  const step=(k,lab,val,d)=>'<div class="px-st"><span>'+lab+'</span><button aria-label="Less" onclick="plxAdd(\''+k+'\',-'+d+')">−</button><b>'+val+'</b><button aria-label="More" onclick="plxAdd(\''+k+'\','+d+')">+</button></div>';
  plxSheet('<div class="px-sh-t">'+n+'</div><div class="px-sh-s">'+(l?'Last time '+plxSet(plxBest(l)):'The weight of one dumbbell')+'</div>'+
    step('kg','kg',v.kg>0?v.kg:'0',1)+'<div class="px-ch">'+[2,4,6,8,10,12.5,15,20].map(k=>'<button class="'+(v.kg===k?'on':'')+'" onclick="plxAdd(\'=\','+k+')">'+k+'</button>').join('')+'</div>'+
    step('reps','reps',v.reps,1)+'<button class="px-ok" onclick="plxShut()">Save</button>');
}
function plxAdd(k,d){
  if(!plxUp()) return;
  const v=plxVal(plxPickN());
  if(k==='reps') v.reps=Math.max(1,Math.min(50,v.reps+d));
  else { const x=k==='='?d:(v.kg||0)+d; v.kg=x>0?Math.min(100,x):null; }
  plxDraw(); plxPick();
}
function plxMenu(){
  if(!plxUp()) return;
  const ex=pl.exs[pl.resting&&pl.rest?pl.rest.n.i:pl.i], b=(js,l)=>'<button onclick="plxShut();'+js+'">'+l+'</button>';
  plxSheet('<div class="px-sh-t">'+ex.n+'</div><div class="px-sh-s">'+plCue(ex)+'</div><div class="px-m">'+
    (pl.resting?'':b('plToggle()',pl.running||pl.waiting?'Pause':'Resume')+b('plPrev()','Previous move')+b('plNext(false)','Skip this move'))+
    b('coPanel()','Coach voice and music')+b('plClose()','End workout')+'</div><button class="px-ok" onclick="plxShut()">Keep going</button>');
}
