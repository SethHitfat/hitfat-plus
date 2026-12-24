/* ═══════════════ EAT · Meal Scan ═══════════════
   Ported from the standalone HITFAT Tracker and restyled into the Hybrid design
   language (dark surfaces, red accent, Inter) instead of the original cream cards.
   Logging, coach text, actions and burn-this-meal are Seth's own logic, kept.   */

/* The scan endpoint. The quota shown in this file is a LABEL, not a limit —
   the real one is counted server-side in plus_scans and enforced inside the
   edge function. This client sends the signed-in user's access token, never
   the anon key: the anon key ships inside this HTML, so anything it can do,
   any reader of the page can do too. */
/* Same project as everything else. The old function lived in a separate
   meal-tracker project, but the new one verifies the caller's JWT and reads
   plus_entitlements and plus_scans — all of which belong to the project that
   issues the logins. A function cannot check a token its project did not
   sign. */
const SCAN_FN=SUPA_URL+'/functions/v1/scan-food';

function thisMonth(){ return iso(0).slice(0,7); }
function scanUsed(){ const q=HF.data.scanQuota||{}; return q.month===thisMonth()?(q.used||0):0; }
function scanLeft(){ return Math.max(0, SCAN_FREE_TIER - scanUsed()); }
/* scans made today, against a daily allowance (the server keeps the real count) */
function scanUsedToday(){ const q=HF.data.scanQuota||{}; return q.day===iso(0)?(q.today||0):0; }
function scanBump(today){
  const lbFrom=(typeof ladiesScanWindow==='function' && ladiesScanWindow()) ? _ent.ladiesFrom : null, lbWas=lbFrom?ladiesScansUsed():0;
  HF.data.scanQuota={month:thisMonth(), used:scanUsed()+1, day:iso(0),
    today:(typeof today==='number')?today:scanUsedToday()+1};
  if(lbFrom){ HF.data.scanQuota.lbFrom=lbFrom; HF.data.scanQuota.lb=lbWas+1; }
  HF.save();
}

function tdee(w,h,a,gender,goal){
  const bmr = gender==='male' ? 10*w+6.25*h-5*a+5 : 10*w+6.25*h-5*a-161;
  const t=bmr*1.4;
  return Math.round(goal==='lose'?t-500 : goal==='muscle'?t+200 : goal==='bulk'?t+500 : t);
}
function mealsFor(d){ return HF.data.meals[d||iso(0)]||[]; }
function burnFor(d){ return HF.data.burn[d||iso(0)]||[]; }
function burnTotal(d){ return burnFor(d).reduce((s,x)=>s+(x.kcal||0),0); }
function mealTotals(d){
  return mealsFor(d).reduce((a,m)=>({kcal:a.kcal+(m.kcal||0),p:a.p+(m.p||0),c:a.c+(m.c||0),f:a.f+(m.f||0)}),{kcal:0,p:0,c:0,f:0});
}
const SLOTS=[{k:'breakfast',n:'Breakfast',e:'🌅'},{k:'lunch',n:'Lunch',e:'☀️'},
             {k:'dinner',n:'Dinner',e:'🌙'},{k:'snack',n:'Snacks',e:'🍎'}];
function slotNow(){ const h=new Date().getHours();
  return h>=5&&h<11?'breakfast':h>=11&&h<15?'lunch':h>=18&&h<22?'dinner':'snack'; }

/* HF Score — the same rule set as the standalone tracker. */
function hfScore(kcal,p,c,f){
  const n=HF.data.nutrition||{}; if(!n.cal) return 0;
  if(kcal===0) return 50;
  let s=100;
  const over=kcal-n.cal;
  if(over>300) s-=25; else if(over>150) s-=15; else if(over>0) s-=8;
  const pp=p/(n.pt||1);
  if(pp<0.5) s-=20; else if(pp<0.7) s-=10; else if(pp>=0.9) s+=5;
  const fp=f/(n.ft||1);
  if(fp>1.4) s-=15; else if(fp>1.2) s-=8;
  const cp=c/(n.ct||1);
  if(cp>1.4) s-=10; else if(cp>1.2) s-=5;
  return Math.max(0,Math.min(100,Math.round(s)));
}
function dayStatus(kcal){
  const n=HF.data.nutrition||{}; if(!n.cal) return {k:'none',t:'NO TARGET',c:'#8a8a8a',s:'Set your daily target first'};
  if(kcal>n.cal)       return {k:'over', t:'OVER BUDGET', c:'#EF4444', s:'Over by '+(kcal-n.cal)+' kcal today'};
  if(kcal<n.cal*0.5)   return {k:'under',t:'UNDER TARGET',c:'#f59e0b', s:Math.round(n.cal*0.5-kcal)+' kcal below the halfway mark'};
  return {k:'on', t:'ON TRACK', c:'var(--ok)', s:'Within your daily target'};
}

/* ── EAT SCREEN · Fitness+ structure ──
   Three segments behind the same pill control TRAIN uses. Today is the dashboard,
   Plan is the meal-plan browse, Log is everything you type or scan. The numbers
   are set in thin large Inter the way Fitness+ sets its metrics — one accent,
   nothing shouting. No food photography exists yet, so the hero cards carry
   gradient and type; swap in photos when the shoot happens.                   */

let eatSeg='today';
const EAT_SEGS=[['today','Today'],['plan','Plan'],['log','Log'],['journal','Journal'],['learn','Learn']];
function setEatSeg(s){ eatSeg=s; renderEat(); $('screen').scrollTop=0; }

function egrad(c1,c2,ac){
  return 'radial-gradient(circle at 80% 10%,'+hexA(ac,.35)+',transparent 58%),linear-gradient(158deg,'+c1+','+c2+' 82%)';
}
function ecta(o){
  return '<div class="ecta" onclick="'+o.go+'" style="background:'+egrad(o.c1,o.c2,o.ac)+';">'+
    '<div class="ic">'+glyph(o.ic)+'</div><div class="t">'+o.t+'</div><div class="s">'+o.s+'</div>'+
    '<div class="go">'+o.btn+'</div>'+(o.note?'<div class="lock">'+o.note+'</div>':'')+'</div>';
}

/* the large title; the date is on Home only (24 Dec 2026) */
function eatHead(){
  return '<div class="hsum"><div class="hsum-l"><div class="t">Eat</div></div></div>';
}
function renderEat(){
  const n=HF.data.nutrition||{};
  if(!n.cal){ $('eat-segs').innerHTML=''; renderEatSetup(); return; }
  $('eat-segs').innerHTML=eatHead()+'<div class="obseg eseg">'+EAT_SEGS.map(s=>
    '<button class="'+(eatSeg===s[0]?'on':'')+'" onclick="setEatSeg(\''+s[0]+'\')">'+s[1]+'</button>').join('')+'</div>';
  if(eatSeg==='plan') return eatPlan();
  if(eatSeg==='log')  return eatLog();
  if(eatSeg==='journal') return eatJournal();
  if(eatSeg==='learn') return eatLearn();
  eatToday();
}

/* ── her goal, in her words ── */
let eGoalEdit=false;
function eGoalRow(){
  const g=String(HF.data.goalText||'');
  if(eGoalEdit) return '<form class="egoal edit" onsubmit="event.preventDefault();eGoalSave()"><span class="ic">'+glyph('target')+'</span>'+
    '<input id="egoal-in" class="inp" maxlength="60" placeholder="e.g. Lose 5 kg before Raya" value="'+hesc(g)+'">'+
    '<button type="submit">Save</button></form>';
  /* a slim line at the foot of the ring card (25 Oct 2026, Seth: kemaskan Today) */
  return '<button class="egoal2'+(g?' on':'')+'" onclick="eGoalEdit=true;renderEat();setTimeout(function(){ var e=$(\'egoal-in\'); if(e) e.focus(); },50)">'+
    glyph('target')+(g?'<b>'+hesc(g)+'</b>':'<span>What is your goal? <b>Add it</b></span>')+'<span class="chev">›</span></button>';
}
function eGoalSave(){ const v=String(($('egoal-in')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,60); HF.data.goalText=v; HF.save(); eGoalEdit=false; renderEat(); }
/* ── the week, Monday to today, against the daily target ── */
function weekSoFar(cal){
  const dow=(new Date().getDay()+6)%7; let eaten=0;
  for(let i=dow;i>=0;i--) eaten+=mealTotals(iso(-i)).kcal;
  return {eaten, target:(cal||0)*(dow+1), days:dow+1};
}
/* Monday to Sunday as bars. Only the days she logged count: a day with nothing
   logged is empty, not a day she ate nothing (it read "13,731 kcal left this
   week" on a Sunday with two days logged). */
function eWeekDays(cal){
  const dow=(new Date().getDay()+6)%7, out=[];
  for(let i=0;i<7;i++){ const d=iso(i-dow), t=mealTotals(d), lg=i<=dow&&mealsFor(d).length>0;
    out.push({i, d, k:t.kcal, p:t.p, logged:lg, future:i>dow, today:i===dow, on:lg&&cal&&t.kcal>=cal*0.85&&t.kcal<=cal*1.1}); }
  return out;
}
function eWeekRow(n){
  const cal=n.cal||0, ds=eWeekDays(cal), lg=ds.filter(x=>x.logged), avg=k=>lg.length?Math.round(lg.reduce((a,x)=>a+x[k],0)/lg.length):0;
  const onT=lg.filter(x=>x.on).length;
  return fsec('This week',lg.length?(onT?onT+(onT===1?' day':' days')+' on target so far.':'A day within reach of '+cal.toLocaleString()+' kcal turns red.'):'Log your meals and your week shows here.')+
    '<div class="eweek2" onclick="setEatSeg(\'journal\')">'+
    '<div class="g"><div><b>'+lg.length+'<i> of 7</i></b><span>days logged</span></div>'+
    '<div><b>'+(lg.length?avg('k').toLocaleString():'–')+'</b><span>kcal a day</span></div>'+
    '<div><b>'+(lg.length?avg('p'):'–')+'<i> g</i></b><span>protein a day</span></div></div>'+
    '<div class="days">'+ds.map(x=>'<span class="'+(x.today?'now ':'')+(x.future?'fut':'')+'"><span class="c '+(x.logged?(x.on?'on':x.k>cal*1.1?'over':'part'):'')+'">'+
      (x.on?glyph('check'):x.logged?Math.floor(x.k/(cal||1)*100)+'%':'')+'</span><em>'+['Mo','Tu','We','Th','Fr','Sa','Su'][x.i]+'</em></span>').join('')+'</div></div>';
}
const E_MW={breakfast:'sarapan',lunch:'bekal',dinner:'keluarga',snack:'snek'};
/* ── the food first (24 Dec 2026) ──
   Eat was a page about food with no food on it: rings, emoji and grey boxes,
   while the app holds a photograph of every dish in its books. It now opens on
   the next meal, one that fits what is left, and the meals are their pictures. */

/* a picture for a dish named by hand: the app's own photograph of that dish */
const E_PIC=[[/nasi lemak/,'d03'],[/nasi kerabu/,'d20'],[/nasi impit/,'n04'],[/nasi ayam/,'n06'],[/nasi goreng|fried rice/,'d16'],[/roti canai/,'d10'],[/tosai|dosa\b/,'d09'],
  [/tom ?yam/,'n08'],[/asam pedas/,'d21'],[/(mee|mi|mihun|bihun) goreng/,'d05'],[/(mihun|bihun) sup/,'n01'],[/(mee|mi) sup/,'d13'],[/bubur (nasi )?ayam/,'d07'],[/bubur kacang/,'n31'],
  [/(kari|gulai) ayam|chicken curry/,'d25'],[/ayam (panggang|bakar|grill)|grill(ed)? chicken/,'d23'],[/ayam (masak )?kicap/,'d11'],[/ikan (bakar|panggang)|grilled fish/,'d12'],[/ikan kukus/,'d24'],
  [/sotong/,'d28'],[/udang/,'d30'],[/pancake|lempeng/,'n03'],[/sandwi/,'n02'],[/\boats?\b/,'d02'],[/telur dadar|omelet/,'d04'],[/telur rebus|boiled egg/,'n32'],[/jagung/,'n20'],[/keledek/,'n21'],[/yogh?urt/,'n30'],[/^kurma|^dates/,'n18'],[/^pisang$|^banana$/,'n33'],[/^epal|^apple/,'n28']];
let _ePic=null;
function eDishPic(name){
  const n=String(name||'').toLowerCase().replace(/ ×[\d.]+$/,'').trim(); if(!n) return '';
  if(!_ePic){ _ePic={}; if(typeof RB_BOOKS!=='undefined') RB_BOOKS.forEach(b=>b.recipes.forEach(r=>{ _ePic[r.n.toLowerCase()]=r.img; })); }
  if(_ePic[n]) return _ePic[n];
  for(let i=0;i<E_PIC.length;i++) if(E_PIC[i][0].test(n)) return '/ladies/img/menu/'+E_PIC[i][1]+'.jpg';
  return '';
}
/* the meal to think about now: this hour's, or the next one still empty */
const E_ORDER=['breakfast','lunch','snack','dinner'];
function eNextSlot(left){
  const has=k=>mealsFor().some(m=>(m.slot||'snack')===k), now=slotNow(), h=new Date().getHours();
  if(now==='snack' && (h>=22||h<5)) return !has('dinner')&&left>=350?'dinner':'snack';
  for(let i=E_ORDER.indexOf(now);i<E_ORDER.length;i++) if(!has(E_ORDER[i])) return E_ORDER[i];
  return 'snack';
}
/* dishes of a book that fit, the richest in protein first while protein is
   short, in an order that changes by the day. What this member may open leads. */
function eDishes(books,left,short){
  const day=Math.floor(Date.now()/864e5), out=[];
  books.forEach(id=>{ const b=typeof rbFind==='function'?rbFind(id):null; if(!b||!b.recipes) return;
    b.recipes.forEach((r,i)=>{ if(r.k<=left && !rbAteIs(id,i)) out.push({b:id,i,r,open:rbOpen(i),o:((day*7+i*5+id.length*3)%11)/11+(short?r.p*4/r.k*4:0)}); }); });
  return out.sort((x,y)=>(y.open-x.open)||(y.o-x.o));
}
let _eSw=0, _eHeroAt='';
function eSwap(){ _eSw++; const y=$('screen').scrollTop; renderEat(); $('screen').scrollTop=y; }
function eOpenDish(b,i){ if(!rbOpen(i)){ openPaywall(''); return; } openRecipeBook(b); openRecipe(i); rbEatBack=true; }
function eTake(b,i,slot,ev){ if(ev) ev.stopPropagation(); if(!rbOpen(i)){ openPaywall(''); return; } rbToggle(b,i,1,slot); _eSw=0; const y=$('screen').scrollTop; renderEat(); $('screen').scrollTop=y; }

function eHero(n,t,budget,st){
  const left=budget-t.kcal, big='<div class="eh-n">'+Math.abs(left).toLocaleString()+'<span>'+(left<0?'kcal over':'kcal left')+'</span></div>';
  const slot=eNextSlot(left), S=SLOTS.filter(x=>x.k===slot)[0], mk=E_MW[slot];
  const pl=(typeof mwGet==='function')?mwGet((new Date().getDay()+6)%7,mk,0):null, ate=pl&&!!((HF.data.myWeek||{}).ate||{})[iso(0)+':'+mk];
  const list=left>=90?eDishes([mk],left+20,t.p<n.pt*.8):[], alt=list.length||left<90?list:eDishes(['snek'],left+20,true);
  const x=pl&&!ate&&!_eSw?{b:pl.b,i:pl.i,r:pl.r,open:true,plan:1}:alt[_eSw%(alt.length||1)];
  _eHeroAt=x?x.b+':'+x.i:'';
  if(!x) return '<div class="ehero done"><div class="eh-top">'+big+'</div><div class="eh-b"><div class="eh-t">'+(left<0?'A little over today':'That is your food for today')+'</div>'+
    '<div class="eh-s">'+(left<0?'Tomorrow is a new plate. Nothing to make up for.':'Water or plain tea if you feel like something.')+'</div></div></div>';
  const r=x.r;
  return '<div class="ehero" onclick="eOpenDish(\''+x.b+'\','+x.i+')" style="background-image:url(\''+r.img+'\')"><span class="ov"></span>'+
    '<div class="eh-top">'+big+'<div class="eh-st '+st.c+'">'+st.t+'</div></div>'+
    '<div class="eh-b"><div class="eh-k">'+(x.plan?'Planned · My Week':S.n+(slot==='snack'?', if you are hungry':' idea'))+'</div><div class="eh-t">'+hesc(r.n)+'</div>'+
    '<div class="eh-s">'+r.k+' kcal · '+r.p+' g protein · '+r.min+' min</div>'+
    '<div class="eh-a"><button class="go" onclick="event.stopPropagation();'+(x.plan?'ePlanLog(\''+mk+'\')':'eTake(\''+x.b+'\','+x.i+',\''+slot+'\',event)')+'">'+(x.open?glyph('check')+'I ate this':glyph('lock')+'Unlock')+'</button>'+
      (alt.length>1?'<button class="sw" aria-label="Show another dish" onclick="event.stopPropagation();eSwap()">'+glyph('repeat')+'</button>':'')+'</div></div></div>';
}
/* protein, carbs and fat: what is eaten in the middle, the goal under it */
function eMac(label,v,tg,cls){
  const p=Math.min(1,v/(tg||1)), C=2*Math.PI*33, gap=Math.max(0,(tg||0)-v);
  return '<div class="emb '+cls+'"><div class="emb-r"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="33" class="t"/>'+
    (p>0?'<path d="M38 5a33 33 0 1 1 0 66a33 33 0 1 1 0-66" class="p" stroke-dasharray="'+(C*p).toFixed(1)+' '+C.toFixed(1)+'"/>':'')+'</svg><b>'+v+'<i>g</i></b></div>'+
    '<span>'+label+'</span><small>'+(gap?gap+' g to go':'Done')+'</small></div>';
}
function eQuick(ic,t,s,go,on){ return '<button class="eqk'+(on?' on':'')+'" onclick="'+go+'"><span>'+glyph(ic)+'</span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</button>'; }

/* what is eaten often, one tap to log again (Today and Log) */
function eUsuals(){
  const favs=(HF.data.favs||[]).slice(0,10); if(!favs.length) return '';
  return fsec('Your usuals','One tap logs it.')+'<div class="hscroll efits us">'+favs.map((f,i)=>{ const ph=eDishPic(f.bm||f.name);
    return '<button class="efit'+(ph?'':' np')+'" onclick="logFav('+i+')"'+(ph?' style="background-image:url(\''+ph+'\')"':'')+'><span class="ov"></span><span class="ad">'+glyph('plus')+'</span><span class="tx"><b>'+hesc(f.bm||f.name)+'</b><em>'+f.kcal+' kcal</em></span></button>'; }).join('')+'</div>';
}
function eMealCard(s,items,n){
  const kc=items.reduce((a,m)=>a+(m.kcal||0),0), aim=Math.round((n.cal||0)*SLOT_SHARE[s.k]/10)*10;
  const mk=E_MW[s.k], pl=(typeof mwGet==='function')?mwGet((new Date().getDay()+6)%7,mk,0):null,
        ate=pl&&!!((HF.data.myWeek||{}).ate||{})[iso(0)+':'+mk], add='event.stopPropagation();openManualAt(\''+s.k+'\')';
  if(items.length){
    const wp=items.filter(m=>mealPhoto(m)), ph=wp.length?mealPhoto(wp[wp.length-1]):'', lead=wp.length?wp[wp.length-1]:items[items.length-1];
    return '<div class="emeal on'+(ph?'':' np')+'" onclick="setEatSeg(\'log\')"'+(ph?' style="background-image:url(\''+ph.replace(/'/g,'%27')+'\')"':'')+'><span class="ov"></span>'+
      '<span class="em-k">'+s.n+'</span><button class="nadd" aria-label="Add to '+s.n+'" onclick="'+add+'">'+glyph('plus')+'</button>'+
      '<div class="ths"><b>'+hesc(lead.bm||lead.name||s.n)+'</b><span>'+kc.toLocaleString()+' kcal'+(items.length>1?' · '+items.length+' items':'')+'</span></div></div>';
  }
  if(pl&&!ate) return '<div class="emeal pl" onclick="openManualAt(\''+s.k+'\')" style="background-image:url(\''+pl.r.img+'\')"><span class="ov"></span><span class="em-k">'+s.n+'</span>'+
    '<div class="ths"><small>Planned · My Week</small><b>'+hesc(pl.r.n)+'</b><button onclick="event.stopPropagation();ePlanLog(\''+mk+'\')">'+glyph('check')+'Log '+pl.r.k+' kcal</button></div></div>';
  return '<div class="emeal no" onclick="openManualAt(\''+s.k+'\')"><span class="em-k">'+s.n+'</span><span class="em-p">'+glyph('plus')+'</span><div class="ths"><span>Aim for about '+aim.toLocaleString()+' kcal</span></div></div>';
}
function ePlanLog(mk){ mwEat(mk); renderEat(); }
/* ── shared pieces ──
   The Eat tab is a nutrition dashboard, so it is built from the same four
   parts everywhere: a summary card, grouped rows, quick-action tiles and
   callouts. Numbers are the heroes; colour is spent on meaning. */
const SLOT_SHARE={breakfast:.25,lunch:.35,dinner:.30,snack:.10};

/* The calorie ring: eaten against target, the remainder in the middle. */
function nRing(pct,big,small,size){
  size=size||132; const r=size/2-9, c=2*Math.PI*r, off=c*(1-Math.min(100,Math.max(0,pct))/100);
  return '<div class="nring" style="width:'+size+'px;height:'+size+'px;">'+
    '<svg viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><defs><linearGradient id="nrg" x1="0" y1="0" x2="1" y2="1">'+
    '<stop offset="0" stop-color="#FF6A4D"/><stop offset="1" stop-color="#D7261E"/></linearGradient></defs>'+
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" class="nring-t"/>'+
    /* Drawn from twelve o'clock as a path, rather than a circle rotated
       -90°: the app flattens every CSS transform (.app *{transform:none}). */
    (pct>0?'<path d="M'+size/2+' '+(size/2-r)+' a'+r+' '+r+' 0 1 1 0 '+(2*r)+' a'+r+' '+r+' 0 1 1 0 '+(-2*r)+'" class="nring-v" '+
      'stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'"/>':'')+
    '</svg><div class="nring-c"><b>'+big+'</b><span>'+small+'</span></div></div>';
}
/* A macro as a labelled bar: what is eaten, out of what, in its colour. */
function nMacro(label,v,target,col,extra){
  const w=Math.min(100,Math.round(v/(target||1)*100));
  return '<div class="nmac"><div class="nmac-h"><span class="nmac-l"><i style="background:'+col+'"></i>'+label+'</span>'+
    '<span class="nmac-v"><b>'+v+'</b> / '+target+' g'+(extra||'')+'</span></div>'+
    '<div class="nbar"><i style="width:'+w+'%;background:'+col+';"></i></div></div>';
}
/* One grouped-list row: icon tile, title, a line under it, and what sits on the right. */
function nRow(icon,title,sub,right,go){
  return '<div class="nli"'+(go?' onclick="'+go+'"':'')+'>'+ic(icon)+
    '<div class="nli-b"><div class="nli-t">'+title+'</div>'+(sub?'<div class="nli-s">'+sub+'</div>':'')+'</div>'+
    (right||'')+'</div>';
}
function nLiStatic(icon,title,right){
  return '<div class="nli nstep">'+ic(icon)+'<div class="nli-b">'+(title?'<div class="nli-t">'+title+'</div>':'')+
    (title?'':'<div class="nli-s nli-body">'+right+'</div>')+'</div>'+(title?right:'')+'</div>';
}
function nQuick(icon,title,sub,go){
  return '<button class="nquick" onclick="'+go+'">'+ic(icon)+
    '<span class="nquick-t">'+title+'</span><span class="nquick-s">'+sub+'</span></button>';
}
/* A callout: a note that carries a verdict. tone = ok | info | warn | risk */
function nCall(tone,title,text){
  return '<div class="ncall '+tone+'">'+(title?'<div class="ncall-t">'+title+'</div>':'')+
    '<div class="ncall-s">'+text+'</div></div>';
}
function nHead(title,sub){
  return '<div class="nhead"><div class="nhead-t">'+title+'</div>'+(sub?'<div class="nhead-s">'+sub+'</div>':'')+'</div>';
}

/* ── TODAY ── */
function eatToday(){
  const n=HF.data.nutrition||{};
  const t=mealTotals(), burned=burnTotal(), budget=n.cal+burned, left=Math.max(0,budget-t.kcal);
  const pct=Math.round(t.kcal/(budget||1)*100);
  const logged=mealsFor().length>0;
  const bySlot={breakfast:[],lunch:[],dinner:[],snack:[]};
  mealsFor().forEach(m=>{ (bySlot[m.slot||'snack']=bySlot[m.slot||'snack']||[]).push(m); });

  /* What the day says, in words. Before anything is logged there is no
     verdict — "under target" at 8am with nothing eaten is not news. */
  let st;
  if(!logged)              st={c:'none', t:'Nothing logged yet'};
  else if(t.kcal>budget)   st={c:'risk', t:'Over for today'};
  else if(t.kcal>=budget*.8) st={c:'ok',  t:'On track today'};
  else                     st={c:'info', t:t.p<n.pt*.8?(n.pt-t.p)+' g of protein to go':'Room for a good meal'};

  let h=(typeof packStrip==='function'?packStrip('eat'):'')+eHero(n,t,budget,st)+
    '<div class="emacs">'+eMac('Protein',t.p,n.pt,'pr')+eMac('Carbs',t.c,n.ct,'')+eMac('Fat',t.f,n.ft,'')+'</div>'+
    '<div class="eqks">'+eQuick('photo','Scan',contentOpen()?'':scanLeft()+' free left','openScan()',1)+eQuick('pencil','Type it','','openManual()')+eQuick('bottle','Drink','','drOpen()')+
      eQuick('run','Exercise',burned?'+'+burned.toLocaleString()+' kcal':'','openBurn()')+'</div>';

  h+=eUsuals();

  h+=fsec('Meals',logged?t.kcal.toLocaleString()+' of '+budget.toLocaleString()+' kcal.':'Tap one to fill it.');
  h+='<div class="emeals">'+SLOTS.map(s=>eMealCard(s,bySlot[s.k]||[],n)).join('')+'</div>'+(typeof drToday==='function'&&drToday().length?drRowHTML():'');

  /* more that fits, from the recipe books */
  if(left>=90){
    const fit=eDishes(left>=330?['bekal','keluarga','sarapan']:['snek','sarapan'],left+20,t.p<n.pt*.8).filter(x=>x.b+':'+x.i!==_eHeroAt).slice(0,6);
    if(fit.length>2) h+=fsec('Fits what is left','Dishes within '+left.toLocaleString()+' kcal, with the recipe.')+'<div class="hscroll efits">'+fit.map(x=>
      '<div class="efit" role="button" tabindex="0" onclick="eOpenDish(\''+x.b+'\','+x.i+')" style="background-image:url(\''+x.r.img+'\')"><span class="ov"></span>'+
      '<button class="ad" aria-label="'+(x.open?'I ate this':'Unlock')+'" onclick="eTake(\''+x.b+'\','+x.i+',\'\',event)">'+glyph(x.open?'plus':'lock')+'</button>'+
      '<span class="tx"><b>'+hesc(x.r.n)+'</b><em>'+x.r.k+' kcal<br>'+x.r.p+' g protein</em></span></div>').join('')+'</div>';
  }
  h+=eWeekRow(n);
  if(typeof hpoTile==='function') h+='<div class="eplan">'+(typeof packTile==='function'?x=>packTile(x,'lock'):x=>x)(hpoTile({t:'Meal Plan',kick:contentOpen()?'Malaysian menus':'With HITFAT+',lv:'1–14 days · 51 menus',
      cls:'hpo-w hpo-tool',pal:'gold',img:'/img/p/mealplan.jpg',pic:'mealplan',pos:'100% 60%',go:"setEatSeg('plan')"}))+'</div>';
  h+='<div class="egw">'+eGoalRow()+'</div>';
  h+='<button class="authalt" onclick="HF.data.nutrition={};HF.save();renderEat()">Change my daily target</button>';
  $('eat-body').innerHTML=h;
}
/* ── JOURNAL ──
   After Everfit's nutrition dashboard: the week as a macros report, then
   every meal of the last two weeks as a card with its photo. */
const MEAL_PH='hf_meal_ph_', MEAL_PH_KEEP=150;
function mealPhotoKey(id){ return MEAL_PH+(HF.userId||'me')+'_'+id; }
function mealPhoto(m){
  if(m && m.img) return m.img;
  if(!m) return '';
  let ph=''; if(m.id) try{ ph=localStorage.getItem(mealPhotoKey(m.id))||''; }catch(e){}
  return ph || (m.src==='barcode'?'':eDishPic(m.bm||m.name));
}
function saveMealPhoto(id,dataUrl){
  try{
    const img=new Image();
    img.onload=()=>{
      const S=160, s=Math.max(S/img.width,S/img.height), cv=document.createElement('canvas');
      cv.width=S; cv.height=S;
      cv.getContext('2d').drawImage(img,(S-img.width*s)/2,(S-img.height*s)/2,img.width*s,img.height*s);
      try{
        localStorage.setItem(mealPhotoKey(id),cv.toDataURL('image/jpeg',0.7));
        /* the newest MEAL_PH_KEEP stay; older thumbnails make room */
        const ik=MEAL_PH+'idx_'+(HF.userId||'me'); let idx=[];
        try{ idx=JSON.parse(localStorage.getItem(ik)||'[]'); }catch(e){}
        idx.push(id);
        while(idx.length>MEAL_PH_KEEP){ const old=idx.shift(); try{ localStorage.removeItem(mealPhotoKey(old)); }catch(e){} }
        localStorage.setItem(ik,JSON.stringify(idx));
      }catch(e){}
      cv.width=1; cv.height=1;
    };
    img.src=dataUrl;
  }catch(e){}
}
function isoBack(n){ return iso(-n); }
function journalDayName(d){
  if(d===iso(0)) return 'Today';
  if(d===iso(-1)) return 'Yesterday';
  return new Date(d+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
}
function weekReport(){
  const n=HF.data.nutrition||{}, days=[];
  for(let i=6;i>=0;i--){ const d=iso(-i), t=mealTotals(d); days.push({d, t, logged:mealsFor(d).length>0}); }
  const logged=days.filter(x=>x.logged);
  const avg=k=>logged.length?Math.round(logged.reduce((s,x)=>s+x.t[k],0)/logged.length):0;
  const onTarget=logged.filter(x=>n.cal && x.t.kcal>=n.cal*0.85 && x.t.kcal<=n.cal*1.1).length;
  return {days, logged:logged.length, avgKcal:avg('kcal'), avgP:avg('p'), onTarget, target:n.cal||0};
}
/* stacked bars: calories from protein, carbs and fat, a day each, against the target */
function macroChart(r){
  const W=320, H=170, padL=6, padB=22, top=14, bw=26;
  const max=Math.max(r.target*1.2, ...r.days.map(x=>x.t.p*4+x.t.c*4+x.t.f*9), 1);
  const y=v=>top+(H-padB-top)*(1-v/max);
  const step=(W-padL*2)/7;
  let s='<svg class="mchart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Calories by macro, last 7 days">';
  if(r.target){ const ty=y(r.target);
    s+='<line x1="0" x2="'+W+'" y1="'+ty+'" y2="'+ty+'" class="mc-goal"/><text x="'+(W-2)+'" y="'+(ty-4)+'" text-anchor="end" class="mc-gl">'+r.target.toLocaleString()+'</text>'; }
  r.days.forEach((x,i)=>{
    const cx=padL+step*i+step/2, segs=[['p',x.t.p*4],['c',x.t.c*4],['f',x.t.f*9]];
    let base=H-padB;
    segs.forEach(sg=>{ if(sg[1]<=0) return; const h=(H-padB-top)*sg[1]/max;
      s+='<rect x="'+(cx-bw/2)+'" y="'+(base-h)+'" width="'+bw+'" height="'+Math.max(1,h)+'" rx="3" class="mc-'+sg[0]+'"/>'; base-=h; });
    if(x.logged) s+='<text x="'+cx+'" y="'+(base-4)+'" text-anchor="middle" class="mc-v">'+x.t.kcal.toLocaleString()+'</text>';
    const dn=new Date(x.d+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short'}).slice(0,1);
    s+='<text x="'+cx+'" y="'+(H-6)+'" text-anchor="middle" class="mc-d'+(x.d===iso(0)?' now':'')+'">'+dn+'</text>';
  });
  return s+'</svg>';
}
/* a meal as a compact row inside its day's card: the photo (or the meal's
   icon), the name, when, the macros in one grey line, the kcal on the right */
function journalCard(m,d,i,plain){
  const ph=mealPhoto(m), sl=SLOTS.filter(s=>s.k===(m.slot||'snack'))[0]||SLOTS[3];
  return '<div class="jcard">'+
    (ph?'<div class="jph" style="background-image:url(\''+ph.replace(/'/g,"%27")+'\')"></div>'
       :'<div class="jph none">'+glyph(m.src==='barcode'?'qr':'food')+'</div>')+
    '<div class="jtx"><div class="jt">'+hesc(m.bm||m.name)+'</div>'+
    (plain?(m.time?'<div class="js">'+hesc(m.time)+'</div>':''):'<div class="js">'+sl.n+(m.time?' · '+hesc(m.time):'')+'</div>')+
    '<div class="js jmac">P '+(m.p||0)+'g · C '+(m.c||0)+'g · F '+(m.f||0)+'g</div></div>'+
    '<b class="jk">'+(m.kcal||0).toLocaleString()+'</b>'+
    (d===iso(0)?'<button class="ndel" aria-label="Remove" onclick="delMeal('+i+')">✕</button>':'')+'</div>';
}
/* one line from the week, the thing most worth changing (16 Oct) */
function journalTip(r){
  const n=HF.data.nutrition||{};
  if(r.logged<2) return ['info','Log a few more days','Two or three days of meals and the week starts to tell you something.'];
  if(n.pt && r.avgP<n.pt*0.8) return ['risk','Protein is low','About '+r.avgP+' g a day against '+n.pt+' g. A palm of chicken, fish, eggs or tofu at each meal closes the gap.'];
  if(r.target && r.avgKcal>r.target*1.1) return ['risk','A little over, on average',r.avgKcal.toLocaleString()+' kcal a day against '+r.target.toLocaleString()+'. Half the rice at dinner is an easy start.'];
  if(r.target && r.avgKcal<r.target*0.8) return ['info','Eating quite light',r.avgKcal.toLocaleString()+' kcal a day against '+r.target.toLocaleString()+'. Too little slows you down — make sure every meal is logged, and eat enough.'];
  return ['ok','On track','Calories and protein are where they should be. Keep it going.'];
}
/* two weeks as fourteen plates (24 Dec 2026): the journal was a long list of
   the same row; now each day is the photograph of its main dish, and the day
   tapped opens under them */
let _jSel='';
function jDay(){ if(_jSel && mealsFor(_jSel).length) return _jSel; for(let i=0;i<14;i++) if(mealsFor(iso(-i)).length) return iso(-i); return ''; }
function jPick(d){ _jSel=d; const y=$('screen').scrollTop; renderEat(); $('screen').scrollTop=y; }
function jDayPic(list){ const x=list.slice().sort((a,b)=>(b.kcal||0)-(a.kcal||0)); for(let i=0;i<x.length;i++){ const p=mealPhoto(x[i]); if(p) return p; } return ''; }
function jVerdict(d,k){ const c=(HF.data.nutrition||{}).cal; return d===iso(0)?['now','So far']:!c?['','']:k>c*1.1?['over','Over']:k<c*0.85?['under','Under']:['ok','On target']; }
function eatJournal(){
  const r=weekReport(), n=HF.data.nutrition||{}, sel=jDay();
  if(!sel){ $('eat-body').innerHTML='<div class="eph sm" style="background-image:url(\'/ladies/img/menu/d23.jpg\')" onclick="openScan()"><span class="ov"></span><div class="eph-b"><div class="eh-t">Your journal starts with your first meal</div>'+
      '<div class="eh-s">Every day you log becomes a plate here.</div><div class="eh-a"><button class="go" onclick="event.stopPropagation();openScan()">'+glyph('photo')+'Scan a meal</button></div></div></div>'; return; }
  let cells='', lg=0;
  for(let i=13;i>=0;i--){
    const d=iso(-i), list=mealsFor(d), k=mealTotals(d).kcal, dt=new Date(d+'T00:00:00'), ph=jDayPic(list), v=list.length?jVerdict(d,k)[0]:'';
    if(list.length) lg++;
    cells+='<button class="jcell'+(list.length?ph?'':' np':' no')+(d===sel?' sel':'')+'" '+(list.length?'onclick="jPick(\''+d+'\')"':'disabled')+(ph?' style="background-image:url(\''+ph.replace(/'/g,'%27')+'\')"':'')+
      ' aria-label="'+dt.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+(list.length?', '+k+' kcal':', nothing logged')+'"><span class="ov"></span><small>'+dt.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)+'</small><b>'+dt.getDate()+'</b>'+(v==='ok'?'<i>'+glyph('check')+'</i>':'')+'</button>';
  }
  let h=fsec('Food Journal',lg+' of the last 14 days logged. Tap a plate.')+'<div class="jgrid">'+cells+'</div>';
  const list=mealsFor(sel), t=mealTotals(sel), v=jVerdict(sel,t.kcal);
  h+='<div class="nlist jdc open"><div class="jdh"><div class="jdh-t"><b>'+journalDayName(sel)+'</b><span>P '+t.p+' g · C '+t.c+' g · F '+t.f+' g</span></div>'+
     '<div class="jdh-k"><b>'+t.kcal.toLocaleString()+'<i> kcal</i></b>'+(v[1]?'<span class="jv '+v[0]+'"><i></i>'+v[1]+'</span>':'')+'</div></div>'+
     list.map((m,j)=>({m,j})).reverse().map(x=>journalCard(x.m,sel,x.j)).join('')+'</div>';
  const tip=journalTip(r);
  h+=fsec('Macros Report','Your last 7 days.')+
     '<div class="mrep"><div class="mrep-top"><div class="big"><b>'+(r.logged?r.avgKcal.toLocaleString():'–')+'</b><span>kcal a day</span></div>'+
     '<div><b>'+(r.logged?r.avgP+'<i>'+(n.pt?' / '+n.pt:'')+' g</i>':'–')+'</b><span>protein a day</span></div>'+
     '<div><b>'+r.onTarget+'<i> of '+r.logged+'</i></b><span>days on target</span></div></div>'+
     macroChart(r)+
     '<div class="mrep-key"><span><i class="p"></i>Protein</span><span><i class="c"></i>Carbs</span><span><i class="f"></i>Fat</span><span><i class="g"></i>Target</span></div></div>'+
     '<div class="jtip '+tip[0]+'"><span class="ic">'+glyph(tip[0]==='ok'?'trophy':tip[0]==='risk'?'target':'spark')+'</span><div><b>'+tip[1]+'</b><span>'+tip[2]+'</span></div></div>';
  $('eat-body').innerHTML=h;
}
function eatTile(t,sub,g,icon,go){
  return '<div class="ftile fcat etile" onclick="'+go+'" style="background:'+g+'">'+
    '<div class="t">'+t+'</div><div class="es">'+sub+'</div><div class="ic">'+glyph(icon)+'</div></div>';
}
function dayName(){ return new Date().toLocaleDateString('en-MY',{weekday:'long', day:'numeric', month:'long'}); }

/* ── PLAN ── */
/* the week as seven plates; an empty week fills itself from a ready menu */
function ePlanDay(di){ openMyWeek(); mwSetDay(di); $('screen').scrollTop=0; }
function ePlanFill(){ mwOff=0; mwFill('turun7'); const y=$('screen').scrollTop; renderEat(); $('screen').scrollTop=y; }
function eWeekStrip(){
  if(typeof mwGet!=='function') return '';
  let n=0; const now=mwToday(), cal=mwCal();
  const ds=MW_DAYS.map((nm,di)=>{ const ms=['keluarga','bekal','sarapan','snek'].map(k=>mwGet(di,k,0)).filter(Boolean), k=ms.reduce((a,m)=>a+m.r.k,0); n+=ms.length;
    /* an empty day shows, faint, what the ready menu would put there */
    const gp=!ms.length&&RB_PLANS[0], gx=gp&&gp.days[di%gp.days.length][3], gh=gx&&rbRec(gx[0],gx[1]);
    return '<button class="ewd'+(di===now?' now':'')+(ms.length?'':' no')+'" onclick="ePlanDay('+di+')"'+(ms.length?' style="background-image:url(\''+ms[0].r.img+'\')"':'')+'>'+(gh?'<span class="gh" style="background-image:url(\''+gh.img+'\')"></span>':'')+'<span class="ov"></span><b>'+(di===now?'Today':nm)+'</b>'+
      (ms.length?'<span class="tx"><em>'+hesc(ms[0].r.n)+'</em><small>'+(ms.length<4?ms.length+' of 4 · ':'')+k.toLocaleString()+' kcal</small></span>':'<span class="em-p">'+glyph('plus')+'</span>')+'</button>'; }).join('');
  return fsec('My Week',n?n+' of 28 meals chosen, against '+cal.toLocaleString()+' kcal a day.':'Choose your own meals, day by day.')+'<div class="hscroll ewds" id="ewds">'+ds+'</div>'+
    '<div class="ewb">'+(n<28&&contentOpen()?'<button class="on" onclick="ePlanFill()">'+glyph('spark')+(n?'Fill the rest':'Fill my week')+'</button>':'')+'<button onclick="openMyWeek()">'+glyph('calendar')+'Open my week</button></div>';
}
function eatPlan(){
  const mpl=(HF.data.mealPlans||[]);
  let h=(typeof packStrip==='function'?packStrip('eat'):'')+
    '<div class="eph" style="background-image:url(\'/ladies/img/menu/plate.jpg\')" onclick="openMealPlan()"><span class="ov"></span><div class="eph-b"><div class="eh-k">1–14 days · 51 Malaysian menus</div><div class="eh-t">Your meals, worked out for you</div>'+
    '<div class="eh-s">Answer five questions and get a full menu.</div><div class="eh-a"><button class="go" onclick="event.stopPropagation();openMealPlan()">'+(contentOpen()?glyph('spark')+'Build my plan':glyph('lock')+'Unlock with HITFAT+')+'</button></div></div></div>';
  if(mpl.length) h+=fsec('Your plans','')+'<div class="nlist">'+mpl.map((p,i)=>nRow('clipboard',
        p.days+(p.days===1?' day · ':' days · ')+p.cal.toLocaleString()+' kcal',
        ({loss:'Lose weight',gain:'Gain weight',maintain:'Maintain'}[p.meta.goal]||p.meta.goal)+' · '+
        ({'3x':'Three meals','333':'Quarter-quarter-half','6x':'Six small meals','if':'Fasting 16:8'}[p.meta.struct]||p.meta.struct),
        '<button class="ndel" aria-label="Delete plan" onclick="event.stopPropagation();mpDelete('+i+')">✕</button><span class="chev">›</span>',
        'mpLoad('+i+')')).join('')+'</div>';
  h+=eWeekStrip();
  if(typeof RB_PLANS!=='undefined' && RB_PLANS.length) h+=fsec('Ready menus','Every meal chosen. Follow it as it is.')+'<div class="eready">'+RB_PLANS.map(p=>
    '<button class="efit" onclick="openRecipeBook(\''+p.id+'\')" style="background-image:url(\''+p.cover+'\')"><span class="ov"></span><span class="tx"><b>'+hesc(p.t)+'</b><em>About '+(Math.round(p.days.reduce((a,d)=>a+rbDay(d).k,0)/p.days.length/50)*50).toLocaleString()+' kcal a day</em></span></button>').join('')+'</div>';
  if(typeof rbBooks==='function') h+='<div class="fsec rb-fsec"><div class="ft">Recipe books</div><div class="fs">'+rbBooks().reduce((a,b)=>a+b.recipes.length,0)+' dishes to cook yourself.</div><button class="rb-all" onclick="openRecipeBooks()">See all</button></div>'+'<div class="rb-grid">'+rbBooks().map(rbTile).join('')+'</div>';
  h+='<div class="nfoot">Plans never go below 1,500 kcal for men or 1,200 for women. Portions are in fists and palms. Based on MDG 2020 and CPG MOH 2023.</div>';
  $('eat-body').innerHTML=h;
  const st=$('ewds'), td=st&&st.querySelector&&st.querySelector('.now'); if(td) st.scrollLeft=Math.max(0,td.offsetLeft-18);
}

/* ── LOG ── */
function eatLog(){
  const list=mealsFor(), n=HF.data.nutrition||{}, sa=scanAccess(), tot=mealTotals().kcal;
  /* the scan as a camera held over a plate; the other ways under it */
  let h='<div class="eph elscan" style="background-image:url(\'/ladies/img/menu/n06.jpg\')" onclick="openScan()"><span class="ov"></span><span class="vf"><i></i><i></i><i></i><i></i></span>'+
     '<div class="eph-t"><div class="eh-t">Snap your plate</div><div class="eh-s">AI reads the food and the portions.</div></div>'+
     '<div class="eph-b"><button class="shut" aria-label="Scan a meal" onclick="event.stopPropagation();openScan()"><span>'+glyph('photo')+'</span></button><div class="eh-s">'+hesc(sa.label)+'</div></div></div>'+
     '<div class="eqks">'+eQuick('qr','Barcode','',"openScan('barcode')")+eQuick('pencil','Type it','','openManual()')+eQuick('bottle','Drink','','drOpen()')+eQuick('run','Exercise','','openBurn()')+'</div>';
  h+=eUsuals();
  h+=fsec("Today's log",list.length?list.length+(list.length>1?' meals':' meal')+' so far.':'Nothing logged yet today.');
  if(n.cal){
    const left=n.cal-tot, pct=Math.min(100,Math.round(tot/n.cal*100));
    h+='<div class="elsum"><div class="elsum-h"><b>'+tot.toLocaleString()+'</b><span> / '+n.cal.toLocaleString()+' kcal</span>'+
       '<em class="'+(left<0?'over':'')+'">'+(left<0?(-left).toLocaleString()+' over':left.toLocaleString()+' left')+'</em></div>'+
       '<div class="emb-t"><i style="width:'+pct+'%;background:'+(left<0?'#8A0A10':'#E30613')+'"></i></div></div>';
  }
  /* every meal, its dishes with their pictures; the delete keeps the dish's index in the day (delMeal) */
  SLOTS.forEach(s=>{
    const rows=list.map((m,i)=>({m,i})).filter(x=>(x.m.slot||'snack')===s.k), kc=rows.reduce((a,x)=>a+(x.m.kcal||0),0), aim=n.cal?Math.round(n.cal*SLOT_SHARE[s.k]/10)*10:0;
    h+='<div class="elslot'+(rows.length?' on':'')+'"><div class="els-h" onclick="openManualAt(\''+s.k+'\')"><b>'+s.n+'</b><span>'+(rows.length?kc.toLocaleString()+' kcal':aim?'Aim for '+aim.toLocaleString()+' kcal':'Nothing yet')+'</span>'+
       '<button class="nadd" aria-label="Add to '+s.n+'" onclick="event.stopPropagation();openManualAt(\''+s.k+'\')">'+glyph('plus')+'</button></div>'+
       rows.map(x=>journalCard(x.m,iso(0),x.i,1)).join('')+'</div>';
  });
  $('eat-body').innerHTML=h;
}
function logFav(i){
  const f=(HF.data.favs||[])[i]; if(!f) return;
  const b=typeof mrBefore==='function'?mrBefore():0;
  const m={name:f.name,bm:f.bm||f.name,kcal:f.kcal,p:f.p||0,c:f.c||0,f:f.f||0,slot:slotNow()};
  m.id=logMeal(m); renderEat();
  if(typeof mrOpen==='function') mrOpen(m,b); else toast('Logged '+f.name);
}

let _eg='male', _egoal='lose';
/* The target, set the way Build Your Plan asks: a large title, the three
   numbers as one grouped list with their units, sex as a segmented
   control, the goal as tiles, one pill to save. */
const EAT_GOALS=[['lose','Lose Fat','A steady deficit','flame'],['maintain','Maintain','Hold where you are','scale'],
                 ['muscle','Build Muscle','A small surplus','workout'],['bulk','Bulk','More, to grow','trophy']];
function renderEatSetup(){
  const fld=(id,label,unit,mode)=>'<label class="esf"><span>'+label+'</span>'+
    '<input class="inp" id="'+id+'" type="number" inputmode="'+mode+'" placeholder="0">'+
    '<em>'+unit+'</em></label>';
  $('eat-body').innerHTML=eatHead()+
    '<div class="esetp">'+['d20','d23','d03','d13','n06','d12'].map(x=>'<i style="background-image:url(\'/ladies/img/menu/'+x+'.jpg\')"></i>').join('')+'</div>'+
    '<div class="esetk">First, your target</div>'+
    '<div class="esett">Set Your Daily Calories</div>'+
    '<div class="esets">Then every day shows how much is left, and a Malaysian dish that fits.</div>'+
    '<div class="obq">About You</div>'+
    '<div class="esfields">'+fld('e-w','Weight','kg','decimal')+fld('e-h','Height','cm','decimal')+fld('e-a','Age','years','numeric')+'</div>'+
    '<div class="obq">Sex</div>'+
    '<div class="obseg"><button id="e-m" onclick="_eg=\'male\';renderPick()">Male</button>'+
    '<button id="e-f" onclick="_eg=\'female\';renderPick()">Female</button></div>'+
    '<div class="obq">Your Goal</div>'+
    '<div class="obgrid">'+EAT_GOALS.map(g=>'<button class="obtile" id="e-g-'+g[0]+'" onclick="_egoal=\''+g[0]+'\';renderPick()">'+
      '<span class="obtile-ic">'+glyph(g[3])+'</span><span class="obtile-t">'+g[1]+'</span><span class="obtile-s">'+g[2]+'</span></button>').join('')+'</div>'+
    '<button class="bigbtn esave" onclick="saveNutrition()">Save Target</button>';
  renderPick();
}
function renderPick(){
  const m=$('e-m'), f=$('e-f');
  if(m) m.className=_eg==='male'?'on':''; if(f) f.className=_eg==='female'?'on':'';
  EAT_GOALS.forEach(g=>{ const b=$('e-g-'+g[0]); if(b) b.className='obtile'+(_egoal===g[0]?' on':''); });
}
function saveNutrition(){
  const w=parseFloat(($('e-w')||{}).value), h=parseFloat(($('e-h')||{}).value), a=parseInt(($('e-a')||{}).value,10);
  if(!w||!h||!a){ toast('Fill in weight, height and age'); return; }
  const cal=tdee(w,h,a,_eg,_egoal);
  HF.data.nutrition={w,h,a,gender:_eg,goal:_egoal,cal,pt:Math.round(w*1.8),ct:Math.round(cal*.45/4),ft:Math.round(cal*.25/9)};
  HF.data.weight=(HF.data.weight||[]).filter(x=>x.iso!==iso(0)).concat([{iso:iso(0),kg:w}]);
  HF.save(); toast('Target set'); renderEat();
}
function logMeal(m){
  const d=iso(0);
  const id=m.id||(Date.now().toString(36)+Math.random().toString(36).slice(2,6));
  HF.data.meals[d]=(HF.data.meals[d]||[]).concat([Object.assign({
    time:new Date().toLocaleTimeString('en-MY',{hour:'2-digit',minute:'2-digit',hour12:true}),
    slot:slotNow(), p:0,c:0,f:0, comps:[]
  },m,{id})]);
  HF.save();
  if(typeof scMealLogged==='function') scMealLogged(m);
  return id;
}
function delMeal(i){ const d=iso(0); (HF.data.meals[d]||[]).splice(i,1); HF.save(); renderEat(); }

/* ── ACTIVITY BURN ── */
function openBurn(){ $('burnsheet').classList.add('on'); $('sheetbg').classList.add('on'); renderBurn(); }
function closeBurn(){ $('burnsheet').classList.remove('on'); $('sheetbg').classList.remove('on'); renderEat(); }
function addBurn(name,mins,rate){
  const d=iso(0);
  HF.data.burn[d]=(HF.data.burn[d]||[]).concat([{name,mins,kcal:Math.round(mins*rate)}]);
  HF.save(); renderBurn();
}
function delBurn(i){ const d=iso(0); (HF.data.burn[d]||[]).splice(i,1); HF.save(); renderBurn(); }
function renderBurn(){
  const list=burnFor();
  $('burn-body').innerHTML=
    '<div style="font-family:\'Oswald\';font-size:30px;color:var(--ok);line-height:1;">+'+burnTotal()+'</div>'+
    '<div class="sub" style="margin-bottom:14px;">kcal burned today</div>'+
    '<div class="filters">'+
    [['Walk',30,5],['Run',30,10],['Gym',45,7],['Cycling',45,8],['HIIT',20,11]].map(x=>
      '<button class="chip" onclick="addBurn(\''+x[0]+'\','+x[1]+','+x[2]+')">'+x[0]+' '+x[1]+'m</button>').join('')+'</div>'+
    (list.length?'<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">'+list.map((x,i)=>
      '<div class="wrow"><div class="tx"><div class="t">'+x.name+'</div><div class="m">'+x.mins+' min</div></div>'+
      '<div style="font-family:\'Oswald\';font-size:17px;color:var(--ok);">+'+x.kcal+'</div>'+
      '<div class="chev" onclick="delBurn('+i+')">✕</div></div>').join('')+'</div>'
      :'<div class="empty" style="padding:24px 0;">No activity logged today.</div>')+
    '<button class="bigbtn" onclick="closeBurn()">Done</button>';
}

/* ── MANUAL ADD ── */
let _slot='breakfast';
function openManualAt(k){ openManual(); _slot=k; renderManual(); }
function openManual(){ _slot=slotNow(); _typed=null; _mText=''; $('mansheet').classList.add('on'); $('sheetbg').classList.add('on'); renderManual(); }
function closeManual(){ $('mansheet').classList.remove('on'); $('sheetbg').classList.remove('on'); renderEat(); }
function setSlot(s){ const keep={n:($('m-name')||{}).value,k:($('m-kcal')||{}).value,p:($('m-p')||{}).value,c:($('m-c')||{}).value,f:($('m-f')||{}).value};
  _slot=s; renderManual();
  [['m-name',keep.n],['m-kcal',keep.k],['m-p',keep.p],['m-c',keep.c],['m-f',keep.f]].forEach(x=>{ const e=$(x[0]); if(e&&x[1]) e.value=x[1]; }); }
function renderManual(){
  const favs=(HF.data.favs||[]).slice(0,8);
  $('man-body').innerHTML=
    '<div style="font-size:17px;font-weight:800;margin-bottom:3px;">Add a meal</div>'+
    '<div class="sub" style="margin-bottom:6px;">Scan it, type it, or fill it in. A drink? <button class="m-drink" onclick="closeManual();drOpen()">Log a drink</button></div>'+
    /* the meal first, as every way below logs into it; then the scan, the quickest
       (25 Oct 2026, Seth: "scan meal sesuai tak letak sini") */
    '<div class="qh">Meal</div><div class="filters">'+SLOTS.map(s=>
      '<button class="chip'+(_slot===s.k?' y':'')+'" onclick="setSlot(\''+s.k+'\')">'+glyph(s.e)+' '+s.n+'</button>').join('')+'</div>'+
    (()=>{ const sa=typeof scanAccess==='function'?scanAccess():null;
      return '<button class="m-scan" onclick="openScanFor(_slot)"><span class="ic">'+glyph('photo')+'</span>'+
        '<span class="tx"><b>Scan your plate</b><small>'+(sa&&sa.label?hesc(sa.label):'AI reads it in seconds')+'</small></span><span class="go">›</span></button>'+
        '<div class="m-scan2"><button onclick="openScanFor(_slot,\'barcode\')">'+glyph('qr')+'Barcode</button>'+
        '<button onclick="openScanFor(_slot,\'label\')">'+glyph('doc')+'Food label</button></div>'; })()+
    /* type it, and AI works it out (20 Oct 2026, after Simple's "type what you ate") */
    '<div class="qh">Or type what you ate</div>'+
    '<div class="m-type"><textarea class="inp" id="m-text" rows="2" maxlength="300" placeholder="e.g. nasi lemak telur + teh tarik kurang manis" oninput="_mText=this.value">'+hesc(_mText)+'</textarea>'+
    '<button class="m-ai" id="m-ai" onclick="typeMeal()">'+glyph('spark')+'Work it out</button></div>'+
    '<div id="m-typed">'+typedHTML()+'</div>'+

    (favs.length?'<div class="qh">Quick pick</div><div class="filters">'+favs.map((f,i)=>
      '<button class="chip" onclick="fillFav('+i+')">'+f.name+' · '+f.kcal+'</button>').join('')+'</div>':'')+
    '<div class="qh">Or fill it in</div>'+
    '<input class="inp" id="m-name" placeholder="What did you eat? e.g. Nasi lemak">'+
    '<input class="inp" id="m-kcal" type="number" inputmode="numeric" placeholder="Calories (kcal)">'+
    '<div class="qh">Macros (optional)</div>'+
    '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">'+
    '<input class="inp" id="m-p" type="number" inputmode="numeric" placeholder="Protein g">'+
    '<input class="inp" id="m-c" type="number" inputmode="numeric" placeholder="Carbs g">'+
    '<input class="inp" id="m-f" type="number" inputmode="numeric" placeholder="Fat g"></div>'+
    '<button class="bigbtn" onclick="saveManual()">Log meal</button>'+
    '<button class="bigbtn sec" onclick="closeManual()">Cancel</button>';
}
/* ── a typed meal: the words go to scan-food (mode 'text', its own daily
   allowance, never a photo scan), the estimate fills the form, the member
   checks it, then logs as usual ── */
let _typed=null, _mText='';
function typedHTML(){
  const d=_typed; if(!d) return '';
  const items=(d.breakdown||[]).map(x=>'<span class="m-it">'+hesc(x.ingredient||x.name||'')+'<b>'+Math.round(x.calories||0)+'</b></span>').join('');
  return '<div class="m-res"><div class="m-res-h"><b>'+hesc(d.food_name_bm||d.food_name||'')+'</b><span>≈ '+(d.estimated_calories||0).toLocaleString('en-MY')+' kcal</span></div>'+
    (items?'<div class="m-its">'+items+'</div>':'')+
    '<div class="m-res-f">'+(d.portion_size?hesc(d.portion_size)+' · ':'')+'An estimate. Change any number below before you log.</div></div>';
}
function typedFill(){
  const d=_typed; if(!d) return;
  const set=(id,v)=>{ const e=$(id); if(e) e.value=v; };
  set('m-name', (d.food_name_bm||d.food_name||'').slice(0,80));
  set('m-kcal', Math.round(d.estimated_calories||0)||'');
  set('m-p', Math.round(d.protein_g||0)||''); set('m-c', Math.round(d.carbs_g||0)||''); set('m-f', Math.round(d.fat_g||0)||'');
}
async function typeMeal(){
  const t=String((($('m-text')||{}).value)||'').trim(); _mText=t;
  if(t.length<2){ toast('Type what you ate first'); return; }
  const b=$('m-ai'); if(b){ b.disabled=true; b.innerHTML=glyph('spark')+'Working it out…'; }
  try{
    const tk=await scanToken(); if(!tk) throw new Error('Sign in to use this.');
    const r=await fetch(SCAN_FN,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk,'apikey':SUPA_KEY},
      body:JSON.stringify({mode:'text', text:t})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(j.error||'Could not work it out. Log it by hand.');
    if(!(j.estimated_calories>0) || !String(j.food_name||'').trim()) throw new Error('That does not look like food. Try again, or fill it in.');
    _typed=j; renderManual(); typedFill();
  }catch(e){ toast((e&&e.message)||'Could not work it out'); }
  finally{ const b2=$('m-ai'); if(b2){ b2.disabled=false; b2.innerHTML=glyph('spark')+'Work it out'; } }
}
function fillFav(i){
  const f=(HF.data.favs||[])[i]; if(!f) return;
  ['m-name','m-kcal','m-p','m-c','m-f'].forEach((id,k)=>{ const e=$(id); if(e) e.value=[f.name,f.kcal,f.p,f.c,f.f][k]||''; });
}
function saveManual(){
  const name=(($('m-name')||{}).value||'').trim(), kcal=parseInt(($('m-kcal')||{}).value,10);
  if(!name){ toast('Enter the food name'); return; }
  if(!kcal||kcal<=0){ toast('Enter the calories'); return; }
  const b=typeof mrBefore==='function'?mrBefore():0;
  const m={name, bm:name, kcal, slot:_slot,
    p:parseInt(($('m-p')||{}).value,10)||0, c:parseInt(($('m-c')||{}).value,10)||0, f:parseInt(($('m-f')||{}).value,10)||0};
  if(_typed){ m.src='text'; m.comps=(_typed.breakdown||[]).map(x=>({name:x.ingredient||x.name||'',kcal:Math.round(x.calories||0)})); }
  _typed=null; _mText='';
  m.id=logMeal(m); closeManual();
  if(typeof mrOpen==='function') mrOpen(m,b); else toast('Meal logged');
}

/* ── SCAN ──
   One scanner, three ways in, after Everfit's MacroSnap: a meal (the AI
   reads the plate), a barcode (the product's own label, from Open Food
   Facts: free, no AI, no scan used) and a nutrition label (the AI reads the
   printed panel). A live camera when the phone gives one; the phone's own
   camera and the gallery when it does not. */
let _scanData=null, _scanTok=0, _pctTimer=null;
/* A photo cannot weigh food: the person sets how many portions they ate
   and can rename a dish the AI got wrong. */
let _scanPortion=1, _scanName='', _scanEditing=false, _scanImg='';
let _scanMode='meal', _scanStream=null, _scanTorchOn=false, _bcReader=null, _bcTimer=null, _bcDone=false;
const SCAN_MODES=[['meal','Scan meal','photo'],['barcode','Barcode','qr'],['label','Food label','doc']];
const SCAN_HINT={meal:'Point at your plate, from above', barcode:'Line the barcode up inside the frame', label:'Fill the frame with the nutrition panel'};
const ZXING_URL='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
const OFF_URL='https://world.openfoodfacts.org/api/v2/product/';
function setScanPortion(f){ _scanPortion=f; renderScanResult(_scanData); }
function scanQty(dir){ _scanPortion=Math.min(10,Math.max(0.5,Math.round(((_scanPortion||1)+dir*0.5)*2)/2)); renderScanResult(_scanData); }
function fmtQty(q){ return String(Math.round(q*100)/100); }
function editScanName(){ _scanEditing=true; renderScanResult(_scanData); setTimeout(()=>{ const i=$('scan-name-in'); if(i){ i.focus(); i.select(); } },50); }
function saveScanName(){ const i=$('scan-name-in'); const v=i?String(i.value||'').trim().slice(0,80):''; if(v) _scanName=v; _scanEditing=false; renderScanResult(_scanData); }

/* a scan opened from Add a meal goes into the meal she picked there; from anywhere else, the meal of the hour */
let _scanSlot=null;
function openScanFor(slot,mode){ closeManual(); openScan(mode||'meal'); _scanSlot=slot; }
function openScan(mode){
  _scanSlot=null; _scanData=null; _scanPortion=1; _scanName=''; _scanEditing=false; _scanImg='';
  $('scan').classList.add('on');
  $('scan-sheet').classList.remove('on');
  setScanMode(mode||_scanMode||'meal', true);
  startScanCam();
}
function closeScan(){
  stopScanCam(); stopScanAnim();
  $('scan').classList.remove('on','frozen');
  $('scan-sheet').classList.remove('on');
  renderEat();
}
function setScanMode(m, quiet){
  _scanMode=m; _bcDone=false;
  const s=$('scan'); if(s){ s.classList.remove('frozen'); if(s.setAttribute) s.setAttribute('data-mode',m); }
  $('scan-modes').innerHTML=SCAN_MODES.map(x=>
    '<button class="'+(x[0]===m?'on':'')+'" onclick="setScanMode(\''+x[0]+'\')">'+glyph(x[2])+'<span>'+x[1]+'</span></button>').join('');
  $('scan-hint').textContent=SCAN_HINT[m];
  $('scan-err').style.display='none';
  $('scan-code').hidden=true;
  /* a barcode is looked up, not read by the AI, so it costs no scan */
  $('scan-left').textContent = m==='barcode' ? 'Barcodes are free and unlimited' : scanAccess().label;
  if(!quiet){ $('scan-sheet').classList.remove('on'); _scanImg=''; const p=$('scan-prev'); if(p){ p.src=''; p.style.display='none'; } }
  if(m==='barcode') startBarcode(); else stopBarcode();
}
function scanAgain(){ $('scan-sheet').classList.remove('on'); setScanMode(_scanMode); if(!_scanStream) startScanCam(); }

/* ── the live camera ── */
async function startScanCam(){
  stopScanCam();
  const v=$('scan-video');
  if(!v || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return scanNoCam();
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false});
    if(!$('scan').classList.contains('on')){ s.getTracks().forEach(t=>t.stop()); return; }
    _scanStream=s; v.srcObject=s; v.muted=true;
    try{ if(v.setAttribute) v.setAttribute('playsinline',''); if(v.play) await v.play(); }catch(e){}
    $('scan').classList.add('live');
    let caps={}; try{ const tr=s.getVideoTracks()[0]; caps=(tr&&tr.getCapabilities)?tr.getCapabilities():{}; }catch(e){}
    $('scan-torch').hidden=!caps.torch;
    if(_scanMode==='barcode') startBarcode();
  }catch(e){ scanNoCam(); }
}
function stopScanCam(){
  stopBarcode();
  if(_scanStream){ try{ _scanStream.getTracks().forEach(t=>t.stop()); }catch(e){} _scanStream=null; }
  const v=$('scan-video'); if(v){ try{ v.srcObject=null; }catch(e){} }
  const s=$('scan'); if(s) s.classList.remove('live');
  _scanTorchOn=false;
}
/* no camera in the page: the shutter opens the phone's own camera instead */
function scanNoCam(){ const s=$('scan'); if(s) s.classList.remove('live'); }
async function scanTorch(){
  try{ const tr=_scanStream&&_scanStream.getVideoTracks()[0]; if(!tr) return;
    _scanTorchOn=!_scanTorchOn; await tr.applyConstraints({advanced:[{torch:_scanTorchOn}]});
    $('scan-torch').classList.toggle('on',_scanTorchOn); }catch(e){}
}
/* the frame on screen, as a small JPEG: 600px is plenty for the AI */
function scanFrameJPEG(src,w,h){
  const M=600; let W=w,H=h;
  if(W>M){ H=Math.round(H*M/W); W=M; } if(H>M){ W=Math.round(W*M/H); H=M; }
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  cv.getContext('2d').drawImage(src,0,0,W,H);
  const url=cv.toDataURL('image/jpeg',0.72); cv.width=1; cv.height=1;
  return url;
}
function scanShoot(){
  if(_scanMode==='barcode'){ scanTypeCode(); return; }
  if(!canScan()){ openScanPlans('You have used your scans.'); return; }
  const v=$('scan-video');
  if(_scanStream && v && v.videoWidth){
    const url=scanFrameJPEG(v,v.videoWidth,v.videoHeight);
    try{ navigator.vibrate&&navigator.vibrate(20); }catch(e){}
    stopScanCam();
    sendScan(url);
  } else pickPhoto(true);
}
function pickPhoto(useCamera){
  const inp=document.createElement('input');
  inp.type='file'; inp.accept='image/*';
  if(useCamera) inp.capture='environment';
  inp.style.display='none';
  inp.onchange=()=>onScanFile(inp);
  document.body.appendChild(inp); inp.click();
  setTimeout(()=>{ try{ document.body.removeChild(inp); }catch(e){} },30000);
}
function onScanFile(input){
  const file=input.files&&input.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=e=>{
    const img=new Image();
    img.onload=()=>{
      if(_scanMode==='barcode') return scanBarcodeImage(img);
      if(!canScan()){ openScanPlans('You have used your scans.'); return; }
      stopScanCam();
      sendScan(scanFrameJPEG(img,img.width,img.height));
    };
    img.src=e.target.result;
  };
  reader.readAsDataURL(file);
}
function startScanAnim(){
  stopScanAnim();
  const el=$('scan-pct'); if(!el) return;
  el.style.display='block'; let p=0; el.textContent='0%';
  _pctTimer=setInterval(()=>{ if(p<95) p+=Math.random()<.35?2:1; el.textContent=Math.min(p,99)+'%'; },100);
}
function stopScanAnim(){
  if(_pctTimer){ clearInterval(_pctTimer); _pctTimer=null; }
  const el=$('scan-pct'); if(el){ el.textContent='100%'; setTimeout(()=>{ el.style.display='none'; },400); }
}

/* ── a meal or a label: the AI reads it ── */
function sendScan(url){
  _scanTok++; const tok=_scanTok, mode=_scanMode;
  _scanImg=url;
  const prev=$('scan-prev'); prev.src=url; prev.style.display='block';
  $('scan').classList.add('frozen');
  $('scan-err').style.display='none';
  $('scan-hint').textContent = mode==='label' ? 'Reading the label…' : 'Reading the plate…';
  startScanAnim();
  const b64=url.split(',')[1];
  scanToken().then(tk=>{
    if(!tk) throw new Error('Sign in to use Meal Scan.');
    return fetch(SCAN_FN,{method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+tk,'apikey':SUPA_KEY},
      body:JSON.stringify({image_base64:b64, mode, context:'Malaysian food', region:'Malaysia'})});
  })
    .then(r=>r.json().then(j=>({ok:r.ok,status:r.status,j})))
    .then(res=>{
      if(tok!==_scanTok) return;
      stopScanAnim();
      if(!res.ok) throw Object.assign(new Error((res.j&&res.j.error)||'Scan failed'),
                                      {status:res.status, code:res.j&&res.j.code});
      /* the server already counted this scan; mirror it so the screen agrees */
      scanBump(res.j && res.j.scans && typeof res.j.scans.today==='number' ? res.j.scans.today : undefined);
      _scanData=Object.assign({kind:mode},res.j);
      renderScanResult(_scanData);
    })
    .catch(err=>{
      if(tok!==_scanTok) return;
      stopScanAnim();
      $('scan').classList.remove('frozen'); prev.style.display='none';
      if(err && (err.code==='quota_exceeded' || err.code==='daily_limit')){
        if(err.code==='daily_limit') scanBump(scanAccess().daily||0);
        closeScan(); openScanPlans(err.message); return; }
      const el=$('scan-err');
      el.textContent=(err&&err.message)||'Scan failed. Try clearer lighting, or log it by hand.';
      el.style.display='block';
      $('scan-hint').textContent=SCAN_HINT[mode];
      startScanCam();
    });
}

/* ── a barcode: read on the phone, looked up in Open Food Facts ── */
function loadZXing(){
  if(window.ZXing) return Promise.resolve(window.ZXing);
  if(window._zxingP) return window._zxingP;
  window._zxingP=new Promise((ok,no)=>{
    const s=document.createElement('script'); s.src=ZXING_URL; s.async=true;
    s.onload=()=>window.ZXing?ok(window.ZXing):no(new Error('no ZXing'));
    s.onerror=()=>{ window._zxingP=null; no(new Error('barcode reader did not load')); };
    document.head.appendChild(s);
  });
  return window._zxingP;
}
async function startBarcode(){
  stopBarcode();
  if(_scanMode!=='barcode' || !_scanStream) return;
  const v=$('scan-video'); _bcDone=false;
  try{
    if('BarcodeDetector' in window){
      const det=new window.BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});
      _bcTimer=setInterval(async()=>{
        if(_bcDone || !v.videoWidth) return;
        try{ const r=await det.detect(v); if(r && r[0] && r[0].rawValue) onBarcode(r[0].rawValue); }catch(e){}
      },300);
      return;
    }
    const Z=await loadZXing();
    if(_scanMode!=='barcode' || !_scanStream) return;
    _bcReader=new Z.BrowserMultiFormatReader();
    _bcReader.decodeFromVideoElementContinuously(v,(res)=>{ if(res && !_bcDone) onBarcode(res.getText()); });
  }catch(e){
    $('scan-hint').textContent='Type the number under the barcode instead';
    scanTypeCode();
  }
}
function stopBarcode(){
  if(_bcTimer){ clearInterval(_bcTimer); _bcTimer=null; }
  if(_bcReader){ try{ _bcReader.reset(); }catch(e){} _bcReader=null; }
}
async function scanBarcodeImage(img){
  try{
    if('BarcodeDetector' in window){
      const r=await new window.BarcodeDetector().detect(img);
      if(r && r[0]) return onBarcode(r[0].rawValue);
    } else {
      const Z=await loadZXing(); const res=await new Z.BrowserMultiFormatReader().decodeFromImageElement(img);
      if(res) return onBarcode(res.getText());
    }
  }catch(e){}
  const el=$('scan-err'); el.textContent='No barcode found in that photo. Try again, or type the number.'; el.style.display='block';
}
function scanTypeCode(){ const c=$('scan-code'); c.hidden=false; setTimeout(()=>{ const i=$('scan-code-in'); if(i) i.focus(); },50); }
function scanCodeGo(){ const v=String((($('scan-code-in')||{}).value)||'').replace(/\D/g,''); if(v.length<8){ toast('Type the full number under the barcode'); return; } onBarcode(v); }
function onBarcode(code){
  if(_bcDone) return; _bcDone=true;
  stopBarcode();
  try{ navigator.vibrate&&navigator.vibrate(30); }catch(e){}
  $('scan-hint').textContent='Looking up '+code+'…';
  lookupBarcode(code).then(d=>{
    if(_scanMode!=='barcode') return;
    if(!d){ scanNotFound(code); return; }
    stopScanCam(); $('scan').classList.add('frozen');
    _scanImg=d.image||''; _scanData=d; _scanPortion=1;
    renderScanResult(d);
  }).catch(()=>{ _bcDone=false; const el=$('scan-err'); el.textContent='Could not look that up — check your connection.'; el.style.display='block'; });
}
/* a product's macros, per serving when the label gives one, else per 100 g */
function offToScan(code,p){
  const n=(p&&p.nutriments)||{}, num=x=>{ const v=Number(x); return isFinite(v)?v:null; };
  const per=num(n['energy-kcal_serving'])!==null || num(n.proteins_serving)!==null ? 'serving' : '100g';
  const g=k=>num(n[k+'_'+per]);
  let kcal=num(n['energy-kcal_'+per]);
  if(kcal===null && num(n['energy_'+per])!==null) kcal=num(n['energy_'+per])/4.184;   // kJ on the label
  if(kcal===null && g('proteins')===null) return null;
  const name=[p.brands?String(p.brands).split(',')[0].trim():'', p.product_name||p.generic_name||''].filter(Boolean).join(' ').trim();
  return {kind:'barcode', code, food_name:name||('Product '+code), food_name_bm:'',
    portion_size: per==='serving' ? ('1 serving'+(p.serving_size?' · '+p.serving_size:'')) : '100 g',
    estimated_calories:Math.round(kcal||0), protein_g:Math.round(g('proteins')||0), carbs_g:Math.round(g('carbohydrates')||0), fat_g:Math.round(g('fat')||0),
    sugar_g:g('sugars'), fiber_g:g('fiber'), sodium_mg:g('sodium')!==null?Math.round(g('sodium')*1000):null,
    confidence:'high', breakdown:[], image:p.image_front_small_url||''};
}
async function lookupBarcode(code){
  const r=await fetch(OFF_URL+encodeURIComponent(code)+'.json?fields=product_name,generic_name,brands,nutriments,serving_size,image_front_small_url');
  if(!r.ok) return null;
  const j=await r.json();
  return (j && j.status===1 && j.product) ? offToScan(code,j.product) : null;
}
function scanNotFound(code){
  const h='<div class="sr-grab"></div><div class="sr-nf">'+ic('qr')+'<div class="t">Not in the product list yet</div>'+
    '<div class="s">Barcode '+hesc(code)+'. Photograph its nutrition label and every number logs as printed.</div>'+
    '<button class="bigbtn" onclick="setScanMode(\'label\')">Scan the label instead</button>'+
    '<button class="authalt" onclick="closeScan();openManual()">Type it in</button></div>';
  $('scan-sheet').innerHTML=h; $('scan-sheet').classList.add('on');
}

/* ── RESULT ── */
function mealBadge(kcal){
  const n=HF.data.nutrition||{}, t=n.cal;
  let label,c;
  const pct = t ? kcal/t : null;
  if(pct!==null){ if(pct<0.30){label='GOOD TO EAT';c='var(--ok)';} else if(pct<=0.50){label='FINE, BUT ADJUST';c='#f59e0b';} else {label='SKIP IT TODAY';c='#EF4444';} }
  else { if(kcal<500){label='GOOD TO EAT';c='var(--ok)';} else if(kcal<=850){label='FINE, BUT ADJUST';c='#f59e0b';} else {label='SKIP IT TODAY';c='#EF4444';} }
  return {label,c};
}
function coachText(kcal,p,c,f){
  const out=[], n=HF.data.nutrition||{}, goal=n.goal||'lose';
  const eaten=mealTotals().kcal, rem=n.cal?Math.max(0,n.cal-eaten+burnTotal()):null;
  if(kcal>750) out.push('This one is on the heavy side, but it is still fine if you manage the next meal properly.');
  else if(kcal<250) out.push('Light meal — low calories, works as a snack or in a cut.');
  else out.push('Calories on this meal sit in a balanced range.');
  if(p<12) out.push('Protein is low — add eggs, chicken or tofu to the next meal.');
  else if(p>=25) out.push((goal==='muscle'||goal==='bulk')?'High protein — perfect for building muscle.':'High protein — good for staying full and supporting your metabolism.');
  if(c>70&&f>20) out.push('Carbs and fat are both a little high — balance it with high protein next meal.');
  else if(c>70) out.push('Carbs are high — go easy on rice, noodles and bread for the next meal.');
  else if(f>25) out.push('Fat is a bit high — skip fried food and coconut-milk gravy after this.');
  if(rem!==null&&rem<300) out.push('Not much of your budget left — pick something light and high in protein.');
  else if(rem!==null&&rem>600) out.push('You still have room — use it well, focus on protein.');
  return out.slice(0,3).join(' ')||'This looks fine — keep the protein up and drink plenty of water through the day.';
}
function coachActions(kcal,p,c,f){
  const t=[];
  if(p<15) t.push(['🥚','Add a protein source to your next meal — egg, chicken or fish.']);
  if(c>60) t.push(['🚫','Cut back on rice, noodles or bread for the next meal.']);
  if(f>25) t.push(['🍳','Avoid fried food or thick gravy after this one.']);
  if(kcal>700) t.push(['🏃','Walk 20–30 minutes this evening to buy back some calories.']);
  if(kcal<300) t.push(['⚡','Low-calorie meal — stay hydrated and do not skip your main meals.']);
  if(t.length<2) t.push(['💧','Drink enough water — it helps your metabolism and blunts hunger.']);
  if(t.length<3) t.push(['🌙','Make dinner high protein and lower carb.']);
  return t.slice(0,4);
}
/* "Burn this meal" — MET × body weight. Honest about being an estimate. */
function burnOptions(kcal){
  const w=(HF.data.nutrition&&HF.data.nutrition.w)||70;
  return [['🏃','Running',9.8],['🚶','Walking',3.5],['⚡','HIIT',10],['💪','Burpees',8],['🚴','Cycling',7.5]]
    .map(([e,n,met])=>{ const m=Math.round(kcal/(met*w/60)); const hh=Math.floor(m/60), mm=m%60;
      // raw minutes returned alongside the label so it can be compared, not just printed
      return [e,n, hh>0?(hh+'h '+(mm?mm+'m':'')):(m+' min'), m]; });
}
let _mrt=0;
function setMRT(i){ _mrt=i; renderScanResult(_scanData); }
/* a food's name as a title (25 Oct 2026, Seth: "Nasi Ayam, bukan Nasi ayam"):
   every word capital, the little joining words small unless they come first,
   and a word already in capitals (HITFAT, KFC) left as it is */
var TITLE_SMALL=['dan','dengan','atau','&','of','and','with','or','ala'];
function titleCase(t){
  return String(t||'').trim().split(/(\s+)/).map(function(w,i){
    if(/^\s+$/.test(w)||!w) return w;
    if(i>0 && TITLE_SMALL.indexOf(w.toLowerCase())>=0) return w.toLowerCase();
    if(w===w.toUpperCase() && /[A-Z]/.test(w)) return w;
    var m=w.match(/^([^A-Za-zÀ-ÿ]*)(.*)$/);
    return m[1]+(m[2] ? m[2].charAt(0).toUpperCase()+m[2].slice(1) : '');
  }).join('');
}
/* a portion or a sentence: its first letter capital */
function capFirst(t){ t=String(t||'').trim(); return t ? t.charAt(0).toUpperCase()+t.slice(1) : t; }
/* ── the result, after MacroSnap: the photo with what is on it, the
   servings, four macro tiles, the ingredients, one Log button ── */
function renderScanResult(d){
  if(!d) return;
  const k=_scanPortion||1, kind=d.kind||'meal';
  const kcal=Math.round(Number(d.estimated_calories||d.calories||0)*k);
  const p=Math.round(Number(d.protein_g||d.protein||0)*k);
  const c=Math.round(Number(d.carbs_g||d.carbs||0)*k);
  const f=Math.round(Number(d.fat_g||d.fat||0)*k);
  /* the dish by its Malay name, as Malaysians say it (25 Oct 2026, Seth); the
     server keeps an English name where that is what people call it */
  const en=(d.food_name||'').trim(), bm=(d.food_name_bm||'').trim();
  /* a name she typed stays as she typed it */
  const name=_scanName ? String(_scanName).trim() : titleCase(en?bm||en:'');
  const unknown=!name||/^(n\/a|unknown)$/i.test(name);
  let h='<div class="sr-grab"></div>';
  if(unknown){
    h+='<div class="sr-nf">'+ic('photo')+'<div class="t">Could not identify the food</div>'+
       '<div class="s">Try a brighter photo from above, or log it by hand.</div>'+
       '<button class="bigbtn" onclick="scanAgain()">Try again</button>'+
       '<button class="authalt" onclick="closeScan();openManual()">Log it by hand</button></div>';
    $('scan-sheet').innerHTML=h; $('scan-sheet').classList.add('on'); return;
  }
  /* the photo as the hero (26 Oct 2026, after Everfit's MacroSnap): the scan's
     corners, what the AI found pinned where it found it, and the four numbers
     on the photo itself in their colours */
  const n=HF.data.nutrition||{};
  if(_scanImg){
    const pins=(kind==='meal'?(d.breakdown||[]):[]).filter(it=>isFinite(it.x)&&isFinite(it.y)).slice(0,5);
    h+='<div class="sr-hero'+(kind==='barcode'?' prod':'')+'" style="background-image:url(\''+_scanImg+'\')">'+
      '<span class="sr-cn tl"></span><span class="sr-cn tr"></span><span class="sr-cn bl"></span><span class="sr-cn br"></span>'+
      pins.map(it=>'<span class="sr-pin" style="left:'+Math.min(84,Math.max(16,it.x))+'%;top:'+Math.min(62,Math.max(10,it.y*0.7))+'%"><i></i>'+hesc(titleCase(it.ingredient||it.name||''))+'</span>').join('')+
      '<div class="sr-mac"><div class="m k"><small>Calories</small><b>'+kcal.toLocaleString()+'</b></div>'+
        '<div class="m c"><small>Carbs</small><b>'+c+'<i>g</i></b></div>'+
        '<div class="m p"><small>Protein</small><b>'+p+'<i>g</i></b></div>'+
        '<div class="m f"><small>Fat</small><b>'+f+'<i>g</i></b></div></div></div>';
  }
  const unit=kind==='meal'?'Portion':'Servings';
  h+='<div class="sr-head"><div class="sr-name">';
  if(_scanEditing)
    h+='<div class="scan-rename"><input id="scan-name-in" value="'+hesc(name)+'" aria-label="Food name" onkeydown="if(event.key===\'Enter\')saveScanName()">'+
       '<button onclick="saveScanName()">Save</button></div>';
  else
    h+='<div class="t">'+hesc(name)+'</div>'+
       (d.portion_size?'<div class="s">'+hesc(capFirst(d.portion_size))+'</div>':'')+
       '<button class="scan-fix" onclick="editScanName()">'+(kind==='meal'?'Wrong food? Rename it':'Rename')+'</button>';
  h+='</div><div class="sr-qty" aria-label="'+unit+'"><button onclick="scanQty(-1)" aria-label="Less">−</button><b>'+fmtQty(k)+'</b><button onclick="scanQty(1)" aria-label="More">+</button></div></div>';
  if(String(d.confidence||'').toLowerCase()==='low')
    h+=nCall('warn','Not sure about this one','Check the name and the portion before you log it. A photo from above, with the whole plate in view, scans better.');
  /* her day with this meal in it (Everfit's macro goals card): the ring and the three bars, today's part and this meal's */
  if(n.cal){
    const t=mealTotals(), after=t.kcal+kcal, pct=Math.round(after/n.cal*100);
    const bar=(l,now,add,tg,col)=>{ const a=Math.min(100,now/(tg||1)*100), b=Math.max(0,Math.min(100-a,add/(tg||1)*100));
      return '<div class="mb"><div class="h"><span>'+l+'</span><b>'+(now+add)+'<i> / '+(tg||0)+' g</i></b></div>'+
        '<div class="t"><i style="width:'+a+'%;background:'+col+'"></i><i class="add" style="width:'+b+'%;background:'+col+'"></i></div></div>'; };
    h+='<div class="sr-day"><div class="rg">'+nRing(pct,after.toLocaleString(),'/ '+n.cal.toLocaleString()+' kcal',96)+'</div>'+
      '<div class="tx"><div class="k">Today, with this meal</div>'+
        bar('Protein',t.p,p,n.pt,'#3A7BFF')+bar('Carbs',t.c,c,n.ct,'#34C759')+bar('Fat',t.f,f,n.ft,'#F5B400')+'</div></div>';
  }
  if(!_scanImg) h+='<div class="sr-tiles">'+
     '<div class="sr-tile"><span class="sr-ic k">'+glyph('flame')+'</span><small>Calories</small><b>'+(kind==='meal'?'≈ ':'')+kcal.toLocaleString()+'</b>'+(n.cal?'<em>'+Math.round(kcal/n.cal*100)+'% of your day</em>':'')+'</div>'+
     '<div class="sr-tile"><span class="sr-ic p">P</span><small>Protein</small><b>'+p+' g</b></div>'+
     '<div class="sr-tile"><span class="sr-ic c">C</span><small>Carbs</small><b>'+c+' g</b></div>'+
     '<div class="sr-tile"><span class="sr-ic f">F</span><small>Fat</small><b>'+f+' g</b></div></div>';
  if(kind==='meal' && d.breakdown && d.breakdown.length){
    h+='<div class="nsub"><span>Ingredients</span></div>'+
       '<div class="nlist">'+d.breakdown.map(it=>{
        const wt=it.weight_g?(Math.round(it.weight_g*k)+' g'):(it.weight_ml?(Math.round(it.weight_ml*k)+' ml'):'');
        const sh=kcal?Math.round((it.calories||0)*k/kcal*100):0;
        return '<div class="nli sr-ing"><div class="nli-b"><div class="nli-t">'+hesc(titleCase(it.ingredient||it.name||''))+'</div>'+
          '<div class="nli-s">'+(wt?wt+' · ':'')+sh+'% of the kcal</div><div class="sr-share"><i style="width:'+sh+'%"></i></div></div><span class="nval">'+Math.round((it.calories||0)*k)+'<small> kcal</small></span></div>';
      }).join('')+'</div>';
  }
  if(kind!=='meal'){
    const extra=[['Sugar',d.sugar_g,' g'],['Fibre',d.fiber_g,' g'],['Sodium',d.sodium_mg,' mg']].filter(x=>x[1]!==null&&x[1]!==undefined&&x[1]!=='');
    if(extra.length) h+='<div class="nlist">'+extra.map(x=>'<div class="nli"><div class="nli-b"><div class="nli-t">'+x[0]+'</div></div><span class="nval">'+Math.round(x[1]*k*10)/10+x[2]+'</span></div>').join('')+'</div>';
  }
  h+='<div class="sr-logbar"><button class="sr-logbtn" onclick="logScanned()">'+glyph('check')+'Log '+(k===1?'it':fmtQty(k)+' '+(kind==='meal'?'portions':'servings'))+' · '+kcal.toLocaleString()+' kcal</button></div>'+
     '<div class="sr-row"><button class="authalt" onclick="saveFav()">Save as usual</button><button class="authalt" onclick="scanAgain()">Scan another</button></div>';
  /* the coach's read and what it takes to burn it, folded away */
  h+='<details class="sr-more"><summary>Coach tip · how long to burn it</summary>'+
     nCall('info','',coachText(kcal,p,c,f))+
     '<div class="nlist">'+burnOptions(kcal).map(x=>nLiStatic(x[0],x[1],'<span class="nval">'+x[2]+'</span>')).join('')+'</div></details>';
  h+='<div class="nfoot" style="text-align:center;">'+(kind==='meal'
     ? 'An estimate from a photo, usually within 20–30%. Oil and sauce are the hardest to see.'
     : kind==='barcode' ? 'From the product\'s label via Open Food Facts.' : 'Read from the label you photographed.')+'</div>';
  $('scan-sheet').innerHTML=h;
  $('scan-sheet').classList.add('on');
}
function scanToMeal(){
  const d=_scanData; if(!d) return null;
  const k=_scanPortion||1;
  return { name:_scanName||titleCase((d.food_name_bm||'').trim()||d.food_name||'Food'), bm:_scanName?'':(d.food_name_bm||''),
    kcal:Math.round(Number(d.estimated_calories||d.calories||0)*k),
    p:Math.round(Number(d.protein_g||d.protein||0)*k),
    c:Math.round(Number(d.carbs_g||d.carbs||0)*k),
    f:Math.round(Number(d.fat_g||d.fat||0)*k),
    slot:_scanSlot||slotNow(), src:d.kind||'meal',
    comps:(d.breakdown||[]).map(x=>({name:titleCase(x.ingredient||x.name||''),kcal:Math.round((x.calories||0)*k)})) };
}
function logScanned(){
  const m=scanToMeal(); if(!m) return;
  /* a product's picture is a link and travels with the meal; a photo taken
     here stays on this phone, as a small thumbnail */
  if(/^https?:/.test(_scanImg)) m.img=_scanImg;
  const b=typeof mrBefore==='function'?mrBefore():0;
  const id=logMeal(m); m.id=id;
  if(/^data:image/.test(_scanImg)) saveMealPhoto(id,_scanImg);
  _scanData=null; closeScan();
  if(typeof mrOpen==='function') mrOpen(m,b); else toast('Meal logged');
}
function saveFav(){
  const m=scanToMeal(); if(!m) return;
  const favs=(HF.data.favs||[]).filter(x=>x.name!==m.name);
  favs.unshift({name:m.name,bm:m.bm,kcal:m.kcal,p:m.p,c:m.c,f:m.f});
  HF.data.favs=favs.slice(0,30); HF.save();
  toast('Saved to quick pick');
}


