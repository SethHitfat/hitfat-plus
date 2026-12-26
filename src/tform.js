/* ── HITFAT TRANSFORMATION, written as a coach would (27 Dec 2026) ──
   The flagship used to be built by a filter that slid through the library: its
   "Full Body Power" was seven leg moves in every one of twelve weeks, its
   "Conditioning" seven ab moves. Seth approved this plan on 27 Dec 2026.
   · five days: Lower, Upper, Conditioning, rest, Full Body, Core, rest
   · three phases of four weeks; blocks 1 and 2 stay for the phase so a member can
     feel the same move getting better, block 3 takes turns week by week
   · the same kit from week 1 to week 12: a sturdy chair, two water bottles, a towel, a backpack
   · every session opens with a warm-up and closes with a cool-down
   · weeks 1, 4, 8 and 12 end with the same three-part Fit Test
   Only filmed moves; "Dead Bug" is left out until its clip is checked. */
const TF_ID='sig1';
/* [sets, work, rest] by week; weeks 4 and 8 are light on purpose */
const TF_LOAD=[[3,35,25],[3,40,20],[4,40,20],[2,40,20],[3,40,20],[3,45,20],[4,45,20],[2,40,20],[3,45,20],[4,45,20],[4,45,15],[3,40,20]];
const TF_TESTS=[1,4,8,12];
const TF_PHASE=[['Foundation','Learn the shapes. Backpack: empty to 2 kg.'],['Build','Every move steps up. Backpack: 3 to 5 kg.'],['Peak','The hardest versions. Backpack: 5 to 8 kg, only if your form holds.']];
const TF_KIT='Sturdy chair, 2 water bottles, towel, backpack';
/* name, warm-up, cool-down, then a phase each: block 1, block 2, block 3 in odd weeks, block 3 in even weeks */
const TF_DAYS=[
  {n:'Lower Strength', w:['IC Warm','High Knee Tap Chair','Chair Squat','Calf Raises'], c:['Knee to Chest','Butterfly Stretch','Back Stretch','Seated Twist'], p:[
    [['Squat Pause','Hip Thrust'],['Reverse Lunges','Towel Deadlift'],['Wall Sit','Calf Raises'],['Side Lunges','Calf Raises']],
    [['Backpack Squat','Single Leg Glutes Bridge'],['Backpack Lunges','Backpack Deadlift'],['Curtsy Lunges','Single Leg Calf Raises'],['Squat Pulse','Single Leg Calf Raises']],
    [['Bulgarian Split Squat','Chair Single Leg Glute Bridge'],['Backpack Squat','Backpack Deadlift'],['Lunges Jump','Single Leg Calf Raises'],['Wall Sit','Single Leg Calf Raises']]]},
  {n:'Upper Strength', w:['Arm Forward Circle','Arm Back Circle','IC Warm','Wall Push Up'], c:['Side Abs Stretch','Back Stretch','Cobra Stretch','Seated Twist'], p:[
    [['Incline Push Up (Chair)','Bottle Bent Over Row'],['Bottle Shoulder Press','Towel Shoulder Back Pull'],['Tricep Dip Chair','Bottle Bicep Curl'],['Bottle Lateral Raises','Bottle Hammer Curl']],
    [['Push Up','Bottle Bent Over Row'],['Bottle ALT Shoulder Press','Bottle Upright Row'],['Tricep Dip Chair','Bottle Bicep Curl'],['Bottle Lateral Raises','Bottle Hammer Curl']],
    [['Decline Push Up','Bottle Bent Over Row'],['Bottle Shoulder Press','Bottle Upright Row'],['Diamond Push Up','Bottle Bicep Curl'],['Push Up Shoulder Tap','Bottle Rotation Bicep']]]},
  {n:'Conditioning', w:['IC Warm','Arm Forward Circle','Fast Feet','Chair Squat'], c:['Knee to Chest','Side Abs Stretch','Butterfly Stretch','Back Stretch'], p:[
    [['Fast Feet','Bodyweight Squat'],['Mountain Climber','Butt Kick'],['Jumping Jack','Plank'],['High Knee','Reverse Crunch']],
    [['Skater Jump','Mountain Climber'],['Half Burpee','High Knee'],['Lateral Hop','Bicycle Crunch'],['Jumping Jack','Plank Jack']],
    [['Burpee','High Knee'],['Squat Jump','Mountain Climber'],['Skater Jump','Plank Jack'],['Sprint On Spot','Bear Walk']]]},
  null,
  {n:'Full Body Power', w:['Arm Forward Circle','IC Warm','Bird Dog','Chair Squat'], c:['Back Stretch','Butterfly Stretch','Cobra Stretch','Knee to Chest'], p:[
    [['Bodyweight Squat','Knee Push Ups'],['Backpack Deadlift','Bottle Bent Over Row'],['Walking Lunges','Plank Shoulder Taps'],['Alternating Lunges','Bird Dog']],
    [['Backpack Squat','Wide Push Up'],['Backpack Good Morning','Bottle Bent Over Row'],['Half Burpee','Hollow Hold'],['Squat Jump','Side Plank']],
    [['Squat Jump','Push Up'],['Backpack Deadlift','Bottle Bent Over Row'],['Burpee','Plank Shoulder Taps'],['Backpack Lunges','Bear Walk']]]},
  {n:'Core & Finisher', short:1, w:['IC Warm','Seated Twist','Bird Dog','Hip Thrust'], c:['Cobra Stretch','Knee to Chest','Side Abs Stretch','Back Stretch'], p:[
    [['Plank','Side Plank'],['Crunch','Bird Dog'],['Reverse Crunch','Jumping Jack'],['Russian Twist','Fast Feet']],
    [['Leg Raises','Side Plank'],['Bicycle Crunch','Plank'],['Flutter Kick','Mountain Climber'],['Russian Twist','High Knee']],
    [['Hollow Hold','Side Plank'],['Leg Raises','Plank Shoulder Taps'],['Bicycle Crunch','Burpee'],['Russian Twist','Mountain Climber']]]},
  null];
/* one side at a time: the coach's "halfway" is the moment to change */
const TF_SIDE=/^(Side Plank|Single Leg Glutes Bridge|Chair Single Leg Glute Bridge|Bulgarian Split Squat|Single Leg Calf Raises)$/;
/* [move, seconds, rest after, key, label, unit, tip]: the same three each time, so the numbers compare */
const TF_TEST=[['Bodyweight Squat',60,60,'sq','Squats in 60 s','reps','Count every squat. Same depth every time.'],
  ['Knee Push Ups',60,60,'pu','Knee push ups in 60 s','reps','Count every push up. Rest when you need to, the clock keeps going.'],
  ['Plank',120,60,'pl','Plank hold','sec','Hold until your hips drop, remember the seconds, then tap next.']];

/* a day of the plan, for week w (1 to 12) */
function tfDay(d,w){
  if(!d) return {rest:true};
  const L=TF_LOAD[w-1], x=d.p[Math.floor((w-1)/4)], b=[x[0],x[1],x[w%2?2:3]];
  const day={name:d.n, ex:b[0].concat(b[1],b[2]), tf:{w, b, s:d.short?Math.max(2,L[0]-1):L[0], k:L[1], r:L[2], warm:d.w, cool:d.c, test:!!d.short && TF_TESTS.indexOf(w)>=0}};
  day.r=day.tf.s;
  day.min=tfMins(day);
  return day;
}
function tfSecs(t){
  return t.warm.length*30+15 + (t.test?TF_TEST.reduce((a,x)=>a+x[1]+x[2],0):0) + 6*t.s*(t.k+t.r) + t.cool.length*40;
}
function tfMins(day){ return Math.max(1,Math.round(tfSecs(day.tf)/60)); }
(function(){
  const p=findProg(TF_ID); if(!p) return;
  p.weeks=TF_LOAD.map((_,i)=>({days:TF_DAYS.map(d=>tfDay(d,i+1))}));
  p.desc='Twelve weeks at home, five days a week, in three phases: Foundation, Build and Peak. Every session has a warm-up, three blocks and a cool-down, and runs 17 to 31 minutes. The sets, the time and the moves step up as you do, and a Fit Test in weeks 1, 4, 8 and 12 shows how far you have come. You need a sturdy chair, 2 water bottles, a towel and a backpack.';
})();

/* a move with its own clip and its real equipment */
function tfEx(n,dur,rest,o){
  const e=mfEx(n,dur,rest), db=DB.filter(x=>x.n===n && x.v)[0];
  if(db) e.eq=db.eq;
  if(TF_SIDE.test(n)) e.cue=plCue(e)+' Change sides at halfway.';
  if(o && o.tfg==='warm') e.cue='Easy pace. This wakes the body up, it is not the workout yet.';
  if(o && o.tfg==='cool') e.cue='Move slowly and breathe. Go only as far as feels good.';
  return Object.assign(e,o||{});
}
/* the whole session in one list: a block's two moves take turns, set by set */
function tfBuild(day){
  const t=day.tf, L=[], last=(a,i)=>i===a.length-1;
  t.warm.forEach((n,i)=>L.push(tfEx(n,30,last(t.warm,i)?15:0,{tfg:'warm'})));
  if(t.test) TF_TEST.forEach(x=>L.push(tfEx(x[0],x[1],x[2],{tfg:'test',cue:x[6]})));
  t.b.forEach((b,bi)=>{ for(let s=1;s<=t.s;s++) b.forEach((n,i)=>L.push(tfEx(n,t.k,t.r,{tfg:bi+1,tfs:s,tfi:i+1}))); });
  t.cool.forEach(n=>L.push(tfEx(n,40,0,{tfg:'cool'})));
  return L;
}
function tfPlay(){
  const {p,day,gi}=curDay;
  startWorkout(tfBuild(day),{rounds:1, pid:p.id, gi, key:p.id+'-d'+gi, name:day.name, tf:day});
}

/* ── the day's page: the blocks, in order ── */
function tfMeta(day){ return day.ex.length+' exercises · '+day.tf.s+' sets · '+day.min+' min'; }
function tfPlanHTML(day){
  const t=day.tf, ph=TF_PHASE[Math.floor((t.w-1)/4)];
  const row=(n,s)=>{ const e=tfEx(n,s,0); return '<div class="pdx-ex pdx-pl" onclick="playExercise(\''+n.replace(/'/g,"\\'")+'\')">'+mvThumb(e)+
    '<div class="tx"><div class="t">'+n+'</div><div class="m">'+(TF_SIDE.test(n)?'Change sides at halfway':e.m)+'</div></div><span class="pdx-dur">'+s+'s</span></div>'; };
  const small=(k,a,m)=>'<div class="tf-s"><b>'+k+'</b><em>'+m+'</em><span>'+a.join(' · ')+'</span></div>';
  let h='<div class="tf-ph"><b>'+ph[0]+(t.w===4||t.w===8?' · light week':'')+'</b><span>'+ph[1]+'</span><span>'+TF_KIT+'</span></div>';
  h+='<div class="fsec"><div class="ft">Class plan</div><div class="fs">'+tfMeta(day)+'</div></div><div class="tf-p">';
  h+=small('Warm-up',t.warm,'2 min');
  if(t.test) h+='<div class="tf-b"><div class="tf-h"><b>Fit Test</b><span>Count your reps</span></div>'+TF_TEST.map(x=>row(x[0],x[1])).join('')+tfCard(t.w)+'</div>';
  t.b.forEach((b,i)=>{ h+='<div class="tf-b"><div class="tf-h"><b>Block '+(i+1)+'</b><span>'+t.s+' sets · '+t.r+'s rest</span></div>'+b.map(n=>row(n,t.k)).join('')+'</div>'; });
  return h+small('Cool-down',t.cool,Math.round(t.cool.length*40/60)+' min')+'</div>';
}

/* ── the Fit Test: three numbers, kept by week ── */
function tfRec(){ const d=HF.data.tf||(HF.data.tf={}); return d.t||(d.t={}); }
function tfCard(w){
  const R=tfRec(), me=R[w]||{}, from=TF_TESTS.filter(x=>x<w && R[x])[0], a=from&&R[from];
  return '<div class="tf-t"><div class="esfields">'+TF_TEST.map(x=>{
    const k=x[3], v=me[k], d=a&&v>0&&a[k]>0?v-a[k]:null;
    return '<label class="esf"><span>'+x[4]+(a&&a[k]>0?'<small>Week '+from+': '+a[k]+(d>0?' <u>+'+d+'</u>':'')+'</small>':'')+'</span>'+
      '<input class="inp" data-k="'+k+'" inputmode="numeric" maxlength="3" placeholder="0" value="'+(v>0?v:'')+'" aria-label="'+x[4]+'"><em>'+x[5]+'</em></label>'; }).join('')+
    '</div><button class="tf-sv" onclick="tfSave('+w+',this)">'+(R[w]?'Update':'Save my numbers')+'</button></div>';
}
/* the card stands on the day's page and on the finish screen, so it saves from its own fields */
function tfRead(c){
  const o={}; Array.prototype.forEach.call(c.querySelectorAll('input[data-k]'),i=>{ const v=parseInt(i.value,10); if(v>0) o[i.getAttribute('data-k')]=Math.min(999,v); });
  return o;
}
function tfSave(w,b){
  const c=b.closest('.tf-t'), o=tfRead(c), any=TF_TEST.some(x=>o[x[3]]);
  if(!any) return toast('Put in at least one number');
  o.at=iso(0); tfRec()[w]=o; HF.save(); toast('Fit Test saved');
  Array.prototype.forEach.call(document.querySelectorAll('.tf-t'),x=>{ x.outerHTML=tfCard(w); });
}

/* ── in the player: which block, which set ── */
function tfWhere(ex){ return ex.tfg==='warm'?'Warm-up':ex.tfg==='cool'?'Cool-down':ex.tfg==='test'?'Fit Test':'Block '+ex.tfg; }
function tfSegs(){
  const B=[]; pl.exs.forEach((e,i)=>{ let b=B[B.length-1]; if(!b||b.g!==e.tfg) B.push(b={g:e.tfg,n:0,d:0}); b.n++; if(i<pl.i) b.d++; });
  const g=pl.exs[pl.i].tfg;
  return B.map(b=>'<i class="'+(b.d===b.n?'done':b.g===g?'tfn':'')+'" style="flex:'+b.n+';--b:'+Math.round(b.d/b.n*100)+'%"></i>').join('');
}
function tfPl(stage,arg){
  const day=pl&&pl.meta&&pl.meta.tf, box=$('tf-dn'), set=(id,h)=>{ const e=$(id); if(e) e.innerHTML=h; };
  if(stage==='done'){ if(box) box.innerHTML=''; set('pl-dn-ru','ROUNDS'); }
  if(!day) return;
  const t=day.tf, ex=pl.exs[pl.i];
  if(stage==='work'){
    set('pl-pill',ex.tfs?'Set <b>'+ex.tfs+'/'+t.s+'</b>':'<b>'+tfWhere(ex)+'</b>');
    set('pl-ph',ex.tfs?'Work':ex.tfg==='test'?'Count':ex.tfg==='warm'?'Warm-up':'Stretch');
    set('pl-mv',ex.tfs?'Block '+ex.tfg+' of 3':'');
    set('pl-segs',tfSegs());
  } else if(stage==='rest'){
    const nx=pl.exs[arg.i];
    set('pl-restmeta',tfWhere(nx)+(nx.tfs?' · set '+nx.tfs+' of '+t.s:'')+' · '+nx.dur+' s');
  } else if(stage==='ready'){
    set('pl-rdm',tfMeta(day));
    if(!PL_MIRROR) set('pl-rds','<div class="pl-chips"><span><b>'+day.min+'</b> min</span><span><b>'+day.ex.length+'</b> exercises</span><span><b>'+t.s+'</b> sets</span></div>');
    set('pl-rdf',TF_KIT);
  } else if(stage==='done'){
    set('pl-dn-ex',String(day.ex.length)); set('pl-dn-rnd',String(t.s)); set('pl-dn-ru','SETS');
    _lastWorkout.exs=day.ex.length; _lastWorkout.rounds=t.s;
    if(t.test){
      const at=$('pl-dn-date');
      if(!box && at && at.insertAdjacentHTML) at.insertAdjacentHTML('afterend','<div id="tf-dn"></div>');
      set('tf-dn','<div class="tf-dk">Your Fit Test</div>'+tfCard(t.w));
    }
  }
}
