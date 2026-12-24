/* ═══════════════ PROGRESS ═══════════════
   The retention surface: the reason to open the app on a day you did not train.
   Everything here is derived from logged sessions, meals and weigh-ins — nothing
   is estimated or seeded, so a new account honestly reads as empty.            */

let _pgP='week';
function setPgP(p){ _pgP=p; renderProgress(); }
function pgDays(){ return _pgP==='week'?7:30; }

function weightLog(){ return (HF.data.weight||[]).slice().sort((a,b)=>a.iso<b.iso?-1:1); }
function logWeight(kg){
  if(!kg||kg<=0) return;
  HF.data.weight=(HF.data.weight||[]).filter(x=>x.iso!==iso(0)).concat([{iso:iso(0),kg:Number(kg)}]);
  if(HF.data.nutrition&&HF.data.nutrition.cal){ HF.data.nutrition.w=Number(kg); }   // target follows the scale
  HF.save();
}
/* after: what to do once it is saved (T42 repaints its own page) */
function askWeight(after){ pgLogSheet(true,after); }

/* window helpers — every stat below reads the same N-day window */
function pgWindow(){ const out=[]; for(let i=pgDays()-1;i>=0;i--) out.push(iso(-i)); return out; }
function pgTraining(){
  const days=pgWindow(), set={}; let mins=0, n=0;
  Object.values(HF.data.sessions).forEach(s=>{ const d=sessionISO(s);
    if(d&&days.indexOf(d)>=0){ set[d]=(set[d]||0)+(s.mins||20); mins+=(s.mins||20); n++; } });
  return {days, byDay:set, mins, sessions:n, activeDays:Object.keys(set).length};
}
function pgNutrition(){
  const days=pgWindow(), n=HF.data.nutrition||{};
  let logged=0, sumK=0, onTrack=0, sumScore=0;
  days.forEach(d=>{
    const m=mealTotals(d); if(!m.kcal) return;
    logged++; sumK+=m.kcal;
    if(n.cal && m.kcal<=n.cal && m.kcal>=n.cal*0.5) onTrack++;
    sumScore+=hfScore(m.kcal,m.p,m.c,m.f);
  });
  return {logged, avgKcal:logged?Math.round(sumK/logged):0, onTrack,
          avgScore:logged?Math.round(sumScore/logged):0, target:n.cal||0};
}

/* ── Progress · measurements ───────────────────────────────────────────
   Body fat and waist ride along with the weigh-in. Every one of them is
   optional; the screen leaves out whatever has never been entered rather
   than showing a zero. */
function bodyLog(){ return (HF.data.body||[]).slice().sort((a,b)=>a.iso<b.iso?-1:1); }
function logBody(o){
  const day=iso(0), rest=(HF.data.body||[]).filter(x=>x.iso!==day);
  const prev=(HF.data.body||[]).filter(x=>x.iso===day)[0]||{};
  HF.data.body=rest.concat([Object.assign({iso:day}, prev, o)]);
  HF.save();
}
function bodySeries(key){ return bodyLog().filter(x=>typeof x[key]==='number').map(x=>({iso:x.iso, v:x[key]})); }
function windowDelta(series, days){
  const from=iso(-(days-1)), win=series.filter(x=>x.iso>=from);
  if(win.length<2) return null;
  return Math.round((win[win.length-1].v-win[0].v)*10)/10;
}

/* ── Progress score ───────────────────────────────────────────────────
   Four parts of twenty-five, each read from something the user actually
   did. The breakdown is shown on screen: a score nobody can take apart is
   a score nobody trusts. */
function progressScore(){
  const parts=[];
  const cons=consistency();                       // % of weekly goal, last 4 weeks
  parts.push({label:'Training', got:Math.round(Math.min(1,cons/100)*25), max:25,
              note:cons+'% of your weekly goal'});

  const nu=pgNutrition(), days=pgDays();
  const logRate=days?Math.min(1,nu.logged/days):0;
  parts.push({label:'Nutrition', got:Math.round(logRate*25), max:25,
              note:nu.logged+' of '+days+' days logged'});

  const w=weightLog().map(x=>({iso:x.iso,v:x.kg}));
  const d=windowDelta(w,30), goal=(HF.data.nutrition&&HF.data.nutrition.goal)||'lose';
  let trend=0, tnote='Log your weight to score this';
  if(d!==null){
    const good=(goal==='lose'&&d<0)||((goal==='muscle'||goal==='bulk')&&d>0)||(goal==='maintain'&&Math.abs(d)<=1);
    trend=good?25:(Math.abs(d)<=0.5?15:8);
    tnote=(d>0?'+':'')+d+' kg this month';
  }
  parts.push({label:'Trend', got:trend, max:25, note:tnote});

  const st=liveStreak();
  parts.push({label:'Streak', got:Math.round(Math.min(1,st/14)*25), max:25,
              note:st?st+' day'+(st===1?'':'s')+' running':'No streak yet'});

  const score=parts.reduce((a,b)=>a+b.got,0);
  const band=score>=80?'Excellent':score>=60?'Improving':score>=35?'Getting going':'Just started';
  return {score, band, parts};
}

/* A sparkline with no axes — the shape is the whole point at this size. */
function spark(series, good){
  if(series.length<2) return '<div style="height:26px;"></div>';
  const w=88,h=26,pad=3, vs=series.map(x=>x.v);
  const lo=Math.min.apply(null,vs), hi=Math.max.apply(null,vs), rng=(hi-lo)||1;
  const pts=series.map((x,i)=>{
    const px=pad+(i/(series.length-1))*(w-pad*2);
    const py=pad+(1-(x.v-lo)/rng)*(h-pad*2);
    return px.toFixed(1)+','+py.toFixed(1);
  }).join(' ');
  return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" style="width:100%;height:26px;display:block;overflow:visible;">'+
         '<polyline vector-effect="non-scaling-stroke" points="'+pts+'" fill="none" stroke="'+(good?'var(--pg-good)':'var(--pg-bad)')+
         '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

/* One tile. Returns '' when there is nothing to show, so the grid simply
   holds fewer tiles rather than a row of dashes. */
/* The Fitness Trends tile: the label in its colour on top, the number
   large, the change under it in green or red, and the shape of it. */
const PG_COL={'Weight':'#FF5A5F','Body fat':'#FFC93C','Waist':'#FFC93C','Workouts':'#FF5A5F','Days logged':'#FFFFFF','Streak':'#FFC93C'};
/* the same hues, deep enough to read on the light theme's grey */
const PG_COL_L={'Weight':'#C21A14','Body fat':'#8A5A00','Waist':'#8A5A00','Workouts':'#C21A14','Days logged':'#000000','Streak':'#8A5A00'};
function pgTile(label, value, unit, sub, series, goodDown, metric){
  if(value===null||value===undefined) return '';
  const d=series&&series.length>1?windowDelta(series,30):null;
  let tone='var(--dim)';
  if(d!==null && d!==0) tone=((d<0)===!!goodDown)?'var(--pg-good)':'var(--pg-bad)';
  const tap=metric?' onclick="pgOpenMetric(\''+metric+'\')"':'';
  return '<div class="htile pgt'+(metric?' tap':'')+'"'+tap+'>'+
    '<div class="l pgl" style="--c:'+(PG_COL[label]||'var(--txt)')+';--cl:'+(PG_COL_L[label]||'var(--txt)')+'">'+label+'</div>'+
    '<div class="v">'+value+(unit?'<span> '+String(unit).toUpperCase()+'</span>':'')+'</div>'+
    (sub?'<div class="s" style="color:'+tone+'">'+sub+'</div>':'')+
    (series?spark(series, d===null?false:(((d<0)===!!goodDown)||d===0)):'')+
  '</div>';
}
/* One ring, one colour, the number in the middle. */
function pgRing(pct,col,size,big,small){
  const c=size/2, w=size*.11, r=c-w/2;
  return '<div class="pgring" style="width:'+size+'px;height:'+size+'px">'+
    '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" aria-hidden="true">'+
    '<circle cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-opacity=".22" stroke-width="'+w+'"/>'+
    (pct>0?'<path d="'+ringArc(c,c,r,pct)+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>':'')+
    '</svg><div class="pgring-c"><b>'+big+'</b><span>'+small+'</span></div></div>';
}

/* This month's training, as a calendar. Filled = trained, ring = today. */
function pgCalendar(){
  const now=new Date(), y=now.getFullYear(), m=now.getMonth();
  const first=new Date(y,m,1), start=(first.getDay()+6)%7, total=new Date(y,m+1,0).getDate();
  const trained={};
  Object.values(HF.data.sessions).forEach(x=>{ const d=sessionISO(x); if(d) trained[d]=1; });
  let cells='';
  for(let i=0;i<start;i++) cells+='<i class="pgd blank"></i>';
  for(let day=1;day<=total;day++){
    const dISO=y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+day).slice(-2);
    const cls='pgd'+(trained[dISO]?' on':'')+(dISO===iso(0)?' today':'')+(dISO>iso(0)?' future':'');
    cells+='<i class="'+cls+'">'+day+'</i>';
  }
  const names=['M','T','W','T','F','S','S'].map(n=>'<i class="pgh">'+n+'</i>').join('');
  return '<div class="pgcal">'+names+cells+'</div>';
}

/* ── Progress, as a journey (24 Dec 2026) ─────────────────────────────
   The page read as a report: eight cards of equal weight. It now opens with
   how far the member has come, then the next thing to earn, and the figures
   come after. Every number is still read from something that was logged.   */
function pgMinsAll(){ let m=0; Object.values(HF.data.sessions||{}).forEach(s=>{ m+=(typeof s.mins==='number'?s.mins:20); }); return m; }
function pgWorkoutsAll(){ return Object.keys(HF.data.sessions||{}).length; }
function pg1(n){ return Math.round(n*10)/10; }

/* the line from the first weigh-in to now, and dotted on to the goal */
function pgJourney(series, goal){
  const W=345,H=168,T=34,B=30,L=8;
  const pts=series.length>10?movingAvg(series,7).map(x=>({iso:x.iso,v:x.v})):series;
  const cur=series[series.length-1].v, vs=pts.map(x=>x.v).concat([cur]);
  const ahead=goal && Math.abs(goal-cur)>=.1 && (goal-series[0].v)*(goal-cur)>0;
  if(ahead) vs.push(goal);
  let lo=Math.min.apply(null,vs), hi=Math.max.apply(null,vs); if(hi-lo<1){ hi+=.5; lo-=.5; }
  const R=ahead?W*.7:W-26, tm=d=>new Date(d+'T00:00:00').getTime(), t0=tm(pts[0].iso), sp=(tm(pts[pts.length-1].iso)-t0)||1;
  const X=d=>L+(tm(d)-t0)/sp*(R-L), Y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B), f=n=>n.toFixed(1);
  const P=pts.map(p=>[X(p.iso),Y(p.v)]); P[P.length-1][1]=Y(cur);
  let d='M'+f(P[0][0])+' '+f(P[0][1]);
  for(let i=1;i<P.length;i++){ const mx=(P[i-1][0]+P[i][0])/2; d+='C'+f(mx)+' '+f(P[i-1][1])+' '+f(mx)+' '+f(P[i][1])+' '+f(P[i][0])+' '+f(P[i][1]); }
  const e=P[P.length-1], gx=W-14, gy=ahead?Y(goal):0, up=n=>n<T+12?n+22:n-13;
  return '<svg class="pgj" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Weight from '+pg1(series[0].v)+' to '+pg1(cur)+' kg'+(ahead?', goal '+goal+' kg':'')+'">'+
    '<defs><linearGradient id="pgjg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF3B46" stop-opacity=".34"/><stop offset="1" stop-color="#FF3B46" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+d+'L'+f(e[0])+' '+(H-B+10)+'L'+f(P[0][0])+' '+(H-B+10)+'Z" fill="url(#pgjg)"/>'+
    (ahead?'<path d="M'+f(e[0])+' '+f(e[1])+'L'+gx+' '+f(gy)+'" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/>'+
      '<circle cx="'+gx+'" cy="'+f(gy)+'" r="5" fill="none" stroke="#FFFFFF" stroke-width="2"/>'+
      '<text x="'+(W-2)+'" y="'+f(gy-14)+'" text-anchor="end" class="g">'+goal+'</text><text x="'+(W-2)+'" y="'+(H-4)+'" text-anchor="end" class="s">Goal</text>':'')+
    '<path class="pgj-line" d="'+d+'" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<circle cx="'+f(P[0][0])+'" cy="'+f(P[0][1])+'" r="4" fill="#FFFFFF"/>'+
    '<circle cx="'+f(e[0])+'" cy="'+f(e[1])+'" r="13" fill="#FF3B46" opacity=".35"/><circle cx="'+f(e[0])+'" cy="'+f(e[1])+'" r="7" fill="#FFFFFF"/>'+
    '<text x="4" y="'+f(up(P[0][1]))+'" class="v">'+pg1(series[0].v)+'</text><text x="4" y="'+(H-4)+'" class="s">'+pgShortDate(series[0].iso)+'</text>'+
    '<text x="'+f(e[0])+'" y="'+f(e[1]-18)+'" text-anchor="middle" class="v">'+pg1(cur)+'</text><text x="'+f(e[0])+'" y="'+(H-4)+'" text-anchor="middle" class="s">Now</text></svg>';
}
/* how far: weight when there is a line to draw, the work done when not */
function pgHero(){
  const s=weightLog().map(x=>({iso:x.iso,v:x.kg})), goal=HF.data.goalKg||0, ng=(HF.data.nutrition&&HF.data.nutrition.goal)||'lose';
  const n=pgWorkoutsAll(), log='<button class="pghr-log" onclick="event.stopPropagation();askMeasure()">'+(s.length?'+ Log':'Log Measurements')+'</button>';
  const wrap=(big,unit,sub,mid,foot,tap)=>'<div class="pghr'+(tap?' tap':'')+'"'+(tap?' onclick="pgOpenMetric(\'weight\')"':'')+'>'+
    '<div class="pghr-top"><div><div class="pghr-k">Your journey</div><div class="pghr-v">'+big+(unit?'<span> '+unit+'</span>':'')+'</div><div class="pghr-s">'+sub+'</div></div>'+log+'</div>'+mid+foot+'</div>';
  if(s.length){
    const st=s[0].v, cur=s[s.length-1].v, df=pg1(cur-st), want=goal?Math.sign(goal-st):ng==='maintain'?0:(ng==='muscle'||ng==='bulk')?1:-1;
    const good=df!==0 && df*want>0, left=goal?pg1(Math.abs(cur-goal)):0, there=goal && (want? (cur-goal)*want>=0 : left<.1), since='since '+pgShortDate(s[0].iso);
    const wd=windowDelta(s,30);
    const foot='<div class="pghr-f">'+(wd!==null?'<span>'+fmtDelta(wd,'kg')+'<small> 30 days</small></span>':'')+
      (goal?'<span>'+(there?'Weight goal reached':left+' kg to go')+'<small> '+(there?'':'Weight goal ')+goal+' kg</small></span>':'')+
      '<a onclick="event.stopPropagation();askGoalWeight()">'+(goal?'Edit':'+ Set a goal weight')+'</a></div>';
    if(s.length<2) return wrap(pg1(cur),'kg','Your starting point. Weigh in next week to see the line.','',foot,true);
    return good ? wrap(Math.abs(df)+' kg',df<0?'down':'up',since,pgJourney(s,goal),foot,true)
                : wrap(pg1(cur),'kg',df===0?'Holding steady '+since:Math.abs(df)+' kg '+(df<0?'down':'up')+' '+since,pgJourney(s,goal),foot,true);
  }
  const m=pgMinsAll();
  if(n) return wrap(n,n===1?'workout':'workouts',m>=60?pg1(m/60)+' hours of work so far':m+' minutes of work so far','<div class="pghr-n">Add your weight once a week, and your line from start to goal shows here.</div>','',false);
  return '';
}

/* the medals: the nearest one to earn in each kind, then those earned */
function pgBestStreak(){
  if(typeof scScore!=='function') return 0;
  const days=scWorkoutDays(), fz=scFrozen(); let n=0,b=0;
  for(let i=180;i>=0;i--){ const d=iso(-i); if(scScore(d,days)>=SC_PADU){ n++; if(n>b) b=n; } else if(!fz[d] && i) n=0; }
  return Math.max(b,scStreak().n);
}
function pgMedals(){
  const s=weightLog(), ng=(HF.data.nutrition&&HF.data.nutrition.goal)||'lose', next=[], got=[];
  const K=[['workouts','workout',pgWorkoutsAll(),[1,5,10,25,50,100,150,200,300,500]],['day streak','day streak',pgBestStreak(),[3,7,14,30,60,100]],
           ['hours','hour',Math.floor(pgMinsAll()/60),[1,5,10,25,50,100,200]]];
  /* kilos only for a member losing on purpose, and never past their own goal */
  if(s.length>1 && HF.data.goalKg && HF.data.goalKg<s[0].kg && ng==='lose'){
    const max=s[0].kg-HF.data.goalKg; K.push(['kg down','kg down',Math.max(0,pg1(s[0].kg-s[s.length-1].kg)),[1,3,5,10,15,20,30].filter(x=>x<=max)]);
  }
  K.forEach(k=>{ let nx=0; k[3].forEach(t=>{ if(k[2]>=t) got.push({n:t,l:t===1?k[1]:k[0]}); else if(!nx){ nx=t; next.push({n:t,l:t===1?k[1]:k[0],p:k[2]/t,left:pg1(t-k[2])}); } }); });
  next.sort((a,b)=>b.p-a.p); got.sort((a,b)=>b.n-a.n);
  const ch=Object.values(HF.data.badges||{}).map(b=>({n:'',l:(b&&b.name)||'Challenge',ic:1}));
  return {next:next, got:ch.concat(got)};
}
function pgMedalsHTML(){
  const m=pgMedals(); if(!m.next.length && !m.got.length) return '';
  const C=2*Math.PI*43, one=(x,on)=>'<div class="pgm'+(on?' on':'')+'"><div class="pgm-c"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="43" class="t"/>'+
    (!on&&x.p>0?'<path d="M48 5a43 43 0 1 1 0 86a43 43 0 1 1 0-86" class="p" stroke-dasharray="'+(C*x.p).toFixed(1)+' '+C.toFixed(1)+'"/>':'')+'</svg>'+
    '<b>'+(x.ic?glyph('trophy'):x.n)+'</b></div><div class="pgm-l">'+hesc(x.l)+'</div><div class="pgm-s">'+(on?'Earned':x.left+' to go')+'</div></div>';
  const f=m.next[0];
  return fsec('Milestones',!f?'Every one earned.':m.got.length||f.p?'Next: '+f.n+' '+f.l+', '+f.left+' to go.':'Your first ones to earn.')+
    '<div class="hscroll pgms">'+m.next.map(x=>one(x,0)).join('')+m.got.map(x=>one(x,1)).join('')+'</div>';
}

/* the muscles worked in the window. A session keeps what it trained from
   24 Dec 2026 (mu, player.js); before that it is read off its program's day. */
function pgSessWork(key,s){
  if(s.mu) return s.mu;
  let m=/^(.+)-d(\d+)$/.exec(key), names=null, p=null;
  if(m && (p=PROGRAMS.find(x=>x.id===m[1])) && p.weeks){ let g=+m[2]; p.weeks.some(w=>w.days.some(d=>{ if(g--===0){ names=d.ex||null; return true; } return false; })); }
  else if((m=/^(.+)-\d{4}-\d\d-\d\d$/.exec(key)) && (p=PROGRAMS.find(x=>x.id===m[1]))) names=p.ex||null;
  if(!names) return null;
  const c={}; try{ pickEx(names,progEq(p)).forEach(e=>{ if(e&&TD_MAP[e.m]) c[e.m]=(c[e.m]||0)+1; }); }catch(e){ return null; }
  return c;
}
function pgMusclesHTML(){
  const from=iso(-(pgDays()-1)), c={}; let any=0;
  Object.keys(HF.data.sessions||{}).forEach(k=>{ const s=HF.data.sessions[k], d=sessionISO(s); if(!d||d<from) return;
    const w=pgSessWork(k,s); if(w) Object.keys(w).forEach(g=>{ if(TD_MAP[g]){ c[g]=(c[g]||0)+w[g]; any=1; } }); });
  if(!any) return '';
  const r={}, z={up:0,core:0,low:0};
  Object.keys(c).forEach(g=>{ TD_MAP[g].forEach(x=>{ r[x]=(r[x]||0)+c[g]; }); if(TD_ZONE[g]==='all'){ z.up+=c[g]/3; z.core+=c[g]/3; z.low+=c[g]/3; } else z[TD_ZONE[g]]+=c[g]; });
  const mx=Math.max.apply(null,Object.values(r)), hit={}; Object.keys(r).forEach(x=>{ hit[x]=r[x]>=mx*.45?2:1; });
  const tot=z.up+z.core+z.low, N={up:'Upper body',core:'Core',low:'Lower body'}, o=['up','core','low'], lo=o.slice().sort((a,b)=>z[a]-z[b])[0], hi=o.slice().sort((a,b)=>z[b]-z[a])[0];
  return fsec('Muscles worked',z[lo]/tot<.22?N[lo]+' got the least. Worth a session next.':'A balanced '+(pgDays()===7?'week':'month')+(z[hi]/tot>.38?'. '+N[hi]+' leads.':', top to toe.'))+
    '<div class="pgmu">'+tdBody(hit).replace(/tdc([FB])/g,'pgc$1')+
    '<div class="pgmu-z">'+o.map(k=>'<div><span>'+N[k]+'</span><b>'+Math.round(z[k]/tot*100)+'%</b><i><u style="width:'+Math.round(z[k]/tot*100)+'%"></u></i></div>').join('')+'</div></div>';
}

/* the last seven days as a row of discs, today at the end */
function pgStrip(tr){
  return '<div class="pgd7">'+tr.days.map(d=>'<div class="'+(tr.byDay[d]?'on':'')+(d===iso(0)?' now':'')+'"><b>'+(tr.byDay[d]?glyph('check'):'')+'</b><span>'+
    new Date(d+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)+'</span></div>').join('')+'</div>';
}
function pgTrainHTML(tr){
  const n=pgDays(), wk=n===7, g=HF.data.weekGoal||5;
  let prev=0; Object.values(HF.data.sessions||{}).forEach(s=>{ const d=sessionISO(s); if(d&&d<iso(-(n-1))&&d>=iso(-(2*n-1))) prev++; });
  const up=tr.sessions-prev, sub=wk?(tr.activeDays>=g?'Weekly goal done: '+g+' days.':(g-tr.activeDays)+' more '+(g-tr.activeDays===1?'day':'days')+' to your weekly goal of '+g+'.'):'The last 30 days.';
  return fsec('Training',sub)+'<div class="pgtr"><div class="pgtr-h"><div><b>'+tr.sessions+'</b><span>'+(tr.sessions===1?'workout':'workouts')+'</span></div>'+
    '<div><b>'+tr.mins+'</b><span>minutes</span></div><div><b>'+tr.activeDays+'</b><span>'+(tr.activeDays===1?'active day':'active days')+'</span></div></div>'+
    (up>0&&prev?'<div class="pgtr-up">↑ '+up+' more than the '+(wk?'week':'month')+' before</div>':'')+
    (wk?pgStrip(tr):pgCalendar())+'</div>';
}

function renderProgress(){
  /* One measurement open takes the whole panel — same idea as the class
     detail: the overview answers where you are, this answers which way. */
  if(pgMetric) return renderMetric();
  const tr=pgTraining(), nu=pgNutrition(), n=HF.data.nutrition||{}, wk=pgDays()===7;
  const fS=bodySeries('bf'), wS=bodySeries('waist'), hero=pgHero();
  let h='<div class="hsum"><div class="hsum-l"><div class="t">Progress</div></div>'+
     (hero?'<button class="pg-share" aria-label="Share Progress Card" onclick="openShare()">'+glyph('share')+'</button>':'')+'</div>';
  /* nothing logged at all: where to start comes first, no window to choose */
  const fresh=!hero && !pgBestStreak() && !pgScoreDays().some(x=>x.v);
  const weigh=!hero?'<div class="nempty pgw-empty">'+ic('scale')+'<div class="nempty-t">Log your first weigh-in</div>'+
       '<div class="nempty-s">Once a week is enough. Weight, and body fat or waist if you have them.</div>'+
       '<button class="bigbtn'+(fresh?' sec':'')+'" onclick="askMeasure()">Log Measurements</button></div>':'';
  h+=fresh?pgScoreCard()+weigh+pgMedalsHTML():hero+pgMedalsHTML();

  /* everything under this follows the window */
  if(!fresh) h+='<div class="obseg pgper"><button class="'+(wk?'on':'')+'" onclick="setPgP(\'week\')">Week</button>'+
     '<button class="'+(wk?'':'on')+'" onclick="setPgP(\'month\')">Month</button></div>';
  if(pgWorkoutsAll()) h+=pgTrainHTML(tr)+pgMusclesHTML();
  if(!fresh) h+=pgScoreCard()+weigh;

  /* the body and the habits as four like tiles; one with nothing entered is left out */
  const kS=[], sS=[]; let sSum=0;
  tr.days.forEach(d=>{ const k=mealTotals(d).kcal, dy=(HF.data.daily||{})[d]; if(k) kS.push({iso:d,v:k}); if(dy&&dy.steps){ sS.push({iso:d,v:dy.steps}); sSum+=dy.steps; } });
  const last=s=>s.length?s[s.length-1].v:null, dl=(s,u)=>windowDelta(s,30)!==null?fmtDelta(windowDelta(s,30),u):'';
  const tiles=[
    pgTile('Body fat',last(fS),'%',dl(fS,'%'),fS,true,'bf'), pgTile('Waist',last(wS),'cm',dl(wS,'cm'),wS,true,'waist'),
    nu.logged?pgHabit('Eating',nu.avgKcal.toLocaleString(),'kcal',(n.cal?'Target '+n.cal.toLocaleString():nu.logged+' of '+pgDays()+' days logged'),kS,"switchTab('eat');setEatSeg('journal')"):'',
    sS.length?pgHabit('Steps',Math.round(sSum/sS.length).toLocaleString(),'',"a day, on average",sS,"switchTab('home')"):''
  ].filter(Boolean).join('');
  if(tiles) h+=fsec('Body & habits','Tap one to see more.')+'<div class="pggrid pgb">'+tiles+'</div>';

  /* where you stand this month, the top five and a way to the full board */
  if(typeof thisChallenge==='function')
    h+=fsec('Leaderboard',thisChallenge().n+' · days trained this month')+'<div id="lb-prog"></div>';

  /* programs in flight */
  const going=PROGRAMS.filter(p=>p.weeks&&progDone(p.id)>0&&progDone(p.id)<progDays(p));
  if(going.length) h+=fsec('Programs','In progress.')+going.map(frow).join('');

  h+='<div class="pgacts"><button class="bigbtn sec" onclick="openShare()">Share Progress Card</button></div>';
  $('prog-body').innerHTML=h;
  if(typeof loadBoard==='function') loadBoard('month','lb-prog',{limit:5});
}
/* a habit's tile: its average, and the days behind it as small bars */
function pgHabit(label,value,unit,sub,series,go){
  const mx=Math.max.apply(null,series.map(x=>x.v))||1;
  return '<div class="htile pgt tap" onclick="'+go+'"><div class="l pgl">'+label+'</div><div class="v">'+value+(unit?'<span> '+unit.toUpperCase()+'</span>':'')+'</div>'+
    '<div class="s">'+sub+'</div><div class="pgmb">'+series.map(x=>'<i style="height:'+Math.max(8,Math.round(x.v/mx*100))+'%"></i>').join('')+'</div></div>';
}

/* the HITFAT Score over the week or the month: average, streak, hari padu,
   the best day, and a bar for each day against the line at 50 */
function pgScoreDays(){
  if(typeof scScore!=='function') return [];
  const days=scWorkoutDays(), n=pgDays(), out=[];
  for(let i=n-1;i>=0;i--){ const d=iso(-i); out.push({iso:d, v:scScore(d,days)}); }
  return out;
}
function pgScoreCard(){
  const ds=pgScoreDays(); if(!ds.length) return '';
  /* the average counts from the first day anything was logged, so the days
     before someone started do not pull it down */
  let s0=0; while(s0<ds.length-1 && !ds[s0].v) s0++;
  const used=ds.slice(s0), wk=pgDays()===7, avg=Math.round(used.reduce((a,x)=>a+x.v,0)/used.length);
  const padu=ds.filter(x=>x.v>=SC_PADU).length, best=ds.reduce((a,x)=>x.v>a.v?x:a,ds[0]), st=scStreak().n;
  const dn=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2);
  /* red is a strong day, as Bara is red from 50; the rest stay quiet (24 Dec 2026) */
  const bars=ds.map(x=>'<div class="pgsk-b'+(x.iso===iso(0)?' now':'')+(x.v>=SC_PADU?' hi':'')+'"><i style="height:'+Math.max(3,x.v)+'%">'+(wk&&x.v?'<em>'+x.v+'</em>':'')+'</i>'+
     (wk?'<span>'+dn(x.iso)+'</span>':'')+'</div>').join('');
  /* (24 Dec 2026) nothing logged in the window: one thing to do, not a page of zeros */
  if(!ds.some(x=>x.v) && !st) return fsec('HITFAT Score','')+
    '<div class="pgsk pgsk-0"><img src="'+(typeof bellPoster==='function'?bellPoster(1):scPoseSrc('comel'))+'" alt="" onerror="this.remove()"><b>Your score starts with one log</b>'+
    '<span>A workout, a meal, a glass of water or a walk. Each one adds to today, out of 100.</span>'+
    '<button class="bigbtn" onclick="switchTab(\'home\')">Start today</button></div>';
  return fsec('HITFAT Score',SC_PADU+' or more is a strong day, when Bara turns red.')+
    '<div class="pgsk"><div class="pgsk-top"><div class="pgsk-avg"><b>'+avg+'</b><span>average</span></div>'+
    '<div class="pgsk-st"><div><b>'+st+'</b><span>day streak</span></div><div><b>'+padu+'</b><span>strong days</span></div>'+
    '<div><b>'+(best.v?best.v:'–')+'</b><span>best day</span></div></div></div>'+
    '<div class="pgsk-chart'+(wk?'':' month')+'"><div class="pgsk-line" style="bottom:'+SC_PADU+'%"></div>'+bars+'</div></div>';
}

function fmtDelta(d,unit){ return (d>0?'+':'')+d+' '+unit; }

/* ── the log sheet (24 Dec 2026) ── one sheet in place of the browser's own
   boxes, one after another. Each field is optional: left as it is or blank,
   whatever was there before stays. */
let _pgAfter=null;
function pgField(id,label,unit,val,step,ph){
  return '<div class="pgl-r"><label for="'+id+'">'+label+'</label><div class="pgl-c"><button aria-label="Less" onclick="pgNudge(\''+id+'\',-'+step+')">−</button>'+
    '<div><input id="'+id+'" type="text" inputmode="decimal" autocomplete="off" value="'+(val===null?'':val)+'" placeholder="'+ph+'"'+(val===null?'':' data-was="'+val+'"')+'><span>'+unit+'</span></div>'+
    '<button aria-label="More" onclick="pgNudge(\''+id+'\','+step+')">+</button></div></div>';
}
function pgNum(id){ const e=$(id), t=e?String(e.value||'').trim().replace(',','.'):''; return t===''?null:/^\d+(\.\d+)?$/.test(t)?Math.round(parseFloat(t)*10)/10:NaN; }
function pgNudge(id,by){ const e=$(id); if(!e) return; const v=pgNum(id); e.value=Math.max(0,pg1((v||parseFloat(e.placeholder)||0)+by)); }
function pgOpenSheet(title,body,btn,foot){
  $('pw-body').innerHTML='<div class="pwtop"><span></span><button class="pwx" aria-label="Close" onclick="closeProduct()">✕</button></div>'+
    '<div class="pgl-s"><div class="pgl-t">'+title+'</div>'+body+btn+(foot?'<div class="pgl-f">'+foot+'</div>':'')+'</div>';
  $('pwm').classList.add('on'); try{ $('pwm').scrollTop=0; }catch(e){}
}
function pgLogSheet(only,after){
  _pgAfter=typeof after==='function'?after:null;
  const w=weightLog(), f=bodySeries('bf'), a=bodySeries('waist'), last=(s,k)=>s.length?s[s.length-1][k]:null, lw=last(w,'kg');
  pgOpenSheet(only?'Weight today':'Log measurements',
    pgField('pg-kg','Weight','kg',lw,.1,'70')+(only?'':pgField('pg-bf','Body fat','%',null,.1,last(f,'v')===null?'25':last(f,'v'))+pgField('pg-wa','Waist','cm',null,.5,last(a,'v')===null?'85':last(a,'v'))),
    '<button class="bigbtn" onclick="pgLogSave()">Save</button>',
    lw===null?'Once a week, in the morning, is enough.':'Last time: '+lw+' kg, '+pgShortDate(w[w.length-1].iso)+'.'+(only?'':' Leave body fat and waist blank to skip.'));
}
function pgLogSave(){
  const kg=pgNum('pg-kg'), bf=pgNum('pg-bf'), wa=pgNum('pg-wa');
  if(kg!==null && !(kg>=20&&kg<=300)){ toast('Enter a weight between 20 and 300'); return; }
  if(bf!==null && !(bf>0&&bf<70)){ toast('Body fat should be between 1 and 70'); return; }
  if(wa!==null && !(wa>40&&wa<200)){ toast('Waist should be between 40 and 200'); return; }
  if(kg===null&&bf===null&&wa===null){ toast('Enter your weight'); return; }
  if(kg!==null) logWeight(kg); if(bf!==null) logBody({bf:bf}); if(wa!==null) logBody({waist:wa});
  const cb=_pgAfter; _pgAfter=null; closeProduct(); toast('Logged'); renderProgress(); if(cb) cb();
}
function askGoalWeight(){
  const w=weightLog();
  pgOpenSheet('Goal weight',pgField('pg-goal','Goal','kg',HF.data.goalKg||null,.5,w.length?w[w.length-1].kg:'65'),
    '<button class="bigbtn" onclick="pgGoalSave()">Save</button>','Half a kilo to a kilo a week is a steady pace.');
}
function pgGoalSave(){
  const kg=pgNum('pg-goal');
  if(!(kg>=30&&kg<=250)){ toast('Enter a goal between 30 and 250'); return; }
  HF.data.goalKg=kg; HF.save(); closeProduct(); toast('Goal set'); renderProgress();
}
function askMeasure(){ pgLogSheet(false); }

/* Sparkline of every weigh-in — no axes, just the shape of the trend. */
function weightChart(wl){
  if(wl.length<2) return '';
  const w=280,hh=64,pad=6;
  const ks=wl.map(x=>x.kg), lo=Math.min(...ks), hi=Math.max(...ks), rng=(hi-lo)||1;
  const pts=wl.map((x,i)=>{
    const px=pad+(i/(wl.length-1))*(w-pad*2);
    const py=pad+(1-(x.kg-lo)/rng)*(hh-pad*2);
    return px.toFixed(1)+','+py.toFixed(1);
  }).join(' ');
  return '<svg viewBox="0 0 '+w+' '+hh+'" style="width:100%;height:'+hh+'px;margin-top:12px;display:block;">'+
    '<polyline points="'+pts+'" fill="none" stroke="var(--hyrox)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'+
    wl.map((x,i)=>{ const px=pad+(i/(wl.length-1))*(w-pad*2), py=pad+(1-(x.kg-lo)/rng)*(hh-pad*2);
      return '<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="2.8" style="fill:var(--surface);stroke:var(--hyrox);stroke-width:1.6"/>'; }).join('')+
    '</svg>';
}

/* ── SHARE CARD ──────────────────────────────────────────────────────
   1080×1920 canvas, drawn on device. Works with one user, which a
   leaderboard does not — this is the acquisition loop, not ranking. */
/* kind 'workout' shares the session just finished (the player's Done
   screen); anything else shares the progress window, as before. */
let _shareKind='progress';
function openShare(kind){
  _shareKind=kind==='kelas'?'kelas':kind==='workout'&&typeof _lastWorkout!=='undefined'&&_lastWorkout?'workout':'progress';
  $('sharemodal').classList.add('on');
  $('share-img').style.display='none';
  $('share-load').style.display='block';
  const go=()=>{
    try{ drawShareCard(); }catch(e){ console.error(e); }
    const url=$('share-canvas').toDataURL('image/png');
    const img=$('share-img');
    img.onload=()=>{ img.style.display='block'; $('share-load').style.display='none'; };
    img.src=url;
  };
  if(document.fonts&&document.fonts.load){
    Promise.all([document.fonts.load("700 100px 'Oswald'"),document.fonts.load("800 40px 'Inter'")])
      .then(()=>document.fonts.ready).then(go).catch(go);
  } else setTimeout(go,150);
}
function closeShare(){ $('sharemodal').classList.remove('on'); }
function shareImage(){
  const cv=$('share-canvas');
  if(cv.toBlob){
    cv.toBlob(b=>{
      try{
        if(b&&navigator.canShare){
          const f=new File([b],'hitfat-plus.png',{type:'image/png'});
          if(navigator.canShare({files:[f]})){
            navigator.share({files:[f],title:'HITFAT+',text:_shareKind==='kelas'?'At HITFAT HQ 💪':_shareKind==='workout'?'Workout done with HITFAT+ 💪':'My progress with HITFAT+ 💪'}).catch(()=>{});
            return;
          }
        }
        saveShare();
      }catch(e){ saveShare(); }
    },'image/png');
  } else saveShare();
}
function saveShare(){
  const a=document.createElement('a');
  a.href=$('share-canvas').toDataURL('image/png'); a.download='hitfat-plus.png';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ try{ document.body.removeChild(a); }catch(e){} },1200);
}
function _rr(x,rx,ry,w,h,r){ x.beginPath();x.moveTo(rx+r,ry);x.arcTo(rx+w,ry,rx+w,ry+h,r);
  x.arcTo(rx+w,ry+h,rx,ry+h,r);x.arcTo(rx,ry+h,rx,ry,r);x.arcTo(rx,ry,rx+w,ry,r);x.closePath(); }
function _spaced(x,t,cx,y,sp){
  let tot=0; for(const ch of t) tot+=x.measureText(ch).width+sp; tot-=sp;
  let px=cx-tot/2; const prev=x.textAlign; x.textAlign='left';
  for(const ch of t){ x.fillText(ch,px,y); px+=x.measureText(ch).width+sp; }
  x.textAlign=prev;
}
function _wrap(x,t,cx,y,maxW,lh){
  const words=String(t).split(' '); let line='', lines=[];
  words.forEach(w=>{ const tst=line?line+' '+w:w;
    if(x.measureText(tst).width>maxW&&line){ lines.push(line); line=w; } else line=tst; });
  if(line) lines.push(line);
  lines.forEach((l,i)=>x.fillText(l,cx,y+i*lh));
  return lines.length;
}
/* The card, after the Fitness+ workout summary: black, a red glow and a
   little yellow, the HITFAT+ mark, the workout (or the window) by name, the
   week as the three rings Home shows, and four tiles in red, yellow and
   white. 1080×1920, so it drops straight into a story. */
const SC_RED='#FF5A5F', SC_YEL='#FFC93C', SC_WHITE='#FFFFFF', SC_DIM='rgba(255,255,255,.62)', SC_TILE='#1C1C1E';
function _scRing(x,cx,cy,r,w,pct,col){
  x.lineCap='round'; x.lineWidth=w;
  x.strokeStyle=col; x.globalAlpha=.22; x.beginPath(); x.arc(cx,cy,r,0,Math.PI*2); x.stroke();
  x.globalAlpha=1;
  const p=Math.max(0,Math.min(100,pct||0))/100;
  if(p>0){ x.beginPath(); x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+p*Math.PI*2); x.stroke(); }
}
function _scTile(x,tx,ty,tw,th,label,val,unit,col){
  x.fillStyle=SC_TILE; _rr(x,tx,ty,tw,th,40); x.fill();
  x.textAlign='left';
  x.fillStyle=SC_WHITE; x.font="600 36px 'Inter',system-ui,sans-serif"; x.fillText(label,tx+40,ty+72);
  x.fillStyle=col; x.font="700 108px 'Inter',system-ui,sans-serif"; x.fillText(val,tx+40,ty+th-46);
  const vw=x.measureText(val).width;
  x.fillStyle=SC_DIM; x.font="700 34px 'Inter',system-ui,sans-serif"; x.fillText(unit,tx+52+vw,ty+th-48);
}
function drawShareCard(){
  if(_shareKind==='kelas' && typeof kelasDraw==='function') return kelasDraw();
  const cv=$('share-canvas'), x=cv.getContext('2d'), W=1080, H=1920, cx=W/2, L=90;
  const tr=pgTraining(), nu=pgNutrition(), wl=weightLog(), streak=liveStreak();
  const wk=(typeof _shareKind!=='undefined'&&_shareKind==='workout'&&typeof _lastWorkout!=='undefined')?_lastWorkout:null;
  x.clearRect(0,0,W,H);
  x.fillStyle='#000000'; x.fillRect(0,0,W,H);
  let g=x.createRadialGradient(W*.92,H*.06,20,W*.92,H*.06,900);
  g.addColorStop(0,'rgba(220,26,34,.55)'); g.addColorStop(1,'rgba(220,26,34,0)');
  x.fillStyle=g; x.fillRect(0,0,W,H);
  g=x.createRadialGradient(W*.05,H*.98,20,W*.05,H*.98,760);
  g.addColorStop(0,'rgba(255,194,26,.22)'); g.addColorStop(1,'rgba(255,194,26,0)');
  x.fillStyle=g; x.fillRect(0,0,W,H);

  // the mark
  x.textAlign='left'; x.textBaseline='alphabetic';
  x.fillStyle=SC_WHITE; x.font="800 54px 'Inter',system-ui,sans-serif"; x.fillText('HITFAT',L,170);
  x.fillStyle=SC_RED; x.fillText('+',L+x.measureText('HITFAT').width+2,170);

  // what this is, by name
  const kick=wk?'Workout Complete':(_pgP==='week'?'This Week':'Last 30 Days');
  x.fillStyle=wk?'#30D158':SC_RED; x.font="700 44px 'Inter',system-ui,sans-serif"; x.fillText(kick,L,350);
  x.fillStyle=SC_WHITE; x.font="800 112px 'Inter',system-ui,sans-serif";
  const title=wk?wk.name:'My Progress';
  x.textAlign='left';
  const lines=_wrapL(x,title,L,468,W-2*L,116,2);
  const dy=468+(lines-1)*116;
  x.fillStyle=SC_DIM; x.font="500 42px 'Inter',system-ui,sans-serif";
  x.fillText(new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),L,dy+70);

  // the week, as rings, with its numbers beside them
  const days=daysThisWeek(), wg=HF.data.weekGoal||5, wm=weekMinutes(), cons=consistency();
  const ry=dy+360, rcx=L+226;
  _scRing(x,rcx,ry,200,52,days/wg*100,'#DC1A22');
  _scRing(x,rcx,ry,138,52,wm/150*100,'#FFC21A');
  _scRing(x,rcx,ry,76,52,cons,SC_WHITE);
  const lx=rcx+270;
  [['Days',days+'/'+wg,SC_RED],['Minutes',wm+'/150',SC_YEL],['Consistency',cons+'%',SC_WHITE]].forEach((r,i)=>{
    const yy=ry-150+i*140;
    x.fillStyle=SC_WHITE; x.font="600 36px 'Inter',system-ui,sans-serif"; x.fillText(r[0],lx,yy);
    x.fillStyle=r[2]; x.font="700 64px 'Inter',system-ui,sans-serif"; x.fillText(r[1],lx,yy+70);
  });

  // four tiles
  let tiles;
  if(wk) tiles=[['Time',String(wk.mins),'MIN',SC_RED],['Exercises',String(wk.exs),'DONE',SC_YEL],
                ['Rounds',String(wk.rounds),'ROUNDS',SC_WHITE],['Streak',String(streak),streak===1?'DAY':'DAYS',SC_YEL]];
  else {
    let w4=[nu.target?'On Target':'Active Days', nu.target?(nu.onTrack+'/'+nu.logged):String(tr.activeDays), 'DAYS', SC_WHITE];
    if(wl.length>=2){
      const d=Math.round((wl[wl.length-1].kg-wl[0].kg)*10)/10;
      const goal=(HF.data.nutrition&&HF.data.nutrition.goal)||'lose';
      const good=(goal==='lose'&&d<0)||((goal==='muscle'||goal==='bulk')&&d>0);
      w4=['Weight',(d>0?'+':'')+d,'KG',good?'#30D158':SC_WHITE];
    }
    tiles=[['Sessions',String(tr.sessions),'DONE',SC_RED],['Time',String(tr.mins),'MIN',SC_YEL],
           w4,['Streak',String(streak),streak===1?'DAY':'DAYS',SC_YEL]];
  }
  const ty=ry+280, tw=(W-2*L-30)/2, th=250;
  tiles.forEach((t,i)=>_scTile(x,L+(i%2)*(tw+30),ty+Math.floor(i/2)*(th+30),tw,th,t[0],t[1],t[2],t[3]));

  // the way in
  x.textAlign='left';
  x.fillStyle=SC_WHITE; x.font="700 44px 'Inter',system-ui,sans-serif"; x.fillText('Train with HITFAT+',L,H-120);
  x.fillStyle=SC_DIM; x.font="500 38px 'Inter',system-ui,sans-serif"; x.fillText('app.hitfat.io',L,H-66);
}
/* left-aligned wrap, at most `max` lines, the last one cut with an ellipsis */
function _wrapL(x,t,lx,y,maxW,lh,max){
  const words=String(t).split(' '); let line='', lines=[];
  words.forEach(w=>{ const tst=line?line+' '+w:w;
    if(x.measureText(tst).width>maxW&&line){ lines.push(line); line=w; } else line=tst; });
  if(line) lines.push(line);
  if(lines.length>max){ lines=lines.slice(0,max); lines[max-1]=lines[max-1].replace(/\s*\S*$/,'')+'…'; }
  lines.forEach((l,i)=>x.fillText(l,lx,y+i*lh));
  return lines.length;
}

/* ── One measurement, in full ─────────────────────────────────────────
   A tile answers "where am I". This answers "which way am I going", which
   is a different and harder question — daily weight swings a kilo on water
   alone, so the raw line is mostly noise. The moving average is the signal,
   and the weekly table is how anyone should actually read a scale. */
var pgMetric=null, pgWin=30;
const PG_METRICS={
  weight:{label:'Weight', unit:'kg',  goodDown:true},
  bf:    {label:'Body fat',unit:'%',  goodDown:true},
  waist: {label:'Waist',  unit:'cm',  goodDown:true}
};

function pgSeries(key){
  if(key==='weight') return weightLog().map(x=>({iso:x.iso, v:x.kg}));
  return bodySeries(key);
}
function pgWindowed(series, days){
  if(!days) return series;
  const from=iso(-(days-1));
  return series.filter(x=>x.iso>=from);
}

/* A trailing average over real days, not over the last N readings — someone
   who weighs in twice a week would otherwise get an "average" spanning a
   month and a line that lags reality badly. */
function movingAvg(series, days){
  const out=[];
  for(let i=0;i<series.length;i++){
    const end=series[i].iso, start=iso(0);
    const cutoff=new Date(end+'T00:00:00');
    cutoff.setDate(cutoff.getDate()-(days-1));
    const c=cutoff.getFullYear()+'-'+('0'+(cutoff.getMonth()+1)).slice(-2)+'-'+('0'+cutoff.getDate()).slice(-2);
    const win=series.filter(x=>x.iso>=c && x.iso<=end);
    if(!win.length) continue;
    out.push({iso:end, v:win.reduce((a,b)=>a+b.v,0)/win.length});
  }
  return out;
}

function weeklyAverages(series){
  if(!series.length) return [];
  const buckets={};
  series.forEach(x=>{ const k=weekStartISO(x.iso); (buckets[k]=buckets[k]||[]).push(x.v); });
  const keys=Object.keys(buckets).sort();
  return keys.map((k,i)=>{
    const avg=buckets[k].reduce((a,b)=>a+b,0)/buckets[k].length;
    const prev=i?buckets[keys[i-1]]:null;
    const pavg=prev?prev.reduce((a,b)=>a+b,0)/prev.length:null;
    return {week:k, avg:avg, change:(pavg===null?null:avg-pavg), n:buckets[k].length};
  }).reverse();
}

/* SVG rather than canvas: it scales with the card, it survives a theme
   change without redrawing, and the harness can read it. */
function pgChart(raw, avg, unit){
  if(raw.length<2)
    return '<div class="sub" style="padding:22px 0;text-align:center;">'+
           'Two readings are needed before there is a line to draw.</div>';
  const W=320,H=150,L=6,R=6,T=14,B=22;
  const all=raw.map(x=>x.v).concat(avg.map(x=>x.v));
  let lo=Math.min.apply(null,all), hi=Math.max.apply(null,all);
  if(hi===lo){ hi+=0.5; lo-=0.5; }
  const pad=(hi-lo)*0.18; lo-=pad; hi+=pad;
  const t0=new Date(raw[0].iso+'T00:00:00').getTime();
  const t1=new Date(raw[raw.length-1].iso+'T00:00:00').getTime();
  const span=(t1-t0)||1;
  const X=d=>L+((new Date(d+'T00:00:00').getTime()-t0)/span)*(W-L-R);
  const Y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
  const line=s=>s.map((p,i)=>(i?'L':'M')+X(p.iso).toFixed(1)+' '+Y(p.v).toFixed(1)).join(' ');
  const last=raw[raw.length-1];
  let g='';
  for(let i=0;i<=2;i++){ const y=T+(H-T-B)*(i/2);
    g+='<line x1="'+L+'" y1="'+y.toFixed(1)+'" x2="'+(W-R)+'" y2="'+y.toFixed(1)+
       '" stroke="var(--hairline)" stroke-width="1"/>'; }
  return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:150px;display:block;overflow:visible;">'+g+
    '<path d="'+line(raw)+'" fill="none" stroke="var(--dim2)" stroke-width="1.5" '+
      'stroke-linejoin="round" stroke-linecap="round" opacity=".7"/>'+
    (avg.length>1?'<path d="'+line(avg)+'" fill="none" stroke="var(--hitfat)" stroke-width="2.6" '+
      'stroke-linejoin="round" stroke-linecap="round"/>':'')+
    '<circle cx="'+X(last.iso).toFixed(1)+'" cy="'+Y(last.v).toFixed(1)+'" r="4" fill="var(--hitfat)"/>'+
    '<text x="'+L+'" y="'+(T-4)+'" fill="var(--dim2)" font-size="10">'+hi.toFixed(1)+' '+unit+'</text>'+
    '<text x="'+L+'" y="'+(H-B+12)+'" fill="var(--dim2)" font-size="10">'+lo.toFixed(1)+' '+unit+'</text>'+
    '<text x="'+(W-R)+'" y="'+(H-B+12)+'" fill="var(--dim2)" font-size="10" text-anchor="end">'+
      pgShortDate(last.iso)+'</text>'+
    '</svg>';
}
function pgShortDate(d){
  try{ return new Date(d+'T00:00:00').toLocaleDateString('en-MY',{day:'numeric',month:'short'}); }
  catch(e){ return d; }
}

function pgOpenMetric(k){ pgMetric=k; pgWin=30; renderProgress(); $('screen').scrollTop=0; }
function pgCloseMetric(){ pgMetric=null; renderProgress(); $('screen').scrollTop=0; }
function pgSetWin(n){ pgWin=n; renderProgress(); }

function renderMetric(){
  const meta=PG_METRICS[pgMetric], full=pgSeries(pgMetric);
  const win=pgWindowed(full, pgWin), avg=movingAvg(win,7);
  const d=win.length>1?win[win.length-1].v-win[0].v:null;
  const tone=d===null||d===0?'var(--dim)':(((d<0)===meta.goodDown)?'var(--ok)':'var(--hitfat)');

  let h='<button class="back" onclick="pgCloseMetric()">← Progress</button>';
  h+='<div class="sechead">'+meta.label+'</div>';

  h+='<div class="pgseg">'+[[14,'14 days'],[30,'30 days'],[90,'90 days'],[0,'All']]
      .map(o=>'<button class="seg'+(pgWin===o[0]?' on':'')+'" onclick="pgSetWin('+o[0]+')">'+o[1]+'</button>')
      .join('')+'</div>';

  if(!win.length){
    h+='<div class="acard"><div class="sub">Nothing logged in this window.</div>'+
       '<button class="bigbtn" onclick="askMeasure()">＋ Log measurements</button></div>';
    $('prog-body').innerHTML=h; return;
  }

  h+='<div class="acard">'+
     '<div style="display:flex;align-items:baseline;gap:10px;">'+
     '<div class="big">'+win[win.length-1].v+'<span class="sub"> '+meta.unit+'</span></div>'+
     (d===null?'':'<div style="font-size:13px;font-weight:800;color:'+tone+';">'+
        (d>0?'+':'')+Math.round(d*10)/10+' '+meta.unit+'</div>')+
     '</div>'+
     '<div class="sub">'+win.length+' reading'+(win.length===1?'':'s')+' in this window</div>'+
     pgChart(win, avg, meta.unit)+
     /* The two lines mean different things and the difference is the whole
        point, so the legend is not decoration. */
     '<div class="pglegend" style="gap:14px;">'+
       '<span style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--dim);">'+
       '<i style="width:14px;height:2px;background:var(--dim2);border-radius:2px;"></i>each reading</span>'+
       '<span style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--dim);">'+
       '<i style="width:14px;height:3px;background:var(--hitfat);border-radius:2px;"></i>7-day average</span>'+
     '</div>'+
     '<div class="sub" style="margin-top:8px;line-height:1.5;">'+
     'Day to day this moves on water and food. The average is the part that means something.</div>'+
     '</div>';

  const wk=weeklyAverages(win);
  if(wk.length){
    h+='<div class="sechead">Weekly average</div><div class="acard">'+
      wk.slice(0,8).map(r=>{
        const c=r.change;
        const ct=c===null?'var(--dim2)':(((c<0)===meta.goodDown)?'var(--ok)':'var(--hitfat)');
        return '<div class="pgins"><div style="flex:1;">'+
          '<b>'+pgShortDate(r.week)+'</b>'+
          '<small>'+r.n+' reading'+(r.n===1?'':'s')+'</small></div>'+
          '<div style="text-align:right;">'+
          '<b>'+(Math.round(r.avg*10)/10)+' '+meta.unit+'</b>'+
          '<small style="color:'+ct+';">'+(c===null?'first week'
            :((c>0?'+':'')+(Math.round(c*10)/10)+' '+meta.unit))+'</small></div></div>';
      }).join('')+'</div>';
  }
  $('prog-body').innerHTML=h;
}
