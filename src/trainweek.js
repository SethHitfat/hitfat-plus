/* ═══════════════ TRAIN · YOUR WEEK (25 Dec 2026) ═══════════════
   For You opens on the member's own week, after a recording Seth sent of the
   app he likes: Monday to Sunday along the top, one tall card for each day to
   swipe through, the plan as a grid that fills up, then short sessions with a
   search that takes plain words, and numbered rows. Content, words and
   pictures are HITFAT+'s own. The days are the same ones Home shows. */
const TW_DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function twToday(){ return (new Date().getDay()+6)%7; }
/* where the week starts, counted from today. Monday, but a new member's week
   starts on the day they first trained, or today if they have not yet, so the
   days before they joined are never shown as missed. */
let _twNew=false;
function twFrom(){
  const t=twToday(), s=HF.data.sessions||{}; let first='';
  Object.keys(s).forEach(k=>{ const d=s[k]&&s[k].date&&scDayOf(s[k].date); if(d&&(!first||d<first)) first=d; });
  scClassDays().forEach(d=>{ if(d&&(!first||d<first)) first=d; });
  _twNew=!first && typeof nextUp==='function' && !nextUp();
  if(_twNew) return 0;
  if(!first) return -t;
  for(let i=1;i<=t;i++) if(iso(i-t)===first) return i-t;
  return -t;
}
function twAt(){ return -twFrom(); }
function twPic(kind){ return '/img/p/tw-'+((typeof meWoman==='function'&&meWoman())?'w':'m')+'-'+kind+'.jpg'; }
/* a plan's day in the gym, by its kind of training; days that only have a number take turns */
function trDayPic(name,i){ const n=String(name||''); return twPic(!n||/^Day \d+$/.test(n)?['full','upper','lower','cardio','core'][i%5]:twKind(n)); }
function twKind(name,goal){
  const n=String(name||'');
  if(/strength base|full|power|total|foundation|express|hero|circuit/i.test(n)) return 'full';
  const g=pdxDayGlyph(n);
  if(g!=='workout') return WK_KIND[g]||'full';
  return /upper|push|pull|arm|chest|back|shoulder|posture/i.test(n)?'upper':goal==='Fat Loss'?'cardio':goal==='Core'?'core':'full';
}
/* what was trained on a day: the last session of it, or a class at the studio */
function twDone(d){
  const s=HF.data.sessions||{}; let out=null;
  Object.keys(s).forEach(k=>{ const x=s[k]; if(x&&x.date&&scDayOf(x.date)===d&&(!out||String(x.date)>String(out.date))) out=Object.assign({key:k},x); });
  if(!out && scClassDays().indexOf(d)>=0) out={key:'',name:'Class at HITFAT HQ',mins:0};
  return out;
}
/* sessions for a member with no plan: their goal and level, no kit if they train without it */
function twPool(n){
  const pr=HF.data.prefs||{}, lvl=pr.level||'Beginner', g=String(pr.goal||'');
  const goal=/fat|lose/i.test(g)?'Fat Loss':/strong|strength|muscle/i.test(g)?'Strength':/core|abs/i.test(g)?'Core':'';
  const all=PROGRAMS.filter(p=>!p.weeks&&!p.rehab), bare=/body ?weight|no /i.test(pr.equip||'Bodyweight only');
  const R={Beginner:0,Intermediate:1,Advanced:2}, me=R[lvl]??0;
  const score=p=>(Math.abs((R[p.level]??1)-me)*4)+(goal&&p.goal!==goal?1:0)+(bare&&fweekKit(p)!=='No equipment'?6:0);
  const wk=Math.floor((Date.now()/864e5+3)/7);
  const best=all.map((p,i)=>[p,score(p),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,Math.max(n*2,8)).map(x=>x[0]);
  /* a different start each week, and two neighbours never the same kind of session when it can be helped */
  const turn=best.map((_,i)=>best[(i+wk*n)%best.length]), out=[];
  while(out.length<n && turn.length){
    const last=out.length?out[out.length-1].goal:'', i=Math.max(0,turn.findIndex(p=>p.goal!==last));
    out.push(turn.splice(i,1)[0]);
  }
  return out;
}
/* the seven days: done, today, soon, rest or past */
function twWeek(){
  const t=twAt(), wd=twToday(), pn=typeof scPlanNext==='function'?scPlanNext():null, pr=HF.data.prefs||{};
  let list=(Array.isArray(pr.dayList)&&pr.dayList.length)?pr.dayList:obDefaultDays(pr.days||3);
  if(_twNew && list.indexOf(wd)<0) list=[wd].concat(list);   /* the first day is never a rest day */
  const pool=pn?[]:twPool(list.length), trained=scWorkouts(iso(0))>0, seen={};
  return TW_DAY.map((_,i)=>{
    const day=((wd+i-t)%7+7)%7, nm=TW_DAY[day], o={i,nm,iso:iso(i-t),today:i===t}, did=i<=t?twDone(o.iso):null;
    if(did){
      const pid=String(did.key).replace(/-d\d+$/,'').replace(/-\d{4}-\d\d-\d\d$/,'');
      return Object.assign(o,{k:'done',name:did.name||'Workout',mins:did.mins||0,p:findProg(pid)||null,pic:twPic(twKind(did.name))});
    }
    if(i<t) return Object.assign(o,{k:list.indexOf(day)>=0?'past':'rest',gone:true});
    if(pn){
      const gi=pn.gi+(i-t)-(trained?1:0), at=sessionAt(pn.p,gi);
      if(!at||at.day.rest) return Object.assign(o,{k:'rest',gi,p:at?pn.p:null});
      return Object.assign(o,{k:i===t?'today':'soon',name:at.day.name||'Workout',mins:at.day.min||pn.p.dur,p:pn.p,gi,week:at.week,pic:twPic(twKind(at.day.name))});
    }
    const r=list.indexOf(day);
    if(r<0||!pool[r]) return Object.assign(o,{k:'rest'});
    const p=pool[r]; let kind=twKind(p.name,p.goal);
    if(seen[kind]) kind=['full','cardio','lower','upper','core'].find(x=>!seen[x])||kind;
    seen[kind]=1;
    return Object.assign(o,{k:i===t?'today':'soon',name:p.name,mins:p.dur,p,pic:twPic(kind)});
  });
}
function twCard(d){
  const tag='<span class="twt">'+(d.today?'Today':d.nm)+(d.k==='rest'?' · Rest day':'')+'</span>';
  if(d.k==='rest'||d.k==='past'){
    const quick=PROGRAMS.filter(p=>activityMatch('Quick',p)), min=Math.min.apply(0,quick.map(p=>p.dur));
    const past=d.gone;
    return '<div class="twd twr'+(past?' gone':'')+'" data-i="'+d.i+'" style="background-image:url(\''+twPic(d.i%2?'mob':'rest')+'\')">'+tag+
      '<div class="twb"><b>'+(past?(d.k==='past'?'No workout':'Rested'):'Rest up')+'</b>'+
      (past?'<p>'+(d.k==='past'?"That's okay. Today is a new one.":'Rest is part of training.')+'</p><div class="twa"><button class="gl" onclick="twGo('+twAt()+')">Go to today</button></div>'
           :'<p>Rest today, or do something short and light.</p>'+
            '<ul><li>'+glyph('check')+'<span><b>'+quick.length+'</b> short workouts</span></li><li>'+glyph('check')+'<span>From <b>'+min+' minutes</b></span></li><li>'+glyph('check')+'<span>Most need <b>no equipment</b></span></li></ul>'+
            '<div class="twa"><button class="gl" onclick="twSearch()">'+glyph('search')+'Search</button><button class="gl" onclick="openActivity(\'Quick\')">View all</button></div>')+'</div></div>';
  }
  const plan=d.gi!==undefined, open=d.p?(plan?"openDay('"+d.p.id+"',"+d.gi+")":"openProgram('"+d.p.id+"')"):'';
  const kind=d.p&&!plan?d.p.goal:'';
  const meta=d.k==='done'?(d.mins?d.mins+' min · ':'')+'Well done'
    :d.mins+' min'+(plan?' · Week '+d.week+' · Day '+(d.gi+1):(kind?' · '+kind:'')+' · '+(d.p.level||''));
  return '<div class="twd '+d.k+'" data-i="'+d.i+'"'+(open?' onclick="'+open+'"':'')+' style="background-image:url(\''+d.pic+'\')">'+tag+
    (d.k==='done'?'<span class="twok">'+glyph('check')+'Done</span>':d.p&&d.p.id?lockTag(d.p):'')+
    '<div class="twb"><b>'+hesc(d.name)+'</b><small>'+hesc(meta)+'</small>'+
    (d.k==='today'?'<div class="twa"><button class="go" onclick="event.stopPropagation();'+(plan?open:"playSingle('"+d.p.id+"')")+'">'+glyph('play')+'Start</button></div>':'')+'</div></div>';
}
function twStrip(w){
  return '<div class="tws" style="--i:'+twAt()+'"><i class="twsel" aria-hidden="true"></i>'+w.map(d=>{
    const dt=new Date(); dt.setDate(dt.getDate()+d.i-twAt());
    const say=d.nm+(d.today?', today':'')+(d.k==='done'?', trained':d.k==='rest'?', rest day':d.k==='past'?', no workout':', '+d.name);
    return '<button class="'+(d.today?'now ':'')+d.k+'" aria-label="'+hesc(say)+'" onclick="twGo('+d.i+')"><small>'+d.nm.slice(0,3)+'</small>'+
      (d.k==='done'?'<em>'+glyph('check')+'</em>':'<span>'+dt.getDate()+'</span>')+'</button>'; }).join('')+'</div>';
}
function twWeekHTML(){
  const w=twWeek(), pn=typeof scPlanNext==='function'?scPlanNext():null, n=w.filter(d=>d.k==='done').length;
  return '<div class="tw"><div class="twh"><b>'+(pn?hesc(pn.p.name):(_twNew?'Your First Week':'Your Week'))+'</b><span>'+(n?n+(n===1?' workout':' workouts')+' this week':'Swipe through your days')+'</span></div>'+
    twStrip(w)+'<div class="twc" id="twc">'+w.map(twCard).join('')+'</div></div>';
}
/* the strip's marker and the cards' size follow the finger */
function twPaint(){
  const c=$('twc'); if(!c||!c.children||!c.children.length) return;
  const k=c.children, step=k.length>1?k[1].offsetLeft-k[0].offsetLeft:1, at=Math.max(0,Math.min(k.length-1,c.scrollLeft/(step||1)));
  const s=c.parentNode.querySelector('.tws'); if(s) s.style.setProperty('--i',at.toFixed(3));
  for(let i=0;i<k.length;i++) k[i].style.setProperty('--off',Math.min(1,Math.abs(i-at)).toFixed(3));
}
function twGo(i,now){
  const c=$('twc'); if(!c||!c.children||!c.children[i]) return;
  const x=c.children[i].offsetLeft-c.children[0].offsetLeft;
  if(now||!c.scrollTo) c.scrollLeft=x;
  else c.scrollTo({left:x,behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
let _twRaf=0;
function twWire(){
  const c=$('twc'); if(!c||!c.addEventListener) return;
  twGo(twAt(),true); twPaint();
  c.addEventListener('scroll',()=>{ if(!_twRaf) _twRaf=requestAnimationFrame(()=>{ _twRaf=0; twPaint(); }); },{passive:true});
}

/* ── the plan as a grid that fills: a row a week, a square a day ── */
function twGrid(p){
  const done=progDone(p.id), tot=progDays(p), gi=nextSession(p), W=p.weeks||[], cur=Math.max(0,(sessionAt(p,Math.min(gi<0?tot-1:gi,tot-1))||{week:1}).week-1);
  const from=W.length<=6?0:Math.max(0,Math.min(W.length-6,Math.floor(cur/6)*6)), to=Math.min(W.length,from+6);
  let c=0, rows='';
  W.forEach((w,wi)=>{ let r=''; w.days.forEach(d=>{
      if(wi>=from&&wi<to) r+='<i class="'+(c<done?'ok':c===gi?'nx':d.rest?'rs':'')+'">'+(c<done?glyph('check'):'')+'</i>';
      c++; });
    if(r) rows+='<div class="twg-r"><span>W'+(wi+1)+'</span>'+r+'</div>'; });
  return '<div class="twg" role="img" aria-label="'+done+' of '+tot+' days done">'+rows+'</div>'+(W.length>6?'<div class="twg-n">Weeks '+(from+1)+'–'+to+' of '+W.length+'</div>':'');
}
function twPlanCard(p,many,today){
  const gi=nextSession(p), at=gi>=0?sessionAt(p,gi):null, done=progDone(p.id), tot=progDays(p);
  return '<div class="twp">'+hpoCard(p,{wide:true,len:'',kick:at?(many?'Up Next · ':today?'Trained today ✓ · Next: ':'Today · ')+(at.day.name||'Day '+(gi+1)):'Every day done',go:at?"openDay('"+p.id+"',"+gi+")":''})+
    '<div class="twp-c">'+
    '<p>'+(at?(tot-done)+(tot-done===1?' day':' days')+' to the finish.':'Every day done. What a run.')+'</p></div>'+
    (p.hub?'':twGrid(p))+'<button class="twp-b" onclick="openProgram(\''+p.id+'\')">View Plan</button></div>';
}

/* ── short sessions: say it in plain words, Malay or English, and it finds them ──
   No AI call: the words are read here, so it costs nothing and works offline. */
const TW_BODY=[['Core',/\b(perut|abs?|core|pinggang|waist|six ?pack|oblique)/],['Arms',/\b(tangan|lengan|arms?|biceps?|triceps?)\b/],['Shoulders',/\b(bahu|shoulders?)\b/],['Chest',/\b(dada|chest)\b/],['Back',/\b(belakang|back|postur\w*)\b/],['Legs',/\b(kaki|legs?|peha|paha|thighs?|betis|calf|calves|lutut)\b/],['Glutes',/\b(punggung|glutes?|butt|bontot)\b/]];
const TW_KIT=[['none',/\b(no (equipment|gear|kit)|body ?weight|(tanpa|takde|tak ada|tiada|x ?de) (alat\w*|barang|dumbbell))/],['Dumbbell',/\bdumb+ell?s?\b/],['Kettlebell',/\b(kettle ?bells?|kb)\b/],['Chair',/\b(kerusi|chairs?)\b/],['Towel',/\b(tuala|towels?)\b/],['Bottle',/\b(botol|bottles?)\b/]];
function twRead(q){
  q=' '+String(q||'').toLowerCase().replace(/[^\w\s]/g,' ').replace(/\s+/g,' ')+' ';
  const o={}, m=q.match(/\b(\d{1,2}) ?(min\w*|m)\b/);
  if(m) o.min=+m[1]; else if(/\b(cepat|sekejap|kejap|pendek|quick|short|fast|busy|sibuk)\b/.test(q)) o.min=16;
  o.body=TW_BODY.filter(b=>b[1].test(q)).map(b=>b[0]);
  const kit=TW_KIT.find(k=>k[1].test(q)); if(kit) o.kit=kit[0];
  if(/\b(kurus|lemak|berat badan|turun berat|fat|cardio|kardio|peluh|sweat|hiit|lari|burn)\b/.test(q)) o.goal='Fat Loss';
  else if(/\b(kuat|otot|strength|strong|muscles?)\b/.test(q)) o.goal='Strength';
  if(/\b(beginners?|baru|mula|mudah|senang|easy|ringan|light|penat|tired)\b/.test(q)) o.lv='Beginner';
  else if(/\b(intermediate|sederhana)\b/.test(q)) o.lv='Intermediate';
  else if(/\b(advanced?|susah|hard|padu|tough)\b/.test(q)) o.lv='Advanced';
  o.words=q.split(' ').filter(w=>w.length>3);
  o.any=!!(o.min||o.body.length||o.kit||o.goal||o.lv);
  return o;
}
function twFind(q){
  const o=twRead(q), pool=PROGRAMS.filter(p=>!p.weeks&&!p.rehab), out=[];
  pool.forEach((p,i)=>{
    let want=0, hit=0, s=0; const ex=lfExs(p), share=b=>ex.length?ex.filter(e=>(LF_BODY[b]||[b]).indexOf(e.m)>=0).length/ex.length:0;
    if(o.min){ want++; if(p.dur<=o.min+4) hit++; s-=Math.abs(p.dur-o.min)/20; }
    o.body.forEach(b=>{ want++; const r=share(b); if(r>=.3) hit++; s+=r*2; });
    if(o.kit){ want++; const k=fweekKit(p); if(o.kit==='none'?k==='No equipment':k.indexOf(o.kit)>=0) hit++; }
    if(o.goal){ want++; if(p.goal===o.goal) hit++; }
    if(o.lv){ want++; if(p.level===o.lv) hit++; }
    const nm=p.name.toLowerCase(), byName=o.words.filter(w=>nm.indexOf(w)>=0).length;
    if(byName){ s+=byName*1.5; if(!o.any){ want=1; hit=1; } }
    if(want&&hit) out.push({p,full:hit===want,s:hit*3+s,i});
  });
  out.sort((a,b)=>b.s-a.s||a.i-b.i);
  const full=out.filter(x=>x.full), list=(full.length?full:out).slice(0,5).map(x=>x.p);
  return {list,exact:full.length>0,n:full.length};
}
const TW_TRY=['15 min abs','No equipment','Arms with dumbbells','Penat, nak yang ringan'];
let _twQ='';
function twResultsHTML(){
  if(!_twQ.trim()) return '<div class="twq-try">'+TW_TRY.map(t=>'<button onclick="twAsk(\''+t+'\')">'+t+'</button>').join('')+'</div>';
  const r=twFind(_twQ);
  if(!r.list.length) return '<p class="twq-n">Nothing for that yet. Try minutes, a body part or your equipment.</p>';
  return '<p class="twq-n">'+(r.exact?r.n+(r.n===1?' match':' matches')+(r.n>r.list.length?', the closest '+r.list.length:''):'No exact match. These come closest.')+'</p>'+
    '<div class="pl-list twq-l">'+r.list.map(fyQuickRow).join('')+'</div>';
}
function twType(v){ _twQ=v; const el=$('twq-r'); if(el) el.innerHTML=twResultsHTML(); const x=$('twq-x'); if(x) x.style.display=v?'':'none'; }
function twAsk(t){ const i=$('twq-i'); if(i) i.value=t; twType(t); }
function twSearch(){ const i=$('twq-i'); if(!i) return; if(i.scrollIntoView) i.scrollIntoView({block:'center',behavior:'smooth'}); if(i.focus) i.focus({preventScroll:true}); }
function twQuickHTML(){
  return '<div class="twq"><div class="twq-t"><small>HITFAT</small><b>QUICK</b></div><p>Short sessions for busy days.<br>Tell us what you feel like.</p>'+
    '<label class="twq-f">'+glyph('search')+'<input id="twq-i" type="search" enterkeyhint="search" autocomplete="off" maxlength="60" placeholder="15 min abs, no equipment" aria-label="Describe your workout" value="'+hesc(_twQ)+'" oninput="twType(this.value)" onkeydown="if(event.key===\'Enter\')this.blur()">'+
    '<button id="twq-x" aria-label="Clear"'+(_twQ?'':' style="display:none"')+' onclick="twAsk(\'\')">×</button></label><div id="twq-r">'+twResultsHTML()+'</div></div>';
}

/* ── numbered rows, the member's level first ── */
function twAll(k){ _lfK='workouts'; _lf={goal:[k]}; openLibList('workouts'); }
function twRank(title,k){
  const R={Beginner:0,Intermediate:1,Advanced:2}, me=R[(HF.data.prefs&&HF.data.prefs.level)||'Beginner']??0;
  const all=PROGRAMS.filter(p=>!p.weeks&&!p.rehab&&p.goal===k);
  if(!all.length) return '';
  const top=all.map((p,i)=>[p,i]).sort((a,b)=>Math.abs((R[a[0].level]??1)-me)-Math.abs((R[b[0].level]??1)-me)||a[1]-b[1]).slice(0,5).map(x=>x[0]);
  return '<div class="twn-h"><b>'+title+'</b><button onclick="twAll(\''+k+'\')">View All ('+all.length+')</button></div>'+
    '<div class="hscroll twn">'+top.map((p,i)=>'<div class="twn-c" onclick="openProgram(\''+p.id+'\')"><span class="twn-k" aria-hidden="true">'+(i+1)+'</span>'+
      '<div class="twn-i">'+hpoArt(p,{ar:FA.card})+lockTag(p)+'</div><b>'+hesc(p.name)+'</b><small>'+p.dur+' min · '+p.level+'</small><small>'+fweekKit(p)+'</small></div>').join('')+'</div>';
}
