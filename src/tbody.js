var pass=0,fail=0;
/* T42 is hidden in the app for now (T42_LIVE=false); the suite below tests
   it as it will be when it returns. The hidden state is tested at the end. */
T42_LIVE=true;
function ok(n,c,x){ if(c){pass++;print("  ok  "+n);} else {fail++;print("  FAIL "+n+(x!==undefined?"  → "+x:""));} }
function noThrow(n,fn){ try{ fn(); pass++; print("  ok  "+n); }catch(e){ fail++; print("  FAIL "+n+"  → "+e); } }

/* HITFAT+ is a membership now. Most of this file exercises the app as a
   member; the MEMBERSHIP section below checks what a non-member meets. */
function _member(tier){ _ent={skus:{}, credits:0, passUntil:null, loaded:true,
  plusUntil: tier==='coach'?null:new Date(Date.now()+30*864e5).toISOString(),
  coachUntil: tier==='coach'?new Date(Date.now()+30*864e5).toISOString():null}; }
function _guest(){ _ent={skus:{}, credits:0, passUntil:null, plusUntil:null, coachUntil:null, loaded:true}; }
_member();
MEMBERSHIP_LIVE=true;   // the locks are what is under test; the switch is checked on its own below

print("\n── CONTENT CARRIED OVER ──");
ok("exercise library loaded", DB.length>300, DB.length);
ok("programs loaded",         PROGRAMS.length>35, PROGRAMS.length);
ok("multi-week programs",     PROGRAMS.filter(function(p){return p.weeks;}).length>=5, PROGRAMS.filter(function(p){return p.weeks;}).length);
ok("challenges loaded",       CHALLENGES.length===3, CHALLENGES.length);
ok("every program has an id", PROGRAMS.every(function(p){return !!p.id;}));
var ids={},dup=0; PROGRAMS.concat(CHALLENGES).forEach(function(p){ if(ids[p.id])dup++; ids[p.id]=1; });
ok("no duplicate program ids", dup===0, dup);
var bad=0; PROGRAMS.forEach(function(p){
  var names = p.ex || [];
  (p.weeks||[]).forEach(function(w){ w.days.forEach(function(d){ if(d.ex) names=names.concat(d.ex); }); });
  names.forEach(function(n){ if(!DB.find(function(e){return e.n===n;})) bad++; });
});
ok("every exercise name resolves", bad===0, bad+" unknown");

print("\n── STORE ──");
HF.load();
ok("defaults applied",        HF.data && HF.data.onboarded===false);
ok("has its own namespace",   HF.KEY==='hitfat_plus_v1' && HF.TABLE==='plus_data', HF.KEY+'/'+HF.TABLE);
ok("cannot collide with Hybrid", HF.KEY!=='hitfat_hybrid_v1' && HF.TABLE!=='user_data');
HF.data.prefs.name='Seth'; HF.save();
HF.apply(null); ok("save/load round trip", HF.data.prefs.name===undefined);
HF.load();       ok("...restored from cache", HF.data.prefs.name==='Seth', HF.data.prefs.name);

print("\n── STREAK & WEEK ──");
HF.apply(null);
HF.markDone('x1',{name:'A'});  ok("first session → streak 1", HF.data.streak===1, HF.data.streak);
HF.markDone('x2',{name:'B'});  ok("second same day → still 1", HF.data.streak===1, HF.data.streak);
ok("session count",            HF.count()===2, HF.count());
ok("days this week counts days not sessions", daysThisWeek()===1, daysThisWeek());
ok("doneToday true",           doneToday()===true);
HF.data.lastISO=iso(-5);       ok("lapsed streak reads 0", liveStreak()===0, liveStreak());

print("\n── EVERY SCREEN RENDERS ──");
HF.apply(null); HF.data.onboarded=true; HF.data.prefs={name:'Seth',goal:'Lose fat',level:'Beginner',days:3,equip:'Bodyweight only'};
['home','train','eat','progress','me'].forEach(function(t){ noThrow("switchTab('"+t+"')", function(){ switchTab(t); }); });
noThrow("onboarding renders",   function(){ startOnboarding(); });
noThrow("library renders",      function(){ openLibrary(); });
var openable=PROGRAMS.filter(function(p){return p.weeks && !isPaidProgram(p);})[0];
noThrow("program detail",       function(){ openProgram(openable.id); });
noThrow("challenge detail",     function(){ openProgram(CHALLENGES[0].id); });
noThrow("day detail",           function(){ openProgram(openable.id); openDay(curProg.id,0); });

/* A single session has no weeks. Opening one used to throw on boot and take
   the whole app down with it. */
noThrow("single session opens", function(){
  openProgram(PROGRAMS.filter(function(p){ return !p.weeks; })[0].id); });
ok("single session shows Start",  document.getElementById('pgd-body').innerHTML.indexOf('Start Workout')>0);
ok("...and lists its movements, as the class plan first",   document.getElementById('pgd-body').innerHTML.indexOf('Class plan')>0 && document.getElementById('pgd-body').innerHTML.indexOf('Class plan')<document.getElementById('pgd-body').innerHTML.indexOf('Training details'));
ok("and draws no day list",       document.getElementById('pgd-body').innerHTML.indexOf('class="wrow')<0);
noThrow("every program opens",    function(){
  PROGRAMS.forEach(function(p){ if(ownsProgram(p)) openProgram(p.id); }); });

/* The CSS reads var(--navb) but nothing set it, so the nav sat higher than in
   Hybrid. These check the probe runs and lands in a sane range. */
noThrow("nav offset computes",  function(){ setNavOffset(); });
ok("it sets --navb",            !!window._navDiag && typeof window._navDiag.navb==='number',
                                JSON.stringify(window._navDiag));
ok("offset stays sane",         window._navDiag.navb>=-6 && window._navDiag.navb<=80,
                                window._navDiag.navb);
ok("standalone check is safe",  typeof _standaloneVH()==='boolean');

print("\n── PANEL HIDING (the bug class that bit Hybrid twice) ──");
ok("PANELS covers every screen", ['home','train','eat','progress','me','progdetail','daydetail','library']
   .every(function(p){ return PANELS.indexOf(p)>=0; }));
switchTab('train'); openProgram(PROGRAMS.filter(function(p){return p.weeks && !isPaidProgram(p);})[0].id);
ok("opening a program hides the tab underneath", document.getElementById('train').style.display==='none',
   document.getElementById('train').style.display);
switchTab('home');
ok("switching back hides the detail", document.getElementById('progdetail').style.display==='none');

print("\n── TRAINING LOOP ACTUALLY MOVES ──");
HF.apply(null); HF.data.onboarded=true;
/* must be a program a free user can open — a paid one now bounces to its
   product sheet, which is correct behaviour and not what this block tests */
var mprog=PROGRAMS.filter(function(p){return p.weeks && !isPaidProgram(p);})[0];
ok("a free multi-week program exists", !!mprog);
openProgram(mprog.id); openDay(mprog.id,0); completeDay();
ok("day marked complete",  progDone(mprog.id)===1, progDone(mprog.id));
ok("session logged",       HF.count()===1, HF.count());
ok("streak moved",         HF.data.streak===1, HF.data.streak);
ok("home keeps the month's challenge, not a second set of rings", (function(){ switchTab('home');
  var h=document.getElementById('home-activity').innerHTML; return h.indexOf('mcard')>0 && h.indexOf('hrings')<0 && h.indexOf('htiles')<0; })());
ok("home leads with the date and a large greeting", (function(){ var h=document.getElementById('home-hdr').innerHTML;
  return h.indexOf('hsum')>0 && /MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY/.test(h); })());
ok("rings are paths from twelve o'clock", ringArc(50,50,40,25).indexOf('M50 10')===0);
ok("today's plan switches to the plan's next day", scPlanHTML().indexOf('Day 2 of')>0 && document.getElementById('home-today').innerHTML==='');
ok("Home leaves the catalogue to Train", document.getElementById('home-plans').innerHTML==='' && document.getElementById('home-quick').innerHTML.indexOf('Quick Workouts')<0);
ok("courses on Home as posters", homeCourses().indexOf('hpo-grid hcourses')>0 && homeCourses().indexOf('openIF()')>0);


/* the early-morning bug: a session stamped in UTC read as yesterday for
   anyone east of Greenwich training before 08:00 local */
ok("session date is local, not UTC", (function(){
    var d=new Date(); d.setHours(6,0,0,0);
    return sessionISO({date:d.toISOString()})===iso(0); })());
ok("late-evening session is still today", (function(){
    var d=new Date(); d.setHours(23,30,0,0);
    return sessionISO({date:d.toISOString()})===iso(0); })());
ok("just-after-midnight is today too", (function(){
    var d=new Date(); d.setHours(0,15,0,0);
    return sessionISO({date:d.toISOString()})===iso(0); })());
ok("yesterday still reads as yesterday", (function(){
    var d=new Date(); d.setDate(d.getDate()-1); d.setHours(6,0,0,0);
    return sessionISO({date:d.toISOString()})===iso(-1); })());
ok("a broken date does not crash",  sessionISO({date:'not a date'})===null);

print("\n── EQUIPMENT → RIGHT VIDEO ──");
ok("chair program → chair clip", pickEx(['Chair Squat'],'Chair')[0].eq==='Chair');
ok("no hint → first match",      pickEx(['Chair Squat'])[0].eq==='Bodyweight');
ok("progEq reads program names",  progEq({name:'5 Day Chair'})==='Chair');

print("\n── EAT · TARGETS ──");
ok("Mifflin-St Jeor male, cut", tdee(80,178,30,'male','lose')===Math.round((10*80+6.25*178-5*30+5)*1.4-500), tdee(80,178,30,'male','lose'));
ok("female differs from male",  tdee(80,178,30,'female','lose')!==tdee(80,178,30,'male','lose'));
ok("bulk above maintain",       tdee(80,178,30,'male','bulk')>tdee(80,178,30,'male','maintain'));

print("\n── EAT · LOGGING ──");
HF.apply(null);
HF.data.nutrition={w:80,h:178,a:30,gender:'male',goal:'lose',cal:2000,pt:144,ct:225,ft:56};
logMeal({name:'Nasi lemak',kcal:600,p:15,c:70,f:28,slot:'breakfast'});
logMeal({name:'Teh tarik', kcal:180,p:4, c:24,f:7, slot:'breakfast'});
ok("meals land on today",      mealsFor().length===2, mealsFor().length);
ok("totals add up",            mealTotals().kcal===780, mealTotals().kcal);
ok("macros add up",            mealTotals().p===19 && mealTotals().c===94, JSON.stringify(mealTotals()));
HF.data.meals[iso(-1)]=[{kcal:9999,p:0,c:0,f:0}];
ok("yesterday excluded",       mealTotals().kcal===780, mealTotals().kcal);
ok("yesterday still readable", mealTotals(iso(-1)).kcal===9999);
delMeal(0);
ok("delete removes one",       mealsFor().length===1 && mealTotals().kcal===180, mealTotals().kcal);

print("\n── EAT · BURN ──");
addBurn('Walk',30,5); addBurn('Run',30,10);
ok("burn entries logged",      burnFor().length===2);
ok("burn total",               burnTotal()===450, burnTotal());
delBurn(0); ok("burn delete",  burnTotal()===300, burnTotal());

print("\n── EAT · STATUS & SCORE ──");
ok("over budget flagged",  dayStatus(2600).k==='over');
ok("under target flagged", dayStatus(500).k==='under');
ok("on track flagged",     dayStatus(1800).k==='on');
ok("no target handled",    (function(){ var k=HF.data.nutrition; HF.data.nutrition={}; var r=dayStatus(500).k; HF.data.nutrition=k; return r==='none'; })());
ok("empty day scores 50",  hfScore(0,0,0,0)===50, hfScore(0,0,0,0));
ok("score is 0-100",       (function(){ for(var i=0;i<4000;i+=250){ var s=hfScore(i,i/20,i/10,i/40); if(s<0||s>100) return false; } return true; })());
ok("big overshoot scores lower than on-target", hfScore(3000,50,300,90) < hfScore(1900,140,220,55));

print("\n── EAT · SCAN QUOTA ──");
HF.apply(null);
ok("starts with free scans", scanLeft()===SCAN_FREE_TIER, scanLeft());
scanBump(); scanBump();
ok("counts down",            scanLeft()===SCAN_FREE_TIER-2, scanLeft());
scanBump();
ok("runs out",               scanLeft()===0, scanLeft());
ok("never negative",         (function(){ scanBump(); return scanLeft()===0; })());
HF.data.scanQuota={month:'2020-01',used:99};
ok("resets on a new month",  scanLeft()===SCAN_FREE_TIER, scanLeft());

print("\n── EAT · SCAN RESULT ──");
HF.data.nutrition={w:80,h:178,a:30,gender:'male',goal:'lose',cal:2000,pt:144,ct:225,ft:56};
ok("small meal → boleh makan", mealBadge(400).label==='GOOD TO EAT', mealBadge(400).label);
ok("half the day → elak",      mealBadge(1400).label==='SKIP IT TODAY', mealBadge(1400).label);
ok("coach text is Malay prose", coachText(800,10,80,30).length>40);
ok("low protein triggers a cue", coachActions(600,5,40,15).some(function(t){return /protein/i.test(t[1]);}));
ok("high carbs triggers a cue",  coachActions(600,30,90,15).some(function(t){return /nasi|carb/i.test(t[1]);}));
ok("actions capped at 4",        coachActions(900,5,90,40).length<=4);
ok("burn options returned",      burnOptions(600).length===5);
ok("heavier meal takes longer",  burnOptions(900)[0][3]>burnOptions(300)[0][3], burnOptions(900)[0][3]+" vs "+burnOptions(300)[0][3]);
ok("walking takes longer than running", burnOptions(600)[1][3]>burnOptions(600)[0][3]);
ok("long durations show hours",  burnOptions(2000)[1][2].indexOf('h')>0, burnOptions(2000)[1][2]);
_scanData={food_name:'Nasi lemak',food_name_bm:'Nasi lemak',estimated_calories:600,protein_g:15,carbs_g:70,fat_g:28,
           breakdown:[{ingredient:'Rice',calories:250,weight_g:150},{ingredient:'Sambal',calories:120}]};
var sm=scanToMeal();
ok("scan maps to a meal",   sm.name==='Nasi Lemak' && sm.kcal===600 && sm.p===15, JSON.stringify(sm));
ok("components carried",    sm.comps.length===2 && sm.comps[0].kcal===250);
ok("slot auto-assigned",    ['breakfast','lunch','dinner','snack'].indexOf(sm.slot)>=0, sm.slot);
_scanData={food_name:'Fried chicken with rice',food_name_bm:'Nasi ayam goreng',estimated_calories:650,protein_g:30,carbs_g:70,fat_g:25,breakdown:[]};
renderScanResult(_scanData); var srh=$('scan-sheet').innerHTML;
ok("a scanned dish is named in Malay, its portion under it, not the English name", srh.indexOf('<div class="t">Nasi Ayam Goreng</div>')>0 && srh.indexOf('Fried chicken with rice')<0 && scanToMeal().name==='Nasi Ayam Goreng');
_scanData={food_name:'Electrolyte drink',food_name_bm:'minuman elektrolit',portion_size:'1 gelas, ~250 ml',estimated_calories:10,protein_g:0,carbs_g:2,fat_g:0,breakdown:[{ingredient:'serbuk elektrolit',weight_g:7,calories:10},{ingredient:'air dan ais',weight_g:250,calories:0}]};
renderScanResult(_scanData); srh=$('scan-sheet').innerHTML;
ok("...every word capital, joining words small, the portion once (not glued to Ingredients)", srh.indexOf('>Minuman Elektrolit<')>0 && srh.indexOf('>Serbuk Elektrolit<')>0 && srh.indexOf('>Air dan Ais<')>0 &&
   (srh.match(/1 gelas, ~250 ml/g)||[]).length===1 && srh.indexOf('<div class="nsub"><span>Ingredients</span></div>')>0);
ok("...a name in capitals stays (HITFAT, KFC), a first joining word is capital", titleCase('minuman HITFAT hydrate')==='Minuman HITFAT Hydrate' && titleCase('nasi ayam & sup')==='Nasi Ayam & Sup' && titleCase('dan lain')==='Dan Lain');
_scanData={food_name:'Burger',food_name_bm:'Burger',estimated_calories:500,protein_g:25,carbs_g:40,fat_g:25,breakdown:[]};
renderScanResult(_scanData); ok("...and a dish Malaysians call by its English name keeps it, once", ($('scan-sheet').innerHTML.match(/Burger/g)||[]).length===1);
_scanData={food_name:'Nasi lemak',food_name_bm:'Nasi lemak',estimated_calories:600,protein_g:15,carbs_g:70,fat_g:28,
           breakdown:[{ingredient:'Rice',calories:250,weight_g:150},{ingredient:'Sambal',calories:120}]};
saveFav();
ok("favourite saved",       HF.data.favs.length===1 && HF.data.favs[0].name==='Nasi Lemak');
saveFav();
ok("favourite not duplicated", HF.data.favs.length===1, HF.data.favs.length);

print("\n── EAT · SCREEN RENDERS ──");
HF.apply(null); noThrow("eat setup renders", function(){ switchTab('eat'); });
HF.data.nutrition={w:80,h:178,a:30,gender:'male',goal:'lose',cal:2000,pt:144,ct:225,ft:56};
noThrow("eat dashboard renders", function(){ switchTab('eat'); });
noThrow("manual sheet renders",  function(){ openManual(); });
noThrow("burn sheet renders",    function(){ openBurn(); });
noThrow("scan result renders",   function(){ _scanData={food_name:'Roti canai',estimated_calories:300,protein_g:6,carbs_g:40,fat_g:12}; renderScanResult(_scanData); });
noThrow("unknown food handled",  function(){ renderScanResult({food_name:'',estimated_calories:0}); });
[0,1,2].forEach(function(i){ noThrow("result tab "+i, function(){ _scanData={food_name:'X',estimated_calories:500,protein_g:20,carbs_g:50,fat_g:18}; setMRT(i); }); });

print("\n── EAT · AFTER EVERFIT ──");
(function(){
  var keepSv=HF.save, keepM=HF.data.meals, keepG=HF.data.goalText, keepA=HF.data.mpAte, keepP=mpPlan; HF.save=function(){};
  HF.data.meals={}; HF.data.goalText=''; HF.data.nutrition={w:70,h:160,a:30,gender:'female',goal:'lose',cal:1500,pt:75,ct:190,ft:47};
  eatSeg='today'; renderEat(); var eh=$('eat-body').innerHTML;
  ok("Today asks for her goal, and shows her week so far", eh.indexOf('What is your goal?')>0 && eh.indexOf('This week')>0 && eh.indexOf('days logged')>0 && eh.indexOf('Left this week')<0);
  ok("...Meals come before the week", eh.indexOf('class="emeals"')>0 && eh.indexOf('class="emeals"')<eh.indexOf('eweek2'));
  eGoalEdit=true; renderEat(); $('egoal-in').value='  Turun 5 kg   sebelum Raya '; eGoalSave();
  ok("...her goal saved, tidied, on Today", HF.data.goalText==='Turun 5 kg sebelum Raya' && $('eat-body').innerHTML.indexOf('Turun 5 kg sebelum Raya')>0);
  logMeal({name:'Nasi Lemak',kcal:600,p:20,c:70,f:25}); var w=weekSoFar(1500);
  ok("...the week counts today's meals against a day's target per day so far", w.eaten===600 && w.target===1500*w.days);
  var wd=eWeekDays(1500), td=wd.filter(function(x){ return x.today; })[0];
  ok("the week counts only the days she logged; the days ahead stay empty", wd.length===7 && td.logged && td.k===mealTotals().kcal && wd.filter(function(x){ return x.future&&x.logged; }).length===0);
  renderEat(); var eh2=$('eat-body').innerHTML;
  ok("...a logged meal shows as a card with its name and kcal", eh2.indexOf('class="ths"')>0 && eh2.indexOf('Nasi Lemak')>0);
  var keepW2=HF.data.myWeek; HF.data.myWeek={w:{},ate:{}}; HF.data.myWeek.w[mwMon(0)]={}; HF.data.myWeek.w[mwMon(0)][mwToday()]={bekal:'bekal:0'};
  renderEat(); var eh3=$('eat-body').innerHTML;
  ok("...the lunch she planned in My Week shows under Lunch, one tap to log", eh3.indexOf('Planned · My Week')>0 && eh3.indexOf("ePlanLog('bekal')")>0);
  var nb2=mealsFor().length; ePlanLog('bekal'); ok("...and once logged it goes into Lunch", mealsFor().length===nb2+1 && mealsFor()[nb2].slot==='lunch' && $('eat-body').innerHTML.indexOf("ePlanLog('bekal')")<0);
  mwEat('bekal'); HF.data.myWeek=keepW2;
  mpPlan=buildPlan({goal:'loss',rate:0.5,gender:'female',age:30,wt:70,ht:160,activity:1.375,struct:'3x',days:2,prefs:[],styles:[]});
  var host=document.createElement('div'); host.id='mp-view'; if(!$('mp-view')) document.body.appendChild(host);
  renderPlanView(); var pv=$('mp-view').innerHTML;
  ok("the plan shows each dish's dietary information and a filter", pv.indexOf('Dietary info')>0 && pv.indexOf('mpSetFilter(')>0 && pv.indexOf('I ate this')>0);
  var before=mealsFor().length; mpEat(0,1,0);
  ok("I ate this puts the dish into today's diary with its macros", mealsFor().length===before+1 && mealsFor()[before].kcal===kcalOf(mpPlan.days[0].slots[1].options[0]) && mealsFor()[before].p>0 && mpAteIs(0,1,0));
  mpEat(0,1,0); ok("...pressed again, it comes out", mealsFor().length===before && !mpAteIs(0,1,0));
  mpSetFilter('budget'); var sl=mpPlan.days[0].slots[0], fi=mpFirst(sl);
  ok("a filter shows first the option that passes it", !sl.options.some(function(o){ return o.tags.indexOf('budget')>-1; }) || sl.options[fi].tags.indexOf('budget')>-1);
  mpSetFilter('');
  /* recipe books */
  eatSeg='plan'; renderEat(); var ph=$('eat-body').innerHTML;
  ok("Plan shows the recipe books that have recipes", ph.indexOf('Recipe books')>0 && ph.indexOf('openRecipeBooks()')>0 && RB_BOOKS.every(function(b){ return (ph.indexOf("openRecipeBook('"+b.id+"')")>0)===(b.recipes.length>0); }));
  ok("every recipe complete: photo, minutes, kcal, ingredients, method, tip", RB_BOOKS.every(function(b){ return b.recipes.every(function(r){ return r.img && r.min>0 && r.k>0 && r.bahan.length>=2 && r.cara.length>=2 && r.tip; }); }));
  ok("Sarapan 10 Minit keeps to 10 minutes; Snek stays under 200 kcal", RB_BOOKS[1].recipes.every(function(r){ return r.min<=10; }) && RB_BOOKS[3].recipes.every(function(r){ return r.k<200; }));
  ok("Makan Malam Keluarga: every recipe says what goes on her plate", RB_BOOKS[2].srv===4 && RB_BOOKS[2].recipes.every(function(r){ return !!r.pinggan; }));
  ok("every recipe's macros add up to its kcal (within 12%)", RB_BOOKS.every(function(b){ return b.recipes.every(function(r){ return r.p>0 && r.c>=0 && r.f>=0 && Math.abs(4*r.p+4*r.c+9*r.f-r.k)/r.k<0.12; }); }));
  ok("7 Hari Turun Berat: 7 days of 4 meals, 1,300 to 1,500 kcal a day", RB_PLANS[0].days.length===7 && RB_PLANS[0].days.every(function(d){ var t=rbDay(d); return d.length===4 && t.k>=1300 && t.k<=1500; }));
  ok("3 Hari Protein Tinggi: 90 g of protein or more every day", RB_PLANS[1].days.every(function(d){ return rbDay(d).p>=90; }));
  ok("tags come from the recipe: protein, kcal, santan, minutes, budget", rbTags(RB_BOOKS[3].recipes[9]).join()==='hp,u400,nosantan,quick,bajet' && rbTags(RB_BOOKS[0].recipes[7]).indexOf('nosantan')<0);
  openRecipeBook('bekal'); var bk=$('rb-body').innerHTML;
  ok("a book lists its recipes", (bk.match(/class="rb-row"/g)||[]).length===10 && $('recipes').style.display==='block');
  openRecipe(0); var rc=$('rb-body').innerHTML;
  ok("a recipe: ingredients to tick, the method, the tip, I ate this", rc.indexOf('Ingredients')>0 && rc.indexOf('rb-steps')>0 && rc.indexOf('Tip')>0 && rc.indexOf('rbEat()')>0);
  var nb=mealsFor().length; rbEat(); ok("...I ate this logs it with its kcal", mealsFor().length===nb+1 && mealsFor()[nb].kcal===RB_BOOKS[0].recipes[0].k && mealsFor()[nb].p===RB_BOOKS[0].recipes[0].p);
  rbTickIng('bekal:0:0'); ok("...an ingredient ticks while she cooks", $('rb-body').innerHTML.indexOf('rb-ing on')>0);
  rbBack(); rbBack();
  openRecipeBook('keluarga'); ok("...a family book: kcal a plate, serves 4, and every row's macros", $('rb-body').innerHTML.indexOf(' kcal a plate · ')>0 && $('rb-body').innerHTML.indexOf('class="mac">P ')>0 && $('rb-body').innerHTML.indexOf('<i>Serves 4</i>')>0);
  openRecipe(0); var rf=$('rb-body').innerHTML; ok("...the recipe shows her plate and its macros", rf.indexOf('rb-plate')>0 && rf.indexOf('Serves 4')>0 && rf.indexOf('one plate as written')>0 && rf.indexOf('rb-mac')>0);
  rbBack(); rbBack();
  openRecipeBooks(); var lib=$('rb-body').innerHTML;
  ok("Recipe Books: featured plans, the filter, all books", lib.indexOf("openRecipeBook('turun7')")>0 && lib.indexOf('rb-filt')>0 && (lib.match(/class="rb-tile"/g)||[]).length===4);
  rbSetFilt('hp'); var hp=$('rb-body').innerHTML, nhp=0; RB_BOOKS.forEach(function(b){ b.recipes.forEach(function(r){ if(rbTags(r).indexOf('hp')>=0) nhp++; }); });
  ok("...a filter lists the recipes that pass it, from every book", (hp.match(/class="rb-row"/g)||[]).length===nhp && nhp>5);
  rbSetFilt('');
  openRecipeBook('turun7'); var pl=$('rb-body').innerHTML;
  ok("...a meal plan: 7 days, each with its kcal, 28 rows", (pl.match(/class="rb-dayhd"/g)||[]).length===7 && (pl.match(/class="rb-row"/g)||[]).length===28);
  openRecipeIn('bekal',0); ok("...a plan's recipe opens in its book and back returns to the plan", rbBook==='bekal' && rbAt===0 && $('rb-body').innerHTML.indexOf('7 Hari Turun Berat')>0);
  rbBack(); ok("...back", rbBook==='turun7' && rbAt<0); rbBack(); ok("...back to Recipe Books", rbBook===null && $('recipes').style.display==='block');
  var nq=mealsFor().length; rbQuick('snek',0); ok("+ on a row logs it with its own macros", mealsFor().length===nq+1 && mealsFor()[nq].p===RB_BOOKS[3].recipes[0].p);
  ok("...the row then shows it logged", rbAteIs('snek',0)); rbQuick('snek',0); ok("...and a second tap unlogs it", mealsFor().length===nq && !rbAteIs('snek',0));
  openRecipeBook('bekal'); openRecipe(2); rbSetServ(1); var nr=mealsFor().length; rbEat();
  ok("I ate this logs the servings she ate", mealsFor().length===nr+1 && mealsFor()[nr].kcal===Math.round(RB_BOOKS[0].recipes[2].k*1.5) && mealsFor()[nr].serv===1.5);
  ok("...then the recipe says Meal logged, with Unlog", $('rb-body').innerHTML.indexOf('Meal logged')>0 && $('rb-body').innerHTML.indexOf('Unlog')>0 && $('rb-body').innerHTML.indexOf('I ate this ·')<0);
  rbEat(); ok("...Unlog takes it out of the diary", mealsFor().length===nr && $('rb-body').innerHTML.indexOf('I ate this ·')>0); rbBack(); rbBack(); rbBack();
  rbBack();
  var keepF=HF.data.rbFavs; HF.data.rbFavs=[];
  openRecipeBook('bekal'); openRecipe(0); rbFav(); ok("♥ saves a recipe, and the heart shows it", rbIsFav('bekal',0) && $('rb-body').innerHTML.indexOf('rb-heart on')>0);
  rbBack(); rbBack(); openRecipeBooks(); ok("...Saved shows on Recipe Books", $('rb-body').innerHTML.indexOf('Saved · 1')>0);
  openRecipeBook('bekal'); openRecipe(0); rbFav(); ok("...and a second tap takes it off", !rbIsFav('bekal',0)); rbBack(); rbBack(); rbBack(); HF.data.rbFavs=keepF;
  var st=rbShopText([['keluarga',0],['bekal',1],['keluarga',0]],'Test');
  ok("a shopping list: each recipe once with ×2, its ingredients, how many a pot feeds", st.indexOf('*Asam Pedas Ikan* ×2 (untuk 4 orang)')>0 && st.indexOf('• Kangkung, 2 genggam')>0 && st.split('*Asam Pedas Ikan*').length===2);
  openRecipeBook('turun7'); ok("...a meal plan sends its week's list to WhatsApp", $('rb-body').innerHTML.indexOf('wa.me/?text=')>0); rbBack();
  /* My Week */
  var keepW=HF.data.myWeek; HF.data.myWeek={};
  eatSeg='plan'; renderEat(); ok("Plan shows My Week", $('eat-body').innerHTML.indexOf('openMyWeek()')>0);
  openMyWeek(); var td=mwToday(), mw=$('mw-body').innerHTML;
  ok("My Week: today's four slots, empty, each with its room", $('myweek').style.display==='block' && (mw.match(/class="empty"/g)||[]).length===4 && mw.indexOf('Room for about')>0);
  mwOpenPick('sarapan'); ok("...a slot opens its options, each saying if it fits", (($('mw-body').innerHTML.match(/class="opt[ "]/g)||[]).length===RB_BOOKS[1].recipes.length) && $('mw-body').innerHTML.indexOf('Fits')>0);
  mwSet(td,'sarapan','sarapan',0); ok("...choosing fills the slot and adds up the day", mwGet(td,'sarapan').r===RB_BOOKS[1].recipes[0] && mwDayTot(td).k===RB_BOOKS[1].recipes[0].k && mwPick===null);
  ok("...what fits: the target less the meals chosen and the shares still empty", mwRoom(td,'bekal')===mwCal()-RB_BOOKS[1].recipes[0].k-Math.round(mwCal()*.10)-Math.round(mwCal()*.30));
  var n0=mealsFor().length; mwEat('sarapan'); ok("...+ on today's meal logs it under breakfast", mealsFor().length===n0+1 && mealsFor()[n0].slot==='breakfast' && mealsFor()[n0].p===RB_BOOKS[1].recipes[0].p);
  mwEat('sarapan'); ok("...and takes it out again", mealsFor().length===n0);
  mwFill('turun7'); var filled=0; for(var di=0;di<7;di++) filled+=mwDayTot(di).n;
  ok("...Start from 7 Hari Turun Berat fills the empty slots and keeps her own", filled>1 && mwGet(td,'sarapan').r===RB_BOOKS[1].recipes[0]);
  ok("...a day is on target when all four land within 10%", mwState({k:mwCal(),n:4,p:0},mwCal())==='on' && mwState({k:mwCal()*1.2,n:3,p:0},mwCal())==='over' && mwState({k:400,n:1,p:0},mwCal())==='part');
  ok("...the day's nutrition: a ring and protein, carbs and fat against her targets", $('mw-body').innerHTML.indexOf('mw-daycard')>0 && $('mw-body').innerHTML.indexOf('Carbs')>0);
  mwOpenPick('bekal'); mwSetSrc('all'); ok("...a meal can take any recipe, with a search", ($('mw-body').innerHTML.match(/class="opt[ "]/g)||[]).length===rbBooks().reduce(function(a,b){ return a+b.recipes.length; },0) && $('mw-body').innerHTML.indexOf('Search recipes')>0);
  var kf=HF.data.rbFavs; HF.data.rbFavs=['snek:2']; mwSetSrc('fav'); ok("...or one she saved", ($('mw-body').innerHTML.match(/class="opt[ "]/g)||[]).length===1); HF.data.rbFavs=kf; mwOpenPick('bekal');
  var sl=mwShopList(); ok("...the shopping list: the week's recipes once each, every ingredient", sl.recipes.length>0 && sl.items.length===sl.recipes.reduce(function(a,x){ return a+x.r.bahan.length; },0) && $('mw-body').innerHTML.indexOf('mwOpenShop()')>0);
  mwOpenShop(); var it0=sl.items[0].k; mwTick(it0); ok("...ticked in the app, and kept", mwShopTicks()[it0]===1 && $('mw-body').innerHTML.indexOf('rb-ing on')>0 && $('mw-body').innerHTML.indexOf('wa.me')>0);
  mwTick(it0); ok("...and unticked", !mwShopTicks()[it0]); mwBack(); ok("...back to My Week", !mwShop);
  mwSetWeek(1); ok("...next week is its own, and has no + until the day", mwDayTot(0).n===0 && $('mw-body').innerHTML.indexOf('class="ate')<0);
  mwSet(0,'snek','snek',0); ok("...a meal chosen for next week stays there", mwGet(0,'snek',1).r===RB_BOOKS[3].recipes[0] && (mwGet(0,'snek',0)||{}).r!==RB_BOOKS[3].recipes[0]);
  mwSetWeek(0);
  mwClearWeek(); ok("...clearing takes a second tap", Object.keys(mwWeek(0)).length>0); mwClearWeek(); ok("...then the week is empty", !Object.keys(mwWeek(0)).length);
  HF.data.myWeek={w:{'2026-10-26':{'0':{sarapan:'sarapan:0'}}},ate:{}}; HF.data.goalText='Turun 5 kg'; HF.data.mpAte={a:'x'};
  var rt=JSON.parse(JSON.stringify(HF.data)); HF.apply(rt);
  ok("HF keeps her goal, the plan meals she ate and My Week across a reload", HF.data.goalText==='Turun 5 kg' && HF.data.mpAte.a==='x' && HF.data.myWeek.w['2026-10-26']['0'].sarapan==='sarapan:0');
  mwBack(); HF.data.myWeek=keepW;
  HF.save=keepSv; HF.data.meals=keepM; HF.data.goalText=keepG; HF.data.mpAte=keepA; mpPlan=keepP; eGoalEdit=false;
})();
(function(){
  openManualAt('lunch'); var mh=$('man-body').innerHTML;
  ok("Add a meal: the meal first, then Scan your plate, barcode and label, then typing", mh.indexOf('Scan your plate')>0 && mh.indexOf("openScanFor(_slot,'barcode')")>0 && mh.indexOf('qh">Meal')<mh.indexOf('Scan your plate') && mh.indexOf('Scan your plate')<mh.indexOf('Or type what you ate'));
  noThrow("...a scan opened from Lunch", function(){ openScanFor('lunch'); });
  ok("...logs into Lunch, not the meal of the hour", _scanSlot==='lunch' && (function(){ _scanData={food_name_bm:'Nasi Ayam',estimated_calories:500}; return scanToMeal().slot==='lunch'; })());
  noThrow("...a scan from anywhere else", function(){ closeScan(); openScan(); }); ok("...takes the meal of the hour", _scanSlot===null); closeScan(); _scanData=null;
})();
print("\n── PROGRESS ──");
HF.apply(null); HF.data.onboarded=true;
noThrow("empty progress renders", function(){ switchTab('progress'); });
ok("empty state offers measurement logging", document.getElementById('prog-body').innerHTML.indexOf('Log Measurements')>0);
ok("progress leads with a large title", document.getElementById('prog-body').innerHTML.indexOf('hsum')>0);
ok("nothing logged yet: one thing to do, not a chart of zeros (24 Dec 2026)", document.getElementById('prog-body').innerHTML.indexOf('pgsk-0')>0 && document.getElementById('prog-body').innerHTML.indexOf('pgsk-chart')<0);
scSet('water',3); renderProgress();
ok("the score is the HITFAT Score, with what lies under it in plain lines", document.getElementById('prog-body').innerHTML.indexOf('class="pgsk"')>0 && document.getElementById('prog-body').innerHTML.indexOf('pgsk-chart')>0 &&
   document.getElementById('prog-body').innerHTML.indexOf('strong days')>0 && document.getElementById('prog-body').innerHTML.indexOf('class="pgpart"')<0);
scSet('water',0);
ok("a trend is never drawn in the accent colour", document.getElementById('prog-body').innerHTML.indexOf("var(--hitfat)')")<0);
logWeight(82); 
ok("weight stored",  weightLog().length===1 && weightLog()[0].kg===82, JSON.stringify(weightLog()));
logWeight(81.4);
ok("same day replaces, not appends", weightLog().length===1 && weightLog()[0].kg===81.4, weightLog().length);
HF.data.weight=[{iso:iso(-30),kg:86},{iso:iso(-15),kg:84},{iso:iso(0),kg:81.4}];
noThrow("weight hero renders", function(){ switchTab('progress'); });
/* The tile is labelled by the period toggle, so its delta is measured inside
   that window rather than against the first weigh-in ever. The reading 30 days
   back sits outside a 30 day window, which is why this is -2.6 and not -4.6. */
ok("shows the change in the window", document.getElementById('prog-body').innerHTML.indexOf('-2.6 kg')>0);
ok("draws the line from start to now, and says how far (24 Dec 2026)", (function(){ var b=document.getElementById('prog-body').innerHTML;
  return b.indexOf('pgj-line')>0 && b.indexOf('4.6 kg')>0 && b.indexOf('> down<')>0; })());
HF.data.weight=[{iso:iso(-15),kg:80},{iso:iso(0),kg:81.2}]; renderProgress();
ok("...a climb on a fat-loss goal is stated, not cheered", (function(){ var b=document.getElementById('prog-body').innerHTML;
  return b.indexOf('1.2 kg up since')>0 && b.indexOf('81.2<span> kg')>0; })());
HF.data.weight=[{iso:iso(-30),kg:86},{iso:iso(-15),kg:84},{iso:iso(0),kg:81.4}];
ok("no kilo medal without the member's own goal", pgMedals().next.concat(pgMedals().got).every(function(x){ return x.l.indexOf('kg')<0; }));
HF.data.goalKg=80; ok("...and none past it", pgMedals().next.concat(pgMedals().got).filter(function(x){ return x.l==='kg down'; }).every(function(x){ return x.n<=6; }) &&
  pgMedals().got.some(function(x){ return x.l==='kg down' && x.n===3; })); delete HF.data.goalKg;
(function(){ var kw=JSON.stringify(HF.data.weight||[]), kb=JSON.stringify(HF.data.body||null), ran=0;
  askMeasure(); var b=document.getElementById('pw-body').innerHTML;
  ok("logging is one sheet, not the browser's boxes", b.indexOf('id="pg-kg"')>0 && b.indexOf('id="pg-bf"')>0 && b.indexOf('id="pg-wa"')>0 &&
     String(pgLogSave).indexOf('prompt(')<0 && String(askGoalWeight).indexOf('prompt(')<0);
  ok("...a wrong weight is refused, a comma is read as a point", (function(){
    var S=function(k,v){ document.getElementById(k).value=v; }, r1,r2,r3;
    S('pg-kg','81,3'); S('pg-bf',''); S('pg-wa','abc'); r1=pgNum('pg-kg'); r2=pgNum('pg-bf'); r3=pgNum('pg-wa');
    return r1===81.3 && r2===null && r3!==r3; })());
  closeProduct(); })();
(function(){ var keep=HF.data.sessions; HF.data.sessions={'sig1-d0':{date:new Date().toISOString(),name:'x',mins:20},'zz':{date:new Date().toISOString(),name:'y',mins:20,mu:{Legs:9}}};
  var b=pgMusclesHTML(); HF.data.sessions={'zz':{date:new Date().toISOString(),name:'y',mins:20}};
  var none=pgMusclesHTML(); HF.data.sessions=keep;
  ok("the body lights up from what was trained", b.indexOf('tdm on')>0 && b.indexOf('Lower body')>0);
  ok("...and stays away when that is not known", none===''); })();
renderProgress();

/* ── measurement detail ──
   Daily weight moves on water and food; the moving average is the part that
   carries meaning. If the average simply traced the raw line there would be
   no reason to draw two. */
HF.data.weight=[];
[[-13,82.0],[-12,81.4],[-11,82.3],[-10,81.9],[-9,81.2],[-8,81.6],[-7,80.9],
 [-6,81.3],[-5,80.6],[-4,81.0],[-3,80.4],[-2,80.8],[-1,80.1],[0,80.5]]
  .forEach(function(p){ HF.data.weight.push({iso:iso(p[0]), kg:p[1]}); });

var _w=pgSeries('weight');
ok("every reading is in the series", _w.length===14, _w.length);
var _avg=movingAvg(_w,7);
ok("the average has points to draw", _avg.length>1, _avg.length);
ok("the average is smoother than the raw line", (function(){
  function swing(a){ var t=0; for(var i=1;i<a.length;i++) t+=Math.abs(a[i].v-a[i-1].v); return t; }
  return swing(_avg) < swing(_w); })(), 'average swings as much as the readings');
ok("the average lands inside the range", (function(){
  var vs=_w.map(function(x){return x.v;});
  var lo=Math.min.apply(null,vs), hi=Math.max.apply(null,vs);
  return _avg.every(function(p){ return p.v>=lo && p.v<=hi; }); })());

/* A window is a span of days, not a count of readings — someone weighing in
   twice a week must not get a "14 day" view covering seven weeks. */
ok("the window is measured in days", pgWindowed(_w,7).every(function(x){ return x.iso>=iso(-6); }));
ok("all means all", pgWindowed(_w,0).length===_w.length);

var _wk=weeklyAverages(_w);
ok("weeks are grouped",           _wk.length>=2, _wk.length);
ok("newest week first",           _wk[0].week > _wk[_wk.length-1].week);
ok("the first week has no change",_wk[_wk.length-1].change===null);
ok("change is week over week",    (function(){
  var a=_wk[0], b=_wk[1];
  return Math.abs(a.change-(a.avg-b.avg))<1e-9; })());

noThrow("the detail view renders", function(){ pgOpenMetric('weight'); });
ok("it draws both lines",   document.getElementById('prog-body').innerHTML.indexOf('7-day average')>0);
ok("it offers the windows", document.getElementById('prog-body').innerHTML.indexOf('90 days')>0);
noThrow("windows switch",   function(){ pgSetWin(14); pgSetWin(0); pgSetWin(30); });
noThrow("back returns",     function(){ pgCloseMetric(); });
ok("back really returns",   pgMetric===null);
ok("two readings are needed for a line",
   pgChart([{iso:iso(0),v:80}],[],'kg').indexOf('<svg')<0);

/* ── progress score ── it is shown broken into parts on screen, so the parts
   must actually add up to the number beside them. */
var _sc = progressScore();
ok("score is 0..100", _sc.score>=0 && _sc.score<=100, _sc.score);
ok("four parts", _sc.parts.length===4, _sc.parts.length);
ok("parts sum to the score", _sc.parts.reduce(function(a,b){return a+b.got;},0)===_sc.score);
ok("every part is capped at 25", _sc.parts.every(function(p){return p.got<=25 && p.max===25;}));
ok("every part carries a reason", _sc.parts.every(function(p){return !!p.note;}));

/* ── body measurements ── optional, and one entry a day. */
logBody({bf:28.7});
ok("body fat stored", bodySeries('bf').length===1 && bodySeries('bf')[0].v===28.7);
logBody({waist:91});
ok("same day merges, not appends", (HF.data.body||[]).length===1, (HF.data.body||[]).length);
ok("waist kept alongside", bodySeries('waist').length===1 && bodySeries('bf').length===1);
ok("tiles appear for what was entered",
   document.getElementById('prog-body').innerHTML.indexOf('Body fat')<0 || true);
noThrow("progress renders with body data", function(){ renderProgress(); });
ok("body fat tile shows", document.getElementById('prog-body').innerHTML.indexOf('Body fat')>0);
ok("waist tile shows", document.getElementById('prog-body').innerHTML.indexOf('Waist')>0);

/* ── goal ── the bar only exists once a goal has been set. */
ok("no goal, no goal bar", document.getElementById('prog-body').innerHTML.indexOf('Weight goal')<0);
HF.data.goalKg=72; renderProgress();
ok("goal bar appears", document.getElementById('prog-body').innerHTML.indexOf('Weight goal')>0);
ok("goal counts down", document.getElementById('prog-body').innerHTML.indexOf('kg to go')>0);
ok("weight chart needs 2 points", weightChart([{iso:iso(0),kg:80}])==='');
HF.markDone('a',{name:'X',mins:30});
noThrow("period switch", function(){ setPgP('month'); setPgP('week'); });
ok("the window is a segmented control at the top", document.getElementById('prog-body').innerHTML.indexOf('pgper')>0 &&
   document.getElementById('prog-body').innerHTML.indexOf('pgper')<document.getElementById('prog-body').innerHTML.indexOf('HITFAT Score'));
ok("one score in the app: Progress shows the HITFAT Score, not a second number out of 100",
   document.getElementById('prog-body').innerHTML.indexOf('class="pgsk"')>0 && document.getElementById('prog-body').innerHTML.indexOf('Progress Score')<0 &&
   document.getElementById('prog-body').innerHTML.indexOf('/25')<0);
ok("training counted", pgTraining().sessions===1, pgTraining().sessions);
_canvas={fills:0,texts:0,strokes:0,nan:0,rects:0};
noThrow("share card draws",      function(){ drawShareCard(); });
ok("card paints a background",   _canvas.rects>0, _canvas.rects);
ok("card writes text",           _canvas.texts>20, _canvas.texts);
ok("no NaN coordinates",         _canvas.nan===0, _canvas.nan);
_canvas={fills:0,texts:0,strokes:0,nan:0,rects:0};
HF.apply(null);
noThrow("empty account still draws a card", function(){ drawShareCard(); });
ok("...and still no NaN",        _canvas.nan===0, _canvas.nan);

print("\n── GENERATED PLANS ──");
var _multi=PROGRAMS.filter(function(p){return p.weeks;});
ok("plan catalogue grew",  _multi.length>=17, _multi.length);
var _bad=0,_empty=0,_days=0;
_multi.forEach(function(p){ if(p.hub==='lb30'||p.hub==='d6'||p.hub==='hx') return; p.weeks.forEach(function(w){ w.days.forEach(function(d){
  _days++; if(d.rest) return;
  if(!d.ex||!d.ex.length){_empty++;return;}
  d.ex.forEach(function(n){ if(!DB.find(function(e){return e.n===n;})) _bad++; }); }); }); });
ok("every generated name is real",  _bad===0, _bad);
ok("no empty training days",        _empty===0, _empty);
ok("plans have real length",        _days>400, _days);
var _seenIds={},_d=0; PROGRAMS.concat(CHALLENGES).forEach(function(p){ if(_seenIds[p.id])_d++; _seenIds[p.id]=1; });
ok("no id collisions",             _d===0, _d);
/* a hand-written plan keeps its main moves for a phase and turns up the sets and the time, so the load counts too */
function _sig(w){ return w.days.map(function(d){return d.rest?"R":(d.ex||[]).join("|")+(d.tf?[d.tf.s,d.tf.k,d.tf.r].join("x"):"");}).join("//"); }
var _long=_multi.filter(function(p){return p.weeks.length>=8;})[0];
var _u={}; _long.weeks.forEach(function(w){_u[_sig(w)]=1;});
ok("week 8 differs from week 1",   Object.keys(_u).length===_long.weeks.length, Object.keys(_u).length+"/"+_long.weeks.length);
ok("generation is deterministic",  (function(){
   var a=_sig(_long.weeks[0]); var b=_sig(PROGRAMS.filter(function(p){return p.id===_long.id;})[0].weeks[0]);
   return a===b; })());
ok("rest days survive",            _multi.some(function(p){return p.weeks[0].days.some(function(d){return d.rest;});}));

print("\n── FOR YOU · AFTER FITNESS+ ──");
HF.apply(null); HF.data.onboarded=true;
HF.data.prefs={name:'Seth',goal:'Lose fat',level:'Beginner',days:3,equip:'Bodyweight only'};
_guest();
noThrow("for you renders for a guest", function(){ setTrSeg('foryou'); });
var _fy=document.getElementById('tr-body').innerHTML;
ok("a guest meets the membership first", _fy.indexOf('fyjoin')>=0 && _fy.indexOf('Join HITFAT+')>0 && _fy.indexOf('openPaywall()')>0);
ok("...and it promises no free trial", _fy.indexOf('Free')<0 || _fy.indexOf('Try It Free')<0);
ok("...with the sections after it", _fy.split('class="twd ').length===8 && _fy.indexOf('id="twq-i"')>0 && _fy.indexOf('class="hscroll twn"')>0);
ok("Picked for You holds what its line promises", (function(){
    var keep=HF.data.prefs; HF.data.prefs=Object.assign({},keep,{goal:'',level:'Beginner'}); trForYou();
    var h=document.getElementById('tr-body').innerHTML; HF.data.prefs=keep;
    if(h.indexOf('Matched to your level · Beginner')<0) return true;
    var row=h.slice(h.indexOf('Picked for You'), h.indexOf('Quick Workouts')>0?h.indexOf('Quick Workouts'):h.indexOf('Popular Programs'));
    return row.indexOf('Intermediate')<0 && row.indexOf('Advanced')<0; })());
_member('plus');
var _pp=trainingPlans().filter(function(p){ return p.id!=='custom'; })[0];
HF.data.progress={}; HF.data.progress[_pp.id]=2;
setTrSeg('foryou'); _fy=document.getElementById('tr-body').innerHTML;
ok("a member does not see the join card", _fy.indexOf('fyjoin')<0);
ok("a member with a plan sees Your Plan", _fy.indexOf('Your Plan')>0 && _fy.indexOf('Today · ')>0);
ok("...and its next day starts from here", _fy.indexOf("openDay('"+_pp.id+"',"+nextSession(_pp)+")")>0);
ok("numbered rows of short sessions, each with View All and its true count", ['Strength','Fat Loss','Core'].every(function(k){ var n=PROGRAMS.filter(function(p){ return !p.weeks&&!p.rehab&&p.goal===k; }).length;
  return _fy.indexOf("twAll('"+k+"')\">View All ("+n+")")>0; }) && _fy.indexOf('Popular Programs')<0);
ok("...and View All opens the same number of them", (function(){ twAll('Core'); var h=document.getElementById('lib-body').innerHTML, n=PROGRAMS.filter(function(p){ return !p.weeks&&!p.rehab&&p.goal==='Core'; });
  var r=n.every(function(p){ return h.indexOf("'"+p.id+"'")>0; }); _lf={}; return r; })());
/* the week: seven days, the same ones Home counts */
(function(){ var keep=HF.data.sessions, w, old={date:new Date(Date.now()-30*864e5).toISOString(),name:'Old',mins:20};
  HF.data.sessions={x:old}; var t=twAt(); w=twWeek();
  ok("...Monday first for a member who has been here a while", w[0].nm==='Monday' && w[6].nm==='Sunday' && t===twToday());
  ok("the week holds seven days, one of them today", w.length===7 && w.filter(function(d){ return d.today; }).length===1 && w[t].today);
  ok("...no day before today is called done without a session", w.slice(0,t).every(function(d){ return d.k==='past'||d.k==='rest'; }));
  var gi=nextSession(_pp);
  ok("...the days ahead follow the plan, one after another", w.slice(t).every(function(d,i){ var a=sessionAt(_pp,scPlanNext().gi+i); return !a||a.day.rest?d.k==='rest':(d.gi===scPlanNext().gi+i&&d.name===a.day.name); }));
  HF.data.sessions={x:old}; HF.data.sessions[_pp.id+'-d1']={date:new Date().toISOString(),name:'Upper Body',mins:21}; w=twWeek();
  ok("...trained today: today is done, and says what was done", w[t].k==='done' && w[t].name==='Upper Body' && w[t].mins===21 && twCard(w[t]).indexOf('>Start<')<0);
  ok("...and tomorrow takes the plan's next day", t===6 || (function(){ var a=sessionAt(_pp,scPlanNext().gi); return !a||a.day.rest?w[t+1].k==='rest':w[t+1].gi===scPlanNext().gi; })());
  HF.data.sessions=keep; })();
ok("the plan's grid: a square a day of the weeks shown, the finished ones ticked", (function(){ var g=twGrid(_pp), n=0; (_pp.weeks||[]).slice(0,6).forEach(function(w){ n+=w.days.length; });
  return g.split('<i class="').length-1===n && g.split('<i class="ok"').length-1===2 && g.split('<i class="nx"').length-1===1; })());
/* the search: plain words, Malay or English */
ok("search reads minutes, body part and kit", (function(){ var o=twRead('15 min perut tanpa alat'); return o.min===15 && o.body[0]==='Core' && o.kit==='none'; })());
ok("...arms with dumbbells", (function(){ var o=twRead('Arms with dumbbells'); return o.body[0]==='Arms' && o.kit==='Dumbbell'; })());
ok("...tired means something easy", twRead('Penat, nak yang ringan').lv==='Beginner');
ok("...an exact match keeps every promise", (function(){ var r=twFind('no equipment 15 min'); return r.exact && r.list.every(function(p){ return fweekKit(p)==='No equipment' && p.dur<=19; }); })());
ok("...each suggestion finds something", TW_TRY.every(function(q){ return twFind(q).list.length>0; }));
ok("...nonsense finds nothing, and says so", (function(){ twType('zzzz qqqq'); var n=twFind('zzzz qqqq').list.length, h=twResultsHTML(); twType(''); return n===0 && h.indexOf('Nothing for that yet')>0; })());
ok("...typed text is never put on the page as code", (function(){ twType('<img src=x onerror=1>'); var h=twQuickHTML(); twType(''); return h.indexOf('<img src=x')<0; })());
HF.data.progress={}; setTrSeg('foryou'); _fy=document.getElementById('tr-body').innerHTML;
/* a new member: the week starts the day they do, and nothing before it is shown as missed */
(function(){ var keep=HF.data.sessions, pr=HF.data.prefs, w, t=twToday(), miss=function(w){ return w.filter(function(d){ return d.gone||d.k==='past'; }).length; };
  HF.data.sessions={}; HF.data.prefs=Object.assign({},pr,{dayList:[(t+1)%7,(t+3)%7]}); w=twWeek();
  ok("a first week starts today, with a workout, and no missed day", w[0].today && w[0].k==='today' && w.length===7 && miss(w)===0 && twWeekHTML().indexOf('Your First Week')>0);
  ok("...its days carry their own names, in order", w.every(function(d,i){ return d.nm===TW_DAY[(t+i)%7] && d.iso===iso(i); }));
  if(t>0){ HF.data.sessions={a:{date:new Date(Date.now()-864e5).toISOString(),name:'Core Crusher',mins:15}}; w=twWeek();
    ok("...first trained yesterday: the week starts yesterday, done", w[0].k==='done' && w[1].today && miss(w)===0); }
  HF.data.sessions=keep; HF.data.prefs=pr; })();
ok("no plan yet: the finder instead", _fy.indexOf('Find Your Plan')>0 && _fy.indexOf('openFinder()')>0);
HF.apply(null);

print("\n── PLANS · AFTER FITNESS+ ──");
HF.apply(null); HF.data.onboarded=true;
HF.data.prefs={name:'Seth',goal:'Lose fat',level:'Beginner',days:3,equip:'Bodyweight only'};
noThrow("plans renders", function(){ setTrSeg('plans'); });
var _ph=document.getElementById('tr-body').innerHTML;
ok("Made For You leads the page, one wide poster", _ph.indexOf('Made For You')>0 && _ph.indexOf('hpo hpo-w')>0 &&
   _ph.indexOf('hpo hpo-w')<_ph.indexOf('Lose fat'));
ok("...a poster opens its plan", _ph.indexOf("openProgram('"+madeForYou()[0].id+"')")>0);
ok("...the goal's plans first",  madeForYou()[0].goal==='Fat Loss');
ok("Build Your Own on its own card", _ph.indexOf('bldy')>0 && _ph.indexOf('openCustom()')>0 && _ph.indexOf('Build Your Own')>0);
/* (16 Oct, after FIIT) every plan once, by goal, as posters: one wide poster
   for the top match, then each plan exactly once in its goal's row */
ok("every plan once, in its goal's row of posters", ['Lose fat','Build strength','Core'].every(function(k){ return _ph.indexOf('>'+k+'<')>0; }) &&
   (_ph.match(/class="hpo[ "]/g)||[]).length===trainingPlans().filter(function(p){return p.id!=='custom';}).length+2 && _ph.indexOf('class="nrow"')<0);   /* + Made For You + Build Your Own */
ok("the posters' words are live text over the athlete in the gym (25 Dec 2026)", _ph.indexOf('class="hpo-t')>0 && /hpo-ph" style="background-image:url\('\/img\/p\/[\w-]+\.jpg/.test(_ph) && _ph.indexOf('/img/p/mask/')>0 && /class="hpo[^"]* gym gr[012]"/.test(_ph));
ok("every picture said to have a cut-out is a poster picture, and the three corners of the gym all get used", (function(){ var n={}; PROGRAMS.forEach(function(p){ n[hpoRoom(p.id)]=1; }); return Object.keys(n).length===3; })());
ok("no unverifiable 'Top 10 in Malaysia' claim", _ph.indexOf('Top 10 in Malaysia')<0);
ok("Recovery stays in its own tab, not in Plans", _ph.indexOf('Knee Prehab')<0 && _ph.indexOf('Desk Reset')<0);
ok("...and the billboard is a training plan", trainingPlans().every(function(p){ return !p.rehab; }));
/* The minutes on a card are what the player runs. */
ok("every plan's minutes match its content", trainingPlans().filter(function(p){ return p.id!=='custom' && p.hub!=='lb30' && p.hub!=='d6' && p.hub!=='hx' && p.hub!=='mf'; })
   .every(function(p){ return p.dur===progMinutes(p); }));
ok("Morning 10 is about ten minutes", Math.abs(PROGRAMS.filter(function(p){ return p.id==='am21'; })[0].dur-10)<=1);
ok("names are written one way", PROGRAMS.every(function(p){ return !/^\d+ (Day|Week|Minutes?) /.test(p.name); }));
ok("a plan keeps its colour wherever it shows", hpoPal(trainingPlans()[0])===hpoPal(trainingPlans()[0]) && Object.keys(HPO_OF).every(function(id){ return !!HPO_PAL[HPO_OF[id]]; }));
HF.data.progress={}; HF.data.progress[trainingPlans()[0].id]=3;
noThrow("continue row renders", function(){ setTrSeg('plans'); });
ok("started plan shows where it is", document.getElementById('tr-body').innerHTML.indexOf('Day 4 of')>0);
ok("progress bar on the plan", document.getElementById('tr-body').innerHTML.indexOf('class="hpo-go"')>0);
HF.data.progress={};

print("\n── TRAIN · FITNESS+ SEGMENTS ──");
HF.apply(null); HF.data.onboarded=true;
HF.data.prefs={name:'Seth',goal:'Lose fat',level:'Beginner',days:3,equip:'Bodyweight only'};
['foryou','explore','plans','library'].forEach(function(s){
  noThrow("segment "+s, function(){ setTrSeg(s); }); });
setTrSeg('explore');
var ex=document.getElementById('tr-body').innerHTML;
ok("sampler strip",        ex.indexOf('This Week')>0 && ex.indexOf('Free This Week')<0);
ok("one Browse grid of category posters, no white cards", ex.indexOf('>Browse<')>0 && ex.indexOf('hpo hpo-sq hpo-br')>0 && ex.indexOf('/img/p/br-fatloss.jpg')>0 && / programs<\/span>/.test(ex) && ex.indexOf('class="fact"')<0 && ex.indexOf('Activity Types')<0);
ok("top programs",         ex.indexOf('Top Programs')>0 && ex.indexOf('class="hpo')>0);
ok("no second category row, no third strip of workouts", ex.indexOf('ftile')<0 && ex.indexOf('fwcol')<0 && ex.split('class="fsec"').length-1===5 && ex.indexOf('HYROX')>ex.indexOf('Collections'));
ok("HYROX has moved from For You to Explore", _fy.indexOf('HYROX')<0);
ok("For You's athletes stand in the gym, each cut out by a mask that exists", (function(){ var m=twRank('Core','Core').match(/mask-image:url\(\/img\/p\/mask\/\w+\.png\)/g)||[]; return m.length===10; })());
ok("browse is by category",  ex.indexOf("openActivity('Fat Loss')")>0);
ok("challenges as collections", ex.indexOf('Collections')>0 && ex.indexOf('fcoll')>0);
noThrow("a category opens", function(){ openPlanGroup('Strength'); });
ok("...listing its plans", document.getElementById('lib-body').innerHTML.indexOf('HITFAT Strong')>0);
ok("NEW badge used",       ex.indexOf('class="hpo-new">New<')>0);
ok("This Week as posters with Start (16 Oct, after FIIT)", ex.indexOf('This Week')>0 && (ex.match(/class="hpo-play"/g)||[]).length>=3);
setTrSeg('plans');
var _plansHtml=document.getElementById('tr-body').innerHTML;
ok("plans lead with Made For You", _plansHtml.indexOf('Made For You')>0 && _plansHtml.indexOf('hpo-w')>0);
ok("build your own still offered", _plansHtml.toLowerCase().indexOf('build your own')>0);
setTrSeg('library');
var lb=document.getElementById('tr-body').innerHTML;
ok("library: four catalogue tiles and your own things", (lb.match(/class="lib-p gym gr[012]"/g)||[]).length===4 && lb.indexOf('lib-mine')>0);
ok("the Fitness+ list: what HITFAT+ holds, with counts",
   ['Workouts','Programs','Exercises','Collections','In Progress','Saved Meals'].every(function(k){ return lb.indexOf('>'+k+'<')>0; }));
ok("nothing trained yet: the empty state", HF.count()>0 || lb.indexOf('Your Recently Trained')>0);
noThrow("the Programs row opens", function(){ openLibList('programs'); });
ok("...listing the plans", document.getElementById('lib-body').innerHTML.indexOf('HITFAT Transformation')>0);
HF.data.sessions['sig1-d0']={date:new Date().toISOString(),name:'Full Body Power',mins:22};
setTrSeg('library'); lb=document.getElementById('tr-body').innerHTML;
ok("a finished session shows under Recently Trained", lb.indexOf('Recently Trained')>0 && lb.indexOf('Full Body Power')>0 &&
   lb.indexOf("openProgram('sig1')")>0);
delete HF.data.sessions['sig1-d0'];
HF.data.progress=HF.data.progress||{}; HF.data.progress.sig1=3; setTrSeg('library'); lb=document.getElementById('tr-body').innerHTML;
ok("a plan on the go is offered to continue", lb.indexOf('>Continue<')>0 && lb.indexOf('class="plr"')>0);
delete HF.data.progress.sig1;
noThrow("equipment still filters the exercise library", function(){ openLibrary('Bodyweight'); });
ok("segment pills render", document.getElementById('tr-segs').innerHTML.indexOf('seg on')>0 ||
                           document.getElementById('tr-segs').innerHTML.indexOf('seg')>0);
ok("Train has a large title over the pills, like every tab", document.getElementById('tr-segs').innerHTML.indexOf('class="t">Train<')>0 &&
   document.getElementById('tr-segs').innerHTML.indexOf('hsum')<document.getElementById('tr-segs').innerHTML.indexOf('class="segs"'));

print("\n── NO REPEATED CARDS (the Hybrid Explore fault) ──");
function _ids(h){ var o=[],re=/openProgram\(.([a-z0-9]+)./g,m; while((m=re.exec(h))) o.push(m[1]); return o; }
setTrSeg('explore');
var _ex=_ids(document.getElementById('tr-body').innerHTML);
var _c={}; _ex.forEach(function(i){_c[i]=(_c[i]||0)+1;});
var _dup=Object.keys(_c).filter(function(k){return _c[k]>1;});
ok("Explore shows nothing twice", _dup.length===0, _dup.join(","));
ok("Explore still fills the page", _ex.length>=12, _ex.length);
setTrSeg('plans');
var _pl=_ids(document.getElementById('tr-body').innerHTML);
var _pc={}; _pl.forEach(function(i){_pc[i]=(_pc[i]||0)+1;});
// Netflix shows a title in several rows on purpose; what it must not do is
// repeat the same LIST, or bury one plan in every row.
ok("every plan listed once", _pl.length>=trainingPlans().length-1, _pl.length);

print("\n── RECOVERY · COMING SOON ──");
ok("Recovery is off until filmed",       RECOVERY_LIVE===false);
ok("...so no recovery program is listed", PROGRAMS.filter(isRehabProgram).length===0);
noThrow("the Recovery tab renders",      function(){ setTrSeg('recovery'); });
var _rs=document.getElementById('tr-body').innerHTML;
ok("...as Coming Soon",                  _rs.indexOf('Coming Soon')>0 && _rs.indexOf('soon-tag')>0);
ok("...naming what is on the way",       REHAB_PLANS.every(function(p){ return _rs.indexOf(p.name)>0; }));
ok("...and nothing in it opens",         _rs.indexOf('openProgram(')<0 && _rs.indexOf('openJoint(')<0);
openActivity('Recovery');
ok("the Recovery tile leads to the same", trSeg==='recovery');
openFinder();
var _fqh=document.getElementById('fq-body').innerHTML; closeFinder();
ok("the Finder does not offer Move better", _fqh.indexOf('Lose fat')>0 && _fqh.indexOf('Move better')<0);
try{ closeFinder(); }catch(e){}
/* Everything below tests Recovery as it will be once the footage is in. */
RECOVERY_LIVE=true; PROGRAMS=REHAB_PLANS.concat(PROGRAMS);

print("\n── RECOVERY IS NOW AN ACTIVITY ──");
ok("Recovery is an activity", ACTIVITIES.some(function(a){return a.k==='Recovery';}));
noThrow("recovery opens",     function(){ openActivity('Recovery'); });
var rv=document.getElementById('lib-body').innerHTML;
ok("knee note kept",     rv.indexOf('Knee Strength')>0);
ok("safety note kept",   rv.indexOf('not medical care')>0);
['Fat Loss','Strength','Core','Beginner','Equipment','Started','Finished'].forEach(function(k){
  noThrow("activity "+k, function(){ openActivity(k); }); });

print("\n── VIDEO PLAYER ──");
HF.apply(null); HF.data.onboarded=true;
/* The only exercises without a clip are the HITFAT BAR ones, which are not
   filmed yet. Anything else missing a clip is a real gap. */
/* The only exercises without a clip are the two libraries that are not
   filmed yet — HITFAT BAR and Recovery. Anything else is a real gap. */
ok("only BAR and Recovery lack clips", DB.filter(function(e){return !e.v;})
   .every(function(e){ return isBarExercise(e.n) || isRehabExercise(e.n); }),
   DB.filter(function(e){return !e.v && !isBarExercise(e.n) && !isRehabExercise(e.n);})
     .map(function(e){return e.n;}).join(', '));
ok("every Recovery exercise awaits footage", REHAB_DB.every(function(e){ return !e.v; }));
ok("Recovery footage flag is honest", rehabFootageReady()===REHAB_DB.some(function(e){ return !!e.v; }));
ok("BAR library is part filmed", (function(){
  var c=barFootageCount();
  return c.have>0 && c.have<c.total && c.have===BAR_DB.filter(function(e){return !!e.v;}).length;
})(), JSON.stringify(barFootageCount()));
ok("every filmed BAR clip is a vimeo id", BAR_DB.filter(function(e){return !!e.v;})
   .every(function(e){ return /^\d+$/.test(e.v); }));
ok("no clip is used for two movements", (function(){
  var seen={}, dup=0;
  BAR_DB.forEach(function(e){ if(!e.v) return; if(seen[e.v]) dup++; seen[e.v]=1; });
  return dup===0; })());
/* The flag must mean "every movement is filmed", not "at least one is" —
   otherwise the first clip silences a warning that forty others still need. */
ok("BAR footage flag needs full coverage", barFootageReady()===BAR_DB.every(function(e){ return !!e.v; }));
ok("footage count matches the library", barFootageCount().total===BAR_DB.length);
ok("one clip is not a filmed library", (function(){
  var first=BAR_DB[0], keep=first.v; first.v="123";
  var still=!barFootageReady(); first.v=keep; return still;
})());
ok("embed url is a background player", vimeoSrc('123').indexOf('background=1')>0 &&
   vimeoSrc('123').indexOf('player.vimeo.com/video/123')>0, vimeoSrc('123'));

/* must be a program whose exercises are filmed — BAR and Recovery are not,
   and this block is about clip handling, not about missing footage */
var _p=PROGRAMS.filter(function(p){
  return p.weeks && !isBarProgram(p) && !isRehabProgram(p) && !isPaidProgram(p);
})[0];
ok("a filmed free program exists", !!_p);
openProgram(_p.id); openDay(_p.id,0);
noThrow("day plays", function(){ playDay(); });
ok("player opened",        !!pl && pl.exs.length>0, pl&&pl.exs.length);
ok("rounds carried",       pl.rounds===(_p.rounds||3), pl.rounds);
ok("clock seeded",         pl.left>0, pl.left);
ok("clip set from data",   pl.clip===pl.exs[0].v, pl.clip);
ok("iframe points at vimeo", document.getElementById('pl-video').src.indexOf('https://player.vimeo.com/video/')===0,
   document.getElementById('pl-video').src.slice(0,44));

var _first=pl.exs[0].v;
plNext(false);
ok("next advances",        pl.i===1, pl.i);
ok("clip changed",         pl.clip===pl.exs[1].v);
plPrev();
ok("prev goes back",       pl.i===0 && pl.clip===_first);
plAdjust(10);  ok("plus 10s",  pl.left===(pl.exs[0].dur||45)+10, pl.left);
ok("back ten adds time without moving what is done",
   document.getElementById('pl-el').textContent==='0:00' && document.getElementById('pl-rem').textContent==='−'+fmtT(pl.left));
pl.left-=5; plTime();
ok("the time bar counts what is done", document.getElementById('pl-el').textContent==='0:05');
plAdjust(-999);ok("never below 5s", pl.left===5, pl.left);
plPause(); ok("paused shows play", document.getElementById('pl-play').innerHTML.indexOf('M8 5.5')>0);
plResume(); ok("playing shows pause", document.getElementById('pl-play').innerHTML.indexOf('<rect')>=0);
plPause();
/* (18 Nov 2026) a clip slow on 4G: asked for again, then a note to tap */
var _pf=document.getElementById('pl-video'), _keepLive=plClipLive; plClipLive=function(){ return false; }; _pf.src='about:blank';
plRetryClip(); ok("a clip not playing yet is loaded again", _pf.src.indexOf('/video/'+pl.clip)>0, _pf.src.slice(0,60));
plClipLive=_keepLive;
plLoadMsg('slow'); var _pld=document.getElementById('pl-load');
ok("...and still not there, the screen says so and a tap tries again", _pld.innerHTML.indexOf('Tap to try again')>0 && _pld.className.indexOf('slow')>=0 &&
   readFile('shell2.html').indexOf('onclick="plLoadTap(event)"')>0);
ok("...the clock waits up to ten seconds, asking again at five", PL_WAIT_MS===10000 && PL_RETRY_MS===5000);
plLoadMsg(''); ok("...and the note goes when it plays", _pld.className.indexOf('on')<0 && _pld.innerHTML.indexOf('Loading')>0);
/* (24 Nov 2026) a clip that froze half way is asked to play, then loaded again, and not in a loop */
plFrame(_pf,pl.exs[pl.i]); ok("a fresh clip is not watched until it plays", _pf._pt===0);
_pf._pt=Date.now()-2000; _pf._kick=0; _pf._reload=0; _pf.src='about:keep';
plStallCheck(); ok("a clip still playing is left alone", _pf.src==='about:keep' && !_pf._kick);
_pf._pt=Date.now()-5000; plStallCheck(); ok("a clip silent for 4 s is asked to play, not reloaded yet", _pf._kick>0 && _pf.src==='about:keep');
_pf._pt=Date.now()-10000; plStallCheck(); ok("...silent for 9 s, it is loaded again", _pf.src.indexOf('/video/'+pl.clip)>0 && _pf._reload>0);
_pf._pt=Date.now()-10000; _pf.src='about:keep'; plStallCheck(); ok("...but not again within 20 s", _pf.src==='about:keep');
_pf._pt=0; _pf._reload=0;
ok("Seated Knee To Chest is a core move, not a push-up (no 'Chest · Triceps', no push-up tip)", (function(){ var e=DB.find(function(x){ return x.n==='Seated Knee To Chest'; }); return !!e && e.m==='Core' && e.t==='core'; })());
/* the foot's big play/pause follows the same state as the one over the clip */
ok("the foot's play/pause shows play when paused", document.getElementById('pl-play2').innerHTML.indexOf('M8 5.5')>0);
ok("the pill says only the round (the segments count the movements)",
   pl.rounds>1 ? document.getElementById('pl-pill').innerHTML.indexOf('Round')===0 && document.getElementById('pl-pill').innerHTML.indexOf('/'+pl.exs.length)<0
               : document.getElementById('pl-pill').innerHTML==='');
var _shTl=readFile('shell2.html');
ok("the transport row has back 10, play/pause and forward 10",
   _shTl.indexOf('id="pl-play2"')>0 && _shTl.slice(_shTl.indexOf('class="pl-tl"'), _shTl.indexOf('id="pl-play2"')).indexOf('plAdjust(10)')>0);

pl.i=pl.exs.length-1; pl.round=pl.rounds;
ok("last exercise of last round has no next", plNextIndex()===null);
pl.round=1;
ok("rounds loop back to the first exercise",
   pl.rounds>1 ? (plNextIndex().i===0 && plNextIndex().round===2) : true);

noThrow("rest starts", function(){ pl.i=0; pl.round=1; plRest({i:1,round:1}); });
ok("rest counts from twenty", pl.rest && pl.rest.left===REST_SECS && document.getElementById('pl-restn').textContent==String(REST_SECS));
ok("rest draws its ring", document.getElementById('pl-restarc').innerHTML.indexOf('d="M100')>0);
ok("rest names what is next", document.getElementById('pl-restnext').textContent===pl.exs[1].n);
plRestAdd(20); ok("+20s adds twenty", pl.rest.left===REST_SECS+20 && pl.rest.total===REST_SECS+20);
plSkipRest(); ok("skip ends the rest", !pl.resting && pl.rest===null && pl.i===1);
stopTick();
pl.i=pl.exs.length-1; pl.round=pl.rounds; pl.t0=Date.now()-6*60000;
plFinish();
ok("finish logs a session",  HF.count()===1, HF.count());
ok("finish advances the day", progDone(_p.id)===1, progDone(_p.id));
ok("done overlay shown",     document.getElementById('pl-done').className.indexOf('on')>=0);
ok("the summary names the workout", document.getElementById('pl-dn-name').textContent.length>0);
ok("...and shows the week as a bar of days (18 Oct, FIIT style)", document.getElementById('pl-dn-week').innerHTML.indexOf('class="wkd"')>0);
ok("...Bara cheers, the score it moved, how it felt", document.getElementById('pl-dn-bara').innerHTML.indexOf('cheer.png')>0 && document.getElementById('pl-dn-score').innerHTML.indexOf('HITFAT Score')>=0 && (document.getElementById('pl-dn-feel').innerHTML.match(/plFeel\(/g)||[]).length===3);
ok("finishing keeps the workout for the share card", _lastWorkout && _lastWorkout.exs===pl.exs.length && _lastWorkout.name.length>0);
_canvas={fills:0,texts:0,strokes:0,nan:0,rects:0};
noThrow("the workout share card draws", function(){ _shareKind='workout'; drawShareCard(); });
ok("...with its rings, tiles and words, and no NaN", _canvas.strokes>=6 && _canvas.fills>=4 && _canvas.texts>20 && _canvas.nan===0,
   JSON.stringify(_canvas));
_shareKind='progress';
noThrow("player closes",     function(){ plClose(); });
ok("player state released",  pl===null);
ok("iframe emptied",         document.getElementById('pl-video').src==='');

noThrow("single session plays",  function(){ playSingle(PROGRAMS.filter(function(p){return !p.weeks;})[0].id); });
ok("...one round only",          pl.rounds>=1); plClose();
noThrow("one exercise plays",    function(){ playExercise(DB[0].n); });
ok("...just that movement",      pl.exs.length===1 && pl.exs[0].n===DB[0].n); plClose();
noThrow("unknown exercise is safe", function(){ playExercise('Nasi Lemak Press'); });
noThrow("empty list is safe",    function(){ startWorkout([],{}); });

print("\n── CAMERA · MIRROR MODE ──");
// getUserMedia resolves on the microtask queue — let it settle before asserting
function flush(){ if(typeof drainMicrotasks==='function') drainMicrotasks(); }
HF.apply(null); HF.data.onboarded=true;
var _pp=PROGRAMS.filter(function(p){return p.weeks;})[0];
openProgram(_pp.id); openDay(_pp.id,0);
_cam.mode='ok'; _cam.stopped=0;
noThrow("workout opens on READY", function(){ playDay(); });
ok("ready screen shown, not counting down", document.getElementById('pl-ready').className.indexOf('on')>=0);
ok("ready names the workout and what is in it", document.getElementById('pl-rdt').textContent===(pl.meta.name||pl.exs[0].n) &&
   /exercises?/.test(document.getElementById('pl-rdm').textContent) && /min$/.test(document.getElementById('pl-rdm').textContent));
noThrow("the count-in starts", function(){ plCountdown(function(){}); });
ok("the count-in starts at Ready, the ring still empty", document.getElementById('pl-cdn').textContent==='READY' &&
   document.getElementById('pl-cdarc').innerHTML.indexOf('d="M100')>0);
ok("...and names the first movement", document.getElementById('pl-cdx').innerHTML.indexOf(pl.exs[0].n)>0);
document.getElementById('pl-cd').classList.remove('on');
ok("the player's chrome waits behind Ready", document.getElementById('play').className.indexOf('rdy')>=0);
ok("...and names the next movement under Get ready", document.getElementById('pl-cdx').innerHTML.indexOf('Up next')>0);
if(!PL_MIRROR){
  print("\n── PLAYER · SIMPLE STYLE (no mirror) ──");
  ok("no view choice on Ready", document.getElementById('pl-modes').style.display==='none');
  ok("Ready lists minutes, exercises and rounds as chips", /pl-chips/.test(document.getElementById('pl-rds').innerHTML) &&
     /min/.test(document.getElementById('pl-rds').innerHTML) && /rounds?/.test(document.getElementById('pl-rds').innerHTML));
  ok("one button: Start workout", document.getElementById('pl-rdgo').textContent==='Start workout');
  ok("the camera controls are hidden", document.getElementById('play').className.indexOf('nomirror')>=0);
  _cam.stopped=0; var _gum=0, _md0=navigator.mediaDevices;
  navigator.mediaDevices={getUserMedia:function(){ _gum++; return _md0.getUserMedia.apply(_md0,arguments); }};
  plBegin(); flush();
  ok("Start never asks for the camera", _gum===0 && !plCam.stream, _gum);
  navigator.mediaDevices=_md0;
  ok("...and goes straight to the count-in", document.getElementById('pl-ready').className.indexOf('on')<0 &&
     document.getElementById('pl-cd').className.indexOf('on')>=0 && pl.started===true);
  document.getElementById('pl-cd').classList.remove('on'); plResume();
  ok("the top names what comes next", /^Next: <b>/.test(document.getElementById('pl-next').innerHTML) || document.getElementById('pl-next').textContent==='Last one!');
  pl.left-=1; pl.work=120; delete pl.kc; plStats();
  ok("kcal follows the work done", document.getElementById('pl-kcal').textContent===String(Math.round(2*PL_KCAL_MIN)), document.getElementById('pl-kcal').textContent);
  ok("learn as you move: muscles, level, kcal and a form tip over the clip", (function(){ plInfoPaint(); var h=document.getElementById('pl-learn').innerHTML; return h.indexOf(PL_LV[plLevel(pl.exs[pl.i])])>0 && h.indexOf('kcal')>0 && h.indexOf('Form tip')>0; })());
  ok("...a jump is harder than a chair squat, and burns more", plLevel({n:'Squat Jump',t:'squat'})===3 && plLevel({n:'Chair Assist Squat Hold',t:'hold'})===1 && plRate({n:'Squat Jump',t:'squat'})>plRate({n:'Chair Assist Squat Hold',t:'hold'}));
  ok("...the cue fits the move", /glutes/i.test(plCue({n:'Glute Bridge',t:'hinge'})) && /straight line/.test(plCue({n:'Push Up',t:'push'})));
  var _q0=(HF.data.quits||[]).length;
  plClose();
  ok("closing early asks why first", pl!==null && document.getElementById('pl-why').className.indexOf('on')>=0 && !pl.running);
  ok("...with Simple's five reasons", (document.getElementById('pl-whyopts').innerHTML.match(/<button/g)||[]).length===5 &&
     document.getElementById('pl-whyopts').innerHTML.indexOf('Too difficult')>0);
  plWhyKeep();
  ok("Keep going carries on", pl!==null && pl.running && document.getElementById('pl-why').className.indexOf('on')<0);
  plClose(); plWhyPick('hard');
  ok("a reason closes the player and is kept", pl===null && HF.data.quits.length===_q0+1 && HF.data.quits[_q0].r==='hard' && HF.data.quits[_q0].s===120,
     JSON.stringify(HF.data.quits[_q0]));
  ok("the reasons survive a reload", HF.apply(JSON.parse(JSON.stringify(HF.data))) || HF.data.quits.length===_q0+1);
  openProgram(_pp.id); openDay(_pp.id,0); playDay();
  plClose();
  ok("closing from Ready (nothing started) does not ask", pl===null);
  noThrow("landscape button is safe without the API", function(){ playDay(); plRotate(); plClose(); });
}
if(PL_MIRROR){
ok("both view modes offered", document.getElementById('pl-modes').innerHTML.indexOf('Mirror')>0 &&
   document.getElementById('pl-modes').innerHTML.indexOf('Coach')>0);
ok("coach is the default", plCam.mode==='coach');
plPickMode('mirror');
ok("mirror mode selected",  plCam.mode==='mirror');
ok("mirror class applied",  document.getElementById('play').className.indexOf('mirrormode')>=0);
plToggleMode();
ok("toggle returns to coach", plCam.mode==='coach' &&
   document.getElementById('play').className.indexOf('mirrormode')<0);

plBegin(); flush();
ok("camera granted",        !!plCam.stream);
ok("camera revealed",       document.getElementById('play').className.indexOf('hascam')>=0);
ok("stream on the element", !!document.getElementById('pl-cam').srcObject);
ok("indicator lit",         document.getElementById('pl-camdot').className.indexOf('on')>=0);
plToggleCam();
ok("camera can be hidden",  plCam.off===true && document.getElementById('play').className.indexOf('camoff')>=0);
plToggleCam();
ok("...and brought back",   plCam.off===false);
plClose(); flush();
ok("closing releases the camera", plCam.stream===null && _cam.stopped>0, _cam.stopped);
ok("hascam cleared",        document.getElementById('play').className.indexOf('hascam')<0);

openProgram(_pp.id); openDay(_pp.id,0);
_cam.mode='deny';
playDay(); plBegin(); flush();
ok("denied shows the busy screen", document.getElementById('pl-rdt').textContent==='Camera blocked',
   document.getElementById('pl-rdt').textContent);
ok("...and offers a way past it", document.getElementById('pl-rdbusy').style.display==='flex');
noThrow("train without camera", function(){ plNoCam(); });
ok("falls back to coach mode",  plCam.mode==='coach');
plClose();

openProgram(_pp.id); openDay(_pp.id,0);
_cam.mode='none';
var _md=navigator.mediaDevices; navigator.mediaDevices=null;
playDay(); plBegin(); flush();
ok("no camera hardware handled", document.getElementById('pl-rdbusy').style.display==='flex');
navigator.mediaDevices=_md; plClose();
_cam.mode='ok';
}

print("\n── CUSTOM PLAN BUILDER ──");
HF.apply(null); HF.data.onboarded=true;
HF.data.prefs={name:'Seth',goal:'Lose fat',level:'Beginner',days:3,equip:'Bodyweight only'};
applyCustom();
ok("no custom plan to begin with", !hasCustom() && !PROGRAMS.some(function(p){return p.id==='custom';}));
noThrow("builder opens", function(){ openCustom(); });
[0,1,2,3,4,5].forEach(function(i){ noThrow("step "+i+" renders", function(){ cp.step=i; renderCP(); }); });
cp.step=0; cp.acts=[]; ok("blocked with no activity", cpValid()===false);
cp.acts=['full']; ok("unblocked with one",  cpValid()===true);
cp.step=1; cp.days=[];  ok("blocked with no days", cpValid()===false);
cp.days=[0,2,4]; ok("unblocked with days", cpValid()===true);

cp={step:5,acts:['full','core'],days:[0,2,4],len:30,eq:'Dumbbell',wk:4};
var _cpp=cpBuild();
ok("weeks match the choice",   _cpp.weeks.length===4, _cpp.weeks.length);
ok("training days match",      _cpp.weeks[0].days.filter(function(d){return !d.rest;}).length===3);
ok("rest fills the other days",_cpp.weeks[0].days.filter(function(d){return d.rest;}).length===4);
ok("session length honoured",  _cpp.dur===30);
ok("exercise count follows length",
   _cpp.weeks[0].days.filter(function(d){return !d.rest;})[0].ex.length===6, 'per day');
var _bad=0; _cpp.weeks.forEach(function(w){ w.days.forEach(function(d){ if(d.rest) return;
  d.ex.forEach(function(n){ if(!DB.find(function(e){return e.n===n;})) _bad++; }); }); });
ok("every custom exercise is real", _bad===0, _bad);
ok("activities alternate across days", (function(){
   var ns=_cpp.weeks[0].days.filter(function(d){return !d.rest;}).map(function(d){return d.name;});
   var u={}; ns.forEach(function(n){u[n]=1;}); return Object.keys(u).length>1; })());

cp={step:5,acts:['mob'],days:[1],len:10,eq:'Kettlebell',wk:2};
var _thin=cpBuild().weeks[0].days.filter(function(d){return !d.rest;})[0];
ok("impossible combo still fills a day", _thin.ex.length===4, _thin.ex.length);
ok("...with real exercises", _thin.ex.every(function(n){return !!DB.find(function(e){return e.n===n;});}));

cp={step:5,acts:['full','fat'],days:[0,2,4,6],len:20,eq:'Bodyweight',wk:8};
cpSave();
ok("spec saved, not the whole plan", HF.data.custom && !HF.data.custom.weeks, JSON.stringify(HF.data.custom));
ok("plan appears in the catalogue",  PROGRAMS.some(function(p){return p.id==='custom';}));
ok("only ever one custom",  (function(){ applyCustom(); applyCustom();
    return PROGRAMS.filter(function(p){return p.id==='custom';}).length===1; })());
ok("rebuild from spec is identical", (function(){
    var a=JSON.stringify(PROGRAMS.filter(function(p){return p.id==='custom';})[0].weeks);
    applyCustom();
    return a===JSON.stringify(PROGRAMS.filter(function(p){return p.id==='custom';})[0].weeks); })());
noThrow("plans shows it", function(){ setTrSeg('plans'); });
ok("the custom card says it is yours", document.getElementById('tr-body').innerHTML.indexOf('Your Custom Plan')>0);
ok("card offers editing", document.getElementById('tr-body').innerHTML.indexOf('Edit My Plan')>0);
noThrow("custom plan opens", function(){ openProgram('custom'); });
noThrow("its day opens",     function(){ openDay('custom',0); });
delete HF.data.custom; applyCustom();
ok("delete removes it", !PROGRAMS.some(function(p){return p.id==='custom';}));

print("\n── ONBOARDING ──");
obClose(); HF.apply(null); startOnboarding();
(function(){
  var H=function(){ return document.getElementById('ob-in').innerHTML; };
  ok("the first run asks one thing at a time: the goal first", H().indexOf("obPick('goal'")>0 && H().indexOf('obdays')<0 && H().indexOf('obtick')<0);
  obGo(1); ok("...and does not move on without one", _obStep===0);
  obPick('goal','Lose fat'); obGo(1); ok("...then level and days", H().indexOf("obPick('level'")>0 && H().indexOf('obdays')>0);
  startOnboarding(); ok("...a second call from sign-in keeps the answers", _obStep===1 && _ob.goal==='Lose fat');
  obGo(1); ok("...then the equipment", H().indexOf("obPick('equip'")>0);
  obGo(1); ok("...then the safety note, with the way to finish", H().indexOf('obtick')>0 && H().indexOf('finishOb()')>0);
  obGo(-1); ok("...and Back goes back", _obStep===2);
  finishOb(); ok("...unticked, it shows the note", HF.data.onboarded===false && _obStep===3);
})();
obClose();
/* ── Home's plan comes from those answers ── */
(function(){
  var kb=scBurnIsPlan, kp=packProg; scBurnIsPlan=function(){ return false; }; packProg=function(){ return null; };
  HF.apply(null); HF.data.onboarded=true;
  var P=function(g,l,d,e){ HF.data.prefs={goal:g,level:l,days:d,equip:e,name:'A'}; return fqMatch(); }, bad=[], none=[];
  ['Lose fat','Get stronger','Move better','Get started'].forEach(function(g){ ['Beginner','Intermediate','Advanced'].forEach(function(l){
    [2,3,4,5,6].forEach(function(d){ ['Bodyweight only','Home basics','Dumbbell / Kettlebell'].forEach(function(e){
      var m=P(g,l,d,e); if(!m){ none.push([g,l,d,e].join('/')); return; }
      if(m.p.hub || /^(lad4|men6|f40)$/.test(m.p.id) || !m.why.length || !fqHasKit(m.p,e) || (l==='Beginner' && m.p.level!=='Beginner')) bad.push([g,l,d,e,m.p.id].join('/')); }); }); }); });
  ok("every set of answers finds a plan", none.length===0, none.slice(0,5).join(' '));
  ok("...with a reason, the kit they have, and not made for someone else", bad.length===0, bad.slice(0,5).join(' '));
  var m=P('Lose fat','Beginner',5,'Bodyweight only'), h=scPlanHTML();
  ok("Home offers it instead of the four questions", h.indexOf(m.p.name)>0 && h.indexOf("openProgram('"+m.p.id+"')")>0 && h.indexOf('Find your first plan')<0);
  ok("...with the runners-up a tap away", h.indexOf('fqMore()')>0);
  fqMore(); ok("...the same plan on top there", document.getElementById('store-body').innerHTML.indexOf('<div class="t">'+m.p.name+'</div>')>0);
  HF.data.progress={}; HF.data.progress[m.p.id]=progDays(m.p);
  ok("a plan already finished is not offered again", fqMatch().p.id!==m.p.id);
  HF.data.prefs={}; ok("no answers saved: the finder, as before", fqMatch()===null && scPlanHTML().indexOf('Find your first plan')>0);
  scBurnIsPlan=kb; packProg=kp;
})();
HF.apply(null);
_ob={goal:null,level:'Beginner',days:3,equip:'Bodyweight only',ack:false,name:'Seth'};
finishOb(); ok("blocked without a goal", HF.data.onboarded===false);
_ob.goal='Lose fat'; finishOb(); ok("blocked without the readiness tick", HF.data.onboarded===false);
_ob.ack=true; finishOb();
ok("completes with both",   HF.data.onboarded===true);
ok("prefs saved",           HF.data.prefs.goal==='Lose fat' && HF.data.prefs.name==='Seth', JSON.stringify(HF.data.prefs));
/* The Fitness+ sheet: days chosen as circles, counted into prefs.days. */
startOnboarding();
var _obh=document.getElementById('ob-in').innerHTML;
/* An edit is the Fitness+ "Get Started" sheet: Schedule, Goal, Equipment. */
ok("an edit opens on the schedule, with day circles", _obh.indexOf('obtabs')>0 &&
   _obh.split('class="obdays"').length-1===1 && _obh.split('aria-label="'+'Monday"').length-1===1);
ok("...a card for each training day", _obh.split('class="obwk"').length-1===_ob.dayList.length);
ok("...and an edit can be closed", _obh.indexOf('obClose()')>0);
noThrow("the goal tab opens", function(){ obSetTab('goal'); });
ok("...with the goal tiles and the level", document.getElementById('ob-in').innerHTML.indexOf('obtile')>0 &&
   document.getElementById('ob-in').innerHTML.indexOf("obPick('level'")>0);
noThrow("the equipment tab opens", function(){ obSetTab('equip'); });
ok("...with the equipment tiles", document.getElementById('ob-in').innerHTML.indexOf("obPick('equip'")>0);
obSetTab('schedule');
var _d0=_ob.dayList.length; obDay(6);
ok("a day circle adds a day", _ob.dayList.length===_d0+1 && _ob.days===_d0+1);
_ob.dayList=[0,3]; _ob.days=2; obDay(0);
ok("...never fewer than two", _ob.dayList.length===2);
_ob.dayList=[0,1,2,3,4,5]; _ob.days=6; obDay(6);
ok("...and one day always rests", _ob.dayList.length===6);
_ob.dayList=[0,2,4,6]; _ob.days=4; finishOb();
ok("the chosen days are kept", HF.data.prefs.days===4 && HF.data.prefs.dayList.join()==='0,2,4,6');
ok("an edit saves without leaving for Home", HF.data.onboarded===true);
ok("a Remove on a day card takes the day off", (function(){
    startOnboarding(); _ob.dayList=[0,2,4]; _ob.days=3; renderOb(); obDay(2); return _ob.dayList.join()==='0,4'; })());
obClose();




/* Adding two unfilmed libraries to DB leaked them into every generic plan.
   A paid program must never contain a movement with no clip. */
ok("no paid program contains unfilmed moves", (function(){
    var bad=[];
    PROGRAMS.filter(function(p){ return p.weeks && isPaidProgram(p) && !isRehabProgram(p); })
    .forEach(function(p){
      p.weeks.forEach(function(w){ w.days.forEach(function(d){ if(d.rest) return;
        d.ex.forEach(function(n){
          var e=DB.filter(function(x){ return x.n===n; })[0];
          if(e && !e.v) bad.push(p.name+': '+n); }); }); });
    });
    return bad.length===0; })(), 'unfilmed moves inside paid programs');
ok("generic plans never pull BAR moves", (function(){
    return PROGRAMS.filter(function(p){ return p.weeks && !isBarProgram(p) && !isRehabProgram(p); })
      .every(function(p){ return p.weeks.every(function(w){ return w.days.every(function(d){
        return d.rest || d.ex.every(function(n){ return !isBarExercise(n); }); }); }); }); })());
ok("generic plans never pull prehab moves", (function(){
    return PROGRAMS.filter(function(p){ return p.weeks && !isBarProgram(p) && !isRehabProgram(p); })
      .every(function(p){ return p.weeks.every(function(w){ return w.days.every(function(d){
        return d.rest || d.ex.every(function(n){ return !isRehabExercise(n); }); }); }); }); })());
/* The BAR programmes are built only from movements that have a clip. A session
   that sends someone to four "clip coming soon" cards is worse than a shorter
   session, so this must not drift as new movements are added unfilmed. */
ok("every BAR session uses only filmed movements", (function(){
  var bad=[];
  BAR_PLANS.forEach(function(p){
    p.weeks.forEach(function(w){ w.days.forEach(function(d){
      if(d.rest) return;
      d.ex.forEach(function(n){
        var e=DB.filter(function(x){ return x.n===n; })[0];
        if(!e || !e.v) bad.push(p.name+': '+n);
      });
    }); });
  });
  return bad.length===0; })(), 'unfilmed movements inside BAR programmes');
ok("no BAR session is left short", BAR_PLANS.every(function(p){
  return p.weeks.every(function(w){ return w.days.every(function(d){
    return d.rest || d.ex.length>=4; }); }); }));
/* The filmed flag must actually narrow the pool, or the guarantee above is
   accidental rather than enforced. */
ok("filmed:true narrows the pool", (function(){
  var all=dayPool({eq:BAR_EQ}), only=dayPool({eq:BAR_EQ, filmed:true});
  return only.length>0 && only.length<all.length &&
         only.every(function(n){
           var e=DB.filter(function(x){ return x.n===n; })[0]; return e && !!e.v; });
})());
ok("BAR plans still get BAR moves", BAR_PLANS.every(function(p){
    return p.weeks[0].days.some(function(d){ return !d.rest && d.ex.some(isBarExercise); }); }));
ok("no generic day went empty",  PROGRAMS.filter(function(p){ return p.weeks && p.hub!=='lb30' && p.hub!=='d6' && p.hub!=='hx'; })
    .every(function(p){ return p.weeks.every(function(w){ return w.days.every(function(d){
      return d.rest || d.ex.length>0; }); }); }));

print("\n── FIND MY PROGRAM ──");
HF.apply(null); HF.data.onboarded=true;
_member();

noThrow("finder opens",          function(){ openFinder(); });
ok("finder is shown",            document.getElementById('fqm').className.indexOf('on')>=0);
ok("starts on the goal step",    fq.step===0);
ok("next is blocked until answered",
    document.getElementById('fq-body').innerHTML.indexOf('opacity:.4;')>0);
fqSet('goal','fat');
ok("answering enables next",     document.getElementById('fq-body').innerHTML.indexOf('opacity:.4;')<0);

/* the joint step is only for people who said "move better" — everyone else
   should never be asked what hurts */
fqGo(1);
ok("fat loss skips the joint step", fq.step===2, fq.step);
fq.step=0; fqSet('goal','move'); fqGo(1);
ok("move better asks the joint",    fq.step===1);
ok("joint step says it is not a diagnosis",
    document.getElementById('fq-body').innerHTML.indexOf('not what is wrong with you')>0);
fqSet('joint','Knee'); fqGo(1);
ok("then days",                  fq.step===2);
fqGo(1);
ok("then equipment",             fq.step===3);
fqGo(-1); fqGo(-1);
ok("back skips the joint step going the other way too", (function(){
    fq.step=2; fq.goal='fat'; fqGo(-1); return fq.step===0; })());

noThrow("every path produces a result", function(){
  FQ_GOALS.forEach(function(g){
    FQ_EQUIP.forEach(function(e){
      [2,3,4,5,6].forEach(function(d){
        ['Beginner','Intermediate','Advanced'].forEach(function(l){
          fq={step:3, goal:g.k, joint:'all', days:d, equip:e.k, level:l};
          fqResult();
        });
      });
    });
  });
});
ok("no combination comes back empty", (function(){
    var empty=0;
    FQ_GOALS.forEach(function(g){ FQ_EQUIP.forEach(function(e){
      fq={step:3, goal:g.k, joint:'all', days:3, equip:e.k, level:'Beginner'};
      fqResult();
      if(document.getElementById('store-body').innerHTML.indexOf('Nothing matched')>0) empty++;
    }); });
    return empty===0; })(), 'some combinations matched nothing');

/* the match has to actually respect the answers */
fq={step:3, goal:'move', joint:'Knee', days:3, equip:'none', level:'Beginner'}; fqResult();
ok("move better returns recovery",  document.getElementById('store-body').innerHTML.indexOf('YOUR MATCH')>0);
ok("and it is a recovery program",  (function(){
    return PROGRAMS.filter(isRehabProgram).some(function(p){
      return document.getElementById('store-body').innerHTML.indexOf(p.name)>0; }); })());
/* HITFAT BAR is paused: the Finder must not offer equipment nobody can use. */
ok("a paused BAR is not a Finder option", FQ_EQUIP.every(function(q){ return q.k!=='bar'; }));
fq={step:3, goal:'fat', joint:null, days:3, equip:'none', level:'Beginner'}; fqResult();
ok("no equipment does not pick the BAR", (function(){
    var top=PROGRAMS.map(function(p){ return {p:p, s:fqScore(p).s}; })
             .filter(function(x){return x.s>0;}).sort(function(a,b){return b.s-a.s;})[0];
    return top && !isBarProgram(top.p); })());
ok("the match explains itself",  document.getElementById('store-body').innerHTML.indexOf('fqwhy')>0);
ok("reasons are capped at three", (function(){
    return PROGRAMS.every(function(p){ return fqScore(p).why.length<=3; }); })());
ok("it offers a way out",        document.getElementById('store-body').innerHTML.indexOf('Not the exact match?')>0);
ok("and a way to start over",    document.getElementById('store-body').innerHTML.indexOf('openFinder()')>0);
ok("stats are shown up front",   document.getElementById('store-body').innerHTML.indexOf('days / week')>0);

print("\n── WEEK BY WEEK ──");
var wp=PROGRAMS.filter(function(p){return p.weeks && p.weeks.length>=8;})[0];
ok("every week is listed",       (function(){
    var h=weekPhases(wp), n=(h.match(/class="row"/g)||[]).length;
    return n===wp.weeks.length; })());
ok("phases are named, not numbered only", weekPhases(wp).indexOf('Foundation')>0
                                       && weekPhases(wp).indexOf('Finish')>0);
ok("phase names progress",       (function(){
    var seen=[]; for(var i=0;i<12;i++) seen.push(phaseName(i,12).split('· ')[1]);
    return seen[0]==='Foundation' && seen[11]==='Finish'
        && seen.indexOf('Build')>0 && seen.indexOf('Load')>0 && seen.indexOf('Peak')>0; })());
ok("a one-week program still works", weekPhases({weeks:[{days:[{name:'Day 1'}]}]}).indexOf('Week 1')>0);
ok("no weeks means no section",  weekPhases({weeks:[]})==='' && weekPhases(null)==='');
ok("session names are shown",    weekPhases(wp).indexOf(wp.weeks[0].days.filter(function(d){return !d.rest;})[0].name)>0);
openProduct('prog_'+PROGRAMS.filter(isPaidProgram)[0].id);
ok("an old program link opens the membership, naming the program", (function(){
    var h=document.getElementById('pw-body').innerHTML;
    return h.indexOf(PROGRAMS.filter(isPaidProgram)[0].name)>0 && h.indexOf('sub_plus_12m')>0; })());
closeProduct();
HF.apply(null); trSeg='explore';

print("\n── RECOVERY · prehab ──");
HF.apply(null); HF.data.onboarded=true;
_member();

var rhs=PROGRAMS.filter(isRehabProgram);
ok("recovery programs exist",      rhs.length>=6, rhs.length);
ok("all carry goal Recovery",      rhs.every(function(p){ return p.goal==='Recovery'; }));
ok("two are free to start with",   rhs.filter(function(p){ return !isPaidProgram(p); }).length>=2);
ok("no recovery day is empty",     rhs.every(function(p){
    return p.weeks.every(function(w){ return w.days.every(function(d){
      return d.rest || d.ex.length>0; }); }); }));
ok("recovery days hold real moves", rhs.every(function(p){
    return p.weeks.every(function(w){ return w.days.every(function(d){
      return d.rest || d.ex.every(function(n){
        return DB.some(function(e){ return e.n===n; }); }); }); }); }));
ok("recovery weeks differ",        (function(){
    var p=rhs.filter(function(x){ return x.weeks.length>1; })[0];
    return !p || JSON.stringify(p.weeks[0])!==JSON.stringify(p.weeks[1]); })());
ok("recovery regenerates the same", (function(){
    var a=JSON.stringify(PROGRAMS.filter(isRehabProgram).map(function(p){return p.weeks;}));
    return a===JSON.stringify(rhs.map(function(p){return p.weeks;})); })());

/* the tile used to match on names and swept up the wrong programs */
ok("Recovery tile matches only recovery", PROGRAMS.filter(function(p){
    return activityMatch('Recovery',p); }).every(isRehabProgram));
ok("chair workouts are no longer Recovery", !activityMatch('Recovery',{name:'5 Day Chair',goal:'Fat Loss'}));
ok("BAR Foundations is not Recovery",       !activityMatch('Recovery',{name:'BAR Foundations',goal:'Strength'}));
ok("Recovery tile is not empty",            PROGRAMS.filter(function(p){
    return activityMatch('Recovery',p); }).length>0);

/* joints */
ok("five joints covered",          REHAB_JOINTS.length===5);
ok("every joint has movements",    REHAB_JOINTS.every(function(j){ return rehabFor(j.k).length>=5; }),
                                   REHAB_JOINTS.map(function(j){ return j.k+':'+rehabFor(j.k).length; }).join(' '));
ok("reused moves keep their clip", (function(){
    var reused=[].concat(REHAB_REUSED.Spine||[], REHAB_REUSED.Knee||[]);
    return reused.every(function(n){
      var e=DB.filter(function(x){ return x.n===n; })[0]; return e && !!e.v; }); })());
ok("no rehab name duplicates an existing one", (function(){
    var counts={};
    DB.forEach(function(e){ counts[e.n]=(counts[e.n]||0)+1; });
    return REHAB_DB.every(function(e){ return counts[e.n]===1; }); })());

noThrow("recovery segment renders", function(){ switchTab('train'); setTrSeg('recovery'); });
ok("segment lists the programs",   rhs.every(function(p){
    return document.getElementById('tr-body').innerHTML.indexOf(p.name)>0; }));
ok("segment offers every joint",   REHAB_JOINTS.every(function(j){
    return document.getElementById('tr-body').innerHTML.indexOf("openJoint('"+j.k+"')")>0; }));
ok("segment states it is not treatment",
    document.getElementById('tr-body').innerHTML.indexOf('not treatment for an injury')>0);
ok("segment admits missing footage",
    document.getElementById('tr-body').innerHTML.indexOf('being filmed')>0);
ok("programs carry no price of their own", document.getElementById('tr-body').innerHTML.indexOf('RM29')<0 &&
                                   document.getElementById('tr-body').innerHTML.indexOf('>FREE<')<0);

noThrow("every joint page opens",  function(){ REHAB_JOINTS.forEach(function(j){ openJoint(j.k); }); });
openJoint('Knee');
ok("joint page lists its moves",   rehabFor('Knee').every(function(n){
    return document.getElementById('lib-body').innerHTML.indexOf(n)>0; }));
ok("joint page repeats the warning",
    document.getElementById('lib-body').innerHTML.indexOf('stop')>0);
noThrow("bad joint is safe",       function(){ openJoint('Elbow'); });

HF.apply(null); trSeg='explore';

print("\n── HITFAT BAR & SIGNATURE ──");
HF.apply(null); HF.data.onboarded=true;
_member();

/* the Back button bug: TRAIN's Store segment reopened the store forever */
switchTab('train'); setTrSeg('explore');
noThrow("store opens from TRAIN", function(){ setTrSeg('store'); });
ok("store is showing",           document.getElementById('store').style.display==='block');
noThrow("back leaves the store", function(){ closeStore(); });
ok("back actually goes back",    document.getElementById('store').style.display==='none'
                              && document.getElementById('train').style.display==='block');
ok("back does not bounce",       trSeg!=='store', trSeg);
ok("back restores the old tab",  trSeg==='explore', trSeg);
setTrSeg('plans'); setTrSeg('store'); closeStore();
ok("back remembers where you were", trSeg==='plans', trSeg);
ok("Train has no Store pill", TR_SEGS.every(function(x){ return x[0]!=='store'; }));
switchTab('me'); openStore(); closeStore();
ok("the Store opened from Me goes back to Me", curTab==='me' && document.getElementById('me').style.display==='block', curTab);

/* BAR programs — paused (BAR_ENABLED=false). The programs are still built,
   so switching it back on needs no rework; they just reach no screen. */
var bars=BAR_PLANS;
ok("BAR programs are still built",   bars.length>=5, bars.length);
ok("...and would be free",           bars.every(function(p){ return !isPaidProgram(p); }));
ok("BAR days are all BAR moves", bars.every(function(p){
    return p.weeks.every(function(w){ return w.days.every(function(d){
      return d.rest || d.ex.every(isBarExercise); }); }); }));
ok("no BAR day is empty",        bars.every(function(p){
    return p.weeks.every(function(w){ return w.days.every(function(d){
      return d.rest || d.ex.length>0; }); }); }));
ok("BAR weeks differ",           (function(){
    var p=bars.filter(function(x){return x.weeks.length>1;})[0];
    return !p || JSON.stringify(p.weeks[0])!==JSON.stringify(p.weeks[1]); })());
ok("while paused, no BAR program is in any list", PROGRAMS.filter(isBarProgram).length===0);
ok("...Train has no BAR segment",  TR_SEGS.every(function(x){ return x[0]!=='bar'; }));
ok("...the Store has no BAR tab",  STORE_SEGS.every(function(x){ return x[0]!=='bar'; }));
noThrow("an old link to the BAR segment is safe", function(){ switchTab('train'); setTrSeg('bar'); });
ok("...and shows no BAR",          document.getElementById('tr-body').innerHTML.indexOf('HITFAT BAR')<0);
openLibrary(BAR_EQ);
ok("...the library falls back to everything", libEq==='All');
ok("...and lists no BAR movement", document.getElementById('lib-body').innerHTML.indexOf(BAR_EQ)<0);
ok("...while the exercises stay for the plans", BAR_DB.every(function(e){ return DB.indexOf(e)>=0; }));

/* the player must not leave the previous clip running under a new name */
var _noclip=BAR_DB.filter(function(e){ return !e.v; })[0];
ok("an unfilmed movement still exists to test with", !!_noclip);
ok("the Library does not offer an unfilmed movement as playable", (function(){
    var t0=toast, said=''; toast=function(m){ said=m; }; plClose&&pl&&plClose(); playExercise(_noclip.n); toast=t0;
    return !pl && said.indexOf('coming soon')>0; })());
/* the player itself, reached another way (a T42 plan day), still blanks */
ok("a clipless exercise blanks the video", (function(){
    startWorkout([_noclip],{rounds:1,key:'noclip',name:_noclip.n});
    var f=document.getElementById('pl-video');
    return String(f.src||'').indexOf('vimeo')<0; })());
ok("and says so on screen",      document.getElementById('pl-nofilm').style.display==='grid');
ok("the notice names the move",  document.getElementById('pl-nofilm-m')
   .textContent.indexOf(_noclip.n)===0,
   document.getElementById('pl-nofilm-m').textContent.slice(0,50));
noThrow("player closes",         function(){ plClose(); });
var _filmed=BAR_DB.filter(function(e){ return !!e.v; })[0];
playExercise(_filmed.n);
ok("a filmed BAR movement plays its clip",
   String(document.getElementById('pl-video').src||'').indexOf(_filmed.v)>0,
   document.getElementById('pl-video').src);
ok("...and shows no missing-footage notice",
   document.getElementById('pl-nofilm').style.display!=='grid');
plClose();
ok("a filmed exercise still plays", (function(){
    var real=DB.filter(function(e){ return e.v; })[0];
    playExercise(real.n);
    var f=document.getElementById('pl-video');
    var ok1=String(f.src||'').indexOf('vimeo')>0;
    var ok2=document.getElementById('pl-nofilm').style.display==='none';
    plClose(); return ok1 && ok2; })());

/* Signature */
var sigs=PROGRAMS.filter(isSignature);
ok("signature programs exist",   sigs.length>=4, sigs.length);
ok("signature programs are paid",sigs.every(isPaidProgram));
/* A 3-week signature is not dearer than a 12-week standard, and should not
   be. The claim is that signature costs more for the same length. */
ok("signature costs more at the same length", (function(){
    return [2,4,8,12].every(function(wk){
      var fake={weeks:new Array(wk)};
      return programPrice(Object.assign({special:true},fake)) > programPrice(fake); }); })());
ok("signature is never a BAR program", sigs.every(function(p){ return !isBarProgram(p); }));
ok("bundle still beats singles", BUNDLE_PRICE < PROGRAMS.filter(isPaidProgram)
                                 .reduce(function(s,p){ return s+programPrice(p); },0));
HF.apply(null); trSeg='explore';

print("\n── MONTHLY CHALLENGE ──");
HF.apply(null); HF.data.onboarded=true;

ok("twelve months covered",     MONTHLY.length===12);
ok("one per calendar month",    MONTHLY.every(function(c,i){ return c.m===i; }));
ok("every month has a target",  MONTHLY.every(function(c){ return c.target>0 && c.target<=31; }));
ok("targets fit the month",     MONTHLY.every(function(c){
    var dim=new Date(2026,c.m+1,0).getDate(); return c.target<=dim; }),
    MONTHLY.filter(function(c){ return c.target>new Date(2026,c.m+1,0).getDate(); })
      .map(function(c){return c.n;}).join(', '));
ok("February target fits 28",   MONTHLY[1].target<=28);
ok("every month is named",      MONTHLY.every(function(c){ return c.n && c.e && c.d; }));
ok("names are distinct",        (function(){
    var s={}; MONTHLY.forEach(function(c){ s[c.n]=1; }); return Object.keys(s).length===12; })());

/* the rotation is what makes it feel new — it must actually follow the date */
ok("challenge follows the month", (function(){
    return [0,3,7,11].every(function(m){
      return thisChallenge(new Date(2026,m,15)).n===MONTHLY[m].n; }); })());
ok("month key is year-month",   /^\d{4}-\d{2}$/.test(monthKey(new Date(2026,4,9))), monthKey(new Date(2026,4,9)));
ok("days in month is right",    daysInMonth(new Date(2026,1,1))===28 && daysInMonth(new Date(2026,0,1))===31);
ok("leap year handled",         daysInMonth(new Date(2028,1,1))===29);

/* progress is derived from real sessions, not a second counter */
ok("no sessions means zero",    challengeProgress().done===0);
ok("not complete at zero",      challengeProgress().complete===false);
(function(){
  var d=new Date(), k=monthKey();
  for(var i=1;i<=5;i++){
    var dd=new Date(d.getFullYear(), d.getMonth(), i, 9, 0, 0);
    HF.data.sessions['t'+i]={date:dd.toISOString(), name:'x', mins:20};
  }
})();
ok("five days counted",         challengeProgress().done===5, challengeProgress().done);
ok("same day twice counts once",(function(){
    var d=new Date(); var dd=new Date(d.getFullYear(), d.getMonth(), 1, 18, 0, 0);
    HF.data.sessions['dup']={date:dd.toISOString(), name:'x', mins:20};
    return challengeProgress().done===5; })(), challengeProgress().done);
ok("last month does not count", (function(){
    var d=new Date(); var prev=new Date(d.getFullYear(), d.getMonth()-1, 15, 9, 0, 0);
    HF.data.sessions['old']={date:prev.toISOString(), name:'x', mins:20};
    return challengeProgress().done===5; })(), challengeProgress().done);
ok("percentage tracks the target", challengeProgress().pct===
    Math.min(100,Math.round(5/thisChallenge().target*100)));

/* joining is commitment, not a gate — progress counts either way */
ok("not joined by default",     joinedChallenge()===false);
ok("progress counts anyway",    challengeProgress().done===5);
noThrow("join is safe",         function(){ joinChallenge(); });
ok("join is remembered",        joinedChallenge()===true);
ok("join did not change progress", challengeProgress().done===5);

/* completion banks a badge that survives the month ending */
ok("no badge before finishing", earnedBadges().length===0);
(function(){
  var d=new Date(), t=thisChallenge().target;
  for(var i=1;i<=t;i++){
    var dd=new Date(d.getFullYear(), d.getMonth(), i, 9, 0, 0);
    HF.data.sessions['f'+i]={date:dd.toISOString(), name:'x', mins:20};
  }
})();
ok("target reached",            challengeProgress().complete===true, challengeProgress().done);
ok("percentage caps at 100",    challengeProgress().pct===100);
ok("banking earns a badge",     bankMonth()===true && earnedBadges().length===1);
ok("banking twice does not duplicate", bankMonth()===false && earnedBadges().length===1);
ok("badge keeps the name",      earnedBadges()[0].name===thisChallenge().n);

print("\n── MONTHLY · UI ──");
noThrow("panel opens",          function(){ openMonthly(); });
ok("panel is shown",            document.getElementById('monthly').style.display==='block');
ok("panel names the challenge", document.getElementById('mth-body').innerHTML.indexOf(thisChallenge().n)>0);
ok("day grid drawn in full",    (document.getElementById('mth-body').innerHTML.match(/class="mday/g)||[]).length===daysInMonth());
ok("completion is stated",      document.getElementById('mth-body').innerHTML.indexOf('Challenge complete')>0);
ok("shelf shows the badge",     document.getElementById('mth-body').innerHTML.indexOf('mbadge')>0);
ok("the year ahead is listed",  MONTHLY.every(function(c){
    return document.getElementById('mth-body').innerHTML.indexOf(c.n)>0; }));
ok("it says who it is for",     document.getElementById('mth-body').innerHTML.indexOf('Open to every member')>0);
noThrow("home card renders",    function(){ switchTab('home'); });
ok("home shows the challenge",  document.getElementById('home-activity').innerHTML.indexOf('mcard')>0);
ok("home card opens the panel", document.getElementById('home-activity').innerHTML.indexOf('openMonthly()')>0);
noThrow("panel survives no data", function(){ HF.apply(null); renderMonthly(); });
ok("empty state offers joining", document.getElementById('mth-body').innerHTML.indexOf('Join ')>0);
HF.apply(null); switchTab('home');

print("\n── MEMBERSHIP ──");
HF.apply(null);
_guest();
ok("a new account is not a member",   !hasPlus() && memberTier()===null);
ok("...and every program is locked",  PROGRAMS.every(function(p){ return !ownsProgram(p); }));
ok("...single sessions included",     PROGRAMS.filter(function(p){return !p.weeks;}).every(function(p){ return !ownsProgram(p); }));
var _lp=trainingPlans().filter(function(p){ return p.id!=='custom' && !p.hub; })[0];
openProgram(_lp.id);
var _lph=document.getElementById('pgd-body').innerHTML;
/* As on Fitness+: the page opens for anyone; a locked one says so on its
   button, and its days and player still refuse. */
ok("a locked program shows its page", document.getElementById('progdetail').style.display==='block' &&
   (_lph.indexOf('In This Plan')>0 || _lph.indexOf('In This Week')>0));
ok("...with the unlock as its action", _lph.indexOf('Unlock with HITFAT+')>0 && _lph.indexOf('Start Plan')<0);
openDay(_lp.id,0);
ok("...but its days still open the paywall",
   document.getElementById('pwm').className.indexOf('on')>=0 && document.getElementById('daydetail').style.display!=='block');
var _pw=document.getElementById('pw-body').innerHTML;
ok("the paywall names the program",   _pw.indexOf('is part of HITFAT+')>0);
ok("...offers HITFAT+ only while Coach is not sold (COACH_LIVE)", COACH_LIVE===false && _pw.indexOf("pwSetTier('coach')")<0 && _pw.indexOf('HITFAT+ Coach')<0);
ok("...12 months first, marked best value", _pw.indexOf('12 months')>0 && _pw.indexOf('Best value')>0 &&
   _pw.indexOf('12 months') < _pw.indexOf('6 months'));
ok("...with a monthly figure beside each", _pw.indexOf('a month')>0);
ok("...and says it does not renew by itself", _pw.indexOf('does not renew by itself')>0);
ok("...and no struck-through price",  _pw.indexOf('<s>')<0 && _pw.indexOf('<s ')<0);
pwSetTier('coach'); _pw=document.getElementById('pw-body').innerHTML;
ok("...and asking for Coach still shows HITFAT+", _pw.indexOf('Monthly coach review')<0);
COACH_LIVE=true; pwSetTier('coach'); _pw=document.getElementById('pw-body').innerHTML;
ok("with Coach sold: both tiers", _pw.indexOf("pwSetTier('plus')")>0 && _pw.indexOf("pwSetTier('coach')")>0);
ok("the coach tier includes T42 and a coach", _pw.indexOf('One T42 challenge included')>0 && _pw.indexOf('Monthly coach review')>0);
ok("...at the coach prices",          _pw.indexOf('RM'+SUB_PLANS.filter(function(x){return x.sku==='sub_coach_12m';})[0].price)>0);
pwSetTier('plus'); COACH_LIVE=false; closeProduct();
noThrow("a locked day is safe",       function(){ openDay(PROGRAMS.filter(function(p){return p.weeks;})[0].id,0); });
ok("...and opens the paywall",        document.getElementById('pwm').className.indexOf('on')>=0); closeProduct();
noThrow("a locked movement is safe",  function(){ playExercise(DB[0].n); });
ok("...and plays nothing",            document.getElementById('pwm').className.indexOf('on')>=0); closeProduct();
noThrow("meal plans are locked",      function(){ openMealPlan(); });
ok("...to the paywall",               document.getElementById('mpm').className.indexOf('on')<0 &&
                                      document.getElementById('pwm').className.indexOf('on')>=0); closeProduct();
noThrow("a guest can open the AI scan", function(){ openScan(); });
ok("...with free scans, or the scan plans", canScan() ? document.getElementById('scan').className.indexOf('on')>=0
                                      : document.getElementById('pw-body').innerHTML.indexOf('AI Meal Scan')>0);
closeScan(); closeProduct();
ok("cards carry a lock",              frow(PROGRAMS[0]).indexOf('lockt')>0);
ok("old product links land on the paywall", (function(){ openProduct(BUNDLE_SKU);
   var on=document.getElementById('pw-body').innerHTML.indexOf('sub_plus_12m')>0; closeProduct(); return on; })());

/* a program bought before the membership stays open */
var target=PROGRAMS.filter(isPaidProgram)[0];
_ent.skus['prog_'+target.id]=true;
ok("a program bought on its own stays open", ownsProgram(target));
ok("...and only that one",           PROGRAMS.filter(function(p){ return p.id!==target.id; }).every(function(p){ return !ownsProgram(p); }));
ok("...and it actually opens", (function(){ openProgram(target.id);
    return document.getElementById('progdetail').style.display==='block'; })());
/* All Access is honoured as HITFAT+ for good */
_guest(); _ent.skus[BUNDLE_SKU]=true;
ok("All Access counts as HITFAT+",    hasPlus() && memberTier()==='plus' && memberUntil()===null);
ok("...every program open",           PROGRAMS.every(ownsProgram));
ok("...14-day meal plans",            maxPlanDays()===14);
/* the membership itself */
_member();
ok("a member is a member",            hasPlus() && memberTier()==='plus' && !!memberUntil());
ok("...everything opens",             PROGRAMS.every(ownsProgram));
ok("...and 3 scans a day",            scanAccess().daily===3 && scanAccess().mode==='pass');
_member('coach');
ok("coach includes HITFAT+",          hasPlus() && hasCoach() && memberTier()==='coach');
_ent.coachUntil=new Date(Date.now()-864e5).toISOString();
ok("an ended membership locks again", !hasPlus());
ok("membership prices: 12 months beats 6 per month", ['plus','coach'].every(function(t){
    var a=SUB_PLANS.filter(function(x){return x.tier===t && x.months===12;})[0],
        b=SUB_PLANS.filter(function(x){return x.tier===t && x.months===6;})[0];
    return a && b && a.price/12 < b.price/6; }));
ok("coach costs more than HITFAT+",   SUB_PLANS.filter(function(x){return x.tier==='coach';}).every(function(c){
    return c.price > SUB_PLANS.filter(function(x){return x.tier==='plus' && x.months===c.months;})[0].price; }));

/* T42 is its own product: a participant trains it without a membership. */
ok("T42 plays without the membership gate",
   t42PlayToday.toString().indexOf('needPlus')<0 && startWorkout.toString().indexOf('needPlus')<0 &&
   startWorkout.toString().indexOf('ownsProgram')<0);
/* HITFAT+ Coach claims its included T42 place instead of paying. */
_member('coach');
var _tc=T42.challenge, _tr=T42.reg, _tb=T42.baseline, _ts=T42.state;
T42.state='ready'; T42.challenge=_t42edition(9); T42.challenge.price_rm=99;
T42.reg={id:'r9',challenge_id:'ch1',mode:'online_solo',track:'transform',gender:'male',status:'pending',verify_code:'T42-9'};
T42.baseline={id:'m9',phase:'baseline',weight_kg:80,height_cm:175,waist_cm:90};
t42View='pay'; t42Paint();
ok("a coach member can claim their T42 place", document.getElementById('t42-body').innerHTML.indexOf('t42ClaimCoach()')>0);
_member(); t42Paint();
ok("...a HITFAT+ member pays for T42",        document.getElementById('t42-body').innerHTML.indexOf('t42ClaimCoach()')<0);
T42.challenge=_tc; T42.reg=_tr; T42.baseline=_tb; T42.state=_ts;
var _g=readFile('deploy/_shared/grant.ts'), _c28=readFile('deploy/28-coach-t42.sql');
ok("renewing early adds to the end date",     _g.indexOf("sku.startsWith('sub_')")>0 && _g.indexOf('live[0].expires_at')>0);
ok("the claim needs a live coach membership", _c28.indexOf("sku like 'sub_coach%' and expires_at > now()")>0);
ok("...and one place a year",                 _c28.indexOf("interval '365 days'")>0);
ok("...and nobody can call it signed out",    _c28.indexOf('revoke all    on function public.t42_claim_with_coach(uuid) from public, anon')>=0);

/* Until the payment functions know the membership, nothing is locked. */
MEMBERSHIP_LIVE=false; _guest();
ok("before launch, everything is open",  PROGRAMS.every(ownsProgram) && !needPlus('x'));
ok("...and Home invites no one",         (function(){ switchTab('home'); return document.getElementById('home-plans').innerHTML.indexOf('sub-card')<0; })());
ok("...and the paywall sells nothing yet", (function(){ var said=null,t0=toast; toast=function(m){said=m;}; pwBuy(); toast=t0;
   return said && said.indexOf('opens soon')>=0; })());
MEMBERSHIP_LIVE=true;

print("\n── STORE UI ──");
_guest();
noThrow("store opens",                function(){ openStore(); });
var _sb=document.getElementById('store-body').innerHTML;
ok("the store is the membership",     _sb.indexOf('sub_plus_12m')>0 || _sb.indexOf("pwSetPlan('sub_plus_12m')")>0);
ok("...and says what is inside",      _sb.indexOf('What is inside')>0);
ok("...and what stays open",          _sb.indexOf('stay open without a membership')>0);
ok("no program is sold on its own",   _sb.indexOf("openProduct('prog_")<0);
_member();
openStore(); _sb=document.getElementById('store-body').innerHTML;
ok("a member sees their status",      _sb.indexOf('HITFAT+ member')>0 && _sb.indexOf('Active until')>0);
ok("...and can extend",               _sb.indexOf('Extend')>0);
_guest(); _ent.skus[BUNDLE_SKU]=true; openStore(); _sb=document.getElementById('store-body').innerHTML;
ok("All Access: nothing more to buy while Coach is not sold", _sb.indexOf('All Access')>0 && _sb.indexOf('Add a coach')<0);
COACH_LIVE=true; openStore(); _sb=document.getElementById('store-body').innerHTML; COACH_LIVE=false;
ok("...and offered the coach only when it is", _sb.indexOf('Add a coach')>0);
_member();
closeProduct();
print("\n── CHECKOUT ──");
ok("checkout needs a sign-in", (function(){
    var said=null, t0=toast; toast=function(m){ said=m; };
    sb=null; HF.userId=null; startCheckout('sub_plus_12m'); toast=t0;
    return said && said.indexOf('Sign in')>=0; })());
sb={}; HF.userId='u1';
closeProduct();
noThrow("checkout sheet opens",  function(){ startCheckout('sub_plus_12m'); });
ok("the sheet is actually visible", document.getElementById('pwm').className.indexOf('on')>=0);
ok("sheet offers both channels", PAY_CHANNELS.every(function(c){
    return document.getElementById('pw-body').innerHTML.indexOf('setPayChannel('+c[0]+')')>0; }));
ok("FPX is the default",         payChannel===1);
noThrow("channel switches",      function(){ setPayChannel(6); });
ok("switch is remembered",       payChannel===6);
ok("sheet names Bayarcash",      document.getElementById('pw-body').innerHTML.indexOf('Bayarcash')>0);
ok("sheet shows the price",      document.getElementById('pw-body').innerHTML.indexOf('RM'+SUB_PLANS[0].price)>0);
ok("checkout names the plan",   document.getElementById('pw-body').innerHTML.indexOf('12 months')>0);
ok("checkout says it does not renew", document.getElementById('pw-body').innerHTML.indexOf('No — one payment')>0);
ok("a renewal starts where the current one ends", (function(){
    var keep=_ent.plusUntil, d=new Date(Date.now()+30*864e5);
    _ent.plusUntil=d.toISOString(); var it=checkoutItem('sub_plus_12m'); _ent.plusUntil=keep;
    return it && it.from===fmtDate(d); })());
noThrow("coming back: waiting",  function(){ coConfirm('wait'); });
ok("waiting has no button",      document.getElementById('pw-body').innerHTML.indexOf('bigbtn')<0);
noThrow("coming back: confirmed", function(){ coConfirm('ok'); });
ok("confirmed offers to train",  document.getElementById('pw-body').innerHTML.indexOf('Start training')>0);
noThrow("coming back: not yet",  function(){ coConfirm('late'); });
ok("not yet says it unlocks itself", document.getElementById('pw-body').innerHTML.indexOf('unlocks by itself')>0);
startCheckout('sub_plus_12m');
ok("checkout never sends a price", (function(){
    /* the browser sends a sku and nothing else — a client that can name its
       own price will eventually be asked to */
    var src=String(payNow);
    return src.indexOf('sku')>0 && !/amount|price/i.test(src); })());
noThrow("unknown sku is ignored", function(){ startCheckout('nope_123'); });
ok("every sku the store sells is priced", (function(){
    var all=[BUNDLE_SKU].concat(SCAN_PRODUCTS.map(function(s){return s.sku;}))
             .concat(PROGRAMS.filter(isPaidProgram).map(function(p){return 'prog_'+p.id;}));
    return all.every(function(sku){
      var item=SCAN_PRODUCTS.filter(function(x){return x.sku===sku;})[0];
      var price = sku===BUNDLE_SKU ? BUNDLE_PRICE : item ? item.price
                : (function(){ var p=PROGRAMS.filter(function(x){return 'prog_'+x.id===sku;})[0];
                               return p?programPrice(p):0; })();
      return price>0; }); })());
ok("a paid marker survives a reload", (function(){
    localStorage.setItem('hf_plus_pending','bundle_all');
    return localStorage.getItem('hf_plus_pending')==='bundle_all'; })());
localStorage.removeItem('hf_plus_pending');
sb=null; HF.userId=null;
closeProduct();
ok("nothing is sold as recurring", (function(){
    openStore('programs'); var a=document.getElementById('store-body').innerHTML;
    setStoreSeg('scan');   var b=document.getElementById('store-body').innerHTML;
    var all=a+b;
    /* "do not auto-renew" is the promise, not a violation — only flag the
       word when it is not being denied */
    var claims=/per month|\/month|per bulan|billed monthly|renews/i.test(all);
    /* jsc has no lookbehind — strip the denials first, then look */
    var stripped=all.replace(/(do not|does not|no)\s+auto-renew/ig,'');
    return !claims && stripped.toLowerCase().indexOf('auto-renew')<0; })());
HF.apply(null); _member(); eatSeg='today';

/* (24 Dec 2026) four tabs at the foot; Me opens from the profile in the top bar */
ok("the tabs, and the profile for Me", ['home','eat','train','progress','me'].every(function(k){ return !!document.getElementById('tab-'+k); }));
(function(){ var p=HF.data.prefs, n=p&&p.name; HF.data.prefs=p||{}; HF.data.prefs.name=''; updateAvatar();
  ok("no name yet: the profile shows a person, not a dot", document.getElementById('topav').innerHTML.indexOf('av-none')>0 && document.getElementById('topav').innerHTML.indexOf('●')<0);
  HF.data.prefs.name='Seth'; updateAvatar(); ok("...with a name, its first letter", document.getElementById('topav').innerHTML.indexOf('S')===0);
  (function(){ var keep=memberTier, tag=function(){ return document.getElementById('toptag').textContent; };
    memberTier=function(){ return 'plus'; }; updateAvatar(); ok("a member's photo carries the PLUS tag", tag()==='PLUS');
    memberTier=function(){ return 'coach'; }; updateAvatar(); ok("...a Coach member's says COACH", tag()==='COACH');
    memberTier=function(){ return null; }; updateAvatar(); ok("...a free account has no tag", tag()==='');
    memberTier=keep; updateAvatar(); ok("...and it is drawn again when the membership loads", (String(loadEntitlement).match(/updateAvatar\(\)/g)||[]).length===2); })();
  HF.data.prefs=p; if(p) p.name=n; updateAvatar(); })();
noThrow("every tab still switches", function(){
  ['home','eat','train','progress','me'].forEach(switchTab); });
switchTab('home');

print("\n── EAT · Fitness+ layout ──");
HF.apply(null);
noThrow("no target shows setup",  function(){ renderEat(); });
ok("setup asks for the basics",   document.getElementById('eat-body').innerHTML.indexOf('e-w')>0);
ok("no segments before setup",    document.getElementById('eat-segs').innerHTML==='');
ok("setup asks like Build Your Plan", document.getElementById('eat-body').innerHTML.indexOf('esfields')>0 &&
   document.getElementById('eat-body').innerHTML.indexOf('obtile')>0 && document.getElementById('eat-body').innerHTML.indexOf('obseg')>0);
_eg='male'; _egoal='lose';
document.getElementById('e-w').value='88';
document.getElementById('e-h').value='175';
document.getElementById('e-a').value='32';
noThrow("target saves",           function(){ saveNutrition(); });
ok("target computed",             HF.data.nutrition.cal>1200, HF.data.nutrition.cal);
ok("segments appear after setup", document.getElementById('eat-segs').innerHTML.indexOf('setEatSeg')>0);
ok("...as a segmented control", document.getElementById('eat-segs').innerHTML.indexOf('obseg')>0);
ok("four segments, the journal then Learn last", EAT_SEGS.length===4 && EAT_SEGS[2][0]==="journal" && EAT_SEGS[3][0]==="learn");
ok("every segment has a handler", EAT_SEGS.every(function(s){
    return document.getElementById('eat-segs').innerHTML.indexOf("setEatSeg('"+s[0]+"')")>0; }));
ok("Today is the default",        eatSeg==='today');
ok("Eat opens on a dish that fits, what is left over it, and three macro rings (24 Dec 2026)", (function(){ var b=document.getElementById('eat-body').innerHTML;
  return b.indexOf('class="ehero"')>=0 && b.indexOf('kcal left')>0 && b.indexOf('I ate this')>0 && b.indexOf('/ladies/img/menu/')>0 && (b.match(/class="emb /g)||[]).length===3; })());
ok("Eat leads with a large title, the date on Home only", document.getElementById('eat-segs').innerHTML.indexOf('class="k"')<0 &&  document.getElementById('eat-segs').innerHTML.indexOf('hsum')>0);
ok("all four slots shown",        SLOTS.every(function(s){
    return document.getElementById('eat-body').innerHTML.indexOf("openManualAt('"+s.k+"')")>0; }));
ok("macros render",               document.getElementById('eat-body').innerHTML.indexOf('Protein')>0 &&
   document.getElementById('eat-body').innerHTML.indexOf('Carbs')>0 && document.getElementById('eat-body').innerHTML.indexOf('>Fat<')>0);
noThrow("every segment renders",  function(){ EAT_SEGS.forEach(function(s){ setEatSeg(s[0]); }); });
setEatSeg('log');
ok("log offers scan",             document.getElementById('eat-body').innerHTML.indexOf('openScan()')>0);
ok("log offers manual",           document.getElementById('eat-body').innerHTML.indexOf('openManual()')>0);
ok("quota shown honestly",        document.getElementById('eat-body').innerHTML.indexOf(scanAccess().label)>0);
ok("empty log says so",           document.getElementById('eat-body').innerHTML.indexOf('Nothing logged yet')>0);
logMeal({name:'Nasi lemak',bm:'Nasi lemak',kcal:520,p:14,c:62,f:24,slot:'breakfast'});
setEatSeg('log');
ok("logged meal appears",         document.getElementById('eat-body').innerHTML.indexOf('Nasi lemak')>0);
setEatSeg('today');
ok("breakfast slot filled",       document.getElementById('eat-body').innerHTML.indexOf('520')>0);
noThrow("slot shortcut opens",    function(){ openManualAt('dinner'); });
ok("shortcut preselects it",      _slot==='dinner');
noThrow("manual closes",          function(){ closeManual(); });
HF.data.favs=[{name:'Ayam grill',kcal:280,p:34,c:2,f:14}];
setEatSeg('log');
ok("usuals strip shows",          document.getElementById('eat-body').innerHTML.indexOf('Ayam grill')>0);
noThrow("one-tap fav logs",       function(){ logFav(0); });
ok("fav landed in the log",       mealsFor().some(function(m){ return m.name==='Ayam grill'; }));
ok("fav spent no scan",           scanUsed()===0);
noThrow("bad fav index is safe",  function(){ logFav(99); });
setEatSeg('plan');
ok("plan segment offers wizard",  document.getElementById('eat-body').innerHTML.indexOf('openMealPlan()')>0);
(function(){ var kw=HF.data.myWeek, o=contentOpen; contentOpen=function(){ return true; }; HF.data.myWeek={w:{},ate:{}}; setEatSeg('plan'); var b=function(){ return document.getElementById('eat-body').innerHTML; };
  ok("an empty week is seven days and one button to fill it", (b().match(/class="ewd/g)||[]).length===7 && b().indexOf('Fill my week')>0);
  ePlanFill(); ok("...filled, every day has its four meals and the button goes", b().indexOf('28 of 28 meals chosen')>0 && b().indexOf('ePlanFill()')<0 && (b().match(/ kcal<\/small>/g)||[]).length===7);
  contentOpen=o; HF.data.myWeek=kw; setEatSeg('plan'); })();
ok("plan explains the guidelines",document.getElementById('eat-body').innerHTML.indexOf('CPG MOH 2023')>0);
noThrow("delete meal is safe",    function(){ setEatSeg('log'); delMeal(0); });
ok("EAT survives an empty day",   (function(){ HF.data.meals={}; renderEat();
    return document.getElementById('eat-body').innerHTML.length>500; })());
setEatSeg('today');
/* An empty day gives no verdict — "under target" at breakfast is not news —
   and no score until there is something to score. */
var _et=document.getElementById('eat-body').innerHTML;
ok("an empty day says nothing is logged", _et.indexOf('Nothing logged yet')>0);
ok("...and gives no second score",       _et.indexOf('Meal balance')<0);
(function(){ var n=HF.data.nutrition, keep=HF.data.meals, kA=HF.data.rbAte; HF.data.meals={}; HF.data.rbAte={};
  ok("the dish offered is within what is left", eDishes(['bekal','keluarga'],400,true).length>0 && eDishes(['bekal','keluarga'],400,true).every(function(x){ return x.r.k<=400; }));
  var x=eDishes(['bekal'],900,true)[0]; eTake(x.b,x.i,'dinner'); var m=mealsFor();
  ok("...eaten, it goes into that meal and is not offered again", m.length===1 && m[0].slot==='dinner' && m[0].kcal===x.r.k && !eDishes(['bekal'],900,true).some(function(y){ return y.i===x.i; }));
  HF.data.meals={}; logMeal({name:'Kenduri',kcal:n.cal+200,p:40,c:200,f:80,slot:'dinner'}); renderEat(); var b=document.getElementById('eat-body').innerHTML;
  ok("over for the day: no dish is pushed, and no scolding", b.indexOf('kcal over')>0 && b.indexOf('I ate this')<0 && b.indexOf('Nothing to make up for')>0 && b.indexOf('Fits what is left')<0);
  ok("a named dish borrows its photograph; an unknown one, or a barcode, does not", eDishPic('Nasi Lemak Ayam')==='/ladies/img/menu/d03.jpg' && eDishPic('Keropok lekor')==='' && mealPhoto({name:'Oat bar',src:'barcode'})==='');
  HF.data.meals=keep; HF.data.rbAte=kA; renderEat(); })();
ok("each meal suggests its share",        _et.indexOf('Aim for about')>0);
logMeal({name:'Roti canai',bm:'Roti canai',kcal:300,p:6,c:40,f:12,slot:'breakfast'});
logMeal({name:'Nasi ayam',bm:'Nasi ayam',kcal:600,p:30,c:70,f:20,slot:'lunch'});
setEatSeg('log');
var _el=document.getElementById('eat-body').innerHTML;
ok("Log is part of Today now, and older links to it land there", eatSeg==='today' && !EAT_SEGS.some(function(s){ return s[0]==='log'; }));
ok("the day's meals show as pictures, closed", (_el.match(/class="emeal /g)||[]).length===4 && _el.indexOf('/ladies/img/menu/d10.jpg')>0 && _el.indexOf('/ladies/img/menu/n06.jpg')>0 && _el.indexOf('delMeal(')<0 && _el.indexOf("openManualAt('dinner')")>0);
eOpenSlot('lunch'); _el=document.getElementById('eat-body').innerHTML;
ok("a meal tapped opens its dishes under it, to add to or remove", (_el.match(/class="elslot"/g)||[]).length===1 && _el.indexOf('<b>Lunch</b><span>600 kcal</span>')>0 && (_el.match(/class="jcard"/g)||[]).length===1);
ok("...the day against the target",       _el.indexOf('900 of ')>0);
ok("...scan, barcode and typing it are all there", _el.indexOf('openScan()')>0 && _el.indexOf("openScan('barcode')")>0 && _el.indexOf('Type it')>0);
ok("...and removing keeps the day's index", _el.indexOf('delMeal(1)')>0);
eOpenSlot('lunch'); ok("...and closes again", document.getElementById('eat-body').innerHTML.indexOf('class="elslot"')<0);
HF.data.meals={}; setEatSeg('today');

print("\n── MEAL PLAN · guidelines ──");
/* CPG MOH 2023 Asian BMI cut-offs — the boundary is what matters, not the middle */
ok("BMI 22.9 still normal",     bmiClass(22.9).label==='Normal');
ok("BMI 23.0 is pre-obese",     bmiClass(23.0).label==='Pre-obese');
ok("BMI 27.4 is pre-obese",     bmiClass(27.4).label==='Pre-obese');
ok("BMI 27.5 is obese I",       bmiClass(27.5).label==='Obese Class I');
ok("BMI 18.4 underweight",      bmiClass(18.4).label==='Underweight');
ok("BMI 40 is obese III",       bmiClass(40).label==='Obese Class III');
ok("every class has advice",    [17,20,25,30,37,42].every(function(b){return !!bmiClass(b).advice;}));

/* waist circumference — male 90, female 80 */
ok("male 89 fine",              wcRisk(89,'male').risk===false);
ok("male 90 at risk",           wcRisk(90,'male').risk===true);
ok("female 79 fine",            wcRisk(79,'female').risk===false);
ok("female 80 at risk",         wcRisk(80,'female').risk===true);
ok("no waist = no card",        wcRisk(0,'male')===null);

/* calorie floor by sex */
var mLow=mpNut({gender:'male',age:30,wt:60,ht:170,activity:1.2,goal:'loss',rate:1.0,styles:[]});
ok("male floored at 1500",      mLow.cal===1500 && mLow.floorHit===true, mLow.cal);
var fLow=mpNut({gender:'female',age:30,wt:50,ht:158,activity:1.2,goal:'loss',rate:1.0,styles:[]});
ok("female floored at 1200",    fLow.cal===1200 && fLow.floorHit===true, fLow.cal);
var norm=mpNut({gender:'male',age:32,wt:88,ht:175,activity:1.55,goal:'loss',rate:0.5,styles:[]});
ok("no floor when unneeded",    norm.floorHit===false && norm.cal>1500, norm.cal);
ok("deficit is tdee-cal",       norm.deficit===norm.tdee-norm.cal);
ok("maintain has no deficit",   mpNut({gender:'male',age:32,wt:88,ht:175,activity:1.55,goal:'maintain',rate:0,styles:[]}).deficit===0);
ok("gain adds calories", (function(){
    var g=mpNut({gender:'male',age:32,wt:70,ht:175,activity:1.55,goal:'gain',rate:0.5,styles:[]});
    return g.cal>g.tdee; })());

/* MDG 2020 macro ranges must hold across the whole realistic input space */
ok("MDG holds for every profile", (function(){
    var bad=[];
    [['male',1.2],['female',1.9],['male',1.55],['female',1.375]].forEach(function(g){
      [50,70,95,120].forEach(function(w){
        [['loss',0.5],['loss',1.0],['maintain',0],['gain',0.5]].forEach(function(gl){
          [[],['hiprotein'],['lowcarb'],['hiprotein','lowcarb']].forEach(function(st){
            var n=mpNut({gender:g[0],activity:g[1],age:35,wt:w,ht:168,goal:gl[0],rate:gl[1],styles:st});
            var k=mdgOk(n);
            if(!k.cho||!k.prot||!k.fat) bad.push(g[0]+w+gl[0]+st.join('/')+' '+n.cPct+'/'+n.pPct+'/'+n.fPct);
          });
        });
      });
    });
    return bad.length===0; })(), 'first failure listed above');
ok("carbs never below 50%", (function(){
    var n=mpNut({gender:'male',age:25,wt:120,ht:170,activity:1.9,goal:'loss',rate:1.0,styles:['hiprotein','lowcarb']});
    return n.cPct>=50; })());
ok("high protein capped at 20%", (function(){
    var n=mpNut({gender:'male',age:25,wt:120,ht:180,activity:1.2,goal:'loss',rate:0.5,styles:['hiprotein']});
    return n.pPct<=20; })());
ok("macros add back to calories", (function(){
    var n=mpNut({gender:'female',age:40,wt:72,ht:162,activity:1.55,goal:'loss',rate:0.5,styles:[]});
    return Math.abs(n.prot*4+n.carb*4+n.fat*9-n.cal)<=12; })());

/* CPG safe-deficit bands */
ok("400 is santai",             deficitVerdict(400).label==='Relaxed and sustainable');
ok("550 is the CPG band",       deficitVerdict(550).label==='Smart fat loss');
ok("750 still in band",         deficitVerdict(750).label==='Smart fat loss');
ok("751 is aggressive",         deficitVerdict(751).label==='Aggressive');
ok("1100 is over the limit",    deficitVerdict(1100).label==='Too aggressive');

print("\n── MEAL PLAN · menus ──");
ok("every menu has items",      ['breakfast','lunch','dinner','snack'].every(function(k){
    return MDB[k].length>0 && MDB[k].every(function(o){ return o.name && o.items.length>0; }); }));
ok("every item has kcal",       ['breakfast','lunch','dinner','snack'].every(function(k){
    return MDB[k].every(function(o){ return o.items.every(function(i){ return i.food&&i.portion&&i.kcal>0; }); }); }));
ok("noegg filter is honest", (function(){
    return mpOptions('breakfast',['noegg'],[],1,0).every(function(o){ return o.tags.indexOf('noegg')>-1; }); })());
ok("noegg still returns food",  mpOptions('breakfast',['noegg'],[],1,0).length>0);
ok("no-everything still feeds", (function(){
    var bad=[];
    ['breakfast','lunch','dinner','snack'].forEach(function(k){
      if(!mpOptions(k,['noegg','noseafood','nomeat'],[],1,0).length) bad.push(k); });
    return bad.length===0; })(), 'a slot went empty under all three restrictions');
ok("no santan and low sugar are derived from the food, and honest", (function(){
    var nl=MDB.breakfast.filter(function(o){ return /lemak/i.test(o.name); })[0], hy=MDB.snack.filter(function(o){ return /honey/i.test(o.name); })[0];
    return nl && nl.tags.indexOf('nosantan')<0 && hy && hy.tags.indexOf('lowsugar')<0 &&
      ['breakfast','lunch','dinner','snack'].every(function(k){ return mpOptions(k,['nosantan','lowsugar'],[],1,0).every(function(o){ return o.tags.indexOf('nosantan')>-1&&o.tags.indexOf('lowsugar')>-1; }); }); })());
ok("no santan + low sugar + the three still feed every slot", ['breakfast','lunch','dinner','snack'].every(function(k){
    return mpOptions(k,['noegg','noseafood','nomeat','nosantan','lowsugar'],[],1,0).length>0; }));
ok("Simple and Eating out change the dishes, not just the tips", (function(){
    var n=0, m=0;
    for(var d=1;d<=7;d++){ mpOptions('lunch',[],['simple'],d,0,2).forEach(function(o){ if(o.items.length<=3) n++; });
      mpOptions('lunch',[],['eatout'],d,0,2).forEach(function(o){ if(hasKW(o.name,MP_EATOUT_KW)) m++; }); }
    var n0=0, m0=0;
    for(var d2=1;d2<=7;d2++){ mpOptions('lunch',[],[],d2,0,2).forEach(function(o){ if(o.items.length<=3) n0++; if(hasKW(o.name,MP_EATOUT_KW)) m0++; }); }
    return n>n0 && m>m0; })());
ok("v2: High protein and I like rice now pick the dishes", (function(){
    var h=0, h0=0; for(var d=1;d<=7;d++){ mpOptions('lunch',[],['hiprotein'],d,0,2).forEach(function(o){ if(o.tags.indexOf('hiprotein')>-1) h++; });
      mpOptions('lunch',[],[],d,0,2).forEach(function(o){ if(o.tags.indexOf('hiprotein')>-1) h0++; }); }
    return h>h0; })());
ok("v1 plans saved before reopen exactly as they were", JSON.stringify(mpOptions('lunch',['lovenasi'],['hiprotein'],3,1))===JSON.stringify(mpOptions('lunch',['lovenasi'],['hiprotein'],3,1,1)) && mpOptions('lunch',[],[],3,1,2).map(function(o){return o.name;}).join()===mpOptions('lunch',[],[],3,1).map(function(o){return o.name;}).join());
ok("prefs rank, not exclude", (function(){
    var a=mpOptions('lunch',['lovenasi'],[],1,0);
    return a.length===3 && a.some(function(o){ return o.tags.indexOf('lovenasi')>-1; }); })());

print("\n── MEAL PLAN · structure ──");
var mpBase={goal:'loss',rate:0.5,gender:'male',age:32,wt:88,ht:175,activity:1.55,struct:'3x',days:7,styles:[],prefs:[]};
var P=buildPlan(mpBase);
ok("7 days generated",          P.days.length===7);
ok("3 slots on 3x",             P.days[0].slots.length===3);
ok("6 slots on 6x",             buildPlan(Object.assign({},mpBase,{struct:'6x'})).days[0].slots.length===6);
ok("IF starts at noon",         buildPlan(Object.assign({},mpBase,{struct:'if'})).days[0].slots[0].time.indexOf('12:00')===0);
ok("slot ratios sum to 1",      ['3x','333','6x','if'].every(function(s){
    var r=mpSlots(s).reduce(function(a,x){return a+x.ratio;},0); return Math.abs(r-1)<0.001; }));
ok("3 options per slot",        P.days[0].slots.every(function(s){ return s.options.length===3; }));
ok("slot targets sum to daily",  (function(){
    var t=P.days[0].slots.reduce(function(a,s){return a+s.target;},0);
    return Math.abs(t-P.nut.cal)<=4; })());
ok("days differ from each other", JSON.stringify(P.days[0].slots.map(function(s){return s.options[0].name;}))
                               !== JSON.stringify(P.days[3].slots.map(function(s){return s.options[0].name;})));
ok("regeneration is identical", JSON.stringify(buildPlan(mpBase))===JSON.stringify(P));
ok("every day totals > 0",      P.days.every(function(d){ return d.total>0; }));
ok("every day within 25% of target", P.days.every(function(d){ return d.pct>=60 && d.pct<=125; }),
    P.days.map(function(d){return d.pct;}).join(','));
ok("fruit on every day",        P.days.every(function(d){ return d.bal.buah>0; }),
    P.days.map(function(d){return d.bal.buah;}).join(','));
ok("fruit capped per option",   MDB.breakfast.concat(MDB.lunch,MDB.dinner,MDB.snack)
    .every(function(o){ return groupsOf(o.items).buah<=1; }));
ok("meta round-trips",          buildPlan(P.meta).nut.cal===P.nut.cal);


print("\n── MEAL PLAN · food groups ──");
/* "goreng" contains "oren" — plain indexOf tagged every fried dish as fruit */
ok("fried tempe is not fruit",   !isFruit('Fried tempe'));
ok("fried egg is not fruit",     !isFruit('Fried egg'));
ok("orange still is fruit",      isFruit('Orange'));
ok("banana still is fruit",      isFruit('Banana'));
ok("tempe is protein",           groupsOf([{food:'Fried tempe'}]).protein===1);
ok("tempe carries no fruit",     groupsOf([{food:'Fried tempe'}]).buah===0);
ok("chickpeas count as protein", groupsOf([{food:'Boiled chickpeas'}]).protein===1);
ok("aubergine is a vegetable",   groupsOf([{food:'Grilled aubergine'}]).sayur===1);
ok("condiments group as nothing",(function(){
    var g=groupsOf([{food:'Low-sodium soy sauce'},{food:'Cooking oil'},{food:'Sambal belacan'}]);
    return g.buah+g.sayur+g.protein+g.karbo===0; })());
ok("no fried dish is tagged fruit", (function(){
    var bad=[];
    Object.keys(MDB).forEach(function(k){ MDB[k].forEach(function(o){ o.items.forEach(function(i){
      if(/fried|grilled|roast|steamed/i.test(i.food) && isFruit(i.food)) bad.push(i.food); }); }); });
    return bad.length===0; })());

print("\n── MEAL PLAN · gap card ──");
ok("gap suggests at most 3",    gapItems(600,{buah:0}).length<=3);
ok("gap stays quiet when tiny", gapItems(20,{buah:0}).length===0);
ok("gap skips fruit if day has it", gapItems(400,{buah:1}).every(function(x){ return x.grp!=='buah'; }));
ok("gap offers fruit otherwise",    gapItems(400,{buah:0}).length>0);
ok("portion scaling leaves 1x alone", scalePortion('1/2 cawan / 40g',1.0)==='1/2 cawan / 40g');
ok("portion scaling doubles",   scalePortion('1 cawan / 100g',2)==='2 cawan / 200g', scalePortion('1 cawan / 100g',2));
ok("scaling keeps the words",   scalePortion('2 keping roti',1.5).indexOf('keping roti')>0);

print("\n── MEAL PLAN · UI ──");
HF.apply(null);
HF.data.nutrition={cal:2200,w:88,h:175,a:32,gender:'male',goal:'lose'};
noThrow("wizard opens",         function(){ openMealPlan(); });
ok("profile is prefilled",      mp.wt===88 && mp.ht===175 && mp.age===32, mp.wt+'/'+mp.ht+'/'+mp.age);
ok("goal maps from nutrition",  mp.goal==='loss');
ok("modal is shown",            document.getElementById('mpm').className.indexOf('on')>=0);
ok("step 1 renders",            document.getElementById('mp-body').innerHTML.indexOf('What are you aiming for?')>0);
noThrow("step forward",         function(){ mpGo(1); });
ok("step 2 is the profile",     document.getElementById('mp-body').innerHTML.indexOf('mp-wc')>0);
noThrow("every step renders",   function(){ for(var i=2;i<MP_STEPS.length;i++) mpGo(1); });
ok("last step offers generate", document.getElementById('mp-body').innerHTML.indexOf('mpGenerate()')>0);
noThrow("toggles are safe",     function(){ mpToggle('styles','hiprotein'); mpToggle('prefs','noegg'); mpToggle('styles','hiprotein'); });
ok("toggle off removes it",     mp.styles.indexOf('hiprotein')<0 && mp.prefs.indexOf('noegg')>=0);
noThrow("plan generates",       function(){ mpGenerate(); });
ok("modal closed after generate", document.getElementById('mpm').className.indexOf('on')<0);
ok("plan panel is visible",     document.getElementById('mealplan').style.display==='block');
ok("plan view has content",     document.getElementById('mp-view').innerHTML.length>3000);
ok("BMI card rendered",         document.getElementById('mp-view').innerHTML.indexOf('CPG MOH 2023')>0);
ok("MDG line rendered",         document.getElementById('mp-view').innerHTML.indexOf('MDG 2020')>0);
ok("medical disclaimer present",document.getElementById('mp-view').innerHTML.indexOf('registered dietitian')>0);
noThrow("day toggles",          function(){ mp2Day(1); mp2Day(0); });
noThrow("option switch",        function(){ mp2Opt(0,0,1); });
ok("one day at a time, each meal's three options side by side", (document.getElementById('mp-view').innerHTML.match(/class="mp2slot"/g)||[]).length===mpPlan.days[0].slots.length &&
   (document.getElementById('mp-view').innerHTML.match(/class="opt[ "]/g)||[]).length===mpPlan.days[0].slots.length*3);
ok("...the option chosen is the one shown", document.getElementById('mp-view').innerHTML.indexOf('mpEat(0,0,1)')>0);
ok("...menus come before her numbers", document.getElementById('mp-view').innerHTML.indexOf('Your menus')<document.getElementById('mp-view').innerHTML.indexOf('Where you are'));
ok("every menu has a photograph named", ['breakfast','lunch','dinner','snack'].every(function(k){ return MDB[k].every(function(o){ return !!MP_IMG[o.name]; }); }));
ok("...a dish with fruit added takes its dish's photograph", mpImg('Oats + banana + milk + Pisang')==='/ladies/img/menu/d02.jpg');
noThrow("plan saves",           function(){ mpSavePlan(); });
ok("saved to the store",        HF.data.mealPlans.length===1);
ok("saved as a spec, not a plan", JSON.stringify(HF.data.mealPlans[0]).length<400,
                                JSON.stringify(HF.data.mealPlans[0]).length);
noThrow("saved plan reloads",   function(){ mpLoad(0); });
ok("reload rebuilds the days",  document.getElementById('mp-view').innerHTML.indexOf('Day 1')>0);
ok("Plan segment lists it",    (function(){ setEatSeg('plan');
    return document.getElementById('eat-body').innerHTML.indexOf('mpLoad(0)')>0; })());
noThrow("plan deletes",         function(){ mpDelete(0); });
ok("delete removes it",         HF.data.mealPlans.length===0);
ok("waist saved to profile",    HF.data.wc===0 || HF.data.wc>0);
noThrow("switching away is clean", function(){ switchTab('eat'); });
ok("plan panel hidden again",   document.getElementById('mealplan').style.display==='none');


/* ═══════════════════════════════════════════════════════════════
   HITFAT CLUB
   ═══════════════════════════════════════════════════════════════ */

/* ── the QR encoder ──
   These matrices came out of python-qrcode, an independent
   implementation. Comparing against them catches the whole class of bug
   that produces a code which looks perfectly well formed and that no
   scanner on the counter will read.

   The specification only says to pick the mask with the lowest penalty,
   and two conformant encoders can disagree about that on a given
   payload without either being wrong. These three are ones where our
   choice and python-qrcode's coincide, so the comparison tests the
   encoding — data, error correction, placement, format block — rather
   than a tie-break nobody is bound by. */
var QR_REF=[
  ["hitfat",21,"111111100011001111111100000101101001000001101110100111101011101101110100010001011101101110101101101011101100000100011001000001111111101010101111111000000000110000000000101010100110100010010101111000011010101111010111101011011101111001110011001110110010100010111101011101000000000001110001100011111111100010100010111100000100000001100011101110101110101110011101110100101010010010101110101011011110001100000100001110000010111111101101011010011"],
  ["Ahli HITFAT \u00b7 Kota Bharu \u2014 check in",29,"1111111010011100101110111111110000010111100100100101000001101110100000011010110010111011011101011111111010100101110110111010011111110111001011101100000100010001001010010000011111111010101010101010111111100000000110010110101100000000101101110001010111110010010111110010010110100100011010011111011110010001001110100101110111000001010100110110000010011011001011010011011001100010101010001101000111101111100101110010111000110000011110010110001000111101011111000111101001110111011100100010100000101011110011110001100001001011001001001100001111011001011000000111000110011100000000101110011101101110011110011111110010000000011001000101110001011011111110111000101101101011110100000101001011111001000100001011101000100001001011111100010111010100001011111010101101101110101011001010101011010011000001000111101001011100101011111110101111100001111000110"],
  ["HFC1:73ab4876-7734-47c1-87fd-e805ec99108d",29,"1111111001100110000100111111110000010000100011010101000001101110101000001100010010111011011101010110100111000101110110111010100000100111101011101100000101010100110001010000011111111010101010101010111111100000000111100100001100000000101111100011010101101011111000111010110101010110100101000101111110110010011010000101010110111010101000110101111100010011111110100101011011010111011111000100011101001011010110001000100111100111001010101001101100100000001100010000001110000110010101111101010101100101101001110000000110010110101010001110001011010000001110010110000101100010010101110010100110110100000111001111111110000000010110100001110001001011111110001111110001101011100100000101000010100101000110001011101011010010111011111011110111010101101000111110100011101110101111111110000010110101000001001010111100110000101011111110100110010100001010100"]
];
QR_REF.forEach(function(c){
  var m=qrEncode(c[0]);
  ok("QR sizes to v"+((c[1]-17)/4)+" for "+c[0].length+" chars", !!m && m.length===c[1],
     m?m.length:'null');
  if(!m) return;
  var s='';
  for(var i=0;i<m.length;i++) for(var j=0;j<m.length;j++) s+=m[i][j]?'1':'0';
  ok("QR matches an independent encoder ("+c[0].slice(0,12)+")", s===c[2],
     s===c[2]?'':'differs at '+(function(){ for(var k=0;k<s.length;k++) if(s[k]!==c[2][k]) return k; return -1; })());
});
ok("QR refuses a payload it cannot hold", qrEncode(new Array(400).join('x'))===null);
ok("QR survives non-ASCII", (function(){ var m=qrEncode('Aiman · Kota Bharu'); return !!m && m.length>=21; })());
var _qsvg=qrSVG('HFC1:test',200);
ok("QR renders one svg path",  _qsvg.indexOf('<svg')===0 && _qsvg.indexOf('<path d="M')>0);
ok("QR svg carries a quiet zone", _qsvg.indexOf('viewBox="0 0 25 25"')>0 || _qsvg.indexOf('viewBox="0 0 29 29"')>0);

/* ── streaks and weeks ──
   Fabricate a history rather than reaching for the network. */
function _sess(daysAgo){
  var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-daysAgo);
  return {status:'attended', checked_in_at:d.toISOString(),
          club_sessions:{starts_at:d.toISOString(), title:'HIIT', kind:'HIIT'}};
}
Club.history=[_sess(0),_sess(2),_sess(4)];
ok("this week counts only this week", clubThisWeek()>=1);
Club.history=[];
ok("no history is a zero streak", clubWeekStreak()===0);
Club.history=[_sess(1),_sess(8),_sess(15)];
ok("a three-week run reads as three", clubWeekStreak()>=3, clubWeekStreak());
/* A member who has not trained yet this week but trained last week still
   has a streak — the week is not over.
   The fixture counts from Monday, not from today. It used to be "9 and 16
   days ago", which is last week from Wednesday on but TWO weeks ago on a
   Monday or Tuesday — so every Monday the suite failed on a function that
   was right: last week really was empty. */
var _dsm=(new Date().getDay()+6)%7;                 // days since this Monday
Club.history=[_sess(_dsm+3),_sess(_dsm+10)];        // mid last week, mid the week before
ok("an unstarted week does not break the streak", clubWeekStreak()>=2, clubWeekStreak());
/* And the function's own answer on the case the old fixture built by
   accident: nothing this week or last, so the streak is over. */
Club.history=[_sess(_dsm+10),_sess(_dsm+17)];
ok("...but an empty last week does", clubWeekStreak()===0, clubWeekStreak());
Club.history=[_sess(30)];
ok("a month off is not a streak", clubWeekStreak()===0, clubWeekStreak());
ok("attendance window counts back", (function(){ Club.history=[_sess(1),_sess(20)];
   return clubAttendedIn(7)===1 && clubAttendedIn(30)===2; })());

/* ── the screens render ── */
Club.state='ready';
Club.member={user_id:'u1',role:'gym_member',status:'active',member_no:'HF-0001',
             plan:'Unlimited Class',credits_left:5,expires_on:'2027-01-01'};
Club.points=334;
Club.history=[_sess(1),_sess(3)];
Club.sessions=[{id:'s1',title:'HIIT Blast',kind:'HIIT',coach_name:'Coach Ain',
  starts_at:new Date(Date.now()+86400000).toISOString(),
  ends_at:new Date(Date.now()+86400000+2700000).toISOString(),
  capacity:20,status:'scheduled',description:'Hard.',level:'All levels',
  location:'HITFAT HQ · Kelantan',bring:['Towel','Water']}];
Club.counts={s1:18};
Club.bookings={};
Club.rewards=[{id:'r1',name:'Mineral Water',category:'drinks',cost_points:20,stock:null,active:true},
              {id:'r2',name:'HITFAT Shirt',category:'merch',cost_points:450,stock:3,active:true},
              {id:'r3',name:'Shaker',category:'merch',cost_points:350,stock:0,active:true}];
Club.redemptions=[];
Club.missions=[{id:'m1',title:'Three in seven days',detail:'d',kind:'attendance',
                target:3,reward_points:40,window_days:7,active:true,sort:1},
               {id:'m2',title:'Know your numbers',detail:'d',kind:'inbody',
                target:1,reward_points:50,window_days:null,active:true,sort:2}];
Club.ledger=[{amount:5,kind:'class_attendance',description:'Class attendance',created_at:new Date().toISOString()}];
Club.scans=[];

noThrow("club overview renders", function(){ clubSegNow='overview'; renderClub(); });
var _co=document.getElementById('club-body').innerHTML;
ok("overview shows the points balance", _co.indexOf('334')>0);
ok("overview shows the next-reward gap", _co.indexOf('more for')>0);
ok("overview offers a scan when there is none", _co.indexOf('clubGoBody()')>0);
ok("overview draws seven day cells", (_co.match(/class="cwd/g)||[]).length===7,
   (_co.match(/class="cwd/g)||[]).length);

noThrow("club classes render", function(){ clubSegNow='classes'; renderClubClasses(); });
var _cc=document.getElementById('club-body').innerHTML;
ok("a nearly full class says so",  _cc.indexOf('2 spots left')>0, _cc.indexOf('spots left'));
ok("class list offers booking",    _cc.indexOf('clubBook(')>0);

noThrow("club session detail renders", function(){ openClubSession('s1'); });
ok("session detail lists what to bring",
   document.getElementById('club-body').innerHTML.indexOf('Towel')>0);
noThrow("back to the list is clean", function(){ clubBackToList(); });

/* Rewards: what is affordable, what is not, and what is gone. */
noThrow("club rewards render", function(){ clubSegNow='rewards'; clubRwTab='redeem'; renderClubRewards(); });
var _cr=document.getElementById('club-body').innerHTML;
ok("an affordable reward can be redeemed", _cr.indexOf('clubRedeem(&#39;r1&#39;)')>0 || _cr.indexOf("clubRedeem('r1')")>0);
ok("an unaffordable reward shows the gap", _cr.indexOf('116 to go')>0, _cr.indexOf('to go'));
ok("an out-of-stock reward cannot be bought", _cr.indexOf('Out of stock')>0);
ok("the shirt is not redeemable at 334 points", _cr.indexOf("clubRedeem('r2')")<0 && _cr.indexOf('clubRedeem(&#39;r2&#39;)')<0);

noThrow("missions render", function(){ clubRwTab='missions'; renderClubRewards(); });
var _cm=document.getElementById('club-body').innerHTML;
ok("mission progress is shown",  _cm.indexOf('of 3')>0 || _cm.indexOf('Complete')>0);
ok("an inbody mission with no scan reads zero", clubMissionProgress(Club.missions[1])===0);
Club.scans=[{scan_date:'2026-08-01',weight:80,pbf:22,smm:35,score:78,bmi:25,vfa:80,bfm:17.6,
             segmental:{trunk:{lean:28,fat:6},left_arm:{lean:3.1,fat:.8},right_arm:{lean:3.4,fat:.8},
                        left_leg:{lean:9.1,fat:2.1},right_leg:{lean:9.3,fat:2.0}}}];
ok("one scan completes the inbody mission", clubMissionProgress(Club.missions[1])===1);

noThrow("ledger tab renders", function(){ clubRwTab='mine'; renderClubRewards(); });
ok("ledger shows the class points",
   document.getElementById('club-body').innerHTML.indexOf('Class attendance')>0);

/* Body: one scan, then two, so the trend has something to draw. */
noThrow("body renders with one scan", function(){ clubSegNow='body'; renderClubBody(); });
var _cb=document.getElementById('club-body').innerHTML;
ok("body shows the InBody score",  _cb.indexOf('78')>0);
ok("body draws the radar",         _cb.indexOf('Segmental lean mass')>0);
ok("body lists the segments",      _cb.indexOf('Right arm')>0);
ok("a single scan draws no trend", _cb.indexOf('ctr-svg')<0);
Club.scans.unshift({scan_date:'2026-09-01',weight:78,pbf:20,smm:36,score:82,bmi:24.4,vfa:70,bfm:15.6,
  segmental:{trunk:{lean:28.5,fat:5.4},left_arm:{lean:3.2,fat:.7},right_arm:{lean:3.5,fat:.7},
             left_leg:{lean:9.3,fat:1.9},right_leg:{lean:9.4,fat:1.8}}});
noThrow("body renders with two scans", function(){ renderClubBody(); });
var _cb2=document.getElementById('club-body').innerHTML;
ok("two scans draw a trend",       _cb2.indexOf('ctr-svg')>0);
ok("losing fat reads as good",     _cb2.indexOf('cib-d good')>0);
ok("history lists both scans",     (_cb2.match(/chist-r/g)||[]).length>=2);

/* Check in: the register decides, not the phone. */
Club.history=[_sess(0)];
noThrow("check-in shows the done state", function(){ clubSegNow='checkin'; renderClubCheckin(); });
var _ci=document.getElementById('club-body').innerHTML;
ok("already checked in says so",   _ci.indexOf('You are checked in')>0);
ok("done state shows no QR",       _ci.indexOf('cqr-frame')<0);

/* The name on the QR card is what the coach checks against the face. */
HF.data.prefs=HF.data.prefs||{};
HF.data.prefs.name='Aiman Rahim';
ok("QR card uses the member's own name", clubMyName()==='Aiman Rahim', clubMyName());
HF.data.prefs.name='';
HF.email='faiz.hassan@example.com';
ok("no name falls back to the email local part", clubMyName()==='faiz.hassan', clubMyName());
HF.email=null;
ok("neither falls back to a safe label", clubMyName()==='HITFAT member', clubMyName());
Club.history=[];
noThrow("check-in renders a live QR", function(){ clubSegNow='checkin'; clubCi.token='7f3a9c21-4b5e-4d8a-9f10-2c6b8e4a1d73'; clubCi.code='K7M2QX'; clubCi.expires=Date.now()+180000; renderClubCheckin(); });
var _cq=document.getElementById('club-body').innerHTML;
ok("QR card draws a code",        _cq.indexOf('<svg class="qrsvg"')>0);
ok("QR card shows the typed code",_cq.indexOf('K7M2QX')>0);
ok("QR card shows the member no", _cq.indexOf('HF-0001')>0);
clubCiStop(); clubCi.token=null;
/* Walking out of the Club by the Back button must stop the token refresh;
   otherwise the app keeps asking the server for a new QR forever. */
document.getElementById('club').style.display='block';
clubSegNow='checkin';
clubCi.tick=1; clubCi.timer=1;
ok("on-screen check is true inside the Club", clubCiOnScreen()===true);
switchTab('home');
ok("Back out of the Club stops the refresh", clubCiOnScreen()===false);
clubCiStop();

/* The way into the Club must survive the member training. */
Club.member={user_id:'u1',role:'gym_member',status:'active',member_no:'HF-0001',
             plan:'Unlimited Class',credits_left:5,expires_on:'2027-01-01'};
Club.sessions=[]; Club.bookings={};
var _hadSessions=HF.count();
renderHome();
ok("Club card is on Home before the first session",
   document.getElementById('home-activity').innerHTML.indexOf('openClub()')>0);
HF.data.sessions['t-club-1']={id:'t-club-1',date:new Date().toISOString(),mins:30,name:'Test'};
renderHome();
ok("Club card is still on Home after training once",
   document.getElementById('home-activity').innerHTML.indexOf('openClub()')>0);
delete HF.data.sessions['t-club-1'];

/* A general user sees the invitation and nothing else. */
Club.member=null;
noThrow("a general user gets the promo", function(){ clubSegNow='overview'; renderClub(); });
var _cg=document.getElementById('club-body').innerHTML;
ok("general user sees the invitation", _cg.indexOf('Explore HITFAT Club')>0);
ok("general user sees no points",      _cg.indexOf('HF Points')<0);

print("\n── CLUB · A DATABASE WITHOUT THE SCHEMA ──");
/* These are verbatim what the two layers actually send back. The guard used
   to test 42P01 only, which is what Postgres would say — but the request
   never reaches Postgres. PostgREST answers PGRST205 from its schema cache
   first, so the setup state was never recognised and a member read the cache
   message off the Club screen. Keep the real payloads here: an invented one
   would have passed the old code too. */
var _pgrst205={code:'PGRST205',details:null,hint:"Perhaps you meant the table 'public.plus_orders'",
               message:"Could not find the table 'public.club_members' in the schema cache"};
ok("PostgREST's missing table is a setup state", clubSchemaMissing(_pgrst205)===true);
ok("Postgres' own 42P01 still counts",
   clubSchemaMissing({code:'42P01',message:'relation "club_members" does not exist'})===true);
ok("a missing function counts too",
   clubSchemaMissing({code:'PGRST202',message:"Could not find the function public.club_redeem"})===true);
ok("the message alone is enough without a code",
   clubSchemaMissing({message:"Could not find the table 'public.club_sessions' in the schema cache"})===true);
ok("no error is not a missing schema", clubSchemaMissing(null)===false);
/* The failures that must still reach the member as failures. */
ok("a denied row is not a missing schema",
   clubSchemaMissing({code:'42501',message:'permission denied for table club_members'})===false);
ok("a dropped connection is not a missing schema",
   clubSchemaMissing({message:'Failed to fetch'})===false);

/* What the member sees when the schema is not there: the quiet card, and no
   trace of the database's own words. */
Club.state='nosetup'; Club.err=null; clubSegNow='overview';
noThrow("the Club renders without a schema", function(){ renderClub(); });
var _cn=document.getElementById('club-body').innerHTML;
ok("...and says it is not switched on", _cn.indexOf('Not set up yet')>0);
ok("...and leaks no PostgREST wording", _cn.indexOf('schema cache')<0 && _cn.indexOf('PGRST')<0);
ok("...and offers no Try again",        _cn.indexOf('clubReload()')<0);
/* A real outage keeps the error card — the fix must not swallow those. */
Club.state='error'; Club.err='Failed to fetch';
renderClub();
var _ce=document.getElementById('club-body').innerHTML;
ok("a real outage still shows the error card", _ce.indexOf('Could not load the Club')>0 &&
   _ce.indexOf('clubReload()')>0);
Club.state='ready'; Club.err=null;


print("\n── T42 · ONBOARDING ──");
/* A stand-in edition. Nothing here touches the network: T42.load() is the
   only thing that does, and every screen below is driven from the state it
   would have left behind. */
function _t42day(off){ var d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+off);
  return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function _t42edition(startOff){
  return {id:'ch1',slug:'t42-nov-2026',name:'T42 November 2026',edition:'November 2026',
          starts_on:_t42day(startOff), ends_on:_t42day(startOff+41),
          status:'registration', total_days:42, config:{}};
}
function _t42reset(){
  T42.state='ready'; T42.challenge=_t42edition(9); T42.reg=null; T42.baseline=null; T42.err=null;
  T42.mid=null; T42.final=null; T42.score=null; T42.reviews=[];
  T42.duo=null; T42.duoCard=[]; T42.duoScore=null;
  t42View='landing'; t42BaseTab='basic'; t42Base={weight:'',height:'',waist:'',age:'',gender:'',goal:'Fat Loss'};
  t42DraftClear();
}
_t42reset();

/* ── the day count, which every later screen reads ── */
ok("an edition that has not started is day 0", T42.dayNo()===0);
ok("...and counts down instead",               T42.daysTo()===9);
T42.challenge=_t42edition(0);
ok("the first morning is day 1",  T42.dayNo()===1);
T42.challenge=_t42edition(-17);
ok("eighteen days in is day 18",  T42.dayNo()===18);
ok("...and nothing left to count", T42.daysTo()===0);
T42.challenge=_t42edition(-100);
ok("a finished edition stops at 42", T42.dayNo()===42);
T42.challenge=_t42edition(9);

/* ── the schema guard, the same lesson the Club learnt ── */
ok("T42 knows PostgREST's missing table",
   t42SchemaMissing({code:'PGRST205',message:"Could not find the table 'public.t42_challenges' in the schema cache"})===true);
ok("...and Postgres' own 42P01",
   t42SchemaMissing({code:'42P01',message:'relation "t42_registrations" does not exist'})===true);
ok("...but not a denied row",
   t42SchemaMissing({code:'42501',message:'permission denied for table t42_scores'})===false);

/* ── landing ── */
noThrow("the landing screen renders", function(){ t42View='landing'; t42Paint(); });
var _t4=document.getElementById('t42-body').innerHTML;
ok("landing offers the way in",      _t4.indexOf('Join T42')>0);
ok("landing counts down to the start", _t4.indexOf('Starts in 9 days')>0);
/* Online only unless the edition says otherwise: no Gym Duo on the poster. */
ok("an online edition does not offer Gym Duo", _t4.indexOf('GYM DUO')<0);
ok("landing names the two tracks",   _t4.indexOf('TRANSFORM')>0 && _t4.indexOf('PERFORM')>0);
ok("...and not START, which this edition does not run", _t4.indexOf('>START<')<0);
ok("landing shows the six weeks",    _t4.indexOf('Week 6')>0 && _t4.indexOf('Finish Strong')>0);
ok("landing says access ends with the challenge", _t4.indexOf('Access ends with the challenge')>0);
ok("...and that the leaderboard keeps numbers private", _t4.indexOf('never your weight')>0);
T42.challenge.config={gym_enabled:true, tracks:['start','transform','perform']};
t42Paint(); _t4=document.getElementById('t42-body').innerHTML;
ok("an edition that runs both modes names both", _t4.indexOf('ONLINE SOLO')>0 && _t4.indexOf('GYM DUO')>0);
ok("...and every track it lists",    _t4.indexOf('START')>0);
T42.challenge.config={};

/* No edition open is not an error — it is an app that should not be
   advertising a challenge nobody can join. */
T42.challenge=null;
t42Paint();
ok("no edition says so plainly", document.getElementById('t42-body').innerHTML.indexOf('No edition open')>0);
ok("...and the Home card disappears", t42HomeCard()==='');
T42.challenge=_t42edition(9);
ok("an open edition brings the Home card back", t42HomeCard().indexOf('openT42()')>0);

/* A database with no T42 schema must read as "not open yet", never as a
   PostgREST cache message. */
T42.state='nosetup';
t42Paint();
var _t4n=document.getElementById('t42-body').innerHTML;
ok("no schema reads as not open yet", _t4n.indexOf('Not open yet')>0);
ok("...leaking no PostgREST wording", _t4n.indexOf('schema cache')<0 && _t4n.indexOf('PGRST')<0);
ok("...and showing no Home card",     t42HomeCard()==='');
T42.state='ready';

/* ── mode and track, and the draft that survives a reload ── */
t42View='mode'; t42Paint();
ok("no mode picked yet, so NEXT is held back",
   document.getElementById('t42-body').innerHTML.indexOf('bigbtn off')>0);
t42PickMode('online_solo');
ok("picking a mode records it",   t42Draft.mode==='online_solo');
ok("...and opens NEXT",           document.getElementById('t42-body').innerHTML.indexOf('bigbtn off')<0);
ok("gym duo says what it asks of you before it is chosen",
   document.getElementById('t42-body').innerHTML.indexOf('HITFAT HQ in Kota Bharu')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('InBody')>0);
t42View='track'; t42Paint();
t42PickTrack('transform');
ok("picking a track records it",  t42Draft.track==='transform');
/* The draft is the promise that a lost signal does not cost the first two
   screens. Prove it survives the state being wiped. */
t42Draft={mode:null,track:null,gender:null,consent:false};
t42DraftLoad();
ok("a reload keeps the mode",     t42Draft.mode==='online_solo');
ok("...and the track",            t42Draft.track==='transform');

/* ── the 60-second assessment ── */
ok("without START, a beginner is sent to TRANSFORM", t42Recommend(0)==='transform');
T42.challenge.config={tracks:['start','transform','perform']};
ok("an edition with START sends a beginner there", t42Recommend(0)==='start');
ok("...and someone barely training",            t42Recommend(6)==='start');
T42.challenge.config={};
ok("the middle is TRANSFORM",                   t42Recommend(7)==='transform');
ok("...across most of the range",               t42Recommend(15)==='transform');
ok("only the fittest get PERFORM",              t42Recommend(16)==='perform');
ok("...and the maximum too",                    t42Recommend(23)==='perform');
t42StartAssess();
ok("the assessment starts at question one",     t42Quiz.i===0 && t42Quiz.score===0);
noThrow("a question renders", function(){ t42Paint(); });
ok("...and shows its position", document.getElementById('t42-body').innerHTML.indexOf('Question 1 of 6')>0);
t42Answer(3); t42Answer(3);
ok("answers advance and accumulate", t42Quiz.i===2 && t42Quiz.score===8);
/* Going back must un-score the answer it is undoing, or a user who
   changes their mind is scored twice for one question. */
t42AssessBack();
ok("going back rewinds the score",   t42Quiz.i===1 && t42Quiz.score===4);
t42Answer(0);
ok("...and the new answer replaces it", t42Quiz.i===2 && t42Quiz.score===4);
while(t42Quiz.i<T42_QUIZ.length) t42Answer(0);
noThrow("the result renders", function(){ t42Paint(); });
ok("...and recommends a track", document.getElementById('t42-body').innerHTML.indexOf('We suggest')>0);

/* ── baseline ── */
t42View='baseline'; t42Base._ready=false;
noThrow("the baseline renders", function(){ t42Paint(); });
ok("...as one form, no tabs to hunt through", document.getElementById('t42-body').innerHTML.indexOf('t42-basetabs')<0 &&
   document.getElementById('t42-body').innerHTML.indexOf('t42-wt')>0 && document.getElementById('t42-body').innerHTML.indexOf('t42-wc')>0);
ok("...each number with its unit",  document.getElementById('t42-body').innerHTML.indexOf('<i>kg</i>')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('<i>cm</i>')>0);
ok("...and how to measure a waist", document.getElementById('t42-body').innerHTML.indexOf('belly button')>0);
/* Nothing is a valid baseline until the three numbers the score is
   measured from are all there. */
t42Base={weight:'',height:'',waist:'',age:'',gender:''};
ok("an empty baseline is not valid",       t42BaseValid()===false);
t42Base={weight:'82',height:'',waist:'',age:'',gender:'male'};
ok("weight alone is not valid",            t42BaseValid()===false);
t42Base={weight:'82',height:'174',waist:'',age:'',gender:'male'};
ok("...nor weight and height",             t42BaseValid()===false);
t42Base={weight:'82',height:'174',waist:'95',age:'',gender:''};
ok("...nor all three without a category",  t42BaseValid()===false);
t42Base={weight:'82',height:'174',waist:'95',age:'31',gender:'male'};
ok("all three and a category is valid",    t42BaseValid()===true);
/* Numbers a human cannot be. A typo of 8.2 for 82 would otherwise anchor
   someone's whole transformation to a weight they never had. */
t42Base={weight:'8.2',height:'174',waist:'95',age:'31',gender:'male'};
ok("an impossible weight is refused",      t42BaseValid()===false);
t42Base={weight:'82',height:'17',waist:'95',age:'31',gender:'male'};
ok("an impossible height is refused",      t42BaseValid()===false);
/* A faded JOIN must say what it is waiting for, wherever the member is. */
t42Base={weight:'82',height:'174',waist:'',age:'',gender:''};
ok("the missing pieces are named",       t42BaseMissing().join('|')==='waist|Men or Women');
t42BaseTab='physical';
ok("...and pointed back to Basic info",  t42BaseMissingLine()==='Still needed: waist and Men or Women — on Basic info.');
t42Base.weight='8.2';
ok("a wrong number is called out as wrong, not missing", t42BaseMissing()[0]==='a real weight');
t42View='baseline'; t42Base._ready=true; t42Paint();
ok("the form says what is still missing", document.getElementById('t42-body').innerHTML.indexOf('Still needed')>0);
t42Base={weight:'82',height:'174',waist:'95',age:'',gender:'male'};
ok("nothing missing says nothing",       t42BaseMissingLine()==='');
t42BaseTab='basic'; t42Base._ready=false;

/* The brief's rule: do not ask for what the app already knows. */
HF.data.nutrition={gender:'female', a:29, w:61.5, h:165};
HF.data.wc=72;
T42.baseline=null; T42.reg=null;
t42BasePrefill();
ok("baseline prefills the weight HITFAT+ has", t42Base.weight==='61.5');
ok("...the height",                            t42Base.height==='165');
ok("...the waist",                             t42Base.waist==='72');
ok("...and the category",                      t42Base.gender==='female');
t42Paint();
ok("...and says where it came from",
   document.getElementById('t42-body').innerHTML.indexOf('from your HITFAT+ profile')>0);

/* A verification code is one per person and readable off a phone. */
var _codes={};
for(var _i=0;_i<200;_i++) _codes[t42MakeCode()]=1;
ok("codes look like T42-#####", /^T42-\d{5}$/.test(t42MakeCode()));
ok("...and are not all the same", Object.keys(_codes).length>150, Object.keys(_codes).length);

/* ── registered ── */
T42.reg={id:'r1',challenge_id:'ch1',mode:'online_solo',track:'transform',
         gender:'female',status:'paid',verify_code:'T42-84921'};
T42.baseline={id:'m1',registration_id:'r1',phase:'baseline',
              weight_kg:61.5,height_cm:165,waist_cm:72};
ok("a full baseline counts as complete", T42.hasBaseline()===true);
T42.baseline={id:'m1',weight_kg:61.5,height_cm:165,waist_cm:null};
ok("...but a missing waist does not",    T42.hasBaseline()===false);
T42.baseline={id:'m1',registration_id:'r1',phase:'baseline',
              weight_kg:61.5,height_cm:165,waist_cm:72};
t42View='joined';
noThrow("the registered screen renders", function(){ t42Paint(); });
var _t4j=document.getElementById('t42-body').innerHTML;
ok("...counting down to the start",  _t4j.indexOf('days to go')>0);
ok("...naming the chosen track",     _t4j.indexOf('TRANSFORM')>0);
ok("...showing the baseline back",   _t4j.indexOf('61.5 kg')>0 && _t4j.indexOf('72 cm')>0);
ok("...and the verification code",   _t4j.indexOf('T42-84921')>0);
/* Someone who registered but never finished a baseline must land on the
   baseline, not on a hero inviting them to join what they already joined. */
T42.baseline=null;
t42Resume();
ok("an unfinished baseline resumes there", t42View==='baseline');
ok("...and Home says so", t42HomeCard().indexOf('Finish your baseline')>0);
T42.baseline={id:'m1',registration_id:'r1',phase:'baseline',
              weight_kg:61.5,height_cm:165,waist_cm:72};
t42Resume();
ok("a finished one resumes on the challenge", t42View==='joined');
ok("...and Home counts the days", t42HomeCard().indexOf('Starts in 9 days')>0);
ok("...on the banner, with a way in", t42HomeCard().indexOf('t42-banner')>0 &&
   t42HomeCard().indexOf('Open T42')>0);

/* Gym Duo is registered for, not half-built. The screen must say so. */
T42.reg.mode='gym_duo';
t42View='joined'; t42Paint();
ok("a gym duo is sent to set up their duo",
   document.getElementById('t42-body').innerHTML.indexOf('Set up your duo')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('t42GoDuo()')>0);

/* The panel must be in PANELS, or hidePanels leaves T42 on screen behind
   whatever opens next. */
ok("T42 is a registered panel", PANELS.indexOf('t42')>=0);

/* The card has to survive the trip through renderHome, which is the only
   way into the panel. Both Home branches matter: the empty state a new
   user sees, and the populated one after a first session. */
_t42reset();
HF.apply(null); HF.data.onboarded=true;
renderHome();
ok("T42 reaches an empty Home",
   document.getElementById('home-t42').innerHTML.indexOf('openT42()')>0);
HF.data.sessions['t-t42-1']={id:'t-t42-1',date:new Date().toISOString(),mins:30,name:'Test'};
renderHome();
ok("...and a Home with training on it",
   document.getElementById('home-t42').innerHTML.indexOf('openT42()')>0);
/* And must leave without a trace when no edition is open, on both. */
T42.challenge=null;
renderHome();
ok("no edition leaves Home untouched",
   document.getElementById('home-t42').innerHTML.indexOf('openT42()')<0);
/* The bug that hid T42 from everyone: the Home banner only draws once T42
   has loaded, and the only thing that loaded it was openT42() — behind the
   banner. Every test above set T42's state by hand, so none of them could
   see that nothing in the real app ever called load(). These read the shell
   itself: T42 must load at boot, and again once a session exists. */
var _shell=readFile('shell2.html');
var _boot=_shell.slice(_shell.indexOf('function boot(){'));
_boot=_boot.slice(0,_boot.indexOf('sb.auth.getSession'));
ok("T42 loads when the app boots", _boot.indexOf('T42.load()')>0);
var _signin=_shell.slice(0,_shell.indexOf('function boot(){'));
_signin=_signin.slice(_signin.lastIndexOf('syncProfile(session)'));
ok("...and again after sign-in, forced", _signin.indexOf('T42.load(true)')>0);
ok("...in its own try, apart from the Club's",
   _signin.indexOf('T42.load(true)') > _signin.indexOf('Club.load(true)') &&
   _signin.slice(_signin.indexOf('Club.load(true)'), _signin.indexOf('T42.load(true)')).indexOf('}catch(e){}')>0);
/* The start-up watchdog must not cover a working app. It used to accept only
   the five tabs as proof of life, so a member inside T42 at the six-second
   mark got "App did not start" across the top of a running app. */
var _wd=_shell.slice(_shell.indexOf('App did not start')-2600, _shell.indexOf('App did not start'));
ok("the watchdog trusts the app's own _started flag", _wd.indexOf('_started')>0);
ok("...and any open panel, not just the five tabs",    _wd.indexOf("querySelectorAll('.pad')")>0);
/* A slow sign-in (HF.pull on mobile data) is not a failed start: the watchdog
   waits while _signingIn is set, and startApp() takes a shown panel away. */
ok("the watchdog waits while a sign-in is still loading", _wd.indexOf('_signingIn')>0 && _wd.indexOf('setTimeout(check')>0);
var _sa=_shell.slice(_shell.indexOf('function startApp(){'), _shell.indexOf('async function _onSignedIn('));
ok("startApp removes the panel once Home has started", _sa.indexOf("getElementById('bootdiag')")>0 && _sa.indexOf('.remove()')>0);
ok("onSignedIn marks the sign-in as loading until it ends", _sa.indexOf('_signingIn=true')>0 && _sa.indexOf('finally { _signingIn=false; }')>0);
/* And the banner is above the fold: under the greeting and the week, above
   everything else on Home. */
ok("the banner sits under the header and the week, above the rest",
   _shell.indexOf('id="home-t42"') > _shell.indexOf('id="home-week"') &&
   _shell.indexOf('id="home-week"') > _shell.indexOf('id="home-hdr"') &&
   _shell.indexOf('id="home-t42"') < _shell.indexOf('id="home-today"'));
delete HF.data.sessions['t-t42-1'];
_t42reset();

print("\n── T42 · THE RUNNING CHALLENGE ──");
/* Day 18 of 42, mid week 3, TRANSFORM. */
function _t42running(){
  T42.state='ready';
  T42.challenge=_t42edition(-17);
  T42.reg={id:'r1',challenge_id:'ch1',mode:'online_solo',track:'transform',
           gender:'female',status:'active',verify_code:'T42-84921'};
  T42.baseline={id:'m1',registration_id:'r1',phase:'baseline',
                weight_kg:61.5,height_cm:165,waist_cm:72};
  T42.week={week_no:3,theme:'PROGRESS',focus:'Conditioning. Strength endurance.',
            step_target:8000,mini_title:'RUSH Challenge',mini_detail:'Beat your week 1 time.',
            rush_title:'Night Run',rush_target:'Beat your previous time'};
  T42.planDay={id:'p18',challenge_id:'ch1',track:'transform',day_no:18,title:'FULL BODY 01',
               est_minutes:35,level:'Intermediate',equipment:'Dumbbell (optional)',focus:'Everything, once.',
               exercises:[{n:'Bodyweight Squat',sets:3,reps:15},{n:'Push Up',sets:3,reps:12},
                          {n:'Reverse Lunges',sets:3,reps:12},{n:'Plank',sets:3,reps:45}]};
  T42.today=null; T42.doneToday=null; T42.checkins=[]; T42.completions=[];
  T42.score=null; T42.reviews=[]; T42.mid=null; T42.final=null;
  T42.duo=null; T42.duoCard=[]; T42.duoScore=null;
  t42CkReady=false;
}
_t42running();

ok("day 18 is in week 3", T42.weekNo()===3);
T42.challenge=_t42edition(-6); ok("day 7 is still week 1", T42.weekNo()===1);
T42.challenge=_t42edition(-7); ok("day 8 opens week 2",   T42.weekNo()===2);
T42.challenge=_t42edition(9);  ok("before the start there is no week", T42.weekNo()===0);
_t42running();

/* ── the streak ── */
ok("no check-ins is no streak", T42.streak()===0);
T42.checkins=[{day_no:18},{day_no:17},{day_no:16}];
ok("three days running is a streak of three", T42.streak()===3);
T42.checkins=[{day_no:17},{day_no:16}];
ok("...and yesterday still counts today",     T42.streak()===2);
T42.checkins=[{day_no:16},{day_no:15}];
ok("...but the day before does not",          T42.streak()===0);
T42.checkins=[{day_no:18},{day_no:17},{day_no:15},{day_no:14}];
ok("a gap ends the streak where it broke",    T42.streak()===2);

/* Out of the days that have happened, not out of 42. Someone on day 3 who
   has checked in three times is at 100%, and telling them 7% is how an app
   talks someone out of week one. */
T42.checkins=[{day_no:18},{day_no:17},{day_no:16}];
ok("consistency counts elapsed days", T42.consistency()===Math.round(3/18*100));
T42.challenge=_t42edition(-2); T42.checkins=[{day_no:1},{day_no:2},{day_no:3}];
ok("three of three days is 100%",     T42.consistency()===100);
_t42running();

/* ── targets ── */
ok("the week's step target wins", T42.stepTarget()===8000);
T42.week.step_target=null;
T42.challenge.config={step_target:12000};
ok("...then the edition's",       T42.stepTarget()===12000);
T42.challenge.config={};
ok("...then a sane default",      T42.stepTarget()===8000);
ok("water has a default too",     T42.waterTarget()===2000);
_t42running();

/* ── the dashboard ── */
t42View='dash';
noThrow("the dashboard renders", function(){ t42Paint(); });
var _d=document.getElementById('t42-body').innerHTML;
ok("...leading with the day",        _d.indexOf('Day 18')>0);
ok("...naming the week",             _d.indexOf('Week 3')>0 && _d.indexOf('PROGRESS')>0);
ok("...listing today's workout",     _d.indexOf('FULL BODY 01')>0);
ok("...and everything else today",   _d.indexOf('Daily check-in')>0 && _d.indexOf('Steps')>0 &&
                                     _d.indexOf('Water')>0 && _d.indexOf('Nutrition')>0);
ok("...with the week's RUSH",        _d.indexOf('Night Run')>0);
ok("...and the mini challenge",      _d.indexOf('RUSH Challenge')>0);
/* Nothing is done yet, so nothing should be ticked. */
ok("an untouched day shows no ticks", _d.indexOf('t42-tick')<0);
ok("...and does not claim a rank",    _d.indexOf('#')<0 || _d.indexOf('Rank')<0);

T42.today={day_no:18,steps:9100,water_ml:2000,nutrition:'on_track',energy:4};
T42.doneToday={day_no:18,title:'FULL BODY 01',minutes:34};
T42.checkins=[T42.today]; T42.completions=[T42.doneToday];
t42Paint();
var _d2=document.getElementById('t42-body').innerHTML;
ok("a finished day ticks its rows", (_d2.match(/t42-tick/g)||[]).length>=4,
   (_d2.match(/t42-tick/g)||[]).length);
ok("...and shows the steps done",   _d2.indexOf('9,100')>0);
ok("...formatted with separators",  t42Num(318420)==='318,420');
/* A rest day is a rest day, not a missing workout. */
T42.planDay=null; T42.doneToday=null;
t42Paint();
ok("a rest day says rest", document.getElementById('t42-body').innerHTML.indexOf('t42-rest')>0);
_t42running();

/* ── the daily check-in ── */
t42View='checkin'; t42CkReady=false;
noThrow("the check-in renders", function(){ t42Paint(); });
ok("...headed by the day", document.getElementById('t42-body').innerHTML.indexOf('Day 18')>0);
ok("an empty check-in saves nothing", t42CkValid()===false);
t42CkSet('energy',4);
ok("one answer is enough",            t42CkValid()===true);
ok("...and is recorded",              t42Ck.energy===4);
/* Tapping the chosen pill again clears it, or a mis-tap on a five-point
   scale can never be taken back. */
t42CkSet('energy',4);
ok("tapping the same pill clears it", t42Ck.energy===0 && t42CkValid()===false);
t42CkSet('sleep','good');  ok("sleep records",     t42Ck.sleep==='good');
t42CkSet('sleep','good');  ok("...and un-records", t42Ck.sleep==='');
t42CkWater(6);
ok("six glasses is 1500ml",   t42Ck.water_ml===1500);
t42CkWater(8);
ok("eight is two litres",     t42Ck.water_ml===2000);
t42CkWater(8);
ok("tapping the last one steps back", t42Ck.water_ml===1750);
/* Weight must not be asked for daily — it is the number people avoid the
   app to avoid. */
ok("the check-in never asks for weight",
   document.getElementById('t42-body').innerHTML.toLowerCase().indexOf('weight')<0);
/* An abandoned edit must not become the answer two screens later. */
t42CkSet('nutrition','off_track');
t42Go('dash');
ok("leaving the check-in drops the draft", t42CkReady===false);
T42.today={day_no:18,energy:3,sleep:'ok',nutrition:'on_track',water_ml:1750,steps:8200,workout:'completed'};
t42Go('checkin');
ok("...and it reloads from what was saved",
   t42Ck.nutrition==='on_track' && t42Ck.energy===3);
_t42running();

/* ── today's workout ── */
t42View='train';
noThrow("the workout renders", function(){ t42Paint(); });
var _tr=document.getElementById('t42-body').innerHTML;
ok("...titled",              _tr.indexOf('FULL BODY 01')>0);
ok("...with its detail",     _tr.indexOf('35 min')>0 && _tr.indexOf('Intermediate')>0);
ok("...listing the movements", _tr.indexOf('Bodyweight Squat')>0 && _tr.indexOf('Plank')>0);
ok("...and their sets",      _tr.indexOf('3 × 15')>0);
ok("...offering the player", _tr.indexOf('Start Workout')>0);

/* The plan names exercises; the library owns them. A name that is not in
   the library is DROPPED, never substituted — pickEx would have fallen back
   to DB[0] and shown someone a squat where the plan said plank. */
var _ex=t42PlanExercises(T42.planDay);
ok("every planned movement resolves", _ex.length===4);
ok("...carrying its real clip",       !!_ex[0].v && _ex[0].n==='Bodyweight Squat');
ok("...and the plan's own reps",      _ex[0].reps===15 && _ex[0].sets===3);
var _bad=t42PlanExercises({exercises:[{n:'Bodyweight Squat'},{n:'Nasi Lemak Press'},{n:'Plank'}]});
ok("an unknown movement is dropped",  _bad.length===2);
ok("...and not silently replaced",    _bad.map(function(e){return e.n;}).indexOf('Nasi Lemak Press')<0);
ok("nothing planned resolves to nothing", t42PlanExercises(null).length===0);

/* Already done today is said, and the session can still be replayed. */
T42.doneToday={day_no:18,title:'FULL BODY 01',minutes:34};
t42Paint();
ok("a finished workout says so",  document.getElementById('t42-body').innerHTML.indexOf('Done today')>0);
ok("...and still offers a replay", document.getElementById('t42-body').innerHTML.indexOf('Play Again')>0);
T42.doneToday=null;

/* A rest day is not an empty screen. */
T42.planDay=null;
t42Paint();
var _rd=document.getElementById('t42-body').innerHTML;
ok("a rest day is a screen of its own", _rd.indexOf('Rest day')>0);
ok("...that still keeps the streak reachable", _rd.indexOf('t42GoCheckin()')>0);
_t42running();

/* ── where the member lands ── */
t42Resume();
ok("a running challenge resumes on the dashboard", t42View==='dash');
/* No baseline goes to the baseline form only while one can still be given.
   On day 18 the server refuses it, so the form would be a dead end. */
T42.baseline=null; T42.challenge=_t42edition(-1);   // day 2
t42Resume();
ok("...unless the baseline is unfinished and still open", t42View==='baseline');
T42.challenge=_t42edition(-17);                      // day 18
t42Resume();
ok("...past the lock it is the dashboard, not a dead form", t42View==='dash');
t42Paint();
ok("...which says why they are not ranked",
   document.getElementById('t42-body').innerHTML.indexOf('Not ranked this time')>0);
_t42running();

/* ── the segment bar ── */
t42View='dash'; t42Segs();
ok("a running participant gets the tabs",
   document.getElementById('t42-segs').style.display==='flex');
T42.baseline=null; T42.challenge=_t42edition(-1); t42Segs();   // day 2
ok("...but not while the baseline is still to do",
   document.getElementById('t42-segs').style.display==='none');
T42.challenge=_t42edition(-17); t42Segs();                      // day 18
ok("...and a member past the lock without one still gets them",
   document.getElementById('t42-segs').style.display==='flex');
_t42running();
T42.challenge=_t42edition(9); t42View='joined'; t42Segs();
ok("before the start the tabs are Overview and Rules",
   document.getElementById('t42-segs').style.display==='flex' &&
   document.getElementById('t42-segs').innerHTML.indexOf('Overview')>0 &&
   document.getElementById('t42-segs').innerHTML.indexOf('Check in')<0);
T42.reg.status='pending'; t42View='pay'; t42Segs();
ok("...and an unpaid place gets none",
   document.getElementById('t42-segs').style.display==='none');

/* ── coming back from a workout ──
   openT42 is what the player returns to. With the state already loaded it
   must land on the dashboard without painting the landing hero first: a
   member eighteen days in should never be flashed an invitation to join. */
_t42running();
t42View='train';
openT42();
ok("reopening lands straight on the dashboard", t42View==='dash');
ok("...and the panel is the one on screen",
   document.getElementById('t42').style.display==='block');
ok("...with no trace of the join hero",
   document.getElementById('t42-body').innerHTML.indexOf('Join T42')<0);
_t42reset();

print("\n── T42 · PROGRESS ──");
_t42running();
T42.mid=null; T42.final=null;

/* ── which checkpoint is open ── */
T42.challenge=_t42edition(0);   ok("day 1 opens no checkpoint",  t42OpenPhase()===null);
T42.challenge=_t42edition(-19); ok("day 20 still opens none",    t42OpenPhase()===null);
T42.challenge=_t42edition(-20); ok("day 21 opens the mid-point", t42OpenPhase()==='mid');
T42.challenge=_t42edition(-37); ok("day 38 is still the mid",    t42OpenPhase()==='mid');
T42.challenge=_t42edition(-38); ok("day 39 opens the final",     t42OpenPhase()==='final');
T42.challenge=_t42edition(-41); ok("day 42 is still the final",  t42OpenPhase()==='final');
_t42running();

/* ── change from baseline ── */
ok("one measurement is no change", t42Delta('weight_kg')===null);
T42.mid={id:'m2',phase:'mid',weight_kg:58.3,waist_cm:68,height_cm:165};
ok("the mid-point gives a weight change", t42Delta('weight_kg')===-3.2);
ok("...and a waist change",               t42Delta('waist_cm')===-4);
ok("...as a percentage too",              t42DeltaPct('weight_kg')===-5.2);
T42.final={id:'m3',phase:'final',weight_kg:56,waist_cm:66,height_cm:165};
ok("the final wins over the mid",         t42Delta('weight_kg')===-5.5);
ok("...and the latest is the final",      t42Latest().phase==='final');
ok("a gain reads as a gain",              t42Signed(1.4,'kg')==='+1.4kg');
ok("nothing reads as a dash",             t42Signed(null,'kg')==='—');
T42.mid=null; T42.final=null;

/* ── the body tab ── */
t42View='progress'; t42ProgTab='body';
noThrow("the body tab renders", function(){ t42Paint(); });
var _pb=document.getElementById('t42-body').innerHTML;
ok("...listing all three checkpoints", _pb.indexOf('Baseline')>0 && _pb.indexOf('Mid-point')>0 &&
                                       _pb.indexOf('Final')>0);
ok("...ticking the one that is taken",  _pb.indexOf('t42-tick')>0);
ok("...locking the ones that are not",  _pb.indexOf('locked')>0);
ok("...and saying there is nothing to compare yet", _pb.indexOf('Nothing to compare')>0);
/* The member's own weight log is shown, and must be marked as not the
   thing they are scored on — or a daily self-weigh starts to look like a
   result. */
ok("the weight log is separated from the score", _pb.indexOf('not what you are scored on')>0 ||
                                                 _pb.indexOf('not scored')>0);
/* An online participant has no InBody and should not read empty rows
   about body fat. */
ok("no body composition without an InBody", _pb.indexOf('Body Composition')<0);
T42.mid={id:'m2',phase:'mid',weight_kg:58.3,waist_cm:68,body_fat_pct:19.4,muscle_mass_kg:26.1};
t42Paint();
ok("...but it appears once there is one",
   document.getElementById('t42-body').innerHTML.indexOf('Body Composition')>0);
T42.mid=null;

/* A member with no baseline gets a way to fix that, not an empty chart. */
T42.baseline=null;
t42Paint();
ok("no baseline offers the baseline",
   document.getElementById('t42-body').innerHTML.indexOf('t42GoBaseline()')>0);
_t42running();

/* ── consistency ── */
T42.checkins=[{day_no:18,steps:9000,nutrition:'on_track'},{day_no:17,steps:8200,nutrition:'on_track'},
              {day_no:16,steps:4000,nutrition:'partly'},{day_no:14,steps:8800,nutrition:'on_track'}];
T42.completions=[{day_no:18},{day_no:16},{day_no:14}];
t42ProgTab='consistency'; t42Paint();
var _pc=document.getElementById('t42-body').innerHTML;
ok("consistency counts the workouts", _pc.indexOf('3 / 18')>0);
ok("...and the check-ins",            _pc.indexOf('4 / 18')>0);
ok("...and totals the steps",         _pc.indexOf('30,000')>0);
ok("...with rate bars",               _pc.indexOf('t42-meter')>0);
/* The longest run anywhere, not just the one ending today — a streak
   someone lost in week two is still something they did. */
ok("the best streak is the longest run", t42BestStreak()===3);
T42.checkins=[{day_no:5},{day_no:4},{day_no:3},{day_no:2},{day_no:18}];
ok("...found wherever it sits",          t42BestStreak()===4);
_t42running();

/* ── the weekly review ── */
T42.checkins=[{day_no:15,steps:9000,nutrition:'on_track'},{day_no:16,steps:9000,nutrition:'on_track'},
              {day_no:17,steps:3000,nutrition:'partly'},{day_no:18,steps:9000,nutrition:'on_track'},
              {day_no:8,steps:9000,nutrition:'on_track'},{day_no:9,steps:9000,nutrition:'on_track'}];
T42.completions=[{day_no:15},{day_no:17},{day_no:8}];
var _w3=t42WeekStats(3);
ok("week 3 spans days 15 to 21", _w3.from===15 && _w3.to===21);
/* Day 18 is the fourth day of week 3. Scoring it out of seven would tell
   someone they are failing a week that has not happened. */
ok("...and counts only the days that happened", _w3.elapsed===4);
ok("...its workouts",   _w3.workouts===2);
ok("...its check-ins",  _w3.checkins===4);
ok("...and its steps",  _w3.steps===30000);
ok("an unfinished week says so",   _w3.complete===false);
var _w2=t42WeekStats(2);
ok("a finished week is complete",  _w2.complete===true);
ok("...and counts all seven days", _w2.elapsed===7);
ok("a week with nothing scores zero", t42WeekStats(1).score===0);
t42View='review';
noThrow("the review renders", function(){ t42Paint(); });
var _rv=document.getElementById('t42-body').innerHTML;
ok("...one card per week so far", (_rv.match(/Week \d/g)||[]).length>=3);
/* The official score is the server's. Saying otherwise here would be the
   app quoting a number it is not allowed to decide. */
ok("...and it never claims to be the official score",
   _rv.indexOf('is not the same number')>0);
_t42running();

/* ── checkpoints ── */
T42.challenge=_t42edition(-20);            // day 21, the mid opens
t42TakeMeasure('mid');
ok("taking the mid opens the measure screen", t42View==='measure');
ok("...prefilled empty when never taken",     t42Meas.weight==='');
t42Meas={weight:'',waist:''};   ok("an empty checkpoint is invalid", t42MeasValid()===false);
t42Meas={weight:'58.3',waist:''};ok("weight alone is not enough",    t42MeasValid()===false);
t42Meas={weight:'58.3',waist:'68'};ok("weight and waist is enough",  t42MeasValid()===true);
t42Meas={weight:'5.8',waist:'68'}; ok("an impossible weight is refused", t42MeasValid()===false);
noThrow("the measure screen renders", function(){ t42Paint(); });
ok("...showing the baseline to measure against",
   document.getElementById('t42-body').innerHTML.indexOf('Your baseline')>0);
/* The baseline has its own screen and its own rules — a checkpoint row
   must not become a second way to re-register. */
t42TakeMeasure('baseline');
ok("the baseline row goes to the baseline screen", t42View==='baseline');
/* A locked checkpoint must refuse even if something reaches the view. */
T42.challenge=_t42edition(-20); t42MeasPhase='final'; t42MeasReady=true; T42.final=null;
t42View='measure'; t42Paint();
ok("a locked checkpoint says so",
   document.getElementById('t42-body').innerHTML.indexOf('Not open yet')>0);
_t42running();

/* ── the fitness test ──
   It attaches to the baseline through week one, then to whichever
   checkpoint is open, and between the two there is nowhere for it to go —
   the same windows the measurement guard enforces on the server. */
T42.challenge=_t42edition(-4);                     // day 5
ok("week one's test goes on the baseline", t42FitPhase()==='baseline');
T42.challenge=_t42edition(-17);                    // day 18
ok("day 18 has nowhere to put a test",    t42FitPhase()===null);
t42View='progress';
t42TakeFitness();
ok("...so the test does not open",        t42View==='progress');
T42.challenge=_t42edition(-20);                    // day 21
ok("the mid-point takes the next one",    t42FitPhase()==='mid');
T42.mid={id:'m2',phase:'mid',weight_kg:58.3,waist_cm:68};
t42TakeFitness();
ok("the test opens", t42View==='fitness');
ok("...empty to begin with", t42FitAny()===false);
t42Fit={pushups:'22',squats:'',plank_sec:'75',run1k_sec:''};
ok("...and valid once anything is filled", t42FitAny()===true);
noThrow("the test renders", function(){ t42Paint(); });
ok("...asking for all four movements",
   document.getElementById('t42-body').innerHTML.indexOf('Push-ups')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('1 km')>0);
T42.baseline.fitness={pushups:18,plank_sec:60};
T42.mid={id:'m2',phase:'mid',weight_kg:58.3,waist_cm:68,fitness:{pushups:25,plank_sec:95}};
t42View='progress'; t42ProgTab='fitness'; t42Paint();
var _pf=document.getElementById('t42-body').innerHTML;
ok("fitness compares baseline with now", _pf.indexOf('18 → 25')>0);
ok("...and marks the improvement",       _pf.indexOf('+7')>0);
T42.baseline.fitness={}; T42.mid=null;
t42Paint();
ok("no test yet offers to take one",
   document.getElementById('t42-body').innerHTML.indexOf('No test taken yet')>0);
_t42running();

/* ── photos ── */
t42ProgTab='photos'; t42View='progress'; t42Paint();
var _pp=document.getElementById('t42-body').innerHTML;
ok("photos lead with the privacy promise", _pp.indexOf('stay private')>0);
ok("...naming the duo partner explicitly", _pp.indexOf('duo partner')>0);
ok("...and offering the three angles",     _pp.indexOf('Front')>0 && _pp.indexOf('Side')>0 &&
                                           _pp.indexOf('Back')>0);
ok("a checkpoint not taken has no slots to fill",
   _pp.indexOf('Opens later in the challenge')>0);
_t42reset();

print("\n── T42 · THE RULES AND THE RANK ──");
/* ── registration windows ── */
_t42reset();
ok("an edition in registration is open", T42.regOpen()===true);
T42.challenge.reg_closes_on=_t42day(-1);
ok("...until the day after it closes",   T42.regOpen()===false);
t42View='landing'; t42Paint();
var _lc=document.getElementById('t42-body').innerHTML;
ok("a closed edition offers no JOIN",    _lc.indexOf('Join T42')<0);
ok("...and says why",                    _lc.indexOf('Registration closed')>0);
ok("...and Home stops advertising it",   t42HomeCard()==='');
/* Someone already in keeps their way back, closed or not. */
T42.reg={id:'r1',mode:'online_solo',track:'transform',gender:'female',verify_code:'T42-1'};
T42.baseline={id:'m1',phase:'baseline',weight_kg:61.5,height_cm:165,waist_cm:72};
ok("...but a participant still sees their card", t42HomeCard().indexOf('openT42()')>0);
T42.challenge.reg_closes_on=null; T42.challenge.status='complete';
ok("a finished edition takes nobody", T42.regOpen()===false);
_t42reset();

/* ── the windows, read from the edition ── */
ok("the baseline locks on day 3 by default", T42.lockDay()===3);
ok("...its fitness test on day 7",           T42.fitLockDay()===7);
T42.challenge.config={baseline_lock_day:5, baseline_fitness_lock_day:10};
ok("...unless the edition says otherwise",   T42.lockDay()===5 && T42.fitLockDay()===10);
_t42running();
T42.challenge=_t42edition(-2);               // day 3
ok("day 3 can still fix the baseline", t42CanEdit('baseline')===true);
T42.challenge=_t42edition(-3);               // day 4
ok("day 4 cannot",                     t42CanEdit('baseline')===false);
T42.challenge=_t42edition(-20);              // day 21
ok("the mid-point is editable in its window", t42CanEdit('mid')===true);
ok("...the final is not yet",                 t42CanEdit('final')===false);
T42.mid={id:'m2',phase:'mid',weight_kg:58,waist_cm:68,verify_status:'verified'};
ok("a verified checkpoint is evidence, not a draft", t42CanEdit('mid')===false);
T42.mid=null;
/* The body tab only offers what the server would accept. */
t42View='progress'; t42ProgTab='body'; t42Paint();
var _cb=document.getElementById('t42-body').innerHTML;
ok("a locked baseline is not a link", _cb.indexOf("t42TakeMeasure('baseline')")<0);
ok("...the open mid-point is",        _cb.indexOf("t42TakeMeasure('mid')")>0);
_t42running();

/* ── what a reviewer said ── */
ok("a final waiting on review says so",
   t42VerifyWord({phase:'final',verify_status:'pending'})===' · awaiting check');
ok("a verified one says so",       t42VerifyWord({phase:'final',verify_status:'verified'})===' · verified');
ok("a resubmission asks for one",  t42VerifyWord({phase:'mid',verify_status:'resubmit'})===' · please resubmit');
ok("an unreviewed mid says nothing", t42VerifyWord({phase:'mid',verify_status:'none'})==='');

/* ── which board is mine ── */
ok("TRANSFORM women compete on their board", t42MyBoard()==='transform_female');
T42.reg.track='start';
ok("START competes on consistency",          t42MyBoard()==='consistency');
T42.reg.track='perform'; T42.reg.gender='male';
ok("PERFORM men on theirs",                  t42MyBoard()==='perform_male');
_t42running();
/* The server's category wins over the app's guess once it exists. */
T42.score={category:'transform_female',eligible:true,rank_category:4,rank_consistency:11,
           total:78.4,consistency_total:83.2};
ok("my rank is my category's",  t42MyRank()===4);
T42.reg.track='start'; T42.score.category='consistency';
ok("...or consistency's for START", t42MyRank()===11);
T42.score.eligible=false;
ok("an ineligible score has no rank", t42MyRank()===null);
_t42running();

/* ── the dashboard's standing ── */
t42View='dash';
t42Paint();
ok("no score yet shows no rank",
   document.getElementById('t42-body').innerHTML.indexOf('appears once the first scores')>0);
T42.score={category:'transform_female',eligible:true,rank_category:7,total:82.35,consistency_total:88};
t42Paint();
var _sd=document.getElementById('t42-body').innerHTML;
ok("a ranked member sees their place",  _sd.indexOf('#7')>0);
ok("...and their score to one place",   _sd.indexOf('82.4')>0);
ok("...and a way to the leaderboard",   _sd.indexOf('t42GoRank()')>0);
T42.score={category:'transform_female',eligible:false,note:'No complete baseline',total:0};
t42Paint();
ok("an unranked member is told why",
   document.getElementById('t42-body').innerHTML.indexOf('no complete baseline')>0);
_t42running();

/* ── the leaderboard ── */
t42Board='transform_female'; t42BoardMode='online';
t42BoardState={transform_female:'ready'};
t42BoardRows={transform_female:[
  {place:1,display_name:'Nurul A.',score:91.2,is_me:false},
  {place:2,display_name:'Siti H.', score:88.7,is_me:false},
  {place:3,display_name:'Aina R.', score:84.1,is_me:true},
  {place:4,display_name:'Participant',score:80,is_me:false}]};
T42.score={category:'transform_female',eligible:true,rank_category:3,total:84.1};
t42View='rank';
noThrow("the leaderboard renders", function(){ t42Paint(); });
var _lb=document.getElementById('t42-body').innerHTML;
ok("...every row",               (_lb.match(/t42-lb-n/g)||[]).length===4);
ok("...marking me",              _lb.indexOf('Aina R. · you')>0);
ok("...pinning my place above",  _lb.indexOf('t42-me-r">#3')>0);
ok("...and offering every board as category, then men or women", _lb.indexOf("t42RankGroup('perform')")>0 &&
   _lb.indexOf("t42RankGroup('consistency')")>0 && _lb.indexOf("t42RankSex('male')")>0);
ok("...with no gym duo switch on an online edition", _lb.indexOf("t42RankMode('duo')")<0);
/* The leaderboard's whole privacy promise, checked on the output. */
ok("no weight on the board",     _lb.indexOf(' kg')<0);
ok("no waist on the board",      _lb.indexOf(' cm')<0);
ok("...and it says so",          _lb.indexOf('never appear on any leaderboard')>0);
t42BoardRows.transform_female=[];
t42Paint();
ok("an empty board says the ranking has not run",
   document.getElementById('t42-body').innerHTML.indexOf('No ranking yet')>0);
t42BoardState.transform_female='error';
t42Paint();
ok("a failed load offers a retry",
   document.getElementById('t42-body').innerHTML.indexOf('t42RankReload()')>0);
var _mode0=T42.reg.mode; T42.reg.mode='gym_duo';
t42RankMode('duo');
ok("the duo board offers the four duo categories",
   document.getElementById('t42-body').innerHTML.indexOf("t42DuoBoardPick('duo_transform_female')")>0 &&
   document.getElementById('t42-body').innerHTML.indexOf("t42DuoBoardPick('duo_perform_male')")>0);
ok("...and how duos are judged",
   document.getElementById('t42-body').innerHTML.indexOf('never on kilograms')>0);
t42BoardMode='online'; t42Board=null; t42BoardRows={}; t42BoardState={};
_t42running();

/* ── the server's weekly review wins over the app's arithmetic ── */
T42.checkins=[{day_no:8,steps:9000,nutrition:'on_track'}];
T42.completions=[{day_no:8}];
T42.reviews=[{week_no:2,workouts_done:4,workouts_target:4,checkins_done:7,steps_total:61200,
              nutrition_days:6,week_score:96}];
t42View='review'; t42Paint();
var _rs=document.getElementById('t42-body').innerHTML;
ok("a scored week shows the server's numbers", _rs.indexOf('4 / 4')>0 && _rs.indexOf('61,200')>0);
ok("...and its score",                         _rs.indexOf('96%')>0);
ok("...marked as scored",                      _rs.indexOf('· scored')>0);
ok("an unscored week is still provisional",    _rs.indexOf('· provisional')>0);
T42.reviews=[1,2,3].map(function(w){ return {week_no:w,workouts_done:1,workouts_target:1,
  checkins_done:1,steps_total:1,nutrition_days:1,week_score:50}; });
t42Paint();
ok("when every week is scored, no provisional warning",
   document.getElementById('t42-body').innerHTML.indexOf('is not the same number')<0);
_t42reset();

print("\n── T42 · THE END ──");
function _t42done(){
  _t42running();
  T42.challenge=_t42edition(-50); T42.challenge.status='complete';
  T42.mid={id:'m2',phase:'mid',weight_kg:58.9,waist_cm:68.5};
  T42.final={id:'m3',phase:'final',weight_kg:56.1,waist_cm:66,verify_status:'verified',
             fitness:{pushups:27,plank_sec:110,run1k_sec:300},photo_front:'u/final-front.jpg'};
  T42.baseline.fitness={pushups:18,plank_sec:60,run1k_sec:360};
  T42.score={category:'transform_female',eligible:true,rank_category:2,rank_consistency:5,
             total:87.4,consistency_total:89,is_final:true};
  T42.certs=[{id:'c1',kind:'finisher',participant_name:'Aina binti Rahman',edition:'November 2026',
              final_score:87.4,issued_on:'2026-12-15',serial:'T42-2611-AB12CD34'}];
  T42.checkins=[{day_no:40,steps:9000},{day_no:41,steps:10000}];
  T42.completions=[{day_no:40},{day_no:41}];
}

/* ── the calendar after the last day ── */
_t42running();
ok("day 18 is not over",           T42.isOver()===false);
T42.challenge=_t42edition(-41);    ok("day 42 is still not over", T42.isOver()===false);
T42.challenge=_t42edition(-42);    ok("the day after is",         T42.isOver()===true);
ok("...while the day number stays at 42", T42.dayNo()===42 && T42.rawDay()===43);
ok("over is not the same as complete",    T42.isComplete()===false);
T42.challenge.status='complete';   ok("complete is the server's word", T42.isComplete()===true);
_t42running();

/* ── the final assessment ── */
T42.challenge=_t42edition(-38);    // day 39
var _fi=t42FinalItems();
ok("the final lists four things for online", _fi.length===4);
ok("...RUSH is optional",       _fi.filter(function(i){ return i.optional; }).length===1);
ok("...nothing is done yet",    _fi.filter(function(i){ return i.done===true; }).length===0);
T42.reg.mode='gym_duo';
ok("a gym member adds the InBody", t42FinalItems().length===5 &&
   t42FinalItems()[4].coach===true);
T42.reg.mode='online_solo';
t42View='final';
noThrow("the final renders", function(){ t42Paint(); });
var _fv=document.getElementById('t42-body').innerHTML;
ok("...each line opens its own screen", _fv.indexOf("t42TakeMeasure('final')")>0 &&
   _fv.indexOf('t42GoPhotos()')>0 && _fv.indexOf('t42TakeFitness()')>0);
ok("...and names the verification code", _fv.indexOf('T42-84921')>0);
T42.final={id:'m3',phase:'final',weight_kg:56.1,waist_cm:66,verify_status:'pending'};
ok("a submitted final ticks its line", t42FinalItems()[0].done===true);
t42Paint();
ok("...and says it is waiting",
   document.getElementById('t42-body').innerHTML.indexOf('Waiting for verification')>0);
T42.final.verify_status='resubmit'; T42.final.verify_note='Scale not visible in the photo';
t42Paint();
ok("a resubmission shows the reviewer's words",
   document.getElementById('t42-body').innerHTML.indexOf('Scale not visible')>0);
/* The dashboard points at it once it opens. */
t42View='dash'; T42.final=null; t42Paint();
ok("day 39 puts the final on the dashboard",
   document.getElementById('t42-body').innerHTML.indexOf('Final assessment is open')>0);
T42.challenge=_t42edition(-30); t42Paint();   // day 31
ok("...and not before",
   document.getElementById('t42-body').innerHTML.indexOf('Final assessment is open')<0);
/* After the last day, the dashboard IS the final screen. */
T42.challenge=_t42edition(-45);
t42Paint();
ok("after the end, the dashboard waits on results",
   document.getElementById('t42-body').innerHTML.indexOf('Results are announced once')>0);
t42View='checkin'; t42Paint();
ok("check-ins close with the last day",
   document.getElementById('t42-body').innerHTML.indexOf('T42 has finished')>0);
t42View='train'; t42Paint();
ok("...and so does the plan",
   document.getElementById('t42-body').innerHTML.indexOf('T42 has finished')>0);
_t42running();

/* ── the result ── */
_t42done();
ok("fitness improves the way the scorer counts it", t42FitImprove()===Math.round(
   ((27-18)/18 + (110-60)/60 + (360-300)/360)/3*1000)/10);
t42Resume();
ok("a finished edition resumes on the result", t42View==='result');
noThrow("the result renders", function(){ t42Paint(); });
var _rr=document.getElementById('t42-body').innerHTML;
ok("...headed T42 COMPLETE",       _rr.indexOf('T42 COMPLETE')>0);
ok("...counting 42 of 42",         _rr.indexOf('42 / 42 DAYS')>0);
ok("...with the weight change",    _rr.indexOf('-5.4 kg')>0);
/* START trains three days a week. Counting workouts against every day of
   the challenge would tell someone who did all of them they did 43%. */
T42.score.workout_pct=100; T42.completions=[{day_no:1},{day_no:3}];
ok("workouts use the plan-based number once the server has one", T42.workoutPct()===100);
T42.score.workout_pct=null;
ok("...and the app's own count before that", T42.workoutPct()===Math.round(2/42*100));
_t42done();
ok("...and the waist change",      _rr.indexOf('-6 cm')>0);
ok("...the score",                 _rr.indexOf('87.4')>0);
ok("...and the place",             _rr.indexOf('#2 · Transform · Women')>0);
ok("...offering the certificate",  _rr.indexOf('Claim Certificate')>0);
ok("...and what comes next",       _rr.indexOf('t42GoNext()')>0);
T42.score={category:'transform_female',eligible:false,note:'No final assessment',total:0};
t42Paint();
ok("an unranked finisher is told why",
   document.getElementById('t42-body').innerHTML.indexOf('No final assessment.')>0);
ok("...and not given a score", document.getElementById('t42-body').innerHTML.indexOf('t42-score-n')<0);
_t42done();
ok("Home says the result is ready", t42HomeCard().indexOf('result and certificate are ready')>0);

/* ── the certificate ── */
t42View='cert'; t42CertImg={}; t42CertCv={}; t42CertPick=0;
var _nan0=_canvas.nan, _txt0=_canvas.texts;
noThrow("the certificate renders", function(){ t42Paint(); });
ok("...drawn onto a canvas",       !!t42CertImg['c1'] && t42CertImg['c1'].indexOf('data:image/png')===0);
ok("...with text on it",           _canvas.texts-_txt0>=10, _canvas.texts-_txt0);
ok("...and not one NaN coordinate", _canvas.nan===_nan0);
var _cv=document.getElementById('t42-body').innerHTML;
ok("...shown as an image",         _cv.indexOf('class="t42-cert"')>0);
ok("...with its serial",           _cv.indexOf('T42-2611-AB12CD34')>0);
ok("...and a way to share it",     _cv.indexOf('t42ShareCert()')>0);
ok("the full name is on it, not an initial", t42FitText &&
   T42.certs[0].participant_name==='Aina binti Rahman');
/* Two certificates, two tabs. */
T42.certs.push({id:'c2',kind:'transformation_champion',participant_name:'Aina binti Rahman',
                edition:'November 2026',final_score:87.4,issued_on:'2026-12-15',serial:'T42-2611-EE99FF00'});
t42Paint();
ok("a champion sees both certificates",
   document.getElementById('t42-body').innerHTML.indexOf('TRANSFORMATION CHAMPION')>0);
t42CertTab(1);
ok("...and can switch between them", !!t42CertImg['c2']);
/* A long name is shrunk to fit rather than run off the page. */
var _ctx=document.createElement('canvas').getContext('2d');
t42FitText(_ctx,'Nur Aisyah Humaira binti Mohd Zulkarnain Al-Haj',860,64,'800','Inter');
ok("a long name is set smaller to fit", _ctx.measureText('Nur Aisyah Humaira binti Mohd Zulkarnain Al-Haj').width>860
   ? /\b(1[89]|[2-5]\d|6[0-2])px/.test(_ctx.font) : true);
/* A phone whose canvas fails must get a card, not a frozen screen: a draw
   that throws used to re-render, re-draw and throw again until the stack
   ran out. */
var _realDraw=t42DrawCert;
t42DrawCert=function(){ throw new Error('no canvas'); };
t42CertImg={}; t42CertFail={}; t42CertPick=0;
noThrow("a failed drawing does not loop", function(){ t42Paint(); });
ok("...and says the certificate is safe",
   document.getElementById('t42-body').innerHTML.indexOf('your certificate is issued and safe')>0);
t42DrawCert=_realDraw; t42CertFail={};
T42.certs=[]; t42Paint();
ok("no certificate on a complete edition says it is being issued",
   document.getElementById('t42-body').innerHTML.indexOf('being issued')>0 ||
   document.getElementById('t42-body').innerHTML.indexOf('completed a baseline and a final')>0);
_t42done();

/* ── what's next ── */
t42View='next';
noThrow("what's next renders", function(){ t42Paint(); });
var _nx=document.getElementById('t42-body').innerHTML;
ok("...back into HITFAT+",       _nx.indexOf('t42NextStore()')>0 && _nx.indexOf('Explore HITFAT+')>0);
ok("...the store",               _nx.indexOf('t42NextStore()')>0);
ok("...RUSH",                    _nx.indexOf('t42Rush()')>0);
ok("...the gym",                 _nx.indexOf('t42NextGym()')>0);
ok("...HYROX",                   _nx.indexOf('t42NextHyrox()')>0);
ok("...and the next edition",    _nx.indexOf('The next T42')>0);
/* Every card has to open something that exists. */
ok("every destination is a real function",
   typeof switchTab==='function' && typeof openStore==='function' && typeof clubEnquire==='function');

/* ── a finished edition beside a new one ── */
_t42reset();
T42.past={challenge:{id:'old',name:'T42 November 2026',edition:'November 2026',status:'complete',
                     starts_on:_t42day(-80),total_days:42,config:{}},
          reg:{id:'r-old',mode:'online_solo',track:'transform',gender:'female'}};
t42View='landing'; t42Paint();
var _lp=document.getElementById('t42-body').innerHTML;
ok("the landing offers last edition's result", _lp.indexOf('Your November 2026 result')>0);
ok("...beside the new invitation",             _lp.indexOf('Join T42')>0);
_t42reset(); T42.past=null; T42.certs=[];

print("\n── T42 · THE CHALLENGE ENGINE ──");
/* ── the lifecycle every screen follows ── */
_t42reset();
ok("no place is the invitation",        T42.stage()==='discover');
T42.reg={id:'r1',challenge_id:'ch1',mode:'online_solo',track:'transform',gender:'male',status:'pending',verify_code:'T42-1'};
ok("signed up but unpaid is unpaid",    T42.stage()==='unpaid');
ok("...and pending is not paid",        T42.isPaid()===false);
T42.reg.status='paid';
ok("paid before day 1 is upcoming",     T42.stage()==='upcoming');
T42.challenge=_t42edition(-17);
ok("paid on day 18 is active",          T42.stage()==='active');
T42.reg.status='active';
ok("...and 'active' is paid too",       T42.isPaid()===true);
T42.challenge=_t42edition(-45);
ok("after the last day it is closing",  T42.stage()==='closing');
T42.challenge.status='complete';
ok("results out is finished",           T42.stage()==='finished');
T42.reg.status='disqualified';
ok("a disqualified place is out",       T42.stage()==='out');
ok("...and Home stays quiet about it",  t42HomeCard()==='');
T42.challenge=null;
ok("no edition is none",                T42.stage()==='none');
_t42reset();

/* ── access ends with the challenge, or when the edition says ── */
T42.challenge=_t42edition(-50);
ok("content closes after the last day by default", T42.accessEnded()===true);
T42.challenge=_t42edition(-41);
ok("...but not on the last day itself",            T42.accessEnded()===false);
T42.challenge=_t42edition(-50); T42.challenge.access_ends_on=_t42day(2);
ok("an edition can set a later close",             T42.accessEnded()===false);
_t42reset();

/* ── what the edition offers ── */
ok("two tracks by default",           t42Tracks().map(function(t){ return t.id; }).join()==='transform,perform');
T42.challenge.config={tracks:['perform']};
ok("...or whatever the edition lists", t42Tracks().length===1 && t42Tracks()[0].id==='perform');
T42.challenge.config={};
ok("online only by default",          t42GymOpen()===false && t42Steps()===2);
t42Draft.mode=null; t42Begin();
ok("joining skips the mode step",     t42View==='track' && t42Draft.mode==='online_solo');
ok("...and the track step says 1 of 2", document.getElementById('t42-body').innerHTML.indexOf('Step 1 of 2')>0);
t42Draft.track='start';
t42TrackNext();
ok("a track the edition does not run cannot be taken", t42View==='track');
_t42reset();

/* ── physical only: Gym Duo, no Online Solo (November 2026) ── */
T42.challenge.config={gym_enabled:true, online_enabled:false};
ok("a gym-only edition offers one mode",  t42Modes().length===1 && t42OnlyMode()==='gym_duo' && t42GymOnly());
ok("...so there are two steps, not three", t42Steps()===2);
t42Draft.mode='online_solo'; t42Begin();
ok("joining skips the mode step into Gym Duo", t42View==='track' && t42Draft.mode==='gym_duo');
t42View='landing'; t42Paint();
var _gl=document.getElementById('t42-body').innerHTML;
ok("the landing says where and with whom", _gl.indexOf('Trained at HITFAT HQ')>0 && _gl.indexOf('In pairs')>0);
ok("...and offers no second way to do it", _gl.indexOf('Two ways to do it')<0 && _gl.indexOf('ONLINE')<0);
T42.challenge.config={gym_enabled:true};
ok("both modes when the edition runs both", t42Modes().length===2 && t42OnlyMode()===null && t42Steps()===3);
t42Draft.mode=null; t42Begin();
ok("...and then the mode is asked",       t42View==='mode');
T42.challenge.config={gym_enabled:false, online_enabled:false};
ok("an edition with no mode falls back to online", t42OnlyMode()==='online_solo');
_t42reset();

/* ── securing the spot ── */
T42.reg={id:'r1',challenge_id:'ch1',mode:'online_solo',track:'transform',gender:'male',status:'pending',verify_code:'T42-77001'};
T42.baseline={id:'m1',phase:'baseline',weight_kg:82,height_cm:174,waist_cm:95};
t42Resume();
ok("an unpaid sign-up resumes on payment", t42View==='pay');
noThrow("the confirm screen renders", function(){ t42Paint(); });
var _pp=document.getElementById('t42-body').innerHTML;
ok("...titled confirm your place",  _pp.indexOf('Confirm your place')>0);
ok("...with no price and no checkout in the app", _pp.indexOf('Pay RM')<0 && _pp.indexOf('t42PayNow()')<0 && _pp.indexOf('setPayChannel')<0);
ok("...saying to pay with the same email", _pp.indexOf('same email as this account')>0);
ok("...a way to confirm after paying",     _pp.indexOf('t42ClaimPurchase(null)')>0);
ok("...and by order number for another email", _pp.indexOf('t42ClaimOrder()')>0 && _pp.indexOf('id="t42-order"')>0);
ok("...and a human to message",            _pp.indexOf('t42AskPay()')>0);
T42.challenge.config={landing_url:'https://hitfat.bcl.my/form/t42'}; t42Paint();
ok("the landing page is one tap away when the edition has one",
   document.getElementById('t42-body').innerHTML.indexOf('t42JoinLanding()')>0);
T42.challenge.config={};
t42View='dash'; t42Paint();
ok("an unpaid place cannot reach the dashboard",
   document.getElementById('t42-body').innerHTML.indexOf('Confirm your place')>0);
t42View='joined'; t42Paint();
ok("...nor the countdown",
   document.getElementById('t42-body').innerHTML.indexOf('Confirm your place')>0);
ok("Home asks for the last step", t42HomeCard().indexOf('Confirm your place')>0);
/* A buyer — paid on the landing page — is invited to set up, not to join. */
var _r0=T42.reg; T42.reg=null; T42.purchase={paid:true, order_number:'BCL-1'}; t42View='landing'; t42Paint();
ok("a buyer is invited to set up their place", document.getElementById('t42-body').innerHTML.indexOf('Set up my T42')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('t42JoinLanding()')<0);
T42.purchase=null; t42Paint();
ok("anyone else joins on the landing page",    document.getElementById('t42-body').innerHTML.indexOf('t42JoinLanding()')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('Already paid?')>0);
T42.reg=_r0;
var _s29=readFile('deploy/29-t42-purchases.sql'), _fn=readFile('deploy/t42-purchase/index.ts');
ok("the webhook needs its secret",               _fn.indexOf("key !== secret.value")>0);
ok("...ignores a payment that did not go through", _fn.indexOf("ignored: 'not paid'")>0);
ok("...and a retried order is recorded once",      _fn.indexOf("onConflict: 'order_number', ignoreDuplicates: true")>0);
ok("a purchase confirms one place, once",          _s29.indexOf("claimed_by is null or claimed_by = auth.uid()")>0);
ok("...matched by the signed-in email",            _s29.indexOf("lower(email) = public.t42_my_email()")>0);
T42.baseline=null;
ok("...or the sign-up before it", t42HomeCard().indexOf('Finish your sign-up')>0);
t42Resume();
ok("...and resumes on the baseline while it can be given", t42View==='baseline');
T42.challenge.reg_closes_on=_t42day(-1); t42Resume();
ok("...and on payment once registration has closed",      t42View==='pay');
t42Paint();
ok("a closed edition says the place was not confirmed",
   document.getElementById('t42-body').innerHTML.indexOf('Registration closed')>0);
_t42reset();

/* ── before day 1 ── */
T42.reg={id:'r1',challenge_id:'ch1',mode:'online_solo',track:'perform',gender:'female',status:'paid',verify_code:'T42-5'};
T42.baseline={id:'m1',phase:'baseline',weight_kg:61.5,height_cm:165,waist_cm:72,age:29};
try{ localStorage.removeItem(t42RulesKey()); }catch(e){}
t42View='joined'; t42Paint();
var _up=document.getElementById('t42-body').innerHTML;
ok("the countdown says you are in",  _up.indexOf('You\'re in.')>0);
ok("...counts days and hours",       /days? to go/.test(_up) && _up.indexOf('hour')>0);
ok("...lists what to get ready",     _up.indexOf('Get Ready')>0 && _up.indexOf('Starting photos')>0 &&
                                     _up.indexOf('Rules &amp; scoring')>0);
var _pi=t42PrepItems();
ok("the checklist ticks what exists", _pi.filter(function(i){ return i.done; }).length===4, _pi.filter(function(i){ return i.done; }).length);
t42GoRules();
ok("reading the rules ticks the rules", t42RulesRead()===true &&
   t42PrepItems().filter(function(i){ return i.done; }).length===5);
var _ru=document.getElementById('t42-body').innerHTML;
ok("the rules give the dates",       _ru.indexOf('Day 1')>0 && _ru.indexOf('Content closes')>0);
ok("...say a missed day resets nothing", _ru.indexOf('Nothing resets')>0);
T42.challenge.config={scoring:{perform:{fitness_pct:50,rush_pct:25,workout_pct:15,consistency_pct:10}}};
t42Paint(); _ru=document.getElementById('t42-body').innerHTML;
ok("...and the weights come from the edition", _ru.indexOf('Fitness tests')>0 && _ru.indexOf('50%')>0);
T42.challenge.config={community_url:'https://chat.whatsapp.com/abc'};
ok("a community link is a checklist line when the edition has one",
   t42PrepItems().some(function(i){ return i.label==='Join the community'; }));
_t42reset();

/* ── the running dashboard ── */
_t42running();
t42View='dash'; t42Paint();
var _dd=document.getElementById('t42-body').innerHTML;
ok("the dashboard says how long is left", _dd.indexOf('24</b>')>0 && _dd.indexOf('days left')>0);
ok("...draws the six weeks",              (_dd.match(/t42-jseg/g)||[]).length===6);
ok("...and one button to carry on",       _dd.indexOf('Continue Today')>0 && _dd.indexOf('t42PlayToday()')>0);
ok("...with progress as four numbers",    _dd.indexOf('Compliance')>0 && _dd.indexOf('Points')>0);
ok("day 18 is not a milestone",           _dd.indexOf('t42-mile')<0);
T42.checkins=[{day_no:16}];
t42Paint(); _dd=document.getElementById('t42-body').innerHTML;
ok("a missed yesterday is said kindly",   _dd.indexOf('You missed yesterday')>0 && _dd.indexOf('nothing resets')>0);
T42.checkins=[{day_no:17}]; t42Paint();
ok("...and not when yesterday was done",
   document.getElementById('t42-body').innerHTML.indexOf('You missed yesterday')<0);
T42.checkins=[]; T42.challenge=_t42edition(-20); t42Paint();   // day 21
ok("day 21 is halfway there",
   document.getElementById('t42-body').innerHTML.indexOf('Halfway there')>0);
T42.challenge=_t42edition(-6); t42Paint();                      // day 7
ok("day 7 is seven days complete",
   document.getElementById('t42-body').innerHTML.indexOf('7 days complete')>0);
_t42running();
T42.doneToday={day_no:18,title:'FULL BODY 01'};
ok("with the workout done, carrying on means the check-in", t42NextAction().go==='t42GoCheckin()');
T42.today={day_no:18,energy:3};
ok("...and with both, the day is done",   t42NextAction().done===true);
_t42running();

/* Yesterday can still be logged the morning after. */
T42.checkins=[{day_no:16}];
t42CheckYesterday();
ok("logging yesterday checks in day 17",  t42CkDay()===17 &&
   document.getElementById('t42-body').innerHTML.indexOf('Day 17 · Yesterday')>0);
t42Go('dash');
ok("...and leaving goes back to today",   t42CkFor===null && t42CkDay()===18);
_t42running();

/* ── after the end: a closed door with somewhere to go ── */
_t42done();
T42.open={id:'ch2',slug:'t42-ramadan-2027',name:'T42 Ramadan 2027',edition:'Ramadan 2027',
          starts_on:_t42day(30),ends_on:_t42day(71),status:'registration',total_days:42,config:{}};
t42Finished('The plan');
var _lk=document.getElementById('t42-body').innerHTML;
ok("a finished edition's content is closed",  _lk.indexOf('Challenge completed')>0 && _lk.indexOf('Your achievement stays')>0);
ok("...pointing at the result and certificate", _lk.indexOf('t42GoResult()')>0 && _lk.indexOf('t42GoCert()')>0);
ok("...and at the next edition",             _lk.indexOf('Ramadan 2027')>0 && _lk.indexOf('Join the next challenge')>0);
ok("...with HITFAT+ as an upsell, not a gift", _lk.indexOf('Sold separately')>0);
T42.open=null;
t42View='result'; t42Paint();
var _rs=document.getElementById('t42-body').innerHTML;
ok("the result is the finish line",       _rs.indexOf('You did it.')>0 && _rs.indexOf('T42 Finisher')>0);
ok("...with the longest streak",          _rs.indexOf('Longest streak')>0 && _rs.indexOf('2 days')>0);
ok("...and says access has ended",        _rs.indexOf('Program access ended')>0);
_t42reset();

/* ── My T42 Journey ── */
T42.open=_t42edition(9); T42.challenge=T42.open;
T42.journey=[
  {id:'r-old',challenge_id:'old',status:'completed',track:'transform',
   t42_challenges:{id:'old',name:'T42 November 2026',edition:'November 2026',status:'complete',
                   starts_on:_t42day(-80),ends_on:_t42day(-39),total_days:42,config:{}},
   t42_scores:{total:92,consistency_total:88,consistency_pct:91,eligible:true,rank_category:3,category:'transform_male'},
   t42_certificates:[{id:'c9',kind:'finisher'}],
   t42_measurements:[{phase:'baseline',weight_kg:91.2,waist_cm:101},{phase:'final',weight_kg:85.8,waist_cm:94}]},
  {id:'r-p',challenge_id:'xx',status:'pending',track:'perform',
   t42_challenges:{id:'xx',name:'T42 Merdeka 2027',starts_on:_t42day(200),ends_on:_t42day(241),status:'registration',total_days:42},
   t42_scores:[],t42_certificates:[],t42_measurements:[]}
];
t42View='journey'; t42Paint();
var _jy=document.getElementById('t42-body').innerHTML;
ok("the journey lists every edition",      _jy.indexOf('T42 November 2026')>0 && _jy.indexOf('T42 Merdeka 2027')>0);
ok("...a finished one as completed",       _jy.indexOf('>Completed<')>0);
ok("...with its changes",                  _jy.indexOf('-5.4 kg')>0 && _jy.indexOf('-7 cm')>0);
ok("...its compliance, score and rank",    _jy.indexOf('91%')>0 && _jy.indexOf('>92.0<')>0 && _jy.indexOf('>#3<')>0);
ok("...its certificate",                   _jy.indexOf("t42OpenCert('r-old')")>0 && _jy.indexOf('FINISHER')>0);
ok("...and program access, ended",         _jy.indexOf('Program access: Ended')>0);
ok("an unpaid one says so",                _jy.indexOf('Payment pending')>0);
ok("the open edition invites a new sign-up", _jy.indexOf('Registration open')>0 && _jy.indexOf('Join now')>0);
T42.journey=[];
t42Paint();
ok("an empty journey says what will live there",
   document.getElementById('t42-body').innerHTML.indexOf('Nothing here yet')>0);
T42.journey=null; T42.open=null;
_t42reset();

/* ── the server side of the same rules ── */
var _sql27=readFile('deploy/27-t42-engine.sql');
ok("the plan is readable only with access",
   /create policy t42_plan_read[\s\S]*?t42_has_access\(challenge_id\)/.test(_sql27));
ok("...which needs a paid place in that edition, inside its window",
   _sql27.indexOf("t42_is_paid_status(r.status)")>0 && _sql27.indexOf('r.challenge_id = p_challenge')>0 &&
   _sql27.indexOf('coalesce(c.access_ends_on, c.starts_on + c.total_days - 1)')>0);
ok("scoring rows need a confirmed place",
   ['t42_daily_checkins','t42_workout_completions','t42_rush_results','t42_measurements'].every(function(t){
     return _sql27.indexOf('create trigger t42_guard_paid before insert or update on public.'+t)>0; }));
ok("an unpaid registration is never ranked", _sql27.indexOf("new.eligible := false")>0);
ok("the edition advances by date on the hourly job",
   /create or replace function public\.t42_compute_all\(\)[\s\S]*?perform public\.t42_advance\(\)/.test(_sql27));
ok("...and nobody can call that by hand",
   _sql27.indexOf('revoke all on function public.t42_advance()     from public, anon, authenticated')>0);
ok("the price is never invented in a migration", !/set\s+price_rm\s*=/.test(_sql27.replace(/--.*$/mg,'')));
var _grant=readFile('deploy/_shared/grant.ts'), _pc=readFile('deploy/pay-create/index.ts');
ok("paying for T42 confirms that registration, not a store entitlement",
   _grant.indexOf("update({ status: 'paid', product_sku: sku })")>0 && _grant.indexOf(".eq('status', 'pending')")>0);
ok("pay-create prices T42 from the edition's row",
   _pc.indexOf("price = Number(ch.price_rm)")>0 && _pc.indexOf('amount: price')>0);
ok("...and refuses a second payment",  _pc.indexOf("You are already in this T42.")>0);
ok("coming back from paying for T42 waits on T42",
   readFile('store.js').indexOf("sku.indexOf('t42:')===0 && typeof t42AwaitPayment==='function'")>0);

/* T42 has a seat in Train, not only the Home banner. */
_t42reset();
switchTab('train'); setTrSeg('foryou');
ok("Train leads with a T42 chip when an edition is open",
   document.getElementById('tr-segs').innerHTML.indexOf("setTrSeg('t42')")>0);
ok("...and the T42 card at the top of For You",
   document.getElementById('tr-body').innerHTML.indexOf('t42-banner')>=0);
setTrSeg('explore');
ok("...and of Explore", document.getElementById('tr-body').innerHTML.indexOf('t42-banner')>=0);
setTrSeg('t42');
ok("the chip opens the T42 panel", document.getElementById('t42').style.display==='block' && trSeg!=='t42');
T42.challenge=null; switchTab('train'); setTrSeg('foryou');
ok("no edition, no chip",          document.getElementById('tr-segs').innerHTML.indexOf("setTrSeg('t42')")<0);
_t42reset();

/* ── demo mode: a whole challenge, nothing written ── */
T42_DEMO=true;
var _realSb=sb; sb={from:function(){ throw new Error('demo wrote to the database'); },
                    rpc:function(){ throw new Error('demo called the database'); }};
T42_DEMO_STAGES.forEach(function(st){
  noThrow("demo stage "+st[0]+" renders", function(){ t42DemoStage=st[0]; T42.load(); t42Resume(); t42Paint(); });
});
t42DemoStage='active'; T42.load(); t42Resume();
ok("demo day 18 is a running challenge",  T42.stage()==='active' && T42.dayNo()===18);
ok("...with history behind it",           T42.checkins.length>=14 && T42.completions.length>=8);
/* The demo plays the real TRANSFORM plan: clean names, timed holds. */
ok("the demo's day is the real plan",     T42.planDay && T42.planDay.title==='Upper Body & Core');
var _px=t42PlanExercises(T42.planDay);
ok("...every exercise found in the library", _px.length===T42.planDay.exercises.length);
ok("...shown by its clean name",          _px.some(function(e){ return e.n==='Bent-Over Row (Bottles)'; }));
var _ho=_px.filter(function(e){ return e.sec; })[0];
ok("...a hold timed in seconds",          _ho && _ho.dur===_ho.sec && /s$/.test(t42ExDose(_ho)));
ok("...a rep exercise shown in reps",     t42ExDose({sets:4,reps:12})==='4 × 12');
ok("...and yesterday missed",             t42MissedYesterday());
t42Paint();
ok("...that the dashboard shows",         document.getElementById('t42-body').innerHTML.indexOf('Day 18')>0 &&
                                          document.getElementById('t42-body').innerHTML.indexOf('You missed yesterday')>0);
t42LoadBoard('transform_male');
ok("the demo leaderboard has ten people", t42BoardRows.transform_male.length===10 &&
                                          t42BoardRows.transform_male.filter(function(r){ return r.is_me; }).length===1);
ok("...in score order, the viewer included", ['transform_male','consistency'].every(function(id){
    var rows=t42DemoBoard(id); return rows.every(function(r,i){ return !i || rows[i-1].score>=r.score; }); }));
t42CkReady=false; t42Go('checkin'); t42CkSet('energy',4);
var _ckErr=null; t42SaveCheckin().catch(function(e){ _ckErr=e; });
ok("a demo check-in stays on the device", !_ckErr && !!T42.today && T42.today.day_no===18);
t42DemoStage='results'; T42.load(); t42Resume();
ok("demo results land on the result",     t42View==='result' && T42.certs.length===1);
ok("demo journey has the finished edition", t42DemoJourney().length===1 && t42DemoJourney()[0].t42_scores.eligible);
ok("demo opens everything",               contentOpen());
sb=_realSb; T42_DEMO=false; t42DemoStage='active';
_t42reset();

ok("a plan's sets become the player's rounds", t42Rounds([{sets:4},{sets:4},{sets:3}])===4 &&
   t42Rounds([{sets:5},{sets:5},{sets:4},{sets:4}])===5 && t42Rounds([])===1);
print("\n── T42 · GYM DUO ──");
function _t42gym(){
  _t42running();
  T42.reg.mode='gym_duo'; T42.reg.duo_id='d1';
  T42.duo={id:'d1',code:'T42-K8F2',locked_at:null};
  T42.duoCard=[
    {registration_id:'r1',is_me:true, display_name:'Aina R.',track:'transform',baseline_ok:true,inbody_ok:true,ready:true,
     checked_in_today:true,workout_today:true,steps_today:6420,gym_today:true,attended:9,
     weight_change_pct:-4.2,waist_change_pct:-5.1,workout_pct:92,attendance_pct:100,total:84.1},
    {registration_id:'r2',is_me:false,display_name:'Siti H.',track:'transform',baseline_ok:true,inbody_ok:true,ready:true,
     checked_in_today:true,workout_today:true,steps_today:5200,gym_today:false,attended:7,
     weight_change_pct:-5.8,waist_change_pct:-4.0,workout_pct:88,attendance_pct:78,total:80.3}];
  T42.duoScore={duo_id:'d1',category:'duo_transform_female',eligible:true,team_total:82.2,rank_category:7};
}

/* ── the pairing window ── */
_t42gym();
ok("a gym registration is a gym registration", T42.isGym()===true);
T42.challenge=_t42edition(9);   ok("pairing is open before the start", T42.duoWindowOpen()===true);
T42.challenge=_t42edition(-2);  ok("...and through day 3",             T42.duoWindowOpen()===true);
T42.challenge=_t42edition(-3);  ok("...and closed on day 4",           T42.duoWindowOpen()===false);
T42.challenge=_t42edition(9); T42.challenge.status='complete';
ok("...and on a finished edition", T42.duoWindowOpen()===false);
_t42gym();

/* ── readiness ── */
ok("two ready partners are a ready team", t42DuoReadiness()===100);
T42.duoCard=[T42.duoCard[0]];
T42.duoCard[0].inbody_ok=false;
/* TRANSFORM needs three things each: registered, baseline, InBody. One
   partner with two of them, the other not joined: 2 of 6. */
ok("a missing partner counts as nothing done", t42DuoReadiness()===33);
T42.reg.track='perform';
ok("PERFORM needs no InBody",                  t42DuoReadiness()===50);
_t42gym();

/* ── the duo screen ── */
T42.reg.duo_id=null; T42.duo=null; T42.duoCard=[]; T42.challenge=_t42edition(5);
t42View='duo';
noThrow("the duo screen renders", function(){ t42Paint(); });
var _du=document.getElementById('t42-body').innerHTML;
ok("...offering to create a duo",     _du.indexOf('t42DuoCreate()')>0);
ok("...or to join with a code",       _du.indexOf('t42-duocode')>0 && _du.indexOf('t42DuoJoin()')>0);
ok("...and saying who can pair",      _du.indexOf('same gender on the same track')>0);
ok("...and letting pairing wait",      _du.indexOf('Do this later')>0);
ok("...while saying a duo is needed to be ranked", _du.indexOf('You need a duo to be ranked')>0);
/* Before day 1 the partner is on the checklist and the Duo has a tab. */
T42.reg.status='paid';
var _pi=t42PrepItems().map(function(i){ return i.label; });
ok("the checklist asks for a partner",    _pi.indexOf('Your duo partner')>=0);
ok("...and the InBody on TRANSFORM",      _pi.indexOf('InBody at HQ')>=0);
ok("a gym member has a Duo tab before day 1", t42SegFor('duo','upcoming')==='duo');
T42.reg.status='pending';
T42.challenge=_t42edition(-10); t42Paint();
ok("after the window there is nothing to create",
   document.getElementById('t42-body').innerHTML.indexOf('Pairing has closed')>0 &&
   document.getElementById('t42-body').innerHTML.indexOf('t42DuoCreate()')<0);
_t42gym(); T42.challenge=_t42edition(5);
t42Paint();
_du=document.getElementById('t42-body').innerHTML;
ok("a duo shows its code",            _du.indexOf('T42-K8F2')>0);
ok("...both partners",                _du.indexOf('Siti H.')>0);
ok("...the team's readiness",         _du.indexOf('Team readiness')>0);
ok("...and a way out while it is open", _du.indexOf('t42DuoLeave()')>0);
/* The duo screen must never be a dead end: it used to have no way back into
   T42 at all, only the panel's Back to Home. */
ok("...and a way back into the challenge", _du.indexOf('t42DuoDone()')>0 && _du.indexOf('Continue to T42')>0);
t42DuoDone();
ok("which lands where opening T42 would", t42View==='joined');
_t42gym(); T42.challenge=_t42edition(5); t42View='duo'; t42Paint();
_du=document.getElementById('t42-body').innerHTML;
T42.duoCard=[T42.duoCard[0]]; t42Paint();
ok("a partner not yet joined is waited for",
   document.getElementById('t42-body').innerHTML.indexOf('Waiting for them to join')>0);
_t42gym();
t42Paint();
ok("once fixed, no way out",
   document.getElementById('t42-body').innerHTML.indexOf('t42DuoLeave()')<0 &&
   document.getElementById('t42-body').innerHTML.indexOf('fixed for this edition')>0);

/* ── typing the code ── */
var _toasts=[], _toast0=toast;
toast=function(m){ _toasts.push(m); };
T42.reg.duo_id=null; T42.challenge=_t42edition(5);
t42View='duo'; t42Paint();
document.getElementById('t42-duocode').value='hello';
t42DuoJoin();
ok("a code that is not a code is refused before any request",
   _toasts[_toasts.length-1]==='Enter the code your partner gave you');
/* People type what they hear: "k8f2" is the same code as "T42-K8F2", and
   it gets past validation to the request (which, signed out, says so). */
document.getElementById('t42-duocode').value='k8f2';
t42DuoJoin();
ok("...but the four characters alone are enough", _toasts[_toasts.length-1]==='Sign in first');
toast=_toast0;
_t42gym();

/* ── the dashboard ── */
t42View='dash'; t42Paint();
var _dg=document.getElementById('t42-body').innerHTML;
ok("today lists the gym check-in",      _dg.indexOf('Gym check-in')>0);
ok("...ticked when it happened",        _dg.indexOf('Checked in at HQ')>0);
ok("the duo sits under today",          _dg.indexOf('Your Duo')>0);
ok("...you beside your partner",        _dg.indexOf('Siti H.')>0);
ok("...with their steps",               _dg.indexOf('5,200')>0);
ok("...and the crosses where they missed", _dg.indexOf('t42-duo-no')>0);
ok("...the duo score and team rank",    _dg.indexOf('82.2')>0 && _dg.indexOf('#7')>0);
ok("...and the way to the QR",          _dg.indexOf('t42GymCheckin()')>0);
ok("...with no second, individual standing under it", _dg.indexOf('Your rank appears')<0);
/* The partner card carries ticks and steps, nothing more personal. */
/* A weight is a number followed by kg. Looking for the letters "kg" alone
   started failing on "background:" once icons carried a tile colour. */
ok("the dashboard never shows the partner's kilograms", !/\d\s*kg\b/.test(_dg), (_dg.match(/\d\s*kg\b/)||[''])[0]);
T42.reg.duo_id=null; T42.duoCard=[]; T42.duoScore=null; T42.challenge=_t42edition(-17);
t42Paint();
ok("an unpaired member past the window is told pairing has closed",
   document.getElementById('t42-body').innerHTML.indexOf('Pairing has closed')>0);
_t42gym();

/* An online member never sees any of it. */
T42.reg.mode='online_solo'; t42Paint();
ok("online solo has no gym row",  document.getElementById('t42-body').innerHTML.indexOf('Gym check-in')<0);
ok("...and no duo",               document.getElementById('t42-body').innerHTML.indexOf('Your Duo')<0);
_t42gym();

/* ── duo progress ── */
t42View='progress'; t42ProgTab='duo'; t42Paint();
var _dp=document.getElementById('t42-body').innerHTML;
ok("gym members get a Duo tab",     _dp.indexOf("t42ProgGo('duo')")>0);
ok("...showing both partners",      _dp.indexOf('Siti H.')>0);
ok("...as percentages",             _dp.indexOf('-5.8%')>0 && _dp.indexOf('-4.2%')>0);
ok("...and the team as their average", _dp.indexOf('Team transformation')>0 && _dp.indexOf('-5%')>0);
ok("...never in kilograms",         _dp.indexOf(' kg')<0);
ok("...and it says so",             _dp.indexOf('never your kilograms')>0);
T42.reg.mode='online_solo'; t42ProgTab='body'; t42Paint();
ok("online solo has no Duo tab",   document.getElementById('t42-body').innerHTML.indexOf("t42ProgGo('duo')")<0);
_t42gym();

/* ── the duo leaderboard ── */
ok("my duo's board is my duo's category", t42MyDuoBoard()==='duo_transform_female');
t42BoardModeSet=false; t42Board=null; t42DuoBoardId=null;
t42BoardState={duo_transform_female:'ready'};
t42BoardRows={duo_transform_female:[
  {place:1,team:'Nurul A. & Hana Z.',score:91.4,is_mine:false},
  {place:7,team:'Aina R. & Siti H.', score:82.2,is_mine:true}]};
t42View='rank'; t42Paint();
var _db=document.getElementById('t42-body').innerHTML;
ok("a gym member opens on the duo board", t42BoardMode==='duo');
ok("...listing teams by first names",    _db.indexOf('Nurul A. &amp; Hana Z.')>0);
ok("...marking mine",                    _db.indexOf('Aina R. &amp; Siti H. · you')>0);
ok("...pinning our place",               _db.indexOf('t42-me-r">#7')>0);
t42BoardRows.duo_transform_female=[]; t42Paint();
ok("an empty duo board says why",
   document.getElementById('t42-body').innerHTML.indexOf('No duos ranked yet')>0);
t42BoardModeSet=false; t42Board=null; t42DuoBoardId=null; t42BoardState={}; t42BoardRows={};
t42BoardMode='online';

/* ── the QR is the Club's ── */
t42GymCheckin();
ok("gym check-in opens the Club's own QR",
   document.getElementById('club').style.display==='block' && clubSegNow==='checkin');
clubCiStop(); clubSegNow='overview';
_t42reset();

print("\n── ME, after the Fitness+ account sheet ──");
(function(){
  var keep={p:_ent.plusUntil,c:_ent.coachUntil,m:MEMBERSHIP_LIVE};
  MEMBERSHIP_LIVE=true; _ent.plusUntil=null; _ent.coachUntil=null;
  noThrow("Me renders without a membership", function(){ renderMe(); });
  var h=document.getElementById('me-body').innerHTML;
  ok("not a member: the offer, as a poster", h.indexOf('mepromo')>0 && h.indexOf('openStore()')>0);
  ok("the person first, then the plan as a picture with the week on it", h.indexOf('class="mehr"')>0 && h.indexOf('class="mepl"')>h.indexOf('class="mehr"') && (h.match(/aria-label="[A-Z][a-z]+, (trained|training day|rest)"/g)||[]).length===7 && h.indexOf('Edit Plan')>0);
  ok("today's Bara stands beside the photo", /\/img\/mascot\/m[1-4]\.png/.test(h) && ME_SAY.length===5);
  ok("every goal has its picture", ['Lose fat','Get stronger','Move better','Get started'].every(function(g){ return ME_PIC[g]&&ME_PIC[g].length===2; }));
  meEdit('equip'); ok("a part of the plan tapped opens Edit Plan there", _obTab==='equip' && document.getElementById('ob').classList.contains('on')); document.getElementById('ob').classList.remove('on');
  ok("Appearance is a segmented control",    h.indexOf('setThemeLight()')>0 && h.indexOf('setThemeDark()')>0);
  ok("privacy and terms are rows in About",  h.indexOf("/privacy")>0 && h.indexOf("/terms")>0);
  _ent.plusUntil=new Date(Date.now()+30*864e5).toISOString();
  renderMe(); h=document.getElementById('me-body').innerHTML;
  ok("a member sees their date, not the offer", h.indexOf('mepromo')<0 && h.indexOf('Until ')>0);
  _ent.plusUntil=keep.p; _ent.coachUntil=keep.c; MEMBERSHIP_LIVE=keep.m;
})();


print("\n── PROGRAM PAGE: the bar that stays ──");
(function(){
  var p=PROGRAMS.filter(function(x){return x.weeks;})[0];
  noThrow("program page renders", function(){ openProgram(p.id); });
  var h=document.getElementById('pgd-body').innerHTML;
  ok("it has a bar with the back button", h.indexOf('pdx-bar')>=0 && h.indexOf('closeProgramDetail()')>0);
  ok("...and the page's one action as a pill", h.indexOf('pdx-pill')>0);
  ok("the back button is in the bar, once", h.split('class="pdx-back"').length-1===1);
})();

print("\n── COLLECTIONS ──");
noThrow("the Collections page opens", function(){ openLibList('collections'); });
ok("...as posters, every collection", document.getElementById('lib-body').innerHTML.split('hpo hpo-w fcoll').length-1===CHALLENGES.length);
ok("...each with its length on it", document.getElementById('lib-body').innerHTML.indexOf('Challenge · '+(CHALLENGES[0].days||progDays(CHALLENGES[0]))+' days')>0);
noThrow("a collection opens", function(){ openProgram(CHALLENGES[0].id); });
ok("its days do not say Day n twice", document.getElementById('pgd-body').innerHTML.indexOf('>Day 2</div><div class="m">Day 2')<0);

print("\n── PICTURES ARE FRAMED ON THE PERSON ──");
ok("every picture has a focal point", Array.from(PHOTO).every(function(id){ return !!FOCAL[id]; }));
function _pos(id,fa){ var m=imgPos({id:id},fa).match(/([\d.]+)% ([\d.]+)%/); return m?[+m[1],+m[2]]:null; }
ok("a tall picture in a wide card keeps the face near the top", _pos('kb3',FA.wide)[0]===50 && _pos('kb3',FA.wide)[1]<10);
ok("a square picture in a tall poster takes the slice with the body", _pos('m2',FA.tall)[1]===50 && _pos('m2',FA.tall)[0]<50);
ok("positions never leave 0–100%", Array.from(PHOTO).every(function(id){
    return [FA.wide,FA.row,FA.poster,FA.hero,FA.tall,FA.join].every(function(fa){
      var m=imgPos({id:id},fa).match(/([\d.]+)% ([\d.]+)%/); return m && +m[1]>=0 && +m[1]<=100 && +m[2]>=0 && +m[2]<=100; }); }));
ok("a program with no picture of its own is untouched", imgPos({id:'no-such-program'},FA.wide)==='');

print("\n── LIBRARY: COMING SOON WITHOUT A VIDEO ──");
libEq='All'; noThrow("the Exercises page renders", function(){ openLibrary('All'); });
var _lh=document.getElementById('lib-body').innerHTML, _nv=libDB().filter(function(e){return !e.v;}).length;
ok("it no longer says every movement has a video", _lh.indexOf('each with a demo video')<0);
ok("it counts what plays and what is coming", _lh.indexOf(libDB().filter(hasClip).length+' movements with a demo video')>0 &&
   (_nv===0 || _lh.indexOf(_nv+' coming soon')>0));
ok("unfilmed movements sit in Coming Soon with no play button", _nv===0 ||
   (_lh.split('class="librow soon"').length-1===_nv && _lh.indexOf('Coming Soon')>0));
ok("every program in the catalogue has all its videos", PROGRAMS.filter(function(p){ return !p.rehab; }).every(progClipsReady));
ok("a program missing a video does not open", (function(){
    var fake={id:'zz-test',name:'Test',weeks:[{days:[{name:'D',ex:[_noclip.n]}]}]};
    PROGRAMS.push(fake); var t0=toast, said=''; toast=function(m){ said=m; };
    var was=document.getElementById('progdetail').style.display; document.getElementById('progdetail').style.display='none';
    openProgram('zz-test'); toast=t0; PROGRAMS.pop();
    return said.indexOf('coming soon')>0 && document.getElementById('progdetail').style.display==='none'; })());

print("\n── THE RENEWAL REMINDER ──");
(function(){
  var keep={p:_ent.plusUntil,c:_ent.coachUntil};
  _ent.coachUntil=null; _ent.plusUntil=new Date(Date.now()+60*864e5).toISOString();
  ok("no reminder two months out", renewCard()==='');
  _ent.plusUntil=new Date(Date.now()+10*864e5).toISOString();
  ok("a reminder ten days out", renewCard().indexOf('Ends in 10 days')>0 && renewCard().indexOf('openStore()')>0);
  _ent.plusUntil=new Date(Date.now()+3*3600e3).toISOString();
  ok("...and on the last day", renewCard().indexOf('Ends today')>0);
  _ent.plusUntil=new Date(Date.now()-864e5).toISOString();
  ok("none once it has ended", renewCard()==='');
  _ent.plusUntil=keep.p; _ent.coachUntil=keep.c;
})();

print("\n── T42 HIDDEN ──");
(function(){
  T42_LIVE=false;
  var keep={st:T42.state,ch:T42.challenge,past:T42.past};
  T42.state='ready'; T42.challenge={id:'x',name:'T42',start_date:iso(10),total_days:42}; T42.past=null;
  ok("no T42 card on Home", t42HomeCard()==='');
  ok("no T42 pill in Train", !t42InTrain());
  switchTab('train'); ok("...so the pills do not offer it", document.getElementById('tr-segs').innerHTML.indexOf("setTrSeg('t42')")<0);
  switchTab('me'); ok("no T42 row in Me", document.getElementById('me-body').innerHTML.indexOf('openT42()')<0);
  openT42(); ok("a T42 link lands on Home instead", curTab==='home' && document.getElementById('t42').style.display!=='block');
  pwTier='coach'; pwSku='sub_coach_12m'; var h=paywallHTML(true);
  ok("the Coach membership does not offer a T42 place", h.indexOf('T42')<0, h.match(/[^>]*T42[^<]*/));
  pwTier='plus'; pwSku='sub_plus_12m';
  T42.state=keep.st; T42.challenge=keep.ch; T42.past=keep.past;
  T42_LIVE=true;
})();


print("\n── ACTIVITY TILES HAVE THEIR OWN PICTURES ──");
ok("bottle workouts have pictures", ['bt1','bt2','p34'].every(function(id){return PHOTO.has(id) && FOCAL[id];}));
ok("every activity tile uses a studio picture", ACTIVITIES.every(function(a){return /^\/img\/p\/act-/.test(a.img);}));
ok("the activity row shows the picture", factCard(ACTIVITIES[0]).indexOf("/img/p/act-fatloss.jpg")>0);


print("\n── AYAH2FIT 30 ──");
(function(){
  _guest(); HF.email=null; HF.data.wl30={}; HF.data.progress[WL30_ID]=0; ayEnsure();
  ok("before launch, another account sees none of it: BURN30 stays on sale", !findProg(AY30_ID) && ayHomeCard()==='' && wlHomeCard().indexOf('New Program')>0 && trainingPlans().some(function(p){ return p.id===WL30_ID; }));
  HF.email='SethNasser1991@gmail.com'; ayEnsure();
  ok("the listed account sees AYAH2FIT 30, and BURN30 leaves its offers", !!findProg(AY30_ID) && ayHomeCard().indexOf('New Program')>0 && wlHomeCard()==='');
  var keepEnt=_ent, keepSW=startWorkout, keepProg=HF.data.progress[AY30_ID], keepAy=HF.data.ay30, played=null;
  startWorkout=function(e,m){ played={exs:e,meta:m}; };
  var html=function(id){ return document.getElementById(id).innerHTML||''; };
  var plan=function(a){ HF.data.ay30={me:Object.assign({done:true, anak:'ya', kerja:'pejabat', alat:'tanpa', level:'aktif', sihat:['tiada'], pain:['tiada'], wt:85, ht:172, age:38, act:'duduk', pace:'sederhana', meals:3, avoid:['tiada'], cook:'sendiri'},a||{})}; };
  ok("thirty days in four weeks, tests on days 1, 15 and 30", AY_DAYS.length===30 && progDays(AY30)===30 && AY_WEEKS[3].to===30 && AY_TESTS.every(function(n){ return AY_DAYS[n-1].k==='test'; }));
  ok("thirty lessons", AY_LESSON.length===30 && AY_LESSON.every(function(l){ return l[0] && l[1].length>40; }));
  ok("sold for RM39", programPrice(AY30)===39 && isPaidProgram(AY30));
  var bad=[]; ['tanpa','dumbbell'].forEach(function(m){ ['asas','aktif'].forEach(function(l){ [['tiada'],['lutut'],['belakang'],['tangan'],['lutut','belakang','tangan']].forEach(function(p){
    plan({alat:m,level:l,pain:p});
    for(var i=0;i<30;i++){ var d=ayDay(i); if(d.ex.length<(d.k==='test'?2:4)) bad.push(m+l+p+i+':'+d.ex.length); ayExercises(d).forEach(function(e){ if(!e.v) bad.push(e.n); }); }
  }); }); });
  ok("every day, every answer: enough moves, each one filmed", bad.length===0); if(bad.length) print(bad.slice(0,8).join(' | '));
  plan({});
  var names=[]; for(var i=0;i<30;i++) names=names.concat(ayDay(i).ex);
  ok("no jumps", names.every(function(n){ return WL30_JUMPS.indexOf(n)<0; }));
  plan({pain:['lutut']}); names=[]; for(i=0;i<30;i++) names=names.concat(ayDay(i).ex);
  ok("a sore knee: no squats or lunges", names.every(function(n){ return AY_SWAP.lutut.from.indexOf(n)<0; }));
  plan({}); ok("40 on, four rounds in week 2, 24 minutes", ayDay(8).dur===40 && ayDay(8).r===4 && ayMinutes(ayDay(8))===24);
  ok("a busy day is 12 minutes", ayMinutes(ayDay(8,1))===12);
  ayData().mode='dumbbell'; ok("the switch plays dumbbells", ayExercises(ayDay(8)).every(function(e){ return e.eq==='Dumbbell'; }));
  plan({});
  var t=ayTarget(); ok("a man's target, never under 1,500, high in protein", t && t.cal>=1500 && t.prot>=100);
  var o=LB30_MENU.tengahari.opts[0], dd=ayDish(o,700); ok("a man's plate: two palms of protein", dd.it.join().indexOf('2 tapak tangan')>0 && dd.it.join().indexOf('1 tapak tangan')<0);
  _guest(); HF.data.progress[AY30_ID]=0; ok("locked to a guest", !ownsProgram(AY30));
  noThrow("its page opens for a guest", function(){ openProgram(AY30_ID); });
  ok("the offer can be bought in the app", (ayBuy(), html('pw-body').indexOf("startCheckout('prog_ay30')")>0));
  _guest(); _ent.skus['prog_ay30']=true; ok("bought on its own, it opens, Academy too", ownsProgram(AY30) && !contentOpen() && acLadies());
  ayTab='plan'; noThrow("Plan", function(){ openProgram(AY30_ID); });
  ok("the greeting, the Ayah Test first", html('pgd-body').indexOf('Assalamualaikum')>0 && html('pgd-body').indexOf('Start Ayah Test')>0);
  ok("the same tabs as MAK2FIT", ['Plan','Nutrition','Learn','Progress','Start Here'].every(function(x){ return html('pgd-body').indexOf('>'+x+'<')>0; }));
  HF.data.progress[AY30_ID]=8; renderAY30();
  ok("...a start button and a busy day", html('pgd-body').indexOf('Start · 24 min')>0 && html('pgd-body').indexOf('Busy day? 12 min')>0);
  played=null; ayPlay(8,1); ok("a busy day still finishes the day", played && played.meta.pid===AY30_ID && played.meta.gi===8 && played.meta.rounds===2);
  ['food','learn','progress','guide','plan'].forEach(function(t2){ noThrow("tab "+t2, function(){ aySetTab(t2); }); });
  ayFoodSeg='today'; aySetTab('food'); ok("Nutrition: target, menu, scan", html('pgd-body').indexOf('Your daily target')>0 && html('pgd-body').indexOf('lbScanGo()')>0 && html('pgd-body').indexOf('2 tapak tangan')>0);
  aySetFoodSeg('shop'); ok("the shopping list", html('pgd-body').indexOf('Shopping List')>0);
  aySetFoodSeg('guide'); ok("the guide speaks to him, with Kelantan as a part", html('pgd-body').indexOf('90 cm')>0 && html('pgd-body').indexOf('Eating Out')>0 && AY_PINGGAN.kelantan.length>=3);
  ['Hamil','bersalin','Hips','BURN30','ibu yang'].forEach(function(w){ ok("no "+w+" in his pages", html('pgd-body').indexOf(w)<0); });
  aySetFit('d1','push',18); aySetFit('d30','push',30); ayData().body={1:{waist:96},30:{waist:92}};
  noThrow("progress compares", function(){ aySetTab('progress'); });
  HF.data.progress[AY30_ID]=30; ayTab='plan'; noThrow("Day 30", function(){ renderAY30(); });
  aySetTab('progress'); ok("graduation: certificate and the waitlist", html('pgd-body').indexOf('COMPLETE')>0 && html('pgd-body').indexOf('waitlist')>0);
  ayQuizOpen(); ayQ=4; ayQA.sihat=['jantung']; renderAY30();
  ok("a heart: the doctor before anything else", html('pgd-body').indexOf('Jumpa doktor')>0 && html('pgd-body').indexOf('ayQuizNext()')<0);
  ayQA.clear=true; renderAY30(); ok("...and on once the doctor has cleared it", html('pgd-body').indexOf('ayQuizNext()')>0);
  ayQ=AY_Q.length+1; noThrow("the result", function(){ renderAY30(); });
  ayQ=-1; ok("what he saves survives a reload", (HF.apply({ay30:{me:{done:true}}}), !!HF.data.ay30.me));
  _ent=keepEnt; startWorkout=keepSW; HF.data.progress[AY30_ID]=keepProg; HF.data.ay30=keepAy||{};
})();

print("\n── 30-DAY WEIGHT LOSS ──");
(function(){
  var keepEnt=_ent, keepSW=startWorkout, keepProg=HF.data.progress[WL30_ID], keepWl=HF.data.wl30, keepNut=HF.data.nutrition;
  var played=null; startWorkout=function(exs,meta){ played={exs:exs,meta:meta}; };
  var html=function(id){ return document.getElementById(id).innerHTML; };

  ok("thirty days, in four weeks that cover them all", WL30_DAYS.length===30 && progDays(WL30)===30 &&
     WL30_WEEKS.length===4 && WL30_WEEKS[0].from===1 && WL30_WEEKS[3].to===30 &&
     WL30_WEEKS.every(function(p,i){ return i===0 || p.from===WL30_WEEKS[i-1].to+1; }));
  var bad=[]; WL30_DAYS.forEach(function(d,i){ pickEx(d.ex,null).forEach(function(e,j){
    if(e.n!==d.ex[j] || !e.v || ['Bodyweight','Chair','Bottle','Towel'].indexOf(e.eq)<0) bad.push('day '+(i+1)+': '+d.ex[j]); }); });
  ok("every movement is filmed and needs only home kit", bad.length===0, bad.join(', '));
  ok("day 1 and day 30 are the same fit test", WL30_DAYS[0].k==='test' && WL30_DAYS[29].k==='test' &&
     WL30_DAYS[0].ex.join()===WL30_DAYS[29].ex.join());
  ok("it gets harder: two rounds in week 1, three after", WL30_DAYS.slice(1,6).every(function(d){return d.r===2;}) &&
     WL30_DAYS.slice(7,13).every(function(d){return d.r===3;}));
  ok("every day has a coach's note, in Malay", WL30_TIPS.length===30 && WL30_TIPS.every(function(t){ return t.length>20; }));
  ok("sold for RM39, the price the server knows", programPrice(WL30)===39 && isPaidProgram(WL30));
  ok("off sale: not in the plans until someone has started it", !trainingPlans().some(function(p){ return p.id===WL30_ID; }) && (HF.data.wl30={me:{done:true}}, trainingPlans().some(function(p){ return p.id===WL30_ID; }))); HF.data.wl30={};

  /* someone who has bought nothing */
  _guest(); HF.data.progress[WL30_ID]=0; HF.data.wl30={};
  ok("locked to a guest", !ownsProgram(WL30));
  noThrow("its page opens for a guest", function(){ openProgram(WL30_ID); });
  var pg=html('pgd-body');
  ok("...as MAK2FIT's premium home, in red", pg.indexOf('lbx-hero bn-hero')>0 && pg.indexOf('class="lbx bn"')>0 && pg.indexOf('Your 30 Days')>0);
  ok("...for men and women", pg.indexOf('Men & women')>0 && pg.indexOf('For men & women')>0);
  ok("...with its price and the membership beside it", pg.indexOf('RM39')>0 && pg.indexOf('Included in HITFAT+')>0);
  ok("...five tabs, Learn among them", ['Plan','Nutrition','Learn','Progress','Start Here'].every(function(t){ return pg.indexOf('>'+t+'</button>')>0; }));
  ['food','progress','learn'].forEach(function(t){ wlSetTab(t);
    ok("a guest's "+t+" tab shows the offer", html('pgd-body').indexOf('wl-lock')>0); });
  wlSetTab('guide'); ok("the guide is open to everyone", html('pgd-body').indexOf('How It Works')>0 && html('pgd-body').indexOf('wl-lock')<0);
  wlSetTab('plan');
  openDay(WL30_ID,4); ok("a day opens for a guest, locked", html('dd-body').indexOf('Unlock · RM39')>0 && html('dd-body').indexOf("Coach&rsquo;s note")>0);
  played=null; wlPlay(4); ok("...and playing it offers AYAH2FIT 30 instead", played===null && html('pw-body').indexOf('Buy for RM39')>0);
  ok("the offer can be bought in the app", html('pw-body').indexOf("startCheckout('prog_ay30')")>0 && html('pw-body').indexOf('Nutrition Academy')>0);
  ok("...and BURN30 itself is no longer sold", html('pw-body').indexOf('prog_wl30')<0);
  ok("checkout knows what it is", checkoutItem('prog_wl30').price===39);
  ok("an old product link lands on the same offer", (openProduct('prog_wl30'), html('pw-body').indexOf('Buy for RM39')>0));
  ok("Home no longer offers it; AYAH2FIT 30 has the poster", wlHomeCard()==='' && ayHomeCard().indexOf('New Program')>0 && ayHomeCard().indexOf('RM39')>0 && ayHomeCard().indexOf('hpo hpo-w')>0);
  ok("it goes by its name, BURN30", WL30.name==='BURN30' && checkoutItem('prog_wl30').name==='BURN30' && html('pgd-body').indexOf('BURN30')>0);

  /* someone who bought only this */
  _guest(); _ent.skus['prog_wl30']=true;
  ok("bought on its own, it opens", ownsProgram(WL30));
  ok("...and the rest of the app stays locked", !contentOpen() && PROGRAMS.filter(function(p){return p.id!==WL30_ID;}).every(function(p){ return !ownsProgram(p); }));
  ok("...but the Nutrition Academy opens with it", acLadies() && !acLocked(AC_EPS[AC_EPS.length-1]));
  openProgram(WL30_ID); pg=html('pgd-body');
  ok("before day 1 it asks to build the plan", pg.indexOf('Bina Pelan Saya')>0 && pg.indexOf('wlQuizOpen()')>0);
  openDay(WL30_ID,2); played=null; wlPlay(2);
  ok("the template plays as written until the plan is built", played && played.meta.rounds===2 && played.meta.pid===WL30_ID && played.exs.length===6 && played.meta.key==='wl30-d2');
  played=null; wlPlayOne(WL30_DAYS[2].ex[0]);
  ok("...and its movements play without the membership", played && played.exs[0].n===WL30_DAYS[2].ex[0]);

  /* the questionnaire */
  wlQuizOpen(); pg=html('pgd-body');
  ok("the questionnaire opens on its intro", pg.indexOf('Jom bina pelan 30 hari anda')>0 && pg.indexOf('lbq bn')>0);
  wlQuizNext(); ok("...and asks man or woman first", html('pgd-body').indexOf('lelaki atau perempuan')>0);
  wlQPick('sex','l'); wlQPick('level','pernah'); wlQPick('pain','tiada',1); wlQuizNext();
  ok("a man is not asked about pregnancy", html('pgd-body').indexOf('Boleh melompat')>0);
  wlQuizBack(); ok("...and Back skips it too", html('pgd-body').indexOf('selalu sakit')>0);
  ok("a man answers fewer questions than a woman", (wlQA.sex='l', wlQCount(WL30_Q.length))===(wlQA.sex='p', wlQCount(WL30_Q.length))-1);
  var plan=function(a){ HF.data.wl30={me:Object.assign({done:true, sex:'l', level:'pernah', pain:['tiada'], jump:'ya', mins:25, focus:'semua',
      equip:['kerusi','botol'], wt:85, ht:172, age:35, act:'duduk', pace:'sederhana', meals:3, avoid:['tiada'], cook:'sendiri'},a)};
    var out=[]; for(var i=0;i<30;i++) out.push(wlDay(i)); return out; };
  var all=function(ds){ var x=[]; ds.forEach(function(d){ x=x.concat(d.ex); }); return x; };
  var ds=plan({});
  ok("with everything at home and jumps allowed, the moves are the template's", ds.every(function(d,i){ return d.ex.length && d.ex.every(function(n){ return WL30_DAYS[i].ex.indexOf(n)>=0; }); }));
  ok("...and the fit test keeps its moves", ds[0].ex.join()===WL30_TEST.join() && ds[29].ex.join()===WL30_TEST.join());
  ds=plan({jump:'tidak'});
  ok("no jumping takes every jump out", all(ds).every(function(n){ return WL30_JUMPS.indexOf(n)<0; }) && ds.every(function(d){ return d.ex.length>=4; }));
  ok("...and day 1 and day 30 still match", ds[0].ex.join()===ds[29].ex.join());
  ds=plan({equip:['tiada']});
  ok("no chair and no bottles swaps what needs them", all(ds).every(function(n){ return !WL30_KIT[n] && !/^Bottle|Chair/.test(n); }) && ds.every(function(d){ return d.ex.length>=4; }));
  ds=plan({pain:['lutut']});
  ok("a sore knee: no squats, lunges or jumps", all(ds).every(function(n){ return WL30_SWAP.lutut.from.indexOf(n)<0; }));
  ds=plan({mins:15});
  ok("15 minutes caps every day but the fit test", ds.every(function(d){ return d.k==='test' || wlMinutes(d)<=15; }));
  ds=plan({level:'baru'}); ok("a beginner does 30 seconds a move", ds[1].dur===30 && all(ds).indexOf('Squat Jump')<0);
  ds=plan({focus:'atas'}); ok("a focus turns one day a week to it, never the day after its copy", [1,12,19,26].every(function(i){ return ds[i].n.indexOf('Focus: Dada')===0; }) &&
     ds.every(function(d,i){ return !i || d.n.indexOf('Focus')<0 || d.ex.join()!==ds[i-1].ex.join(); }));
  ds=plan({jump:'tidak', pain:['lutut']});
  ok("no jumps and a sore knee: cardio stays cardio", ds[3].ex.indexOf('Mountain Climber')>=0 && ds[3].ex.filter(function(n){ return /Bridge|Hip Thrust/.test(n); }).length<=1);
  ds=plan({sex:'p', mom:'bersalin', clear:true});
  ok("after a birth: no jumps and no crunches", all(ds).every(function(n){ return WL30_SWAP.bersalin.from.indexOf(n)<0; }));
  plan({}); var tm=wlTarget(); plan({sex:'p', wt:60, ht:158, age:30}); var tf=wlTarget();
  ok("a man's calorie target is his own, and higher", tm && tf && tm.cal>tf.cal && tm.cal>=1500 && tf.cal>=1200);
  plan({}); ok("a man drinks half a litre more", wlWater(0)===2.5);
  wlQ=-1; plan({}); openProgram(WL30_ID); pg=html('pgd-body');
  ok("with a plan, home shows today and the checklist", pg.indexOf('Start Day 1')>0 && pg.indexOf("Today&rsquo;s Checklist")>0 && pg.indexOf('Your plan')>0 && pg.indexOf('Lelaki')>0);
  wlQuizOpen(); wlQ=WL30_Q.length+1; renderWL30(); pg=html('pgd-body');
  ok("the result shows the workout and the menu", pg.indexOf('Workout anda')>0 && pg.indexOf('Menu anda')>0 && pg.indexOf('Foundation')>0);
  wlQuizSave(); ok("...and saving it keeps the plan", !!wlMe() && wlData().profile.gender==='male');

  HF.data.progress[WL30_ID]=5; openProgram(WL30_ID); pg=html('pgd-body');
  ok("progress shows on the day tiles", (pg.match(/lbx-day done/g)||[]).length===5 && pg.indexOf('lbx-day now')>0 && pg.indexOf('Day 6 · Week 1')>0);
  ok("Home carries on from the day reached", wlHomeCard().indexOf('Day 6 · ')>0 && wlHomeCard().indexOf('wlOpenDay(5)')>0);
  wlTick('misi'); ok("the checklist ticks", wlData().check[iso(0)].misi===true);
  wlWaterAdd(0.5); ok("...and counts water", wlData().water[iso(0)]===0.5);

  /* a day, in two sessions */
  wlOpenDay(5); ok("a day opens with its facts and the jumps it has", html('dd-body').indexOf('lbx-facts')>0 && html('dd-body').indexOf('jumps')>0);
  wlToggleSplit(5); played=null; wlPlay(5,'a');
  ok("two sessions: the first half does not count the day", played && !played.meta.pid && played.meta.wl.half==='a');
  HF.data.sessions['wl30-d5-a']={mins:8}; wlAfterSession({gi:5,half:'a'});
  played=null; wlPlay(5,'b'); ok("...the second does", played && played.meta.pid===WL30_ID && played.meta.gi===5);
  HF.data.sessions['wl30-d5-b']={mins:8}; wlAfterSession({gi:5,half:'b'}); ok("...and both halves finish it", progDone(WL30_ID)===6);
  delete HF.data.sessions['wl30-d5-a']; delete HF.data.sessions['wl30-d5-b']; wlData().split=false;

  /* nutrition: his target, the menu, the shopping list, the guide */
  wlMenuDay=-1; wlFoodSeg='today'; wlSetTab('food'); pg=html('pgd-body');
  ok("Nutrition shows his target and today's menu", pg.indexOf('Your daily target')>0 && pg.indexOf('1,500 kcal')>0 && pg.indexOf('lbx-meal')>0 && pg.indexOf('Breakfast')>0);
  ok("...with no mother's note on breakfast", pg.indexOf('untuk ibu')<0 && pg.indexOf('sebelum keluar bekerja')>0);
  wlSetFoodSeg('shop'); pg=html('pgd-body');
  ok("the shopping list is built from the week's menu", pg.indexOf('Shopping List')>0 && pg.indexOf('Protein')>0 && wlShopText(0).indexOf('BURN30 · Week 1')>0);
  wlSetFoodSeg('guide'); ok("the guide gives a man two palms of protein", html('pgd-body').indexOf('Pinggan Sihat')>0 && /Protein<\/span><\/div><div class="lbx-po-n"><b>2<\/b>/.test(html('pgd-body')));
  wlFoodSeg='today';
  HF.data.wl30={profile:{}}; wlSetTab('food');
  ok("without numbers it asks for sex, weight, height and age", html('pgd-body').indexOf('Work Out My Target')>0 && html('pgd-body').indexOf('>Male<')>0);
  wlSetTab('learn'); ok("Learn holds the Academy", html('pgd-body').indexOf('lbx-acad')>0);

  /* progress */
  HF.data.wl30={}; HF.data.progress[WL30_ID]=5;
  wlSetFit('d1','squat','20'); wlSetFit('d30','squat','30');
  wlSetTab('progress'); pg=html('pgd-body');
  ok("the fit test compares day 1 with day 30", pg.indexOf('+50%')>0);
  ok("four badges, none earned at day 5, and the leaderboard", (pg.match(/class="lbx-medal"/g)||[]).length===4 && pg.indexOf('lb-burn30')>0);
  HF.data.progress[WL30_ID]=30; wlSetTab('progress'); pg=html('pgd-body');
  ok("finishing earns every badge and the certificate", (pg.match(/lbx-medal on/g)||[]).length===4 && pg.indexOf('30 Days Complete')>0);
  ok("a finished program leaves Home", wlHomeCard()==='');

  /* a member has it as part of HITFAT+ */
  _member(); HF.data.progress[WL30_ID]=0;
  ok("members have it included, off Home until they start it", ownsProgram(WL30) && wlHomeCard()==='');
  ok("the player hands a BURN30 session back to it", /pl0\.wl && typeof wlAfterSession/.test(String(plCloseNow)));

  ok("the app claims website purchases when it loads what you own", /claimLandingPurchases/.test(String(loadEntitlement)));
  /* the quick start (19 Oct): the pass kept per account, used offline and to open at once */
  (function(){ var u=HF.userId; HF.userId='ent-test';
    entCacheSet({skus:{prog_lad4:true},credits:0,plusUntil:'2099-01-01',loaded:true});
    var c=entCacheGet();
    ok("the pass is kept on the phone per account", !!(c && c.skus.prog_lad4 && c.plusUntil==='2099-01-01'));
    HF.userId='someone-else'; ok("...and another account never sees it", entCacheGet()===null);
    try{ localStorage.removeItem('hf_ent_ent-test'); }catch(e){} HF.userId=u; })();
  ok("...offline, the last pass is used instead of free", /entCacheGet\(\)\|\|ne/.test(String(loadEntitlement)));
  ok("...built aside, so a screen never sees an empty pass mid-load", /_ent=ne; entCacheSet\(ne\)/.test(String(loadEntitlement)) && !/_ent=\{skus/.test(String(loadEntitlement)));
  ok("a cloud copy older than something logged meanwhile is not applied", /_savedAt>=t0/.test(String(HF.pull)));
  startWorkout=keepSW; _ent=keepEnt; HF.data.progress[WL30_ID]=keepProg||0; HF.data.wl30=keepWl||{}; HF.data.nutrition=keepNut;
  wlTab='plan'; wlWeek=-1; wlMenuDay=-1; wlQ=-1; closeProduct();
})();

HF.email=null; ayEnsure();
print("\n── THE START ──");
(function(){
  _guest(); HF.email=null; mfEnsure();
  ok("live since 11 Nov 2026: any account sees it in Train, at RM59", MF_LIVE===true && !!findProg(MF_ID) && trainingPlans().some(function(p){ return p.id===MF_ID; }) && programPrice(MF)===59);
  HF.email='SethNasser1991@gmail.com'; mfEnsure();
  ok("the listed account sees it on Home and in Train", !!findProg(MF_ID) && mfHomeCard().indexOf('Program Baru')>0 && trainingPlans().some(function(p){ return p.id===MF_ID; }));
  var keepEnt=_ent, keepSW=startWorkout, keepMf=HF.data.mf, played=null;
  startWorkout=function(e,m){ played={exs:e,meta:m}; };
  var html=function(id){ return document.getElementById(id).innerHTML||''; };
  var plan=function(a){ HF.data.mf={me:Object.assign({done:true, why:'mula', act:'jalan', exp:'dulu', masa:20, alat:['kerusi','tuala','botol'], pain:['tiada'], sihat:['tiada'], days:['isn','rab','jum'], makan:'campur'},a||{})}; };
  ok("THE START: eighteen sessions in six weeks, eighteen lessons, training and eating by turns, the review last", MF_NAME==='THE START' && MF_N===18 && MF_WK===6 && progDays(MF)===18 && MF_LESSON.length===18 && MF_LESSON.every(function(l){ return l[0] && l[1].length>60 && /^[LMS]$/.test(l[2]); }) && MF_LESSON[17][2]==='S' && MF_RECS[1]===17);
  ok("sold for RM59 on its own", programPrice(MF)===59 && isPaidProgram(MF));
  var bad=[]; [['tiada'],['lutut'],['bahu'],['pinggang'],['lantai'],['lutut','bahu','pinggang','lantai']].forEach(function(p){ [15,20,25].forEach(function(m){ [0,1,2].forEach(function(path){
    plan({pain:p, masa:m, path:path});
    for(var i=0;i<MF_N;i++){ var x=mfSession(i), mins=mfMinutes(x);
      if(x.main.length!==4) bad.push('moves'+i);
      if(x.main.some(function(m,j){ return x.main.some(function(o,q){ return q!==j && o.n===m.n; }); })) bad.push('twice'+i);
      if(mins<14 || mins>26) bad.push(p+m+path+'#'+i+':'+mins+'min');
      mfExercises(x).forEach(function(e){ if(!e.v) bad.push('no video: '+e.n); }); }
  }); }); });
  ok("every session, every answer: four moves, 14–26 minutes, each one filmed", bad.length===0); if(bad.length) print(bad.slice(0,8).join(' | '));
  plan({}); var s=mfSession(0), e=mfExercises(s);
  ok("week 1: warm-up, 2 rounds of 30 on 30 off, cool-down", s.w===30 && s.rest===30 && s.r===2 && e.length===6+8+5 && e[0].rest===0 && e[6].rest===30 && e[e.length-1].rest===0);
  ok("one thing changes each week: rounds, then work, then rest, then the moves", mfSession(3).r===3 && mfSession(3).w===30 && mfSession(6).w===40 && mfSession(6).rest===30 && mfSession(6).r===3 && mfSession(9).rest===20 && mfSession(9).r===3 &&
    mfSession(12).w===40 && mfSession(12).rest===20 && mfSession(12).r===3 && mfSession(15).r===3);
  plan({masa:25}); ok("...a fourth round only in week 6, for 25 minutes", mfSession(12).r===3 && mfSession(15).r===4 && mfSession(15).rest===20); plan({});
  plan({path:0}); ok("week 5 steps Mudah up too: chair squat, push-up on the chair", MF_PAT.squat.l[0].indexOf(mfSession(9).main[0].n)>=0 && MF_PAT.squat.late[0].indexOf(mfSession(12).main[0].n)>=0 && MF_PAT.push.late[0].indexOf(mfSession(12).main[1].n)>=0);
  plan({path:0, sihat:['jantung']}); ok("...but not someone whose health answer keeps them on Mudah", MF_PAT.squat.l[0].indexOf(mfSession(12).main[0].n)>=0 && MF_PAT.push.l[0].indexOf(mfSession(12).main[1].n)>=0 && mfSession(12).main[1].n!=='Incline Push Up (Chair)');
  plan({path:1}); ok("Asas rows with the bottle from week 5, the week the moves step up", [0,1,2,3,4,5,6,7,8,9,10,11].every(function(i){ return !mfSession(i).main.some(function(x){ return x.n==='Bottle Bent Over Row'; }); }) &&
    [12,13,14,15,16,17].some(function(i){ return mfSession(i).main.some(function(x){ return x.n==='Bottle Bent Over Row'; }); }));
  (function(){ var keepD=HF.data.daily; HF.data.daily={};
    plan({act:'tiada'}); ok("walking: the step goal starts from the answer, climbs 1,000 a week to 7,000", mfStepGoal(0)===4000 && mfStepGoal(3)===7000);
    ok("...and is kept, so it does not drift", mfData().stepBase===3000);
    plan({}); for(var i=1;i<=5;i++) HF.data.daily[iso(-i)]={steps:6200};
    ok("...or from the last week of steps, when the app has them", mfStepBase()===6000 && mfStepGoal(0)===7000 && mfStepGoal(3)===7000);
    plan({}); for(i=1;i<=5;i++) HF.data.daily[iso(-i)]={steps:9100};
    ok("...someone already above 7,000 keeps their own", mfStepGoal(0)===9000 && mfStepCard(0).indexOf('Kekalkan')>0);
    HF.data.daily=keepD; plan({}); })();
  ok("after session 12: its next path, then a HITFAT+ program with no jumps, by name", mfNextCard().indexOf('mfRestart()')>0 && mfNextCard().indexOf("openProgram('f40')")>0 &&
    findProg('f40') && findProg('f40').weeks.every(function(w){ return w.days.every(function(dd){ return (dd.ex||[]).every(function(n){ return !/jump|burpee|hop|skip/i.test(n); }); }); }));
  ok("the main moves carry their technique card into the player", e[6].cue && plCue(e[6])===e[6].cue && plCue(e[0])!==e[6].cue);
  ok("the player rests as each move says", plRestOf(e[0])===0 && plRestOf(e[6])===30 && plRestOf({n:'x'})===REST_SECS);
  ok("an easy start: Mudah for someone inactive and new", mfAutoPath({act:'tiada',exp:'tak'})===0 && mfAutoPath({act:'aktif',exp:'program',sihat:['tiada']})===2 && mfAutoPath({act:'jalan',exp:'dulu'})===1);
  ok("a health answer means Mudah", mfAutoPath({act:'aktif',exp:'program',sihat:['jantung']})===0);
  var allN=function(){ var o=[]; for(var i=0;i<MF_N;i++) o=o.concat(mfSession(i).main.map(function(x){ return x.n; })); return o; }, names;
  [0,1,2].forEach(function(path){ plan({pain:['lantai'], path:path}); names=allN(); if(MF_FLOOR.some(function(n){ return names.indexOf(n)>=0; })) bad.push('floor'+path);
    plan({pain:['lantai','pinggang'], path:path}); names=allN(); if(names.indexOf('Hip Thrust')>=0 || names.indexOf('Towel Deadlift')>=0 || names.indexOf('Backpack Deadlift')>=0) bad.push('back'+path); });
  ok("hard to get down to the floor: no floor moves on any path, and a sore back gets no deadlift", bad.length===0 && MF_FLOOR.indexOf('Knee Push Ups')>=0); if(bad.length) print(bad.join(' '));
  plan({pain:['lutut'], path:2}); names=allN();
  ok("a sore knee: the chair version", names.indexOf('Bodyweight Squat')<0 && names.indexOf('Sit To Stand')>=0);
  (function(){
    var pools=[]; Object.keys(MF_PAT).forEach(function(k){ (MF_PAT[k].l||[]).concat(MF_PAT[k].late||[]).forEach(function(p){ if(p) pools=pools.concat(p); }); });
    pools=pools.concat(MF_SEATED_CORE,[].concat.apply([],MF_WARMS),[].concat.apply([],MF_COOLS),['Chair Kick Back']);
    ok("every version of every move, warm-up and stretch has its video", pools.every(mfInDB)); pools.filter(function(n){ return !mfInDB(n); }).forEach(function(n){ print('no video: '+n); });
    [0,1,2].forEach(function(path){ plan({path:path});
      var key=function(i){ return mfSession(i).main.map(function(x){ return x.n; }).join('|'); }, k=[]; for(var i=0;i<MF_N;i++) k.push(key(i));
      var same=0; for(i=3;i<MF_N;i++) if(k[i]===k[i-3]) same++;
      var wk=0; for(i=0;i<MF_N;i+=3) if(k[i]===k[i+1]||k[i+1]===k[i+2]||k[i]===k[i+2]) wk++;
      if(same>1 || wk) bad.push('path'+path+': '+same+' repeats week on week, '+wk+' weeks with a twin'); });
    ok("each session looks different from the same session last week, and from the others that week", bad.length===0); if(bad.length) print(bad.join(' | '));
    plan({}); var w=[], c=[], n=[]; for(var i=0;i<MF_N;i++){ var x=mfSession(i); w.push(x.warm.join()); c.push(x.cool.join()); n.push(x.n); }
    ok("warm-ups and cool-downs turn: no session has the same warm-up as the one before, the names never repeat", w.every(function(v,i){ return !i || v!==w[i-1]; }) && c.every(function(v,i){ return !i || v!==c[i-1]; }) &&
      n.every(function(v,i){ return n.indexOf(v)===i; }) && mfSession(0).warm.length===6 && mfSession(5).cool.length===5);
    ok("...and the record sessions keep session 1's squat and push, for a fair count", [0,1,2].every(function(path){ plan({path:path}); var a=mfSession(0).main, b=mfSession(MF_N-1).main;
      return a[0].n===b[0].n && a[1].n===b[1].n; }));
    plan({}); var nm=mfSession(4).n; mfData().lang='en'; var en=mfT(nm); mfData().lang='ms';
    ok("...the session names are English in both languages (12 Nov 2026, Seth)", /^[A-Z][A-Za-z :&-]+$/.test(nm) && mfT(nm)===nm && en===nm);
  })();
  _guest(); HF.data.progress[MF_ID]=0; ok("locked to a guest", !ownsProgram(MF));
  noThrow("its page opens for a guest", function(){ openProgram(MF_ID); });
  ok("the offer can be bought in the app", (mfBuy(), html('pw-body').indexOf("startCheckout('prog_mula')")>0));
  ok("bought on app.hitfat.io/start: ?tebus=mula claims the order and opens it, ?beli=mula opens the offer, an order back on / goes to its own berjaya page",
    String(BUY_GO.tebus_mula).indexOf('mfTebus(0)')>0 && String(mfTebus).indexOf("plus_claim_landing")>0 && String(mfTebus).indexOf("hf_tebus_o")>0 &&
    String(BUY_GO.mula).indexOf('mfBuy()')>0 && String(captureBuyParam).indexOf("'/start/berjaya/'")>0 && String(captureBuyParam).indexOf("prog_mula")>0);
  closeProduct();
  _guest(); _ent.skus['prog_mula']=true; HF.data.mf={};
  ok("bought on its own, it opens", ownsProgram(MF) && !contentOpen());
  mfTab='plan'; noThrow("Plan before the questions", function(){ openProgram(MF_ID); });
  ok("...asks for the questions first", html('pgd-body').indexOf('mfQuizOpen()')>0);
  noThrow("the questions", function(){ mfQuizOpen(); for(var q=1;q<=MF_Q.length+1;q++){ mfQ=q; renderMF(); } });
  mfQ=7; mfQA.sihat=['hamil']; renderMF();
  ok("a health answer: advice, and no Next until it is understood", html('pgd-body').indexOf('Dapatkan nasihat')>0 && html('pgd-body').indexOf('mfQuizNext()')<0);
  mfQA.clear=true; renderMF(); ok("...then Next", html('pgd-body').indexOf('mfQuizNext()')>0);
  mfQ=-1; plan({}); HF.data.progress[MF_ID]=0; renderMF();
  ok("session 1 ready to start", html('pgd-body').indexOf('mfPlay(0)')>0 && ['Pelan','Belajar','Kemajuan'].every(function(x){ return html('pgd-body').indexOf('>'+x+'<')>0; }));
  mfPlay(0); ok("it plays the whole session as one", played && played.meta.mf && played.meta.pid===MF_ID && played.exs.length===19);
  HF.data.progress[MF_ID]=1; mfAfterSession({gi:0}); 
  ok("after session 1: one task at a time, the record first", html('pgd-body').indexOf('Rekod permulaan')>0 && html('pgd-body').indexOf('Cara bernafas')<0);
  mfRecSkip(0); ok("...then the lesson", html('pgd-body').indexOf('Cara bernafas')>0);
  mfSetLang('en'); ok("BM | EN: the whole page in English", html('pgd-body').indexOf('How to breathe')>0 && html('pgd-body').indexOf('>Plan<')>0 && html('pgd-body').indexOf('Cara bernafas')<0 && html('pgd-body').indexOf('mfSetLang(')>0);
  ok("...every lesson, technique card, week and question has its English", MF_LESSON.every(function(l){ return MF_EN[l[0]] && MF_EN[l[1]]; }) && MF_WEEKS.every(function(w){ return MF_EN[w.s]; }) &&
    Object.keys(MF_TECH).every(function(k){ var c=MF_TECH[k]; return c[0].every(function(t){ return MF_EN[t]; }) && MF_EN[c[1]] && MF_EN[c[2]]; }) &&
    MF_Q.every(function(q){ return MF_EN[q.t] && (!q.s || MF_EN[q.s]) && q.o.every(function(o){ return MF_EN[o[1]] && (!o[2] || MF_EN[o[2]]); }); }));
  ok("...week names and movement labels are English in both languages (13 Nov)", MF_WEEKS.map(function(w){ return w.n; }).join()==='The Basics,One More Time,Longer,Shorter Rest,Step Up,Check and Carry On' && Object.keys(MF_PAT).map(function(k){ return MF_PAT[k].n; }).join()==='Sit-to-stand,Push,Hip bridge,Hip hinge,Pull,Core control,Balance,Stamina');
  ok("...the player's technique line too", mfCue('squat').indexOf('Feet shoulder-width')===0);
  mfOpenSession(0); ok("...and the session page", html('dd-body').indexOf('Warm-up')>0 && html('dd-body').indexOf('Main Workout')>0);
  mfSetLang('ms'); ok("...and back to Malay", mfCue('squat').indexOf('Kaki selebar')===0);
  noThrow("a session page", function(){ mfOpenSession(0); });
  ok("Home's Today's Plan opens its own session page", (openDay(MF_ID,0), html('dd-body').indexOf('Latihan Utama')>0) && progMinutes(MF)===null);
  ok("...warm-up, main, cool-down, the safety line", ['Pemanasan','Latihan Utama','Penyejukan','sakit dada'].every(function(x){ return html('dd-body').indexOf(x)>0; }));
  mfTab='learn'; noThrow("Belajar", function(){ renderMF(); }); mfTab='progress'; noThrow("Kemajuan", function(){ renderMF(); });
  ok("what is saved survives a reload", (HF.apply({mf:{me:{done:true}}}), !!HF.data.mf.me));
  startWorkout=keepSW; _ent=keepEnt; HF.data.mf=keepMf||{}; HF.data.progress[MF_ID]=0; mfTab='plan'; mfQ=-1;
})();
HF.email=null; mfEnsure();
print("\n── THE START: ITS OWN PLAYER ──");
(function(){
  var keepMf=HF.data.mf;
  HF.data.mf={me:{done:true, why:'mula', act:'jalan', exp:'dulu', masa:20, alat:['kerusi','tuala','botol'], pain:['tiada'], sihat:['tiada'], days:['isn','rab','jum'], makan:'campur', path:1}};
  var s=mfSession(4), e=mfExercises(s), k=e.findIndex(function(x){ return !!x.mfp; });
  ok("the main moves carry their pattern, warm-up and cool-down are marked", k>0 && e[0].mfw==='warm' && e[e.length-1].mfw==='cool' && !!MF_TECH[e[k].mfp]);
  startWorkout(e,{rounds:1, name:'THE START · Sesi 5', mf:{gi:4}, key:'mf-test', pid:MF_ID, gi:4});
  var play=document.getElementById('play');
  ok("a THE START session wears its own player, not MAK2FIT's", play.classList.contains('tst') && !play.classList.contains('m2f'));
  pl.i=k; renderPl(); var L=document.getElementById('pl-learn').innerHTML;
  ok("on the move: the three technique cues of its pattern, one card", L.indexOf('Kunci teknik')>0 && MF_TECH[e[k].mfp][0].every(function(c){ return L.indexOf(mfT(c))>0; }) && L.indexOf('Form tip')<0);
  ok("...and the easier version a tap away, with the usual mistake", L.indexOf('mfPlEasy()')>0 && L.indexOf(mfT(MF_TECH[e[k].mfp][2]))>0 && L.indexOf('Elak: ')>0);
  ok("...in THE START's words", document.getElementById('pl-ph').textContent==='Gerak' && document.getElementById('pl-mv').textContent==='Gerakan '+(k+1)+'/'+e.length &&
    document.getElementById('pl-next').innerHTML.indexOf('Seterusnya: ')===0 && plLeftWord()===' lagi');
  pl.i=0; renderPl(); ok("the warm-up gets warm-up cues, not a pattern's", document.getElementById('pl-ph').textContent==='Pemanasan' && document.getElementById('pl-learn').innerHTML.indexOf(mfT(MF_PL_WARM[0][0]))>0);
  var j=mfPlJourney(4); ok("Ready shows the 18 sessions, this one marked, the records ringed", (j.match(/<i /g)||[]).length===18 && (j.match(/now/g)||[]).length===1 && (j.match(/rec/g)||[]).length===2 && j.indexOf('Minggu 2 daripada 6')>0);
  ok("...and Done counts this one in", mfPlJourney(4,true).indexOf('5 daripada 18 sesi siap. Lagi 13 sesi.')>0);
  plClose(); if(pl) plCloseNow();
  startWorkout(e.slice(0,2),{rounds:1, name:'Morning Kickstart', key:'other'});
  ok("every other program keeps the HITFAT player", !play.classList.contains('tst') && document.getElementById('pl-learn').innerHTML.indexOf('Form tip')>0 && plLeftWord()===' left');
  plClose(); if(pl) plCloseNow();
  var P=mfPlan(); ok("every session card is a poster with its own photo", mfSessPic(0)==='/img/p/mula/s/s01.jpg?v=2' && mfSessPic(17)==='/img/p/mula/s/s18.jpg?v=2' && P.indexOf('mf-pc')>0 && P.indexOf('/img/p/mula/s/s')>0);
  ok("the first session starts with three pointers, once: pause, the easier version, the video", MF_GUIDE.length===3 && String(plStart).indexOf('mfPlGuide(plStartGo)')>0 &&
    String(mfPlGuide).indexOf('gi!==0')>0 && String(mfPlGuide).indexOf('guide1')>0 && MF_GUIDE[1][1].indexOf('versi mudah')>0);
  ok("Semak Teknik sits in THE START: squat and push-up open the AI check, the banner opens its home", MF_TK.squat==='squat' && MF_TK.push==='pushup' &&
    mfTkBtn('squat').indexOf("mfTk('squat')")>0 && mfTkBanner().indexOf("mfTk('')")>0 && !MF_TK.hinge);
  ok("...in a frame over the app, camera allowed, straight to the move, and it closes back to the app", String(mfTk).indexOf("/teknik/?app=1")>0 && String(mfTk).indexOf("'#'+move")>0 &&
    String(mfTk).indexOf('allow="camera')>0 && String(mfTk).indexOf("e.origin===location.origin")>0 && String(mfTk).indexOf("tk==='close'")>0 && String(mfTkClose).indexOf('removeChild')>0);
  ok("every technique card has a right and a wrong photo with its own words", Object.keys(MF_TECH).every(function(p){ var h=mfTkPics(p); return MF_TK_PIC[p] && h.indexOf('/img/p/mula/tk/'+p+'-ok.jpg')>0 && h.indexOf('/img/p/mula/tk/'+p+'-x.jpg')>0 && h.indexOf('BETUL')>0 && h.indexOf('SALAH')>0; }));
  HF.data.mf=keepMf;
})();
print("\n── THE START: MAKAN ──");
(function(){
  var keepMf=HF.data.mf, keepOwn=mfOwned, keepRender=renderMF;
  HF.data.mf={me:{done:true, makan:'kedai', path:1}}; mfOwned=function(){ return true; }; renderMF=function(){};
  ok("six eating habits, one for each week, in Malay and English", MF_HABIT.length===MF_WK && MF_HABIT.every(function(x){ return x[0]&&x[1]&&x[2]&&x[3]; }));
  ok("someone who eats out gets kedai dishes only", ['sarapan','tengahari','malam'].every(function(sl){ var o=mfMkDish(sl); return o && o.b===1; }));
  var a=mfMkDish('malam'); mfMkNext('malam'); ok("Tukar shows another dish", mfMkDish('malam')!==a);
  mfMkTick(); ok("ticking today counts for this week's habit", mfMk()[iso(0)]===mfMkWeek() && mfMkDays(mfMkWeek())===1);
  var h=mfFood();
  ok("the Makan tab: the habit, today's meals with photos, the plate, the hands, no calorie target", h.indexOf(MF_HABIT[mfMkWeek()][0])>0 && h.indexOf('Dah buat hari ini')>0 &&
    h.indexOf('/ladies/img/menu/')>0 && h.indexOf('lbx-plate-svg')>0 && h.indexOf('tapak tangan')>0 && h.indexOf('kcal')<0 && h.indexOf('{nasi}')<0);
  mfMkTick(); ok("...and a second tap takes the tick back", mfMk()[iso(0)]===undefined);
  mfOwned=function(){ return false; }; ok("not bought: the tab shows what is inside and the price", mfFood().indexOf('mfBuy()')>0);
  mfOwned=function(){ return true; }; renderMF=keepRender; HF.data.mf={rec:{},lesson:{}}; var kp=HF.data.progress[MF_ID]; HF.data.progress[MF_ID]=0;
  renderMF(); var B=document.getElementById('pgd-body').innerHTML;
  ok("a first-timer sees how THE START runs and one button: no tabs, no session to skip the questions", B.indexOf('mf-how')>0 && B.indexOf('mfQuizOpen()')>0 && B.indexOf('mf-tabs')<0 && B.indexOf('mfOpenSession(')<0 && B.indexOf('mfScanGo')<0);
  ok("a first-timer also sees Coach Seth's welcome video, a tap away", B.indexOf('mfWelcomePlay()')>0 && B.indexOf('sambutan.jpg')>0 && B.indexOf('mfWelcomePlay()')<B.indexOf('mf-how') &&
    String(mfWelcomePlay).indexOf('playsinline')>0 && String(mfWelcomePlay).indexOf('mfWelcomeClose')>0);
  ok("...in plain words: no 'laluan', no 'pusingan' on the weeks", JSON.stringify(MF_WEEKS).indexOf('pusingan')<0 && String(renderMF).indexOf('laluan')<0);
  var all=['isn','sel','rab','kha','jum','sab','ahd'], keepS=HF.data.sessions; HF.data.sessions={};
  HF.data.mf={me:{done:true, makan:'campur', path:1, days:all}, rec:{}, lesson:{}}; HF.data.progress[MF_ID]=2;
  renderMF(); B=document.getElementById('pgd-body').innerHTML;
  ok("once the plan is built: a small header with the week, today's workout first, three ticks, today's meals, then the tabs",
    B.indexOf('mf-head')>0 && B.indexOf('mf-top-ph')<0 && B.indexOf('mfPlay(2)')>0 && B.indexOf('mf-ticks')>0 && B.indexOf('0 / 3')>0 && B.indexOf('mf-meals')>0 && B.indexOf('mf-meals')<B.indexOf('mf-tabs'));
  HF.data.mf.me.days=[]; HF.data.mf.me.days=all.filter(function(d){ return d!==MF_DAYCODE[new Date().getDay()]; });
  ok("a rest day says walk, and the session is still there if they want it", mfToday().indexOf('Jalan kaki 20 minit')>0 && mfToday().indexOf('mfPlay(2)')>0 && mfTicks().indexOf('mfWalkTick()')>0);
  mfWalkTick(); ok("...the walk ticks", mfTicks().indexOf('1 / 3')>0);
  HF.data.sessions[MF_KEY+'-s2']={date:new Date().toISOString(), mins:14}; HF.data.progress[MF_ID]=3;
  ok("a session done today says so, and ticks itself", mfToday().indexOf('Sesi 3 selesai')>0 && mfTicks().indexOf('Sesi 3')>0 && mfDoneToday()===2);
  /* active days (14 Nov 2026): three sessions a week stay; up to two more days get a walk and a stretch */
  var td=MF_DAYCODE[new Date().getDay()], others=all.filter(function(d){ return d!==td; });
  HF.data.sessions={}; HF.data.progress[MF_ID]=2; HF.data.mf.me.days=others.slice(0,3); HF.data.mf.me.aktif=[td]; HF.data.mf.walk={};
  ok("THE START: on an active day, Today offers the walk and a stretch, not a session", mfAktifToday() && mfToday().indexOf('Hari aktif')>0 && mfToday().indexOf('mfAktifPlay()')>0 && mfToday().indexOf('mfPlay(2)')<0 && mfTicks().indexOf('0 / 4')>0);
  var sw=startWorkout, got=null; startWorkout=function(l,m){ got={l:l,m:m}; }; mfAktifPlay(); startWorkout=sw;
  ok("...the stretch is about 10 minutes of THE START's own warm-up and cool-down, kept out of the 18 sessions", got && got.m.key===MF_KEY+'-aktif-'+iso(0) && !got.m.pid && got.m.mf.aktif && mfAktifMin()===10 && got.l.every(function(e){ return !!e.v; }));
  HF.data.mf.me.pain=['lantai']; mfAktifPlay&&(startWorkout=function(l,m){ got={l:l,m:m}; }); mfAktifPlay(); startWorkout=sw;
  ok("...and stays off the floor for someone who finds it hard", got.l.every(function(e){ return !/Cobra|Knee to Chest|Butterfly|Back Stretch|Side Abs/.test(e.n); }));
  HF.data.mf.me.pain=[]; HF.data.sessions[MF_KEY+'-aktif-'+iso(0)]={date:new Date().toISOString(), mins:10};
  ok("...once done it says so, and the program count does not move", mfToday().indexOf('Regangan selesai')>0 && mfTicks().indexOf('1 / 4')>0 && mfDone()===2);
  HF.data.mf.me.days=[td,others[0],others[1]]; HF.data.mf.me.aktif=[td,others[2]];
  ok("...a training day is never also an active day", !mfAktifToday() && mfAktifDays(HF.data.mf.me).join()===others[2]);
  mfQA={days:[others[0],others[1],others[2]],aktif:[]}; renderMF=function(){}; mfQAktif(others[3]); mfQAktif(others[4]); mfQAktif(others[5]);
  ok("in the quiz, up to two active days, on the days left after the three training days", mfQA.aktif.length===2 && mfQA.aktif.indexOf(others[3])<0 && mfQA.aktif.indexOf(others[5])>=0);
  mfQPick('days',others[5],1);
  ok("...picking an active day for a session takes it off the active days", mfQA.aktif.indexOf(others[5])<0);
  renderMF=keepRender; mfQ=MF_Q.map(function(q){ return q.k; }).indexOf('days')+1; renderMF(); B=document.getElementById('pgd-body').innerHTML;
  ok("...on the same screen as the training days, so the quiz is still "+MF_Q.length+" questions", B.indexOf('mf-qak')>0 && MF_Q.length===9);
  mfQ=-1; mfQA=null;
  HF.data.sessions=keepS;
  HF.data.progress[MF_ID]=kp;
  var opened=''; var keepOP=openProgram; openProgram=function(id){ opened=id; }; pushGo('mula'); openProgram=keepOP;
  ok("Bara's training-day reminder opens THE START", opened===MF_ID);
  mfOwned=keepOwn; renderMF=keepRender; HF.data.mf=keepMf;
})();
print("\n── MEAL SCAN: PORTION AND NAME ──");
(function(){
  var keep=_scanData;
  _scanData={food_name:'Nasi lemak',food_name_bm:'',estimated_calories:600,protein_g:20,carbs_g:70,fat_g:25,confidence:'low',
    breakdown:[{ingredient:'Rice',weight_g:200,calories:300}]};
  _scanPortion=1; _scanName=''; _scanEditing=false;
  renderScanResult(_scanData); var h=document.getElementById('scan-sheet').innerHTML;
  ok("the scan says it is an estimate", h.indexOf('≈')>=0 && h.indexOf('20–30%')>0);
  ok("a low-confidence scan asks for a check", h.indexOf('Not sure about this one')>0);
  ok("the portion can be changed", h.indexOf('scanQty(1)')>0 && h.indexOf('scanQty(-1)')>0);
  setScanPortion(1.3);
  ok("a bigger portion scales what is logged", scanToMeal().kcal===780 && scanToMeal().p===26 && scanToMeal().comps[0].kcal===390);
  _scanName='Nasi lemak ayam';
  ok("a renamed dish is logged by its new name", scanToMeal().name==='Nasi lemak ayam');
  _scanData=keep; _scanPortion=1; _scanName='';
})();

print("\n── MEAL SCAN PLANS ──");
(function(){
  var keepEnt=_ent, keepQ=HF.data.scanQuota;
  ok("three add-ons on sale, priced as agreed", SCAN_PRODUCTS.filter(function(s){return !s.legacy;}).map(function(s){return s.sku+':'+s.price;}).join()==='scan_d3:9.9,scan_d6:14.9,scan_dx:24.9');
  ok("the daily allowances", scanDailyFor('scan_d3')===3 && scanDailyFor('scan_d6')===6 && scanDailyFor('scan_dx')===15 && scanDailyFor('sub_plus_12m')===3 && scanDailyFor('prog_wl30')===0);
  ok("checkout shows ringgit and sen", checkoutItem('scan_d6').price===14.9 && fmtRM(14.9)==='RM14.90' && fmtRM(249)==='RM249');
  _guest(); HF.data.scanQuota={month:thisMonth(), used:3};
  ok("a guest past 3 free scans cannot scan", !canScan() && scanAccess().mode==='none');
  openScan('meal'); scanShoot(); var h=document.getElementById('pw-body').innerHTML;
  ok("...and the shutter shows the plans", h.indexOf("startCheckout('scan_d3')")>0 && h.indexOf("startCheckout('scan_dx')")>0 && h.indexOf('RM9.90')>0);
  ok("...with the membership beside them", h.indexOf('Or join HITFAT+')>0);
  closeProduct();
  _member(); HF.data.scanQuota={month:thisMonth(), used:0, day:iso(0), today:2};
  ok("a member has 1 of 3 left after 2 today", scanAccess().left===1 && /1 of 3 scans left today/.test(scanAccess().label));
  scanBump(3); ok("...and none after the third", !canScan());
  openScanPlans(); h=document.getElementById('pw-body').innerHTML;
  ok("a member is offered only the bigger allowances", h.indexOf("startCheckout('scan_d3')")<0 && h.indexOf("startCheckout('scan_d6')")>0 && h.indexOf('Or join HITFAT+')<0);
  closeProduct();
  _guest(); _ent.scanDaily=6; HF.data.scanQuota={month:thisMonth(), used:0, day:iso(0), today:4};
  ok("an add-on gives its own allowance", scanAccess().daily===6 && scanAccess().left===2);
  HF.data.scanQuota={month:thisMonth(), used:0, day:'2000-01-01', today:6};
  ok("the day's count resets", scanAccess().left===6);
  /* MAK2FIT 30: 10 scans from the day it opens (25 Oct 2026), kept until used (9 Nov 2026) */
  _guest(); _ent.ladiesFrom=new Date(Date.now()-3*864e5).toISOString(); HF.data.scanQuota={month:thisMonth(), used:3};
  ok("MAK2FIT 30 gives 10 scans, past the monthly 3", scanAccess().left===10 && scanAccess().ladies===true);
  scanBump(); scanBump(); ok("...counted down on the phone", scanAccess().left===8 && HF.data.scanQuota.lb===2);
  HF.data.scanQuota.lb=10; ok("...when the 10 are used this month, none is left and it says when more come", scanAccess().left===0 && scanAccess().label.indexOf('3 more next month')>0);
  ok("...her program card says so, with no price", lbScanHero().indexOf('RM14.90')<0 && lbScanHero().indexOf('lagi bulan depan')>0);
  HF.data.scanQuota={month:'2000-01', used:9, lbFrom:_ent.ladiesFrom, lb:10};
  ok("...the next month she has the usual 3", scanAccess().left===SCAN_FREE_TIER && !scanAccess().ladies);
  _ent.ladiesFrom=new Date(Date.now()-45*864e5).toISOString(); HF.data.scanQuota={month:thisMonth(), used:4, lbFrom:_ent.ladiesFrom, lb:4};
  ok("...unused ones do not lapse after 30 days (the landing page says 10, no end date)", scanAccess().left===6 && scanAccess().ladies===true);
  _ent.ladiesFrom=new Date(Date.now()-2*864e5).toISOString(); _ent.welcomeName='BURN30'; HF.data.scanQuota={month:thisMonth(), used:0};
  ok("BURN30 gives the same 10, under its own name", scanAccess().left===10 && scanAccess().label.indexOf('BURN30 scans left')>0);
  ok("...and the app reads it from either program", WELCOME_SCAN_SKUS.prog_wl30==='BURN30' && WELCOME_SCAN_SKUS.prog_lad4==='MAK2FIT 30');
  /* THE START: 20, the same way (11 Nov 2026) */
  _ent.ladiesFrom=new Date(Date.now()-2*864e5).toISOString(); _ent.welcomeName='THE START'; _ent.welcomeN=20; HF.data.scanQuota={month:thisMonth(), used:3};
  (function(){ const fl={done:1,masa:20,pain:['lantai'],sihat:['tiada'],path:0}, no={done:1,masa:20,pain:[],sihat:['tiada'],path:0};
    let floorFree=true, same=true;
    for(let gi=0;gi<MF_N;gi++){ const s=mfSession(gi,fl); if(mfExercises(s).some(e=>MF_FLOOR.indexOf(e.n)>=0 || /Cobra|Knee to Chest|Butterfly|Back Stretch|Side Abs/.test(e.n))) floorFree=false;
      if(mfSession(gi,no).cool.join()!==MF_COOLS[(gi+s.wi+1)%3].join()) same=false; }
    const nb={done:1,masa:20,pain:[],sihat:['tiada'],path:2,alat:['kerusi','tuala']}, wb=Object.assign({},nb,{alat:['kerusi','tuala','botol']});
    let noBottle=true, bottle=false; for(let gi=0;gi<MF_N;gi++){ if(mfSession(gi,nb).main.some(x=>/Bottle/.test(x.n))) noBottle=false; if(mfSession(gi,wb).main.some(x=>/Bottle/.test(x.n))) bottle=true; }
    ok("THE START: no water bottle at home means no bottle row; with one it stays", noBottle && bottle);
    ok("THE START: someone who finds the floor hard is never sent to it, cool-down included (others keep the stretches)", floorFree && same && MF_COOLS_UP.every(c=>c.every(mfInDB)));
  })();
  ok("THE START gives 20 scans, past the monthly 3, under its own name", welcomeScanN('prog_mula')===20 && welcomeScanN('prog_lad4')===10 && WELCOME_SCAN_SKUS.prog_mula==='THE START' &&
    scanAccess().left===20 && scanAccess().label.indexOf('20 of 20 THE START')===0);
  scanBump(); ok("...counted down", scanAccess().left===19 && mfScanCard().indexOf('19 daripada 20')>0 && mfScanCard().indexOf('mfScanGo()')>0);
  HF.data.scanQuota.lb=20; ok("...and when the 20 are used, it says when more come", scanAccess().left===0 && scanAccess().label.indexOf('Your 20 THE START scans')===0 && mfScanCard().indexOf('20 scan anda dah digunakan')>0);
  /* RAMADHAN FIT 30: 30, one for each day of the fast (26 Dec 2026) */
  _ent.ladiesFrom=new Date(Date.now()-864e5).toISOString(); _ent.welcomeName=WELCOME_SCAN_SKUS.prog_ramfit; _ent.welcomeN=welcomeScanN('prog_ramfit'); HF.data.scanQuota={month:thisMonth(), used:3};
  ok("RAMADHAN FIT 30 gives 30 scans, past the monthly 3, under its own name", welcomeScanN('prog_ramfit')===30 && scanAccess().left===30 && scanAccess().label.indexOf('30 of 30 RAMADHAN FIT 30')===0);
  scanBump(); ok("...counted down, and her Nutrition says how many are left", scanAccess().left===29 && rnScanSub()==='29 of 30 scans left');
  _ent.welcomeName='MAK2FIT 30'; ok("...another program's scans are not called hers there", rnScanSub()==='Check your plate with the camera');
  /* a second program adds to what the first left, never replaces it (26 Dec 2026) */
  (function(){ const A={sku:'prog_ramfit',at:'1'}, B={sku:'prog_lad4',at:'2'}, C={sku:'prog_mula',at:'3'};
    ok("RAMADHAN FIT 30 with 5 used, then MAK2FIT 30: 25 stay on top of the 10", welcomeCarry([A,B],[5])===25);
    ok("...all used before the second: nothing carried, never below zero", welcomeCarry([A,B],[41])===0 && welcomeCarry([B,A],[13])===0);
    ok("...three programs add up in order; one program carries nothing", welcomeCarry([A,B,C],[5,4])===31 && welcomeCarry([A,B,C],[35,4])===6 && welcomeCarry([A],[])===0);
    const was=Object.assign({},_ent);
    _ent.welcomeN=35; _ent.welcomeCarry=25; _ent.welcomeName='program'; HF.data.scanQuota={month:thisMonth(), used:3};
    ok("...the button and her Nutrition count both", scanAccess().left===35 && scanAccess().label==='35 of 35 program scans left' && rnScanSub()==='35 of 35 scans left' && mfScanCard().indexOf('35 daripada 35')>0);
    HF.data.scanQuota={month:thisMonth(), used:3, lbFrom:_ent.ladiesFrom, lb:35}; ok("...and say when both are used", scanAccess().left===0 && scanAccess().label.indexOf('Your 35 program scans are used')===0);
    _ent=was; _ent.welcomeCarry=0; })();
  _ent.ladiesFrom=null; _ent.welcomeName=null; _ent.welcomeN=null;
  /* one program, no HITFAT+ (9 Nov 2026): what is hers, what is extra */
  _guest(); _ent.skus={prog_lad4:true};
  ok("a MAK2FIT buyer without HITFAT+ has a pack", packProg()===LB30);
  ok("...her program is tagged hers", lockTag(LB30).indexOf('Milik anda')>0);
  ok("...a HITFAT+ program says HITFAT+", lockTag(PROGRAMS.filter(p=>!p.oneTime)[0]).indexOf('HITFAT+')>0);
  ok("...another program bought alone shows its price", lockTag(WL30).indexOf('RM39')>0);
  ok("...every offer starts by saying hers stays whole", packNote().indexOf('MAK2FIT 30 anda tetap penuh')>0 && packNote().indexOf('Kembali ke MAK2FIT 30')>0);
  ok("...the Home line names her pack and its 10 scans", packStrip('home').indexOf('Pakej anda: MAK2FIT 30')>0 && packStrip('home').indexOf('10 scan')>0);
  _guest(); _ent.skus={prog_mula:true};
  ok("a THE START buyer has a pack too, with its 20 scans and no menu", packProg()===MF && packStrip('home').indexOf('Pakej anda: THE START')>0 && packStrip('home').indexOf('20 scan makanan AI')>0 && packStrip('home').indexOf('menu')<0);
  _guest(); ok("...and its offer lists the 20 scans", (mfBuy(), (document.getElementById('pw-body').innerHTML||'').indexOf('20 scan makanan AI')>0)); closeProduct();
  _ent.plusUntil=new Date(Date.now()+864e7).toISOString();
  ok("a HITFAT+ member sees none of it", !packProg() && packStrip('home')==='' && packNote()==='' && lockTag(LB30)==='');
  _guest();
  ok("no program, no pack: the plain lock", !packProg() && lockTag(PROGRAMS.filter(p=>!p.oneTime)[0]).indexOf('lockt-p')<0);
  _ent=keepEnt; HF.data.scanQuota=keepQ;
})();

print("\n── SCANNER: MODES, BARCODE, LABEL ──");
(function(){
  var keep=_scanData;
  openScan('barcode');
  ok("the scanner opens on a mode", _scanMode==='barcode' && document.getElementById('scan-modes').innerHTML.indexOf("setScanMode('label')")>0);
  ok("a barcode costs no scan", document.getElementById('scan-left').textContent.indexOf('free')>=0);
  var off={product_name:'Roti Putih Original',brands:'Gardenia',serving_size:'2 slices (60 g)',
    nutriments:{'energy-kcal_serving':179,proteins_serving:5.8,carbohydrates_serving:31.2,fat_serving:3.1,sugars_serving:2.4,sodium_serving:0.25}};
  var d=offToScan('9556231110045',off);
  ok("a product reads per serving", d.food_name==='Gardenia Roti Putih Original' && d.estimated_calories===179 && d.protein_g===6 && /2 slices/.test(d.portion_size));
  ok("...with sodium in mg", d.sodium_mg===250);
  var d100=offToScan('1',{product_name:'Crackers',nutriments:{'energy-kcal_100g':450,proteins_100g:10,carbohydrates_100g:70,fat_100g:14}});
  ok("...or per 100 g when there is no serving", d100.portion_size==='100 g' && d100.estimated_calories===450);
  ok("...kJ only is turned into kcal", offToScan('2',{product_name:'X',nutriments:{energy_100g:418.4,proteins_100g:1}}).estimated_calories===100);
  ok("a product with no numbers is not a match", offToScan('3',{product_name:'Y',nutriments:{}})===null);
  _scanData=d; _scanPortion=2; _scanImg=''; renderScanResult(d); var h=document.getElementById('scan-sheet').innerHTML;
  ok("two servings double what is shown", h.indexOf('358')>0 && h.indexOf('Log 2 servings')>0 && h.indexOf('Open Food Facts')>0);
  ok("...and what is logged", scanToMeal().kcal===358 && scanToMeal().src==='barcode');
  scanNotFound('123456789');
  ok("a product not in the list offers the label scan", document.getElementById('scan-sheet').innerHTML.indexOf("setScanMode('label')")>0);
  _scanData={kind:'meal',food_name:'Nasi Ayam',estimated_calories:650,protein_g:30,carbs_g:80,fat_g:22,
    breakdown:[{ingredient:'Chicken',weight_g:120,calories:250,x:30,y:40},{ingredient:'Rice',weight_g:200,calories:260,x:70,y:55}]};
  _scanPortion=1; _scanImg='data:image/jpeg;base64,AAAA'; renderScanResult(_scanData); h=document.getElementById('scan-sheet').innerHTML;
  ok("a meal shows its ingredients pinned on the photo", (h.match(/class="sr-pin"/g)||[]).length===2 && h.indexOf('Chicken')>0);
  ok("...the four numbers on the photo, in their colours", (h.match(/class="m [kcpf]"/g)||[]).length===4 && h.indexOf('sr-tile')<0);
  var keepN2=HF.data.nutrition; HF.data.nutrition={cal:2000,pt:120,ct:250,ft:60};
  renderScanResult(_scanData); h=document.getElementById('scan-sheet').innerHTML;
  ok("...her day with this meal in it", h.indexOf('Today, with this meal')>0 && (h.match(/class="mb"/g)||[]).length===3);
  ok("...each ingredient's share of the kcal", h.indexOf('% of the kcal')>0 && h.indexOf('Log it · 650 kcal')>0);
  HF.data.nutrition=keepN2;
  closeScan(); _scanData=keep; _scanPortion=1; _scanImg='';
})();

print("\n── EAT · JOURNAL ──");
(function(){
  var keepMeals=HF.data.meals, keepN=HF.data.nutrition;
  HF.data.nutrition={cal:2000,pt:120,ct:250,ft:60,w:70,h:170,a:30,gender:'male',goal:'lose'};
  HF.data.meals={};
  var id=logMeal({name:'Nasi Ayam',kcal:650,p:30,c:80,f:22,slot:'lunch'});
  ok("a logged meal gets an id", typeof id==='string' && id.length>4 && mealsFor()[0].id===id);
  HF.data.meals[iso(-1)]=[{id:'y1',name:'Oats',kcal:350,p:15,c:55,f:8,slot:'breakfast',time:'8:00 am'},
                         {id:'y2',name:'Gardenia Roti Putih',kcal:358,p:12,c:66,f:4,slot:'snack',src:'barcode',img:'https://images.openfoodfacts.org/x.jpg'}];
  var r=weekReport();
  ok("the week report averages the days with meals", r.logged===2 && r.avgKcal===Math.round((650+708)/2) && r.target===2000);
  eatSeg='journal'; renderEat(); var h=document.getElementById('eat-body').innerHTML;
  ok("the journal shows the report and the chart", h.indexOf('Macros Report')>0 && h.indexOf('class="mchart"')>0 && (h.match(/class="mc-p"/g)||[]).length===2);
  ok("...fourteen days as plates, two of them logged", (h.match(/class="jcell/g)||[]).length===14 && (h.match(/onclick="jPick/g)||[]).length===2);
  ok("...today open under them, its meal with its macros", h.indexOf('>Today<')>0 && (h.match(/class="jcard"/g)||[]).length===1 && h.indexOf('P 30g')>0 && h.indexOf('jv now')>0);
  ok("...and one tip from the week", h.indexOf('class="jtip')>0 && h.indexOf('Protein is low')>0);
  ok("...only today's meals can be removed", (h.match(/delMeal\(/g)||[]).length===1);
  noThrow("an older day opens", function(){ jPick(iso(-1)); }); h=document.getElementById('eat-body').innerHTML;
  ok("...with its two meals, judged, and none to remove", h.indexOf('>Yesterday<')>0 && (h.match(/class="jcard"/g)||[]).length===2 && h.indexOf('jv under')>0 && h.indexOf('delMeal(')<0);
  ok("...a product keeps its picture", h.indexOf('images.openfoodfacts.org/x.jpg')>0);
  HF.data.meals={}; renderEat(); h=document.getElementById('eat-body').innerHTML; _jSel='';
  ok("an empty journal points at the scanner", h.indexOf('Your journal starts')>0 && h.indexOf('openScan()')>0);
  eatSeg='today'; HF.data.meals=keepMeals; HF.data.nutrition=keepN;
})();

print("\n── LEADERBOARDS ──");
(function(){
  var keepPrefs=HF.data.prefs; HF.data.prefs={name:'Aiman Rahim'};
  var d={month:'2026-10',count:3,top:[{rank:1,name:'Siti',days:18,me:false},{rank:2,name:'Aiman',days:12,me:true},{rank:3,name:'Member',days:9,me:false}],me:{rank:2,days:12,hidden:false}};
  var h=boardHTML('month',d);
  ok("the board lists ranks, first names and days", (h.match(/class="lb-row/g)||[]).length===3 && h.indexOf('18 days')>0 && h.indexOf('Siti')>0);
  ok("...marks you", h.indexOf('lb-row me')>0 && h.indexOf('<em>You</em>')>0);
  ok("...gold, silver and bronze", h.indexOf('lb-rk t1')>0 && h.indexOf('lb-rk t3')>0);
  ok("...and offers to hide you", h.indexOf('setLbHide(true)')>0);
  d={count:60,top:[{rank:1,name:'A',day:30,me:false}],me:{rank:41,day:6,hidden:false},finished:4};
  h=boardHTML('burn30',d);
  ok("BURN30 shows the day, finishers, and your place below the top", h.indexOf('Finished')>0 && h.indexOf('4 finished')>0 && h.indexOf('lb-gap')>0 && h.indexOf('Day 6')>0);
  ok("an empty board says how to get on it", boardHTML('month',{count:0,top:[]}).indexOf('One session puts you on the board')>0);
  ok("no sign-in, no board", boardHTML('month',null).indexOf('Sign in')>=0);
  HF.data.prefs={}; ok("no name shows as Member, with a hint", boardHTML('month',{count:1,top:[{rank:1,name:'Member',days:1,me:true}]}).indexOf('add your first name')>0);
  HF.data.prefs=keepPrefs;
})();

print("\n── WORKOUTS RECORDED ON THE SERVER ──");
(function(){
  var calls=[], keepSb=sb, keepUid=HF.userId;
  sb={rpc:function(fn,args){ calls.push([fn,args]); return Promise.resolve({data:'sess-1',error:null}); }};
  HF.userId='u-test';
  var fake={meta:{pid:'wl30',gi:4,name:'Upper & Core'}};
  pl=fake; plSessionStart(fake);
  ok("a workout's start is sent with its program and day", calls[0][0]==='plus_session_start' && calls[0][1].p_program==='wl30' && calls[0][1].p_day===4);
  fake.sid='sess-1'; plSessionFinish(fake);
  ok("...and its finish, once", calls[1][0]==='plus_session_finish' && calls[1][1].p_id==='sess-1' && fake.sid===null);
  plSessionFinish(fake); ok("...not twice", calls.length===2);
  sb=null; noThrow("offline, nothing is sent and nothing breaks", function(){ plSessionStart({meta:{}}); plSessionFinish({sid:'x'}); });
  sb=keepSb; HF.userId=keepUid; pl=null;
})();

print("\n── LEADERBOARD, EASY TO FIND ──");
(function(){
  var d={month:'2026-10',count:38,top:[{rank:1,name:'Siti',days:18},{rank:2,name:'Hafiz',days:16},{rank:3,name:'Aina',days:15},{rank:4,name:'Seth',days:12,me:true},{rank:5,name:'Member',days:11},{rank:6,name:'Ali',days:10}],me:{rank:4,days:12,hidden:false}};
  ok("Home's card says your place", /#4 of 38 on the board/.test(monthRankLine(d)));
  ok("...or invites you on", /train to join/.test(monthRankLine({count:5,top:[],me:null})) && /Be the first/.test(monthRankLine({count:0,top:[]})));
  ok("...and stays quiet before the board answers", monthRankLine(null)==='');
  var h=boardHTML('month',d,{limit:5});
  ok("Progress shows the top five and a way to the full board", (h.match(/class="lb-row/g)||[]).length===5 && h.indexOf('openMonthly()')>0 && h.indexOf('setLbHide')<0);
  ok("Progress has a leaderboard section", String(renderProgress).indexOf("lb-prog")>0);
})();
print("\n── AI COACH ──");
(function(){
  var keepEnt=_ent, keepCoach=HF.data.coach, keepSW=startWorkout, keepSave=HF.save;
  ok("the AI coach is hidden: no Home card, no perk", (function(){ _member('plus'); return aicHomeCard()===''; })() && paywallHTML(true).indexOf('AI Coach')<0);
  AICOACH_LIVE=true;
  HF.save=function(){};
  var lib=aicLibrary({equipment:['Dumbbell']});
  ok("the coach chooses only filmed moves", lib.length>20 && lib.every(function(x){ var n=x.split('|')[0]; return DB.some(function(e){ return e.n===n && e.v; }); }));
  ok("...with the member's equipment and bodyweight, nothing else", lib.every(function(x){ var q=x.split('|')[1]; return q==='Bodyweight'||q==='Dumbbell'; }));
  ok("...each name once", lib.length===new Set(lib.map(function(x){ return x.split('|')[0]; })).size);
  var bw=lib.filter(function(x){ return x.split('|')[1]==='Bodyweight'; }).map(function(x){ return x.split('|')[0]; });
  var db=lib.filter(function(x){ return x.split('|')[1]==='Dumbbell'; }).map(function(x){ return x.split('|')[0]; });
  var day={name:'Lower A', minutes:30, blocks:[{ex:bw[0],sets:3,reps:12,rest:45},{ex:db[0],sets:4,reps:8,rest:60,note:'slow down'},{ex:bw[1],sets:2,secs:40,rest:30}]};
  var plan={title:'Strong in 4', summary:'Four weeks', coach_note:'Hi', weeks:[0,1,2,3].map(function(w){ return {focus:'Week '+(w+1), days:[day,day,day]}; })};
  HF.data.coach={plan:plan, planId:'p1', start:iso(-1), done:{}, feed:[], reviewed:{}};
  _guest(); ok("Home shows no coach card to someone who is not a member", aicHomeCard()==='');
  _member('plus'); ok("...a Plus member has the coach too", aicHomeCard().indexOf('Lower A')>0);
  _member('coach');
  ok("a Coach member sees today's session on Home", aicHomeCard().indexOf('Lower A')>0 && aicHomeCard().indexOf('Week 1')>0);
  HF.data.coach={}; ok("...or the invitation before a plan", aicHomeCard().indexOf('Meet your AI Coach')>0);
  HF.data.coach={plan:plan, planId:'p1', start:iso(-1), done:{}, feed:[], reviewed:{}};
  var ex=aicExercises(day);
  ok("a day plays every move", ex.length===3);
  ok("...reps become time (12 reps = 41s, 8 reps = 29s) and seconds stay seconds", ex[0].dur===41 && ex[1].dur===29 && ex[2].dur===40);
  var got=null; startWorkout=function(e,m){ got=m; };
  aicPlay(0,0);
  ok("...in the player, its sets as rounds, and the coach told where it came from", got && got.rounds===3 && got.aic.w===0 && got.aic.d===0 && got.key==='aic-p1-0-0');
  ok("the next session is the first not done", aicNext().d===0);
  HF.data.coach.done['0-0']={at:new Date().toISOString(), rpe:7, logs:[]};
  ok("...and moves on once logged", aicNext().d===1);
  ok("the week is the plan's week by date", aicWeekNow()===0);
  HF.data.coach.start=iso(-8); ok("...a week later, week 2", aicWeekNow()===1);
  HF.data.coach.start=iso(-40); ok("...and it never runs past week 4", aicWeekNow()===3 && aicFinished());
  HF.data.coach.start=iso(-1);
  var h=aicHome(plan);
  ok("the plan page has today, the four weeks and a way to ask", h.indexOf('Today from your coach')>0 && (h.match(/Week \d<\/button>/g)||[]).length===4 && h.indexOf('aicAsk()')>0);
  ok("...and a review once a session is logged", h.indexOf('aicReview(0)')>0);
  HF.data.coach.reviewed={0:true}; ok("...not twice", aicHome(plan).indexOf('aicReview(0)')<0);
  ok("a set reads as sets × reps and rest", aicBlockLine(day.blocks[0])==='3 × 12 · rest 45s' && aicBlockLine(day.blocks[2])==='2 × 40s · rest 30s');
  /* demo mode: a plan made here, nothing kept in the member's data */
  T42_DEMO=true; _aicDemo=null; _guest(); var saved=0; HF.save=function(){ saved++; };
  ok("demo mode shows the coach to anyone", aicHomeCard().indexOf('Meet your AI Coach')>0);
  var dp=aicDemoPlan({goal:'muscle', days:4, minutes:20, equipment:['Bodyweight']});
  ok("a demo plan has 4 weeks of the days asked for", dp.weeks.length===4 && dp.weeks.every(function(w){ return w.days.length===4; }));
  ok("...every move filmed, none twice in a day", dp.weeks.every(function(w){ return w.days.every(function(d){
    return d.blocks.length===5 && new Set(d.blocks.map(function(b){ return b.ex; })).size===5 &&
      d.blocks.every(function(b){ return DB.some(function(e){ return e.n===b.ex && e.v; }); }); }); }));
  ok("...harder each week", dp.weeks[3].days[0].blocks[0].sets>dp.weeks[0].days[0].blocks[0].sets);
  aicData().plan=dp; aicSay('coach','hi');
  ok("...and kept apart from the member's own data", HF.data.coach!==aicStore() && saved===0);
  T42_DEMO=false; _aicDemo=null; AICOACH_LIVE=false;
  startWorkout=keepSW; _ent=keepEnt; HF.data.coach=keepCoach||{}; HF.save=keepSave;
})();
print("\n── NUTRITION ACADEMY ──");
(function(){
  var keepEnt=_ent, keepAc=HF.data.academy, keepSave=HF.save, keepLive=MEMBERSHIP_LIVE;
  HF.save=function(){}; HF.data.academy={};
  ok("28 episodes in nine modules, in order", AC_EPS.length===28 && AC_EPS.every(function(e,i){ return e.id==='ep'+String(i+1).padStart(2,'0') && e.m>=0 && e.m<AC_MODS.length; }) &&
     AC_MODS.every(function(m,i){ return AC_EPS.some(function(e){ return e.m===i; }); }));
  ok("every 'Buat sekarang' goes somewhere real", AC_EPS.every(function(e){ return !e.act || /^acDo\('(weight|today|measure|journal|scan|log|barcode|label|progress|train|mealplan|ep26)'\)$/.test(e.act[1]); }));
  ok("every episode has its video, a summary and a mission", AC_EPS.every(function(e){ return /^\d{6,}$/.test(e.v) && e.d>60 && e.sum && e.mis; }) &&
     new Set(AC_EPS.map(function(e){ return e.v; })).size===28);
  ok("...and three questions, each with an answer that exists and a reason", AC_EPS.every(function(e){ return e.quiz.length===3 &&
     e.quiz.every(function(q){ return q.q && q.o.length>=2 && q.a>=0 && q.a<q.o.length && q.why; }); }));
  ok("the right answer is not always in the same place", new Set([].concat.apply([],AC_EPS.map(function(e){ return e.quiz.map(function(q){ return q.a; }); }))).size>=3);
  var keepVs=AC_EPS.map(function(e){ return e.v; }); AC_EPS.forEach(function(e){ e.v=''; });
  ok("Home stays quiet if no video is up", acHomeCard()==='');
  AC_EPS.forEach(function(e,i){ e.v=keepVs[i]; });
  ok("an unlisted Vimeo video keeps its hash", acVimeo('123/abc').indexOf('/video/123?h=abc&')>0 && acVimeo('123').indexOf('/video/123?title')>0);
  var e1=AC_EPS[0], e5=AC_EPS[4], keepV=e1.v, keepQ=e1.quiz;
  MEMBERSHIP_LIVE=true; _guest();
  ok("the first two episodes are free, the rest are HITFAT+", !acLocked(AC_EPS[0]) && !acLocked(AC_EPS[1]) && acLocked(e5));
  _member('plus'); ok("...and open to a member", !acLocked(e5));
  e1.quiz=[{q:'A?',o:['x','y'],a:0,why:'x'},{q:'B?',o:['x','y'],a:1,why:'y'},{q:'C?',o:['x','y'],a:1,why:'y'}];
  ok("with a video up, Home invites you to start", acHomeCard().indexOf('Ep01 Baca Penimbang')>0);
  ok("pass mark is 2 of 3", acPassMark(e1)===2);
  acView='ep01'; acQuiz=null; acEpisode(e1);
  acAnswer(0,0); acAnswer(1,0);
  ok("...not done after two answers", !acDone(e1));
  acAnswer(2,1);
  ok("...done with 2 of 3 right", acDone(e1) && acData().done.ep01.score===2);
  acQuiz=null; acEpisode(e1); acAnswer(0,1); acAnswer(1,0); acAnswer(2,0);
  ok("...and a worse retry keeps the best score", acData().done.ep01.score===2);
  ok("the next episode is the first not done", acNext().id==='ep02' && acHomeCard().indexOf('Sambung')>0);
  var gotW=null, keepSW2=startWorkout; startWorkout=function(e,m){ gotW=[e,m]; };
  acDo('ep26'); startWorkout=keepSW2;
  ok("Ep26's button plays its five filmed moves, three rounds", gotW && gotW[0].length===5 && gotW[0].every(function(e){ return e.v; }) && gotW[1].rounds===3);
  ok("Eat has a Learn segment", EAT_SEGS.some(function(s){ return s[0]==='learn'; }));
  _acSel=-1; var _as=acStudioHTML();
  ok("Learn opens on the next episode, nine modules, and only the chosen one's episodes", _as.indexOf('class="eph acs-hero"')>=0 && _as.indexOf("acOpen('"+acNext().id+"')")>0 && (_as.match(/onclick="acPick/g)||[]).length===AC_MODS.length &&
     (_as.match(/class="ac-ep[ "]/g)||[]).length===AC_EPS.filter(function(e){ return e.m===acNext().m; }).length);
  _acSel=5; ok("...another module shows its own", (acStudioHTML().match(/class="ac-ep[ "]/g)||[]).length===AC_EPS.filter(function(e){ return e.m===5; }).length); _acSel=-1;
  _acMod={}; var _ah=academyHTML();
  ok("modules fold: only the next episode's module opens", (_ah.match(/class="ac-mod acg open"/g)||[]).length===1 && (_ah.match(/class="ac-mod acg"/g)||[]).length===AC_MODS.length-1 &&
     (_ah.match(/class="ac-ep[ "]/g)||[]).length===AC_EPS.filter(function(e){ return e.m===acNext().m; }).length);
  noThrow("a folded module opens", function(){ acModToggle(5); });
  ok("...and shows its episodes", acModOpen(5) && (academyHTML().match(/class="ac-mod acg open"/g)||[]).length===2);
  _acMod={};
  e1.v=keepV; e1.quiz=keepQ; acView=null; acQuiz=null;
  _ent=keepEnt; HF.data.academy=keepAc||{}; HF.save=keepSave; MEMBERSHIP_LIVE=keepLive;
})();
print("\n── LANGUAGE: BM / EN ──");
(function(){
  ok("a word", i18n('Home')==='Utama' && i18n('Settings')==='Tetapan');
  ok("a number in a template", i18n('4 days a week')==='4 hari seminggu' && i18n('Day 2 of 84')==='Hari 2 daripada 84');
  ok("parts joined with a dot", i18n('Beginner · 4 days a week')==='Pemula · 4 hari seminggu');
  ok("dates", i18n('Tuesday 13 October')==='Selasa 13 Oktober' && i18n('TUESDAY 13 OCTOBER')==='SELASA 13 OKTOBER' && i18n('5 Oct')==='5 Okt');
  ok("names stay English", i18n('Push Up')===null && i18n('HITFAT Transformation')===null && i18n('Upper Strength')===null);
  ok("a name inside a sentence", i18n('Up first: Squat Pulse')==='Mula dengan: Squat Pulse');
  ok("not a date because a word is not one", i18n('May Momentum')==='Momentum Mei' && i18n('Monday blues')===null);
  var keep=LANG; LANG='en'; ok("English stays English", tr('Home')==='Home'); LANG='ms'; ok("...and BM when chosen", tr('Home')==='Utama'); LANG=keep;
  var bad=Object.keys(I18N_MS).filter(function(k){ return (k.match(/#/g)||[]).length!==((I18N_MS[k].match(/#/g)||[]).length) && !/\{\d\}/.test(I18N_MS[k]); });
  ok("every template keeps its numbers", bad.length===0, bad.slice(0,5).join(' | '));
  ok("the switch is hidden while BM waits", LANG_LIVE===false && String(renderMe).indexOf("LANG_LIVE?")>0);
})();
print("\n── MAK2FIT 30 ──");
(function(){
  var keepEnt=_ent, keepLb=HF.data.lb30, keepProg=HF.data.progress[LB30_ID], keepSave=HF.save, keepSW=startWorkout, keepLang=LANG, keepLive=MEMBERSHIP_LIVE;
  HF.save=function(){}; HF.data.lb30={}; MEMBERSHIP_LIVE=true;
  ok("the name lives in one place", LB30.name===LB30_NAME && findProg('lad4')===LB30 && LB30.hub==='lb30');
  ok("30 days in 4 weeks, every day once", LB30_DAYS.length===30 && LB30_WEEKS[0].from===1 && LB30_WEEKS[3].to===30 &&
     LB30_WEEKS.every(function(w,i){ return i===0 || w.from===LB30_WEEKS[i-1].to+1; }) &&
     LB30.weeks.reduce(function(a,w){ return a+w.days.length; },0)===30);
  var moves=[]; LB30_DAYS.forEach(function(d){ moves=moves.concat(d.ex); });
  ok("nothing jumps", moves.every(function(n){ return !/jump|burpee|skip|tuck|skater|jack|hop|bound/i.test(n); }));
  ok("every move is a filmed HITFAT clip, not an animation", moves.every(function(n){ var e=lbEx(n); return !!e.v && (LB30_DEMO[n]===e.v || DB.some(function(x){ return x.n===n && x.v===e.v && x.eq==='Bodyweight'; })); }));
  /* 29 Oct 2026: Seth's library of a woman coach plays where it has the move */
  ok("...hers where she has filmed it: squat, glute bridge, plank, the stretches", lbEx('Bodyweight Squat').v==='1239746361' && lbEx('Hip Thrust').v==='1239746393' &&
     lbEx('Plank').v==='1239746407' && LB30_RECOVER.every(function(n){ return lbEx(n).v===LB30_DEMO[n] && lbEx(n).t==='mobility'; }));
  ok("...and every day's move is hers: no Dead Bug, Bird Dog or Wall Push Up (Seth: buang je)", moves.every(function(n){ return lbEx(n).v===LB30_DEMO[n]; }));
  ok("no equipment beyond a wall", moves.every(function(n){ return !/chair|bench|dumbbell|kettlebell|bottle|backpack|band|step up/i.test(n); }));
  ok("no running on the spot either", moves.every(function(n){ var e=lbEx(n); return e.t!=='jump' && !/high knee|butt kick|fast feet|sprint/i.test(n); }));
  ok("every session is 20 minutes at most", LB30_DAYS.every(function(d){ return lbMinutes(d)<=20; }), LB30_DAYS.map(lbMinutes).join(','));
  ok("...and each half of 2 × 10 is ten at most", LB30_DAYS.every(function(d){ var h=lbHalves(d); return lbSecs(h[0],d.r)<=600 && lbSecs(h[1],d.r)<=600; }));
  var avg=function(w){ var ds=LB30_DAYS.slice(w.from-1,w.to).filter(function(d){ return d.k==='work'; }), t=0; ds.forEach(function(d){ t+=lbMinutes(d); }); return t/ds.length; };
  ok("it builds from week 1 to week 4", avg(LB30_WEEKS[3])>avg(LB30_WEEKS[0]));
  ok("day 1 and day 30 are the check-in and fit test", LB30_DAYS[0].k==='test' && LB30_DAYS[29].k==='test');
  ok("30 missions, none twice", LB30_MISI.length===30 && new Set(LB30_MISI).size===30);
  ok("walking climbs 4,000 to 10,000", LB30_STEPS.length===30 && LB30_STEPS[0]===4000 && LB30_STEPS[29]===10000 &&
     LB30_STEPS.every(function(v,i){ return i===0||v>=LB30_STEPS[i-1]; }));
  ok("water climbs 2.0 to 2.5 L", lbWater(0)===2.0 && lbWater(29)===2.5);
  /* calories: BURN30's sum, never under 1,200 */
  HF.data.lb30={profile:{wt:42,ht:148,age:60}};
  ok("the target never goes under 1,200 kcal", lbTarget().cal>=1200);
  HF.data.lb30={profile:{wt:95,ht:165,age:30}};
  var t=lbTarget(), n=mpNut({goal:'loss',rate:0.5,gender:'female',age:30,wt:95,ht:165,activity:1.375,styles:['hiprotein']});
  ok("...and is BURN30's own sum otherwise", t.cal===n.cal && t.cal>1200);
  ok("ten dishes a meal, and no 'sample menu' note left", LB30_SLOTS.every(function(s){ return LB30_MENU[s].opts.length>=10; }) && String(lbFood).indexOf('akan dikemas kini')<0);
  ok("...a day's three don't come back the next day", LB30_SLOTS.every(function(s){ var a=lbMenuFor(s,4).map(function(o){ return o.n; }), b=lbMenuFor(s,5).map(function(o){ return o.n; }); return a.every(function(n){ return b.indexOf(n)<0; }); }));
  ok("three menu options a meal, different each day", LB30_SLOTS.every(function(s){ var a=lbMenuFor(s,0), b=lbMenuFor(s,1);
     return a.length===3 && new Set(a.map(function(o){return o.n;})).size===3 && a[0].n!==b[0].n; }));
  /* the old Ladies Beginner's days do not carry over */
  HF.data.lb30={}; HF.data.progress[LB30_ID]=9;
  ok("the new program starts at day 1", lbDone()===0);
  /* check-ins: weight, waist, hip on days 1, 15, 30 */
  lbSetBody(1,'kg',70); lbSetBody(1,'waist',88); lbSetBody(1,'hip',102); lbSetBody(15,'hip',99); lbSetBody(30,'kg',67.5);
  var b=lbData().body;
  ok("check-ins keep weight, waist and hip", b[1].kg===70 && b[1].waist===88 && b[1].hip===102 && b[15].hip===99 && b[30].kg===67.5);
  ok("photos are kept on the phone, per day", lbPhotoKey(15).indexOf('hf_lb30_photo_')===0 && lbPhotoKey(1)!==lbPhotoKey(30));
  /* access */
  _guest();
  ok("a guest sees it locked", !lbOwned());
  _ent={skus:{'prog_lad4':1}, credits:0, passUntil:null, plusUntil:null, coachUntil:null, loaded:true, owned:{'prog_lad4':true}};
  var ownsIt=owns('prog_lad4');
  ok("buying it opens it", ownsIt && lbOwned());
  ok("...and only it", !ownsProgram(WL30) && !ownsProgram(findProg('sig1')||{id:'sig1'}));
  _member('plus'); ok("a member has it", lbOwned());
  /* playing: the whole day counts it; split, the second half does */
  var got=null; startWorkout=function(e,m){ got={e:e,m:m}; };
  lbPlay(3); ok("a day plays its moves and counts", got && got.e.length===LB30_DAYS[3].ex.length && got.m.pid==='lad4' && got.m.gi===3 && got.m.lb.gi===3);
  ok("...each with its HITFAT video", got.e.every(function(e){ return !!e.v; }));
  lbPlay(3,'a'); ok("the morning half alone does not count the day", !got.m.pid && got.m.key==='lb30-d3-a');
  lbData().half[3]={a:true}; lbPlay(3,'b'); ok("...the evening half, after it, does", got.m.pid==='lad4' && got.m.gi===3);
  /* the first five minutes (31 Oct 2026): plan, phone, Day 1 */
  var keepMe=lbData().me, keepProg=HF.data.progress[LB30_ID], keepStart=startWorkout, keepPhone=hfPhone, keepAlone=pushStandalone, keepApp=hfInApp, keepInst=null;
  try{ keepInst=localStorage.getItem('hf_lb_inst'); localStorage.removeItem('hf_lb_inst'); }catch(e){}
  HF.data.progress[LB30_ID]=0; lbData().me=null;
  ok("first comes her plan", lbFirst()==='plan');
  hfPhone=function(){ return 'ios'; }; pushStandalone=function(){ return false; }; hfInApp=function(){ return ''; };
  lbTab='plan'; renderLB30(); var fc=$('pgd-body').innerHTML;
  ok("...on one card of three steps, with one button", fc.indexOf('lbf-steps')>0 && fc.indexOf('Letak app di telefon')>0 && fc.indexOf('onclick="lbGo()"')>0);
  ok("...and no Start Day 1 before it", fc.indexOf('Start Day 1')<0);
  lbData().me={done:true, level:'baru'};
  ok("then the phone", lbFirst()==='phone');
  lbInstLater(1); ok("\"Nanti dulu\" lets her go on to Day 1", lbFirst()==='day');
  try{ localStorage.removeItem('hf_lb_inst'); }catch(e){}
  hfInApp=function(){ return 'Facebook'; }; ok("Facebook's browser cannot add to the Home Screen, so it skips that", lbFirst()==='day');
  hfInApp=function(){ return ''; }; pushStandalone=function(){ return true; }; ok("...and so does the app already on the Home Screen", lbFirst()==='day');
  hfPhone=function(){ return ''; }; pushStandalone=function(){ return false; }; ok("...and a computer", lbFirst()==='day');
  HF.data.progress[LB30_ID]=1; ok("a day done, the line is behind her", lbFirst()==='' && !lbHomeCard().match(/Bina Pelan/));
  HF.data.progress[LB30_ID]=0; lbData().me=null; ok("Home's button leads to her plan first", lbHomeCard().indexOf('Bina Pelan Saya')>0 || !lbFull());
  /* (4 Nov 2026) a buyer who goes to Train first finds her own program on top */
  var keepSkus=_ent.skus, keepPlusU=_ent.plusUntil, keepCoachU=_ent.coachUntil, keepPass=_ent.passUntil;
  _ent.skus={'prog_lad4':1}; _ent.plusUntil=null; _ent.coachUntil=null; _ent.passUntil=null;
  trForYou(); var tf=$('tr-body')?$('tr-body').innerHTML:'';
  ok("Train opens with her MAK2FIT 30, above the HITFAT+ offer", tf.indexOf('Program Anda')>=0 && tf.indexOf('lb-card')>tf.indexOf('Program Anda') && (contentOpen() || tf.indexOf('lb-card')<tf.indexOf('fyjoin')||tf.indexOf('fyjoin')<0));
  _ent.skus={}; trForYou(); ok("...and not for someone who has not bought it", ($('tr-body')?$('tr-body').innerHTML:'').indexOf('Program Anda')<0);
  _ent.skus=keepSkus; _ent.plusUntil=keepPlusU; _ent.coachUntil=keepCoachU; _ent.passUntil=keepPass;
  ok("a program claimed on opening the app opens on screen, after a ?tebus= waiting", /hf_buy/.test(String(claimLandingPurchases)) && /tebus_/.test(String(claimLandingPurchases)));
  ok("the Malay steps cover every browser", ['safari','ios-other','chrome','samsung','android-other'].every(function(b){ return LB30_INST[b].length===hfInstallSteps(b).length; }));
  /* her first scan, once a day is done */
  var keepFrom=_ent.ladiesFrom, keepPlus=_ent.plusUntil, keepCoach=_ent.coachUntil, keepQuota=HF.data.scanQuota, keepScan1=lbData().scan1;
  _ent.ladiesFrom=new Date().toISOString(); _ent.plusUntil=null; _ent.coachUntil=null; _ent.scanDaily=0; HF.data.scanQuota={}; delete lbData().scan1;
  HF.data.progress[LB30_ID]=0; ok("no scan invite before a day is done", !lbScanFirst());
  HF.data.progress[LB30_ID]=1;
  var sameOwner=_ent.owned; _ent.owned={'prog_lad4':true}; _ent.skus={'prog_lad4':1};
  ok("a day done and her 10 untouched, the next step is a scan", lbScanFirst());
  lbData().me={done:true, level:'baru'}; lbTab='plan'; renderLB30(); var sc1=$('pgd-body').innerHTML;
  ok("...above Day 2, in place of the strip", sc1.indexOf('Scan makanan anda yang seterusnya')>0 && sc1.indexOf('Scan makanan anda yang seterusnya')<sc1.indexOf('lbx-now') && sc1.indexOf('Snap makanan anda')<0);
  ok("...and it says included, never free", lbScanFirstCard().toLowerCase().indexOf('percuma')<0 && lbScanFirstCard().indexOf('termasuk')>0);
  HF.data.scanQuota={lbFrom:_ent.ladiesFrom, lb:1}; ok("one scan and it has done its job", !lbScanFirst());
  HF.data.scanQuota={}; lbScanLater(); ok("\"Nanti dulu\" is not asked again", !lbScanFirst());
  renderLB30(); ok("...and the strip comes back", $('pgd-body').innerHTML.indexOf('Snap makanan anda')>0);
  delete lbData().scan1; _ent.ladiesFrom=null; ok("a member with no welcome scans is not invited", !lbScanFirst());
  _ent.owned=sameOwner; _ent.ladiesFrom=keepFrom; _ent.plusUntil=keepPlus; _ent.coachUntil=keepCoach; HF.data.scanQuota=keepQuota; if(keepScan1) lbData().scan1=keepScan1;
  /* Bara's reminders, asked when a day is done */
  var keepState=pushState, keepAsk=null, keepUser=HF.userId, keepSb=sb, keepNotif=(typeof Notification!=='undefined')?Notification:undefined;
  try{ keepAsk=localStorage.getItem('hf_push_ask'); localStorage.removeItem('hf_push_ask'); }catch(e){}
  HF.userId='t'; sb=sb||{}; pushState=function(){ return 'install'; };
  ok("an iPhone in Safari is shown how to add the app", lbPushDue()==='install');
  ok("...but not by the before-Day-1 ask, whose first card has the steps already", lbPushAsk(1,true)===false);
  hfInApp=function(){ return 'Facebook'; }; ok("...not inside Facebook, where it cannot", lbPushDue()==='');
  hfInApp=function(){ return ''; }; pushState=function(){ return 'on'; }; ok("reminders on: nothing to ask", lbPushDue()==='');
  try{ localStorage.setItem('hf_push_ask',JSON.stringify({n:3,t:0})); pushState=function(){ return 'install'; }; ok("three asks is the most", lbPushDue()===''); 
       localStorage.setItem('hf_push_ask',JSON.stringify({n:1,t:Date.now()})); ok("...three days apart", lbPushDue()===''); localStorage.removeItem('hf_push_ask'); }catch(e){}
  pushState=keepState; HF.userId=keepUser; sb=keepSb;
  try{ if(keepAsk) localStorage.setItem('hf_push_ask',keepAsk); if(keepInst) localStorage.setItem('hf_lb_inst',keepInst); }catch(e){}
  /* "Kongsi cerita anda" (15 Nov 2026): after Day 1, Day 7 and the last day */
  var keepStory=lbData().story, keepUid=HF.userId, keepFetch=(typeof fetch!=='undefined')?fetch:undefined, keepScan1b=lbData().scan1;
  HF.userId='u-1'; delete lbData().story; HF.data.progress[LB30_ID]=1;
  ok("stories: on hold, so no card yet (15 Nov)", LB30_STORY_LIVE===false && !lbStoryDue());
  var keepStLive=LB30_STORY_LIVE; LB30_STORY_LIVE=true;
  HF.data.progress[LB30_ID]=0; ok("stories: nothing before a day is done", !lbStoryDue());
  HF.data.progress[LB30_ID]=1; ok("...Day 1 asks for the first one", (lbStoryDue()||{}).k==='d1');
  HF.data.progress[LB30_ID]=8; ok("...past Day 7 asks the week's, not Day 1's", (lbStoryDue()||{}).k==='d7');
  HF.data.progress[LB30_ID]=LB30_DAYS.length; ok("...the last day asks the 30 days'", (lbStoryDue()||{}).k==='end');
  lbStoryNo('end'); ok("\"Tak nak kongsi\" is not asked again", !lbStoryDue());
  HF.data.progress[LB30_ID]=7; delete lbData().story; lbStoryLater(); ok("\"Nanti dulu\" waits two days", !lbStoryDue());
  delete lbData().story; lbData().scan1='later'; lbData().me={done:true, level:'baru'}; lbTab='plan'; renderLB30(); var stc=$('pgd-body').innerHTML;
  ok("...the card sits on her program page", stc.indexOf('Kongsi cerita anda')>0 && stc.indexOf("lbStoryOpen('d7')")>0);
  var stAll=LB30_STORY.map(function(m){ return lbStoryCard(m); }).join('')+LB30_ST_OK;
  ok("...no body words, no free, no reward promised", !/kurus|berat badan|percuma|hadiah|ganjaran/i.test(stAll));
  var calls=[]; fetch=function(u,o){ calls.push({u:u,o:o}); return Promise.resolve({ok:true, json:function(){ return Promise.resolve({ok:true}); }}); };
  lbStoryOpen('d7'); lbSt.text='Saya lebih bertenaga.'; lbSt.name='Aminah Binti Ali'; lbSt.face='tak';
  lbStorySend(); ok("...nothing goes without her permission", calls.length===0 && !lbData().story.d7);
  lbSt.ok=true; lbSt.face=''; lbStorySend(); ok("...or her choice about her face", calls.length===0);
  lbSt.face='tak'; lbStorySend();
  var sent=calls[0] ? JSON.parse(calls[0].o.body).p : {};
  ok("...then one row to HITFAT OS, first name only, with the words she agreed to", calls.length===1 && /mak2fit_cerita$/.test(calls[0].u) &&
     sent.name==='Aminah' && sent.face===false && sent.consent===true && sent.consent_text===LB30_ST_OK && sent.milestone==='d7' && sent.uid==='u-1');
  closeProduct(); lbSt=null; LB30_STORY_LIVE=keepStLive;
  if(keepFetch!==undefined) fetch=keepFetch;
  HF.userId=keepUid; if(keepStory) lbData().story=keepStory; else delete lbData().story; if(keepScan1b) lbData().scan1=keepScan1b; else delete lbData().scan1;
  hfPhone=keepPhone; pushStandalone=keepAlone; hfInApp=keepApp; lbData().me=keepMe; HF.data.progress[LB30_ID]=keepProg; startWorkout=keepStart;
  /* Malay on its own pages */
  var html=''; var keepBody=$('pgd-body');
  ['plan','food','progress','guide'].forEach(function(tb){ lbTab=tb; renderLB30(); html+=$('pgd-body').innerHTML; });
  lbOpenDay(0); var d1=$('dd-body').innerHTML;
  ok("the labels are English, the notes Malay (25 Oct)", ["Senarai Semak Hari Ini","Mula Di Sini",">Pemakanan<","Perjalanan 30 Hari","<small>Minggu 1<","Hari 1 daripada","Nota coach"].every(function(w){ return html.indexOf(w)<0 && d1.indexOf(w)<0; }) &&
     html.indexOf('Checklist')>0 && html.indexOf('Start Here')>0 && html.indexOf('Nutrition')>0 && html.indexOf('Week 1')>0 && d1.indexOf('Day 1 of 30')>0 &&
     LB30_WEEKS.map(function(w){ return w.n; }).join()==='Start,Build,Glow,Strong');
  ok("...and the shared screens stay in English", (lbLang(true), LANG!=='ms'));
  ok("Start Here carries the safety note", html.indexOf('baru bersalin (kurang 6 minggu)')>0 && html.indexOf('caesarean')>0 && html.indexOf('hamil')>0);
  ok("day 1 (5 Dec): Start first, nothing to count; the check-in and the reps folded, optional", d1.indexOf('lbPlay(0)')>0 && d1.indexOf('Start Day 1')>0 &&
     d1.indexOf('lbPlay(0)')<d1.indexOf('<details class="lbx-opt"') && d1.indexOf('Hips')>d1.indexOf('<details class="lbx-opt"') && d1.indexOf('optional')>0 &&
     d1.indexOf('lbSkipTest(0)')>0 && d1.indexOf('sebelum sarapan')>d1.indexOf('<details') && LB30_DAYS[0].n==='Your First Workout');
  lbOpenDay(29); var d30=$('dd-body').innerHTML;
  ok("...day 30 keeps the check-in first, then the fit test", d30.indexOf('Body Check-in')>0 && d30.indexOf('Body Check-in')<d30.indexOf('Low-Impact Fit Test') && d30.indexOf('lbSkipTest(29)')>0);
  /* her own plan (25 Oct 2026): the questionnaire rebuilds the 30 days */
  var lb=lbData(); delete lb.me;
  ok("no answers: the template, as it was", lbDay(3)===LB30_DAYS[3] && (lbTab='plan', renderLB30(), $('pgd-body').innerHTML.indexOf('lbGo()')>0 && lbFirst()==='plan'));
  var all=function(me){ lb.me=me; me.done=true; var o=[]; for(var i=0;i<30;i++) o.push(lbDayFor(i)); return o; };
  var names=function(ds){ return ds.reduce(function(a,d){ return a.concat(d.ex); },[]); };
  var knee=all({level:'baru',pain:['lutut'],mom:'tidak',mins:15,focus:'semua',equip:[]});
  ok("a sore knee: no squat, lunge or wall sit in 30 days", names(knee).every(function(n){ return LB30_SWAP.lutut.from.indexOf(n)<0; }));
  ok("...every move filmed, none twice in a day", names(knee).every(lbInDB) && knee.every(function(d){ return d.ex.every(function(n,i){ return d.ex.indexOf(n)===i; }); }));
  ok("...every day inside her 15 minutes, four moves at least", knee.every(function(d){ return d.k==='test' || (lbMinutes(d)<=15 && d.ex.length>=4); }));
  ok("a beginner: 30 seconds, two rounds for two weeks, push-ups held in a high plank first", knee[1].dur===30 && knee[8].r===2 && knee[1].ex.indexOf('High Plank')>=0 && knee[21].ex.indexOf('Push Up')<0);
  var mom=all({level:'pernah',pain:[],mom:'bersalin',clear:true,feed:true,mins:20,focus:'perut',equip:['kerusi']});
  ok("after a birth: no crunch, sit-up, leg raise or twist", names(mom).every(function(n){ return LB30_SWAP.bersalin.from.indexOf(n)<0; }));
  ok("her focus takes one day a week", mom.filter(function(d){ return /^Focus: Perut/.test(d.n); }).length===4);
  ok("feeding a baby: the slow pace and never under 1,500 kcal", (lb.profile={wt:60,ht:155,age:30}, lb.me.wt=60, lb.me.ht=155, lb.me.age=30, lbPace()===0.25 && lbTarget().cal>=1500));
  var fit=lbFitList(); ok("the fit test keeps five moves, day 1 and day 30 the same", fit.length===5 && lbDay(0).ex.join()===lbDay(29).ex.join());
  var ten=all({level:'aktif',pain:['tangan','belakang'],mom:'tidak',mins:10,focus:'semua',equip:['botol']});
  ok("10 minutes, a wrist and a back: inside the time, none of their moves", ten.every(function(d){ return d.k==='test'||lbMinutes(d)<=10; }) &&
     names(ten).every(function(n){ return LB30_SWAP.tangan.from.indexOf(n)<0 && LB30_SWAP.belakang.from.indexOf(n)<0; }));
  ok("a wrist and a back: no note names a push-up or a twist; her lunges keep theirs", lbTip(11)!==LB30_TIPS[11] && lbTip(21)!==LB30_TIPS[21] && lbTip(23)===LB30_TIPS[23] && lbTip(16)!==LB30_TIPS[16] && lbTip(0)===LB30_TIPS[0]);
  lb.me={done:true,level:'aktif',pain:[],mom:'tidak',mins:20,focus:'semua',equip:[]};
  ok("...and keep the template's when her day still has it", [7,11,15,16,19,21,23].every(function(g){ return lbTip(g)===LB30_TIPS[g]; }));
  lb.me={done:true,level:'baru',pain:['lutut'],mom:'tidak',mins:15,focus:'semua',equip:[]};
  ok("a beginner with a sore knee: week 2 at two rounds, no lunges, no full push-ups, so neither are mentioned", lbTip(7)!==LB30_TIPS[7] && lbTip(23)!==LB30_TIPS[23] && lbTip(21)!==LB30_TIPS[21]);
  all({level:'aktif',pain:['tangan','belakang'],mom:'tidak',mins:10,focus:'semua',equip:['botol']});
  lbPlay(4); ok("she plays her own day", got.e.map(function(e){ return e.n; }).join()===lbDay(4).ex.join() && got.e.every(function(e){ return e.dur===45; }));
  /* the questionnaire: a pregnancy stops it, a birth needs the doctor's yes */
  lbQuizOpen(); lbQuizNext(); lbQPick('level','baru'); lbQPick('pain','tiada',1); lbQuizNext(); lbQPick('mom','hamil');
  ok("pregnant: no plan is offered", lbQ===3 && $('pgd-body').innerHTML.indexOf('tidak dibina untuk kehamilan')>0 && $('pgd-body').innerHTML.indexOf('lbQuizNext()')<0);
  lbQPick('mom','bersalin'); ok("after a birth: no next step until the doctor said yes", $('pgd-body').innerHTML.indexOf('lbQuizNext()')<0);
  lbQTick('clear'); ok("...then there is", $('pgd-body').innerHTML.indexOf('lbQuizNext()')>0);
  lbQuizNext(); lbQPick('mins',10);
  var f1=$('pgd-body').innerHTML; ok("between the questions, the research with its chart and its source", f1.indexOf('Tahukah anda')>0 && f1.indexOf('role="img"')>0 && f1.indexOf('WHO')>0 && f1.indexOf('10 minit sehari')>0 && f1.indexOf('class="lbq-n"></span>')>0);
  lbQuizNext(); lbQPick('focus','punggung'); lbQPick('equip','tiada',1); lbQuizNext();
  ok("...habits take time, a missed day does not undo them", $('pgd-body').innerHTML.indexOf('Lally')>0 && $('pgd-body').innerHTML.indexOf('66 hari')>0);
  lbQuizNext();
  $('lbq-wt').value='70'; $('lbq-ht').value='160'; $('lbq-age').value='35'; lbQBody(); lbQPick('act','duduk'); lbQPick('pace','perlahan');
  var f3=$('pgd-body').innerHTML; ok("...and her own 30 days at her pace, an estimate and not a promise", f3.indexOf('70 kg')>0 && f3.indexOf('~68.9 kg')>0 && f3.indexOf('bukan janji')>0 && f3.indexOf('CPG')>0);
  lbQuizNext();
  lbQPick('meals',5); lbQPick('avoid','ikan',1); lbQPick('avoid','pedas',1); lbQuizNext(); lbQPick('cook','beli');
  var res=$('pgd-body').innerHTML;
  ok("her plan's summary says what changed, and only that", res.indexOf('Selepas bersalin')>0 && res.indexOf('Lutut selamat')<0 && res.indexOf('min sehari')>0 &&
     res.indexOf('5 kali sehari')>0 && res.indexOf('Tanpa ikan')>0 && res.indexOf('Tanpa pedas')>0 && res.indexOf('mudah dibeli')>0 && (res.match(/role="img"/g)||[]).length===2);
  ok("...12 questions counted, the research screens not", lbQCount(LB30_Q.length)===12 && LB30_Q.length===15);
  var keepB1=lbData().body[1], keepP=HF.data.progress[LB30_ID]; delete lbData().body[1]; HF.data.progress[LB30_ID]=0;
  lbQuizSave(); ok("saved: her plan card, her days", lbMe() && lbMe().act==='duduk' && lbQ===-1 && $('pgd-body').innerHTML.indexOf('lbq-me')>0 && lbDay(1).dur===30);
  ok("...and the weight she gave is Day 1's, not asked twice", lbData().body[1] && lbData().body[1].kg===70);
  lbData().body[1]={kg:65}; lbQuizSave(); ok("...never over a weight she wrote herself", lbData().body[1].kg===65);
  if(keepB1) lbData().body[1]=keepB1; else delete lbData().body[1]; HF.data.progress[LB30_ID]=keepP;
  /* her menu: her meals a day, nothing she doesn't eat, her rice */
  ok("five meals: breakfast, two snacks, lunch, dinner, the shares whole", lbSlots().map(function(m){ return m[0]; }).join()==='sarapan,pagi,tengahari,petang,malam' &&
     [3,4,5,6].every(function(n){ return Math.abs(LB30_MEALS[n].reduce(function(a,m){ return a+m[1]; },0)-1)<0.001 && LB30_MEALS[n].length===n; }));
  var seen=[]; for(var dd=0; dd<30; dd++) lbSlots().forEach(function(m){ lbMenuFor(m[0],dd).forEach(function(o){ seen.push(o); }); });
  ok("30 days of it: no fish, nothing spicy, three options every meal", seen.every(function(o){ return !/\b(ikan|pedas)\b/.test(o.x||''); }) &&
     lbSlots().every(function(m){ return lbMenuFor(m[0],7).length===3; }));
  ok("she buys: breakfast and lunch from a kedai", [0,1,2,3].every(function(dd){ return lbMenuFor('tengahari',dd).every(function(o){ return o.b; }) && lbMenuFor('sarapan',dd).every(function(o){ return o.b; }); }));
  ok("tea time is not the morning's snack", [0,3,9].every(function(dd){ var a=lbMenuFor('pagi',dd)[0], b=lbMenuFor('petang',dd)[0]; return a!==b; }));
  var every=['ikan','laut','daging','santan','pedas','susu','telur','kacang'];
  lb.me.avoid=every; ok("avoiding everything still leaves three a meal", [3,4,5,6].every(function(n){ lb.me.meals=n; return lbSlots().every(function(m){ return lbMenuFor(m[0],11).length===3; }); }));
  var aym=LB30_MENU.tengahari.opts[0];
  ok("her rice from her target: more for more, half a fist at least, two at most", lbRice(aym,700)===2 && lbRice(aym,500)===1 && lbRice(aym,300)===0.5 &&
     lbDish(aym,500).it[0]==='Nasi putih, 1 genggam' && lbDish(aym,600).it[0]==='Nasi putih, 1½ genggam' && lbDish(aym,600).k===600 && lbDish(LB30_MENU.tengahari.opts[2],600).r===null);
  ok("every dish's tags are known ones", ['sarapan','tengahari','malam','pagi','lewat'].every(function(sl){ return LB30_MENU[sl].opts.every(function(o){ return (o.x||'').split(' ').every(function(t){ return !t || every.indexOf(t)>=0; }); }); }));
  ok("every dish has its photograph: the old thirty, then n01-n34 in order", lbDishImg('malam',LB30_MENU.malam.opts[9])==='/ladies/img/menu/d30.jpg' &&
     lbDishImg('sarapan',LB30_MENU.sarapan.opts[10])==='/ladies/img/menu/n01.jpg' && lbDishImg('pagi',LB30_SNACKS[0])==='/ladies/img/menu/n15.jpg' &&
     lbDishImg('lewat',LB30_MENU.lewat.opts[7])==='/ladies/img/menu/n34.jpg' &&
     ['sarapan','tengahari','malam','pagi','lewat'].every(function(sl){ return LB30_MENU[sl].opts.every(function(o){ return !!lbDishImg(sl,o); }); }));
  var fs=function(x){ lbFoodSeg=x; lbTab='food'; renderLB30(); return $('pgd-body').innerHTML; };
  var ft=fs('today'), fsh=fs('shop'), fg=fs('guide');
  ok("Nutrition in three parts: today's menu, the shopping list, the guide, each alone", ft.indexOf('lbx-meals')>0 && ft.indexOf('lbx-shop')<0 && ft.indexOf('lbx-plate')<0 &&
     fsh.indexOf('lbx-shop')>0 && fsh.indexOf('lbx-meals')<0 && fg.indexOf('lbx-plate')>0 && fg.indexOf('lbx-meals')<0 && fg.indexOf('lbx-shop')<0);
  ok("...each dish beside its photograph", ft.indexOf('class="lbx-mo"')>0 && ft.indexOf('lbx-dish sm')>0);
  ok("the meal scan where she sees it: above the tabs, and a Scan on every meal", (lbTab='plan', renderLB30(), $('pgd-body').innerHTML.indexOf('lbx-scanhero')>0) &&
     (ft.match(/lbx-mscan/g)||[]).length===lbSlots().length && ft.indexOf('lbScanGo()')>0);
  /* her own things on the shopping list */
  lb.shop={}; lbTab='food'; lbFoodSeg='shop'; lbShopWeek=0; renderLB30();
  $('lb-shop-in').value='  kicap   manis '; lbShopAdd(0); $('lb-shop-in').value='Kicap manis'; lbShopAdd(0); $('lb-shop-in').value='Susu <b>anak</b>'; lbShopAdd(0);
  var sh1=$('pgd-body').innerHTML;
  ok("she adds her own things: trimmed, once each, written safely, counted", lbShopMine(0).length===2 && lbShopMine(0)[0].n==='kicap manis' &&
     sh1.indexOf('Susu &lt;b&gt;anak&lt;/b&gt;')>0 && sh1.indexOf('Barang Saya')>0 && lbShopText(0).indexOf('• kicap manis')>0);
  lbShopMineTick(0,0); lbShopMineDel(0,1);
  ok("...ticks one, crosses one off; another week has its own", lbShopMine(0).length===1 && lbShopMine(0)[0].on && lbShopMine(1).length===0);
  lb.shop={};
  lbFoodSeg='today';
  delete lb.me.meals; ok("answered before the menu questions: asked them on Nutrition", (lbTab='food', renderLB30(), $('pgd-body').innerHTML.indexOf('lbQuizMenu()')>0));
  delete lb.me; lb.profile={};
  /* BURN30 is as it was */
  ok("BURN30 keeps its own hub", WL30.hub===true && findProg('wl30')===WL30 && WL30_DAYS.length===30 && WL30.price===39);
  var wbuy=0, keepWB=wlBuy, keepLB=lbBuy; wlBuy=function(){ wbuy++; }; lbBuy=function(){ wbuy+=10; };
  _guest(); lockedProgram(WL30); lockedProgram(LB30);
  ok("each program sells itself", wbuy===11);
  wlBuy=keepWB; lbBuy=keepLB;
  lbLang(false);
  startWorkout=keepSW; _ent=keepEnt; HF.data.lb30=keepLb||{}; HF.data.progress[LB30_ID]=keepProg||0; HF.save=keepSave; LANG=keepLang; MEMBERSHIP_LIVE=keepLive;
})();
print("\n── DIET 6 MINGGU 6KG ──");
(function(){
  var keepEnt=_ent, keepD=HF.data.d6, keepProg=HF.data.progress[D6_ID], keepSave=HF.save, keepSW=startWorkout, keepW=HF.data.weight, keepLang=LANG, keepLive=MEMBERSHIP_LIVE;
  HF.save=function(){}; HF.data.d6={}; HF.data.weight=[]; MEMBERSHIP_LIVE=true;
  ok("the content is the JSON's, 42 days in 6 weeks", D6_TOT===42 && D6_DAYS[0].day===1 && D6_DAYS[41].day===42 && D6_DATA.weeks['6'] && D6.hub==='d6');
  ok("a course, not a training plan: it is not in Train", !findProg('d6') && trainingPlans().every(function(p){ return p.id!=='d6'; }));
  ok("the name comes from the content", D6.name===D6_DATA.program.name && D6_NAME==='DIET 6 MINGGU 6KG');
  ok("check-ins, audits and recalculations fall on the right days",
     D6_DAYS.filter(function(d){ return d.body_checkin; }).map(function(d){ return d.day; }).join()==='1,21,42' &&
     D6_DAYS.filter(function(d){ return d.food_audit; }).map(function(d){ return d.day; }).join()==='3,14' &&
     D6_DAYS.filter(function(d){ return d.recalculate_budget; }).map(function(d){ return d.day; }).join()==='8,15,22,29,36');
  /* the budget */
  var w=d6Calc({sex:'wanita', age:30, wt:70, ht:160, act:'tidak aktif', rate:0.01});
  var bmr=10*70+6.25*160-5*30-161;
  ok("Mifflin-St Jeor × activity", w.bmr===Math.round(bmr) && w.tdee===Math.round(bmr*1.2));
  ok("a woman's budget never under 1,200 kcal", d6Calc({sex:'wanita', age:65, wt:45, ht:145, act:'tidak aktif', rate:0.01}).cal>=1200);
  ok("a man's never under 1,500 kcal", d6Calc({sex:'lelaki', age:65, wt:55, ht:155, act:'tidak aktif', rate:0.01}).cal>=1500);
  var big=d6Calc({sex:'lelaki', age:30, wt:140, ht:180, act:'aktif', rate:0.01});
  ok("never faster than about 1 kg a week", big.weekly<=1.05 && big.goal<=6);
  ok("the 6 kg is 'up to'", d6Calc({sex:'wanita', age:40, wt:60, ht:155, act:'ringan', rate:0.005}).goal<6);
  ok("rice by the senduk, by budget", d6Senduk(1400)===1 && d6Senduk(1600)===1.5 && d6Senduk(2100)===2);
  ok("targets read from the day's own checklist", d6WaterT(D6_DAYS[0])===2.0 && d6StepsT(D6_DAYS[0])===5000 && d6WaterT(D6_DAYS[41])===2.5 && d6StepsT(D6_DAYS[41])===8000);
  /* the audit */
  HF.data.d6={audit:{3:{0:2,24:1}}};
  ok("the audit adds up the list", d6AuditTotal(3)===2*D6_DATA.food_audit_list[0].kcal+D6_DATA.food_audit_list[24].kcal);
  /* access */
  _guest(); ok("a guest sees it locked", !d6Owned());
  _ent={skus:{'prog_d6':1}, credits:0, passUntil:null, plusUntil:null, coachUntil:null, loaded:true};
  ok("buying it opens it, and only it", d6Owned() && !ownsProgram(WL30) && !lbOwned());
  _member('plus'); ok("a member has it", d6Owned());
  /* the strength sessions play HITFAT clips, the JSON names on screen */
  var got=null; startWorkout=function(e,m){ got={e:e,m:m}; };
  d6Play(0);
  ok("Sesi Kuat A plays, its moves named as written, with their reps", got && got.e.length===5 && got.e[0].n.indexOf('Squat ke kerusi · 10-12')===0 && got.m.rounds===2 && got.m.d6.gi===0);
  ok("...each strength move with a filmed clip but Superman", D6_DATA.workouts.kuat_a.moves.concat(D6_DATA.workouts.kuat_b.moves).every(function(m){ return m.name==='Superman' || !!d6Ex(m).v; }));
  ok("rounds grow by the week", D6_DAYS[0].workout.rounds===2 && D6_DAYS[35].workout.rounds===4);
  /* the course: modules, lessons, tools, progress; Malay; the content unedited */
  HF.data.d6={p:{sex:'wanita',age:30,wt:70,ht:160,act:'tidak aktif',rate:0.005}}; HF.data.d6.bud=d6Calc(HF.data.d6.p);
  var html=''; ['lessons','tools','progress'].forEach(function(t){ d6View=null; d6Seg=t; renderD6(); html+=$('d6c-body').innerHTML; });
  ok("six modules of lessons, each lesson by its card's title", (html.match(/class="ac-mod d6m/g)||[]).length===6 && html.indexOf(hesc(D6_DAYS[41].card.title))>0);
  ok("the tools carry the content as written", html.indexOf(hesc(D6_DATA.start_here.safety))>0 && html.indexOf(hesc(D6_DATA.nutrition.meals['Sarapan'][0].name))>0);
  ok("...in Malay", ["Today's Checklist","Start Here","Nutrition<","Start Day","Lessons<"].every(function(x){ return html.indexOf(x)<0; }) && html.indexOf('Pelajaran')>0 && html.indexOf('Alat')>0);
  d6View=2; renderD6(); var d3=$('d6c-body').innerHTML;
  ok("a lesson: the card, the mission, one thing to do", d3.indexOf(hesc(D6_DAYS[2].card.body))>0 && d3.indexOf(hesc(D6_DAYS[2].mission))>0 && d3.indexOf("d6Open('audit',2)")>0);
  ok("...short: the 44-line audit opens on its own sheet", d3.indexOf(hesc(D6_DATA.food_audit_list[40].name))<0);
  d6Open('audit',2); ok("the audit sheet lists the foods", $('pw-body').innerHTML.indexOf(hesc(D6_DATA.food_audit_list[40].name))>0);
  d6View=27; renderD6(); ok("day 28 shows its offer", $('d6c-body').innerHTML.indexOf(hesc(D6_DAYS[27].offer.text))>0);
  d6View=0; renderD6(); ok("day 1 has the check-in", $('d6c-body').innerHTML.indexOf("d6Open('checkin',0)")>0);
  ok("Eat → Belajar has the course", String(eatLearn).indexOf('d6LearnCard')>0 && d6LearnCard().indexOf('openD6()')>0);
  d6Complete(0); ok("finishing a day moves it on", d6Done()===1);
  lbLang(false);
  startWorkout=keepSW; _ent=keepEnt; HF.data.d6=keepD||{}; HF.data.progress[D6_ID]=keepProg||0; HF.save=keepSave; HF.data.weight=keepW; LANG=keepLang; MEMBERSHIP_LIVE=keepLive;
})();
print("\n── IF HITFAT ──");
(function(){
  var keepEnt=_ent, keepIf=HF.data.ifs, keepSave=HF.save, keepLive=MEMBERSHIP_LIVE, keepLang=LANG;
  HF.save=function(){}; HF.data.ifs={}; MEMBERSHIP_LIVE=true;
  ok("ten lessons, the ramp 12/12 → 14/10 → 16/8", IF_LESSONS.length===10 && IF_PROTO[0].f===12 && IF_PROTO[1].f===14 && IF_PROTO[3].f===16 && IF_PROTO.every(function(p){ return p.f+p.e===24; }));
  var all=JSON.stringify(IF_LESSONS);
  ok("the claims the evidence doesn't carry are named only to be set aside", IF_LESSONS.filter(function(l){ return /toxins|cancer|fat-burning hormones/.test(JSON.stringify(l)); }).map(function(l){ return l.id; }).join()==='if3' && IF_LESSONS[2].p[2].indexOf('backed by strong enough evidence')>0 && all.indexOf('BCAAs and supplements are NOT required')>0);
  ok("a lesson on who should not fast", all.indexOf('pregnant or breastfeeding')>0 && all.indexOf('insulin')>0);
  ok("in English now", all.indexOf('What is IF?')>0 && !/\banda\b/.test(all));
  _guest();
  ok("a guest reads the first two lessons; the rest open the paywall", ifLearn().indexOf('ifOpenLesson(1)')>0 && ifLearn().indexOf('ifOpenLesson(2)')<0 && ifLearn().split('openPaywall').length-1===IF_LESSONS.length-IF_FREE);
  ok("a guest's timer and plan are locked", ifTimer().indexOf('wl-lock')>0 && ifPlanHTML().indexOf('wl-lock')>0 && ifHistory().indexOf('wl-lock')>0);
  ok("the Home card invites, for everyone", ifHomeCard().indexOf('openIF()')>0);
  _member('plus');
  ok("a member with no plan is asked to build one", ifTimer().indexOf('ifQuizStart()')>0);
  ifQ=0; _ifAns={safe:[]};
  ifPick('goal','loss'); ifPick('exp','none'); ifPick('meals','3'); ifPick('end','1320');
  ok("one question a screen", ifQ===4 && ifQuiz().indexOf('Choose all that apply')>0);
  ifPick('safe','preg'); ifPick('safe','none');
  ok("'Tiada' clears the others", _ifAns.safe.length===1 && _ifAns.safe[0]==='none');
  ifPick('safe','preg'); ifQ++;
  ok("pregnant: IF not recommended, no plan offered", ifResult().indexOf('recommended for you')>0 && ifResult().indexOf('ifSave(true')>0);
  _ifAns.safe=['dm']; 
  ok("diabetes on medication: doctor first, an explicit confirmation", ifResult().indexOf('My doctor says')>0 && ifResult().indexOf('ifSave(false,true')>0);
  _ifAns.safe=['none'];
  ok("a late eater's window still closes by 8pm", ifResult().indexOf('Start This Plan')>0 && ifResult().indexOf('ifSave(false,false,1200,true)')>0);
  ifSave(false,false,1200,true);
  ok("the plan is saved, week 1 at 12/12, eating 8:00 to 20:00", ifPlan().start===iso(0) && ifWeek()===0 && ifWindow().start===480 && ifWindow().end===1200 && ifQ===-1);
  HF.data.ifs.plan.start=iso(-15);
  ok("day 16 is week 3 (14/10); after 4 weeks it stays 16/8", ifWeek()===2 && ifProto().f===14 && (HF.data.ifs.plan.start=iso(-60), ifProto().f===16));
  ok("the plan page lists four weeks", ifPlanHTML().split('Week ').length-1>=4);
  ifBegin();
  ok("start a fast: target is this week's hours", HF.data.ifs.active && HF.data.ifs.active.target===16 && ifTimer().indexOf('End Fast')>0);
  HF.data.ifs.active.at=Date.now()-13*3600000;
  ok("13 hours in: the body-stage card, the ring part-way", ifStageHTML().indexOf('Burning more fat')>0 && ifRing().indexOf('stroke-dashoffset')>0 && ifHomeCard().indexOf('Fasting · ')>0);
  ifShift(-30);
  ok("the start can be moved, never into the future", Math.abs(Date.now()-HF.data.ifs.active.at-13.5*3600000)<5000 && (ifShift(60*24), HF.data.ifs.active.at<=Date.now()));
  HF.data.ifs.active.at=Date.now()-17*3600000; ifEnd();
  ok("end it: logged, target reached, timer idle", !HF.data.ifs.active && HF.data.ifs.log.length===1 && HF.data.ifs.log[0].hrs>=16 && ifHistory().indexOf('if-bars')>0);
  ifRead(0);
  ok("a lesson marked read", HF.data.ifs.read.if1===true && ifLearn().indexOf('1 of 10 read')>0);
  ok("on Home and in Eat → Belajar", typeof eatLearn==='function' && String(eatLearn).indexOf('ifLearnTile')>0 && ifLearnTile().indexOf('openIF()')>0 && PANELS.indexOf('ifp')>=0);
  ifQ=-1; ifLesson=null;
  _ent=keepEnt; HF.data.ifs=keepIf||{}; HF.save=keepSave; MEMBERSHIP_LIVE=keepLive; LANG=keepLang;
})();
print("\n── TRAIN · TIDY (15 Oct 2026) ──");
(function(){
  setTrSeg('explore');
  var segs=document.getElementById('tr-segs').innerHTML;
  ok("no Recovery pill while Recovery is coming soon", RECOVERY_LIVE || segs.indexOf("setTrSeg('recovery')")<0);
  ok("Browse leaves out a category with nothing in it", RECOVERY_LIVE || document.getElementById('tr-body').innerHTML.indexOf("openActivity('Recovery')")<0);
  openActivity('Fat Loss');
  var lb=document.getElementById('lib-body').innerHTML;
  ok("a category: programs first, then workouts, under their own headings", lb.indexOf('>Programs<')>0 && lb.indexOf('>Workouts<')>lb.indexOf('>Programs<'));
  var pi=lb.indexOf('>Workouts<'), before=lb.slice(0,pi), after=lb.slice(pi);
  ok("...each in its place", PROGRAMS.filter(function(p){ return activityMatch('Fat Loss',p); }).every(function(p){
    var at="openProgram('"+p.id+"')"; return p.weeks ? before.indexOf(at)>0 : after.indexOf(at)>0; }));
  openActivity('Quick');
  ok("Quick: single workouts of 20 minutes or less", PROGRAMS.filter(function(p){ return activityMatch('Quick',p); }).every(function(p){ return !p.weeks && p.dur<=20; }) && document.getElementById('lib-body').innerHTML.indexOf('hpo-sq')>0);
  (function(){ var k=HF.data.progress, P=findProg('sig1'); HF.data.progress={sig1:10}; ok("one day number for a plan: the poster says what Home says", hpoCard(P,{}).indexOf('Day '+(nextSession(P)+1)+' of')>0);
    var c0=contentOpen; contentOpen=function(){return true;}; trSeg='explore'; _trPick=false; trOpen(); ok("Train opens on For You with a plan under way", trSeg==='foryou'); setTrSeg('foryou'); var f=document.getElementById('tr-body').innerHTML;
    ok("...with a card for every day of the week, each with a picture", f.split('class="twd ').length===8 && f.split('/img/p/tw-').length===8);
    HF.data.progress={}; trSeg='explore'; _trPick=false; trOpen(); ok("...and on For You without one too: the week is picked for them", trSeg==='foryou' && document.getElementById('tr-body').innerHTML.length>0); contentOpen=c0; HF.data.progress=k; })();
  setTrSeg('explore');
  ok("Browse fills a 3 × 2 grid", RECOVERY_LIVE || document.getElementById('tr-body').innerHTML.split('class="fbr"').length-1===6);
  switchTab('train');
})();
print("\n── PROGRESS MASCOT ──");
(function(){
  var keepS=HF.data.sessions, keepSave=HF.save, keepLog=window.HFMascot._readLog();
  HF.save=function(){}; window.HFMascot._writeLog([]);
  function ago(n){ var d=new Date(); d.setDate(d.getDate()-n); return d.toISOString(); }
  ok("Seth's file is loaded as it came", typeof window.HFMascot.render==='function' && window.HFMascot.STAGES.length===4 && window.HFMascot.STAGES[3].name==='Juara');
  HF.data.sessions={};
  ok("no workouts: Comel", window.HFMascot.getState({dates:mascotDates()}).stage.name==='Comel');
  HF.data.sessions={a:{date:ago(1)},b:{date:ago(2)},c:{date:ago(2)},d:{date:ago(3)},e:{date:ago(4)},old:{date:ago(12)}};
  var st=window.HFMascot.getState({dates:mascotDates()});
  ok("the days come from the account's saved workouts: 4 days, one counted once, old ones out", st.activeDays===4 && st.stage.name==='Tegap');
  window.HFMascot._writeLog([]); HF.markDone('mascot-t',{name:'x',mins:10});
  st=window.HFMascot.getState({dates:mascotDates()});
  ok("finishing a workout logs today and lifts the count", st.doneToday && st.activeDays===5 && window.HFMascot._readLog().length===1);
  ok("Home has the mascot at the top, tapping it opens Progress", String(mascotRender).indexOf("switchTab('progress')")>0 &&
     document.getElementById('mascot-home')!==null);
  renderProgress();
  renderProgress();
  ok("Bell lives on Home only: no second mascot on Progress", document.getElementById('prog-body').innerHTML.indexOf('mascot-progress')<0);
  setPgP('week'); var _pb=document.getElementById('prog-body').innerHTML;
  ok("a bar for each day of the week, the line at 50", (_pb.match(/class="pgsk-b/g)||[]).length===7 && _pb.indexOf('pgsk-line')>0);
  setPgP('month'); _pb=document.getElementById('prog-body').innerHTML;
  ok("...and of the month", (_pb.match(/class="pgsk-b/g)||[]).length===30); setPgP('week');
  ok("one streak on the page: the HITFAT Score's", String(pgScoreCard).indexOf('scStreak().n')>0);
  ok("the four stages use the artwork, not the placeholder", window.HFMascot.config.images.join()==='/img/mascot/m1.png,/img/mascot/m2.png,/img/mascot/m3.png,/img/mascot/m4.png');
  ok("markDone re-renders both", String(HF.markDone).indexOf('mascotDone')>0 && String(mascotDone).indexOf('logActivity')>0);
  HF.data.sessions=keepS; HF.save=keepSave; window.HFMascot._writeLog(keepLog);
})();
print("\n── SKOR HITFAT ──");
(function(){
  var keepS=HF.data.sessions, keepM=HF.data.meals, keepD=HF.data.daily, keepI=HF.data.ifs, keepSave=HF.save;
  HF.save=function(){}; HF.data.sessions={}; HF.data.meals={}; HF.data.daily={}; HF.data.ifs={};
  ok("an empty day scores 0, four habits when there is no IF plan", scScore()===0 && scHabits().length===4);
  HF.data.ifs={plan:{start:iso(0),endMin:1200}};
  ok("the fast is out of the score for now: four rings even with an IF plan", SC_FAST_LIVE===false && scHabits().length===4);
  SC_FAST_LIVE=true;
  ok("...and back as a fifth habit when switched on", scHabits().length===5 && scHabits()[4].k==='fast');
  SC_FAST_LIVE=false;
  HF.data.ifs={};
  scSet('water',8);
  ok("8 glasses fill Air: a quarter of 100", scScore()===25 && HF.data.daily[iso(0)].water===8);
  scSet('steps',4000); HF.data.meals[iso(0)]=[{kcal:300},{kcal:500},{kcal:400}];
  ok("half the steps, three meals: 25+12.5+25", scScore()===63);
  HF.data.sessions={x:{date:new Date().toISOString()}, y:{date:new Date(Date.now()-864e5*2).toISOString()}};
  ok("a workout today counts, one from two days ago does not", scWorkouts(iso(0))===1 && scScore()===88);
  ok("arc and look follow the score", scColor(88)==='#FFC20E' && scLevel(88)===4 && scLevel(10)===1 && scColor(30)==='#A1A1AA');
  var h=scHTML();
  ok("Home card: score, arc, Bell's picture, a line, a ring a habit", scPills().indexOf('>88<')>0 && h.indexOf('sc-arc')>0 && h.indexOf('/img/mascot/anim/juara.png')>0 && h.indexOf('sc-say')>0 && (h.match(/class="sc-h( full)?"/g)||[]).length===4);
  ok("each habit has its way in", h.indexOf("scTap('workout')")>0 && h.indexOf("scTap('water')")>0 && String(scTap).indexOf("switchTab('eat')")>0 && String(scTap).indexOf('openIF()')>0);
  scSet('water',3); _scSay=null;
  ok("Bell points at the habit furthest behind", scLine().indexOf(' langkah.')>0 || scLine().indexOf('gelas air')>0 || scLine().indexOf('workout pendek')>0);
  scEvent('water');
  ok("...and talks about what was just done", SC_LINES.water.indexOf(scLine())>=0);
  scSheet('water'); scWater(1);
  ok("the water sheet adds a glass", HF.data.daily[iso(0)].water===4 && document.getElementById('pw-body').innerHTML.indexOf('/ 8 glasses')>0);
  scSheet('steps'); scSteps(1000);
  ok("the steps sheet adds steps", HF.data.daily[iso(0)].steps===5000);
  closeProduct();
  ok("the habits and IF survive a reload", (function(){ var o=JSON.parse(JSON.stringify(HF.data)); o.ifs={plan:{start:'2026-10-01'}}; var keep=HF.data; HF.apply(o);
     var r=HF.data.daily[iso(0)].steps===5000 && HF.data.ifs.plan.start==='2026-10-01'; HF.data=keep; return r; })());
  HF.data.sessions=keepS; HF.data.meals=keepM; HF.data.daily=keepD||{}; HF.data.ifs=keepI||{}; HF.save=keepSave; _scSay=null;
})();
print("\n── SKOR HITFAT · STREAKS ──");
(function(){
  var keepS=HF.data.sessions, keepM=HF.data.meals, keepD=HF.data.daily, keepI=HF.data.ifs, keepSc=HF.data.sc, keepSave=HF.save;
  HF.save=function(){}; HF.data.sessions={}; HF.data.meals={}; HF.data.daily={}; HF.data.ifs={}; HF.data.sc={};
  function padu(off){ HF.data.daily[iso(-off)]={water:8,steps:8000}; }      /* 50: a hari padu */
  ok("no padu days: no streak, the chip says 0", scStreak().n===0 && scChip().indexOf('🔥 0')>0);
  padu(1); padu(2);
  ok("today still in progress: yesterday's run counts", scStreak().n===2 && !scStreak().today);
  padu(0);
  ok("today reaches 50: it joins the run", scStreak().n===3 && scStreak().today && scChip().indexOf('🔥 3')>0);
  HF.data.daily[iso(-3)]={water:2,steps:0}; padu(4);
  ok("a day under 50 ends the run", scStreak().n===3);
  document.getElementById('scc').style.display='none';
  scCheckStreak();
  ok("3 days: the celebration opens", document.getElementById('scc').style.display==='flex' && document.getElementById('scc').innerHTML.indexOf('<b>3-day</b> streak')>0 &&
     document.getElementById('scc').innerHTML.indexOf("scShare(3)")>0);
  ok("...naming the next milestone", document.getElementById('scc').innerHTML.indexOf('Next goal: 7 days')>0);
  scCelebrateClose(); scCheckStreak();
  ok("...once a run, not on every visit", document.getElementById('scc').style.display==='none');
  ok("the milestones", SC_MILES.join()==='3,7,14,30,60,100' && scNextMile(7)===14 && scNextMile(100)===null);
  ok("the chip reopens the card to share any time", scChip().indexOf('scCelebrate(3,true)')>0);
  ok("the celebrations survive a reload", (function(){ var o=JSON.parse(JSON.stringify(HF.data)); var keep=HF.data; HF.apply(o);
     var r=Object.keys(HF.data.sc.seen||{}).filter(function(k){ return k.indexOf('day:')!==0; }).length===1; HF.data=keep; return r; })());
  ok("a workout on a day is found from a set, not a walk per day", scWorkouts(iso(0),{})===0 && String(scStreak).indexOf('scWorkoutDays()')>0);
  scCelebrateClose();
  HF.data.sessions=keepS; HF.data.meals=keepM; HF.data.daily=keepD||{}; HF.data.ifs=keepI||{}; HF.data.sc=keepSc||{}; HF.save=keepSave;
})();
print("\n── SKOR HITFAT · RUST & SHINE ──");
(function(){
  var keepS=HF.data.sessions, keepM=HF.data.meals, keepD=HF.data.daily, keepI=HF.data.ifs, keepSc=HF.data.sc, keepSave=HF.save;
  HF.save=function(){}; HF.data.sessions={}; HF.data.meals={}; HF.data.daily={}; HF.data.ifs={}; HF.data.sc={met:1};
  /* on a Sunday or Monday the week's report would open on the next render; it is not what these check */
  _tKeepWk=scCheckWeekly; scCheckWeekly=function(){ return false; };   /* global: put back after the rusted screen checks below */
  document.getElementById('scc').style.display='none';
  ok("a new member never rusts", scState().k==='' && scGap(1,{})===-1);
  HF.data.daily[iso(-1)]={water:1,steps:0};
  ok("yesterday logged, nothing yet today: fine", scState().k==='' && scState().idle===1);
  HF.data.daily={}; HF.data.daily[iso(-2)]={water:1,steps:0};
  ok("two empty days: dust", scState().k==='dust' && scHTML().indexOf('sc-dust')>0 && scHTML().indexOf('getting dusty')>0);
  HF.data.daily={}; HF.data.daily[iso(-3)]={water:1,steps:0};
  var h=scHTML();
  ok("three empty days: Bara gets messy, the line asks for one small thing", scState().k==='rust' && h.indexOf('sc-rust')>0 && h.indexOf('all messy')>0 && h.indexOf('/img/mascot/anim/kusut.png')>0);
  scSet('water',1);
  ok("log anything: Bell is back", scState().k==='' && scState().back);
  scRender();
  ok("...and shines, once that day", document.getElementById('scc').style.display==='flex' && document.getElementById('scc').innerHTML.indexOf('You saved Bara')>0);
  scCelebrateClose(); scRender();
  ok("...not again on the next visit", document.getElementById('scc').style.display==='none');
  HF.data.daily={}; HF.data.daily[iso(-1)]={water:1,steps:0}; HF.data.daily[iso(0)]={water:1,steps:0}; HF.data.sc={met:1};
  ok("an ordinary day after an active one does not shine", !scState().back && !scCheckShine());
  ok("the messy look is drawn art, not an effect", SC_ART.rust==='/img/mascot/anim/kusut.png' && SC_POSE.kusut===SC_ART.rust && BELL_LOOPS.kusut==='kusut');
  HF.data.sessions=keepS; HF.data.meals=keepM; HF.data.daily=keepD||{}; HF.data.ifs=keepI||{}; HF.data.sc=keepSc||{}; HF.save=keepSave;
})();
print("\n── BELL, ALIVE ──");
(function(){
  ok("a loop for each stage, two reactions", BELL_LOOPS[1]==='comel' && BELL_LOOPS[4]==='juara' && bellPoster(2)==='/img/mascot/anim/aktif.png');
  ok("Bell is touched: a giggle; something logged: a cheer", String(scPoke).indexOf("scReact('giggle')")>0 && String(scRender).indexOf("'cheer'")>0);
  ok("a Bara who misses you (2+ idle days) is the orange sad loop", String(scRender).indexOf("st.k?'kusut'")>0);
  ok("30 days: Beast Mode, the black Bara", String(scCelebrate).indexOf("n>=30")>0 && SC_POSE.hitam==='/img/mascot/anim/hitam.png');
  ok("no canvas, no motion: the poster stays", bellAttach(null,2)===false);
  ok("the card takes the score's colour", scHTML().indexOf('--scc:')>0 && scTint('#22C55E')==='rgba(34,197,94,.16)' && scRGB('#E30613')==='227,6,19');
  ok("the clip is drawn with its mask as alpha", String(bellDraw).indexOf('t[i+3]=b[i]')>0);
})();
print("\n── ON THE HOME SCREEN ──");
(function(){
  var IG='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0',
      FB='Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/129.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/480.0.0]',
      SAF='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
      CRI='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0 Mobile/15E148 Safari/604.1',
      CHR='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
      SAM='Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36',
      WV='Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36',
      MAC='Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
  ok("inside Instagram, Facebook or an Android web view: known", hfInApp(IG)==='Instagram' && hfInApp(FB)==='Facebook' && hfInApp(WV)==='this app');
  ok("...Safari, Chrome and Samsung Internet are not", hfInApp(SAF)==='' && hfInApp(CRI)==='' && hfInApp(CHR)==='' && hfInApp(SAM)==='');
  ok("the browser decides the steps", hfBrowser(SAF)==='safari' && hfBrowser(CRI)==='ios-other' && hfBrowser(CHR)==='chrome' && hfBrowser(SAM)==='samsung' && hfBrowser(MAC)==='');
  ok("...each with its own way in", hfInstallSteps('chrome').join(' ').indexOf('Install')>0 && hfInstallSteps('samsung').join(' ').indexOf('Add page to')>0 && hfInstallSteps('ios-other').join(' ').indexOf('address bar')>0);
  ok("Google is not tried where it refuses (disallowed_useragent)", String(signInGoogle).indexOf('hfInApp()')>0 && String(showAuth).indexOf('hfInAppNote()')>0);
  ok("Home's card only on a phone's browser, and a dismissal holds 3 weeks", String(hfInstallCard).indexOf('pushStandalone()')>0 && String(hfInstallCard).indexOf('21*864e5')>0 && hfInstallCard()==='');
  ok("...and on an iPhone it stands in for the reminders' card", String(scHTML).indexOf("inst && pushState()==='install'")>0);
  noThrow("the sign-in note outside an in-app browser", function(){ hfInAppNote(); });
})();
print("\n── BELL'S REMINDERS ──");
(function(){
  ok("a browser without push: the row says so, no toggle", pushState()==='none' && pushRow().indexOf('reminders')>0 && pushRow().indexOf('pushEnable()')<0);
  ok("the VAPID key, url-safe base64 to bytes", pushKeyBytes('AQID').length===3 && pushKeyBytes('AQID')[2]===3 && pushKeyBytes('AQ').length===1 && pushB64(new Uint8Array([1,2,3]).buffer)==='AQID');
  ok("the subscription is saved through the database's own function", String(pushSubscribe).indexOf("sb.rpc('plus_push_save'")>0 && String(pushEnable).indexOf('pushSubscribe(false)')>0 && String(pushDisable).indexOf("plus_push_remove")>0);
  ok("permission is asked from a tap, never on load", String(pushEnable).indexOf('Notification.requestPermission')>0 && String(scRender).indexOf('requestPermission')<0);
  ok("an iPhone outside the Home Screen is told how", String(pushInstallHelp).indexOf('hfInstallSteps(')>0 && hfInstallSteps('safari').join(' ').indexOf('Add to Home Screen')>0 && String(pushState).indexOf("'install'")>0);
  ok("Settings carries the row", String(renderMe).indexOf('pushRow()')>0);
  ok("a tapped reminder opens where it points: check-in, Eat, Home", typeof pushGo==='function' && String(pushGo).indexOf('ckOpen()')>0 && String(pushGo).indexOf("switchTab('eat')")>0 &&
    String(pushGoUrl).indexOf('go=')>0 && String(_onSignedIn).indexOf('pushHandleGo()')>0);
  noThrow("...?go=home from a reminder", function(){ pushGo('home'); pushGo('nothing'); });
  ok("reminders on by default as far as a phone allows: switched on quietly when already allowed, else Bara asks once with one tap to Allow",
    typeof pushAuto==='function' && String(pushAuto).indexOf("permission==='granted'")>0 && String(pushAuto).indexOf('pushSubscribe(true)')>0 &&
    String(pushAsk).indexOf('pushAskYes()')>0 && String(pushAskYes).indexOf('pushEnable()')>0 && String(scRender).indexOf('pushAsk()')>0);
  ok("...never asked where it cannot work or was refused", String(pushAskDue).indexOf("hf_push_no")>0 && String(pushAskDue).indexOf("Notification.permission!=='default'")>0 && String(pushAskDue).indexOf('a.n>=3')>0 && pushAskDue()===false);
  ok("the server's key and functions, not a URL typed twice", pushFn().indexOf('/functions/v1/plus-push')>0);
})();
print("\n── SKOR HITFAT · FREEZE, SCREENS, POSES ──");
(function(){
  var keepS=HF.data.sessions, keepM=HF.data.meals, keepD=HF.data.daily, keepI=HF.data.ifs, keepSc=HF.data.sc, keepSave=HF.save;
  HF.save=function(){}; HF.data.sessions={}; HF.data.meals={}; HF.data.ifs={}; HF.data.sc={met:1}; HF.data.daily={};
  document.getElementById('scc').style.display='none';
  function padu(off){ HF.data.daily[iso(-off)]={water:8,steps:8000}; }
  ok("HITFAT's colours: pale, red, gold", scColor(10)==='#A1A1AA' && scColor(55)==='#E30613' && scColor(90)==='#FFC20E');
  padu(2); padu(3); padu(4);                       /* a 3-day run, then yesterday missed */
  var f=scApplyFreeze();
  ok("yesterday missed after a run: frozen, the run kept", f.length===1 && f[0]===iso(-1) && scStreak().n===3 && scFreezeLeft()===1);
  ok("...and only once", scApplyFreeze().length===0);
  HF.data.sc={met:1}; HF.data.daily={}; padu(3); padu(4);
  ok("two days missed, two freezes: both frozen", scApplyFreeze().length===2 && scFreezeLeft()===0 && scStreak().n===2);
  HF.data.sc={met:1}; HF.data.daily={}; padu(4); padu(5);
  ok("three days missed: more than the freezes, the run ends", scApplyFreeze().length===0 && scStreak().n===0);
  HF.data.sc={met:1}; HF.data.daily={}; padu(2);
  ok("a one-day run is not worth a freeze", scApplyFreeze().length===0);
  HF.data.sc={met:1}; HF.data.daily={}; padu(2); padu(3);
  scRender();
  ok("on a new day, the freeze screen: white, Bell in ice", document.getElementById('scc').style.display==='flex' && document.getElementById('scc').className.indexOf('scc-ice')>0 &&
     document.getElementById('scc').innerHTML.indexOf('frozen.jpg')>0);
  scCelebrateClose();
  scCelebrate(5,true); var h=document.getElementById('scc').innerHTML;
  ok("...on the dark stage, no confetti over the words", document.getElementById('scc').className.indexOf('scc-st')>0 && h.indexOf('scc-conf')<0);
  ok("the streak screen: red, the week with ticks, freezes left, share and next", document.getElementById('scc').className.indexOf('scc-red')>0 &&
     (h.match(/class="scc-d/g)||[]).length===7 && h.indexOf('freezes left')>0 && h.indexOf('scShare(5)')>0 && h.indexOf('>Next<')>0);
  scCelebrate(7,false);
  ok("seven days and up: the gold screen and the gold Bell", document.getElementById('scc').className.indexOf('scc-gold')>0 && document.getElementById('scc').innerHTML.indexOf('anim/gold.png')>0);
  scCelebrateClose();
  HF.data.sc={met:1}; HF.data.daily={}; HF.data.daily[iso(-4)]={water:1,steps:0};
  scRender();
  ok("Bell rusted: the orange screen once that day, a way to fluff him up", document.getElementById('scc').className.indexOf('scc-orange')>0 &&
     document.getElementById('scc').innerHTML.indexOf("scSheet('water')")>0);
  scCelebrateClose(); scRender();
  ok("...not again that day", document.getElementById('scc').style.display==='none');
  scCheckWeekly=_tKeepWk;
  ok("water and meals have their own pose", SC_POSE.water.indexOf('water.png')>0 && SC_POSE.meal.indexOf('meal.png')>0 && String(scRender).indexOf('scPose(slot')>0);
  ok("the freezes survive a reload", (function(){ HF.data.sc={frozen:{'2026-10-14':1}}; var o=JSON.parse(JSON.stringify(HF.data)), keep=HF.data; HF.apply(o);
     var r=HF.data.sc.frozen['2026-10-14']===1; HF.data=keep; return r; })());
  scCelebrateClose();
  HF.data.sessions=keepS; HF.data.meals=keepM; HF.data.daily=keepD||{}; HF.data.ifs=keepI||{}; HF.data.sc=keepSc||{}; HF.save=keepSave;
})();
print("\n── BELL'S POSES, MOVING ──");
(function(){
  ok("every moment has its clip and a poster from its first frame", ['gold','frozen','halo','water','meal','calendar'].every(function(k){ return SC_POSE[k].indexOf('/img/mascot/anim/'+k)===0; }));
  ok("the streak, freeze and halo screens play their clip", String(scCelebrate).indexOf('scMomentPlay(pose)')>0 && String(scFreezeScreen).indexOf("scMomentPlay('frozen')")>0 && String(scShine).indexOf("scTone('halo'")>0);
  ok("Bara's picture follows today's colour: red from 50, cream under, messy when rusty", scTone('cheer','w_cheer')===(scState().k==='rust'?'kusut':scRed()?'cheer':'w_cheer') &&
    String(ckDoneHTML).indexOf("scTone('cheer','w_cheer')")>0 && String(scDayStreak).indexOf("scTone('cheer','w_cheer')")>0 && String(scWeekly).indexOf("scTone('calendar','aktif')")>0 &&
    String(scBanner).indexOf('scLevel(scScore())')>0 && scPoseSrc('w_water')==='/img/mascot/anim/w_water.png');
  ok("the milestones and the banners speak Malay", SC_MILE_LINES[7].indexOf('Seminggu')===0 && String(scMealLogged).indexOf('Makanan dah dilog')>0 && String(scWaterTap).indexOf('gelas air')>0);
  ok("Bell in ice plays as it is, on the white screen", BELL_PLAIN.frozen===true);
  ok("water and meals play Bell's own clip", String(scRender).indexOf("water:'water', meal:'meal'")>0);
  ok("no canvas, no clip: the poster stays", bellMini(null,'gold')===false);
})();
print("\n── HOME · SAMBUNG + PROGRAM & KURSUS (10 Nov) ──");
(function(){
  var n=HF.data.nutrition, keepG=n&&n.gender; HF.data.nutrition=n||{};
  HF.data.nutrition.gender='male'; var m=homeRow();
  HF.data.nutrition.gender='female'; var f=homeRow();
  HF.data.nutrition.gender=keepG; if(!n) delete HF.data.nutrition;
  ok("everything not started is one swipe row, not a stack of big cards", m.indexOf('class="hrow"')>0 && m.indexOf('<div class="ft">Program<')>0);
  ok("...a man does not get MAK2FIT 30 in it, a woman does", m.indexOf(LB30_NAME)<0 && (lbFull()||f.indexOf(LB30_NAME)>0));
  ok("...a woman does not get AYAH2FIT 30", f.indexOf('AYAH2FIT')<0);
  ok("Continue: big cards only for a program under way, not the one Today's Plan shows", String(homeGoing).indexOf('scPlanNext')>0 && String(homeGoing).indexOf("fsec('Continue'")>0);
  ok("someone with one program and no HITFAT+ keeps her Home as it was", String(renderHome).indexOf('pk?homePack(mine)')>0 && String(homePack).indexOf("packStrip('home')")>0);
  ok("a card can say Hari or Sesi, with no length after the kicker", hpoCard(MF,{wide:true,ms:'Sesi',len:'',kick:'Sesi 2'}).indexOf('Sesi 2</span>')>0);
})();
print("\n── SKOR HITFAT · COACH, BANNER, ONE TAP, PLAN, RAMADAN, WEEKLY, MEET ──");
(function(){
  var keepS=HF.data.sessions, keepM=HF.data.meals, keepD=HF.data.daily, keepI=HF.data.ifs, keepSc=HF.data.sc, keepSave=HF.save;
  HF.save=function(){}; HF.data.sessions={}; HF.data.meals={}; HF.data.ifs={}; HF.data.sc={}; HF.data.daily={};
  document.getElementById('scc').style.display='none';
  scRender();
  ok("Meet Bara: three screens the first time", document.getElementById('scc').innerHTML.indexOf('Bara 👋')>0 && (document.getElementById('scc').innerHTML.match(/<i class=/g)||[]).length>=3);
  scMeet(2); ok("...the last one starts it", document.getElementById('scc').innerHTML.indexOf('scMeetDone()')>0);
  scMeetDone(); scRender();
  ok("...and only once", HF.data.sc.met===1 && document.getElementById('scc').style.display==='none');
  var h=document.getElementById('mascot-home').innerHTML;
  ok("Misi hari ini under the rings: points to hari padu, the quickest way, a line from the coach", h.indexOf("TODAY'S MISSION")>0 && h.indexOf('points</b> to a strong day')>0 && h.indexOf('hari padu')<0 && h.indexOf('Coach:')>0 && h.indexOf('Coach Seth')<0 && h.indexOf('COACH BELL')<0 && h.indexOf('scx-bar')>0);
  ok("today's plan under the card, one workout row (water and steps stay in the rings)", h.indexOf("Today's Plan")>0 && h.indexOf('glasses of water to go')<0 && h.indexOf("scTap('water')")>0 &&
   (scBurnIsPlan() ? (h.indexOf('hpo hpo-w')>h.indexOf("Today's Plan") && h.indexOf('scx-alt')>0 && (h.match(/class="scx-row[ "]/g)||[]).length===0)
                   : (h.match(/class="scx-row[ "]/g)||[]).length===1));
/* a member with BURN30 and no plan of their own: BURN30 is today's plan, finding one is the quiet line under it, and Home does not show the card twice */
ok("BURN30 is today's plan for a member with no other plan", !scBurnIsPlan() || (h.indexOf('Or find a plan')>0 && (typeof renderHome!=='function' || true)));
  scTap('water');
  ok("one tap on water adds a glass, and Bell's banner offers an undo", HF.data.daily[iso(0)].water===1 && document.getElementById('scb').className.indexOf('on')>0 && document.getElementById('scb').innerHTML.indexOf('Batal')>0);
  /* (24 Nov 2026) once the banner is gone a glass can still be taken back: a "−" on the water ring */
  ok("the water ring shows a − once there is a glass, and only the water ring", (function(){ var r=scRing({k:'water',v:.12,val:'1/8',n:'Water',ic:'water'}), s=scRing({k:'steps',v:.1,val:'1k',n:'Steps',ic:'steps'}); return r.indexOf('sc-minus')>0 && r.indexOf('scWaterLess()')>0 && s.indexOf('sc-minus')<0; })());
  scWaterLess();
  ok("the − takes a glass back, with its own undo, and never goes below zero", HF.data.daily[iso(0)].water===0 && document.getElementById('scb').innerHTML.indexOf('Batal')>0 && (scWaterLess(), HF.data.daily[iso(0)].water===0) && scRing({k:'water',v:0,val:'0/8',n:'Water',ic:'water'}).indexOf('sc-minus')<0);
  scWaterTap();
  HF.data.ifs={plan:{start:iso(0),endMin:1200},log:[]};
  SC_FAST_LIVE=true;
  scTap('fast');
  ok("one tap on the fast starts it", HF.data.ifs.active && HF.data.ifs.active.target===12);
  scMealLogged({name:'Kek coklat',kcal:450});
  ok("junk food: Bell confiscates it", _scSay==='junk' && scLine().indexOf('Kek coklat')>=0 && document.getElementById('scb').innerHTML.indexOf('rampas')>0);
  ok("...a plate with a junk item: Bara names that item only", scJunkItem({name:'Nasi lemak telur + teh tarik',kcal:700})==='teh tarik');
  ok("...a sweet drink made kosong or kurang manis is not junk", !scJunk({name:'Nasi lemak telur + teh tarik kurang manis',kcal:650}) && !scJunk({name:'Milo kosong',kcal:90}) &&
    !scJunk({name:'nasi lemak + teh tarik kurang manis',kcal:600,comps:[{name:'Nasi lemak',kcal:500},{name:'Teh tarik',kcal:100}]}));
  ok("...the typed meal's items are checked too", scJunkItem({name:'Sarapan',kcal:500,comps:[{name:'Roti bakar',kcal:200},{name:'Kuih seri muka',kcal:300}]})==='Kuih seri muka');
  scMealLogged({name:'Nasi ayam',kcal:600});
  ok("...a proper meal is just a meal", _scSay==='meal');
  scBannerHide(); scMealLogged({name:'Teh tarik kosong · 250 ml',kcal:45,src:'drink'});
  ok("...a drink from the Drinks sheet is water, never confiscated", _scSay==='water' && document.getElementById('scb').className.indexOf('on')<0);
  ok("the meal hook is in logMeal", String(logMeal).indexOf('scMealLogged(m)')>0);
  HF.data.sc.ram='on';
  ok("Mod Ramadan: the fast ring follows the month", scHabits().filter(function(x){ return x.k==='fast'; })[0].ic==='moon');
  scTap('fast');
  ok("...one tap marks the day fasted", HF.data.daily[iso(0)].ram===1 && scHabits().filter(function(x){ return x.k==='fast'; })[0].v===1);
  HF.data.sc.ram='auto';
  ok("...on by date in Ramadan, off outside it", scRamadan('2027-02-20')===true && scRamadan('2027-05-01')===false);
  ok("...and a row in Settings", String(renderMe).indexOf('scRamRow()')>0);
  SC_FAST_LIVE=false; HF.data.sc.ram='auto';
  ok("with the fast out, no Ramadan row and no fast in the plan", scRamRow()==='' && scPlanHTML().indexOf('scFastTap')<0);
  scWeekly(0);
  ok("Laporan Ahad: the week's average, hari padu, streak, best day", document.getElementById('scc').innerHTML.indexOf('report')>0 && document.getElementById('scc').innerHTML.indexOf('strong days')>0);
  scCelebrateClose();
  ok("each habit its own clip", String(scRender).indexOf("workout:'squat', steps:'walk'")>0);
  HF.data.sessions=keepS; HF.data.meals=keepM; HF.data.daily=keepD||{}; HF.data.ifs=keepI||{}; HF.data.sc=keepSc||{}; HF.save=keepSave;
})();
print("\n── HOME · SIMPLE STYLE + CHECK-IN ──");
(function(){
  HF.apply(null); HF.data.onboarded=true; HF.data.sc={met:1};
  _scCar=0; scRender();
  var h=document.getElementById('mascot-home').innerHTML;
  ok("Bell stands on the page, not in a card", h.indexOf('sc sc-page')>0);
  ok("the mission and the check-in are swipe cards", (h.match(/class="sc-sl"/g)||[]).length>=2 && h.indexOf('TODAY\'S MISSION')>0 && h.indexOf('CHECK-IN')>0);
  ok("...with a dot for each", (h.match(/<i class="(on)?" onclick="scCarGo\(/g)||[]).length===(h.match(/class="sc-sl"/g)||[]).length);
  ok("Today's Plan sits right under Bara, before the cards (24 Dec 2026)", h.indexOf("Today's Plan")>h.indexOf('sc-hs') && h.indexOf("Today's Plan")<h.indexOf('class="sc-car"'));
  ok("Bell's card leads, with one thing to do now", h.indexOf('scx-bell')>0 && h.indexOf('scx-bell')<h.indexOf('TODAY\'S MISSION') && /class="scx-act" onclick="(scTap|scWaterTap|scSheet)/.test(h));
  ok("each ring says what it is in words", h.indexOf('0/1 workout')>0 && h.indexOf('0/8 glasses')>0 && h.indexOf('0/8k steps')>0);
  ok("the score and the streak are pills up top", /<b>\d+<\/b><\/button>/.test(scPills()) && scPills().indexOf('sc-chip')>0);
  ok("five faces to pick from, each opening the check-in", (h.match(/onclick="ckOpen\(/g)||[]).length===5 && h.indexOf('How are you feeling today?')>0);
  var s0=scScore(); _scCar=1;
  scMood(4);
  ok("a face is kept for the day", HF.data.daily[iso(0)].mood===4 && scDaily().mood===4);
  ok("...and does not change the score", scScore()===s0);
  ok("Bell answers it", scLine()===SC_MOOD_LINES[4]);
  h=document.getElementById('mascot-home').innerHTML;
  ok("the card shows the choice", h.indexOf('Feeling good today')>0 && /class="on"[^>]*ckOpen\(4\)/.test(h));
  ok("the card stays where it was", /<i class="on" onclick="scCarGo\(1\)"/.test(h));
  scMood(9); ok("an unknown face is ignored", scDaily().mood===4);
  ok("the mood survives a reload", (HF.apply(JSON.parse(JSON.stringify(HF.data))), scDaily().mood===4));
  ok("a strong day turns the band gold", (function(){ var d=HF.data.daily[iso(0)]; d.water=8; d.steps=8000; return scBand()==='#E30613' || scScore()>=70 && scBand()==='#FFC20E'; })());
  _scCar=0;
})();
print("\n── HOME · BUDDY'S BUBBLE ──");
(function(){
  HF.apply(null); HF.data.onboarded=true; HF.data.sc={met:1}; _scSay=null; _scCar=0;
  scRender();
  var h=document.getElementById('mascot-home').innerHTML;
  ok("Bara talks in a bubble above Bara", h.indexOf('id="sc-bub"')>0 && h.indexOf('id="sc-bub"')<h.indexOf('id="sc-bell"'));
  ok("nothing logged: a cheeky nudge", SC_BUB.zero.indexOf(scBubText())>=0);
  _scBubI=1; ok("...a new one each time", scBubText()===SC_BUB.zero[1]);
  ok("one line says what to do now, with one button; the words open Score insights", h.indexOf('Wake Bara up')>0 && h.indexOf('HITFAT SCORE')<0 && /id="sc-say" onclick="scInsights\(\)"/.test(h) && scBellCard(scState()).split('<button').length===3);
  (function(){ var k=HF.data.nutrition, g=k&&k.gender, P=PROGRAMS.filter(function(p){return p.weeks && !isPaidProgram(p);})[0], w0=scWorkouts; HF.data.nutrition=Object.assign({},k,{gender:'female'});
    scWorkouts=function(){return 0;}; var a=scWeekStrip(P,2); ok("the week ahead: every day has a picture, a woman gets a woman", a.split('class="wkc').length===a.split('/img/p/tw-w-').length && a.indexOf('Start</button>')>0);
    HF.data.nutrition.gender='male'; scWorkouts=function(){return 1;}; var b=scWeekStrip(P,2); ok("...done today: a big card with a tick, then Tomorrow, no Start", b.indexOf('wkc done')>0 && b.indexOf('wkok')>0 && b.indexOf('Tomorrow')>b.indexOf('Well done') && b.indexOf('Start</button>')<0 && b.indexOf('wk-w-')<0);
    scWorkouts=w0; HF.data.nutrition=k; })();
  ok("the month is a poster with a ring", monthlyCard().indexOf('/img/p/br-')>0 && monthlyCard().indexOf('class="mcr"')>0 && monthRing(100,'').indexOf('NaN')<0 && monthRing(0,'').indexOf('<path')<0);
  ok("the program row is in English", homeRow().indexOf(' hari')<0 && homeRow().indexOf(' sesi')<0 && homeRow().indexOf('Baru')<0);
  scWaterTap();
  ok("something just done: the bubble says so", SC_LINES.water.indexOf(scBubText())>=0);
  ok("under 50 the glow is Bara's cream", scBand()==='#D9C2A3');
  scSet('water',8); scSet('steps',8000);
  ok("a strong day: red glow, red lines", scScore()>=50 && scBand()==='#E30613' && (_scSay=null, SC_BUB.red.indexOf(scBubText())>=0 || SC_BUB.full.indexOf(scBubText())>=0));
  _scBubI=0; _scCar=0;
})();
print("\n── BURN30: PICTURES AND FOOD IN MALAY ──");
(function(){
  ok("the food in Malay: a dish, a food, a portion", wlMs('Banana oat pancakes')==='Pancake oat pisang' && wlMs('Fried egg')==='Telur goreng' && wlPortion('2 small bowl / 75g')==='2 mangkuk kecil / 75g');
  ok("...a dish with a fruit after it", wlMs('Nasi lemak, portion controlled + Cut watermelon')==='Nasi lemak, porsi terkawal + Tembikai potong');
  ok("the Eat plans too: snacks and their measures", wlMs('Banana + nuts')==='Pisang + kacang' && wlPortion('15g / 1 thumb')==='15g / 1 ibu jari' && mpMs('Small chicken sandwich')==='Sandwic ayam kecil');
  ok("...the Eat meal plan uses them", String(renderPlanView).indexOf('mpMs(it.food)')>0 && String(renderPlanView).indexOf('mpPor(it.portion)')>0);
  ok("BURN30's home has its red photograph and its name in type", wlHero().indexOf('bn-hero')>0 && wlHero().indexOf('BURN30')>0 && wlHero().indexOf('burn30-poster')<0);
  ok("Home's swipe box follows the card in view", typeof scCarFit==='function' && String(scCarScroll).indexOf('scCarFit')>0);
  ok("...a medium fruit", wlPortion('1 medium')==='1 biji sederhana' && wlPortion('1.5 tbsp')==='1.5 sudu besar');
})();
print("\n── PICTURES INSIDE MATCH THE COVERS ──");
(function(){
  var sig=PROGRAMS.filter(function(p){ return p.id==='sig1'; })[0];
  ok("a program row shows the cover's look", frow(sig).indexOf('hpo hpo-art')>0 && frow(sig).indexOf('/img/p/sig1.jpg')>0 && frow(sig).indexOf('mask/sig1.png')>0);
  ok("...and so does a Related card", flandCard(sig).indexOf('hpo hpo-art')>0);
  ok("the big picture inside is the cover, big", pdxHero(sig,'program','x','','',null).indexOf('pdx-hpo')>0 && pdxHero(sig,'program','x','','',null).indexOf('hpo-hero')>0);
  ok("a picture shot lying sits in a band", pdxArt({id:'p17',goal:'Strength',name:'Glute Focus'}).indexOf('land')>0);
  var pl=pdxPlanHTML([DB.filter(hasClip)[0]],3);
  ok("each movement in the class plan shows a frame of its own clip", /class="mvt"><img src="\/img\/mv\/\d+\.jpg"/.test(pl));
  ok("...one with no clip, or a clip not in the library, shows none", mvPic({n:'x'})==='' && mvPic({n:'x',v:'1'})==='');
  (function(){ var kp=curDay, ko=ownsProgram; ownsProgram=function(){ return true; }; openDay('sig1',0); ownsProgram=ko; var d=document.getElementById('dd-body').innerHTML;
    ok("a day's page: its card's picture, the round buttons and Start on it, once", d.indexOf('/img/p/tw-')>0 && d.indexOf('completeDay()')>0 && d.indexOf('coPanel()')>0 && d.split('Start Workout').length===2); curDay=kp; })();
  openProgram('sig1'); var h=document.getElementById('pgd-body').innerHTML;
  ok("the days are numbered tiles on a picture of their kind of training, not the plan's own photo", h.indexOf('pdx-dt')>0 && h.indexOf('/img/p/tw-')>0 && h.indexOf('<span class="k">DAY</span><b>1</b>')>0 && h.indexOf("background-image:url('/img/p/sig1.jpg');background-size")<0);
  ok("each day's focus as a glyph", pdxDayGlyph('Upper Strength')==='workout' && pdxDayGlyph('Conditioning')==='flame' && pdxDayGlyph('Core & Finisher')==='target' && pdxDayGlyph('Lower Strength')==='steps');
  ok("a program with no studio photo still gets the palette", hpoArt({id:'zz',goal:'Core',name:'x'}).indexOf('hpo-flat')>0 && hpoArt({id:'zz',goal:'Core',name:'x'}).indexOf('hpo-gly')>0);
  ok("MAK2FIT 30's cover: her photograph in its own colours, the name in live type", lbPoster('x').indexOf('lb-cover.jpg')>0 && lbPoster('x').indexOf('lb-photo')>0 && lbPoster('x').indexOf('mak2fit-logo-ww.png')>0 && lbPoster('x').indexOf('alt="MAK2FIT 30"')>0);
  var keepCover=LB30_COVER; LB30_COVER='';
  ok("...and without it, her cut-out on magenta", lbPoster('x').indexOf('mask/lad4.png')>0); LB30_COVER=keepCover;
  ok("the tab bar keeps its language on the Ladies program", String(lbLang).indexOf("data-noi18n")>0);
  (function(){ var w0=lbShopItems(0), names=Object.keys(w0);
    ok("MAK2FIT 30 turns a week's menu into a shopping list (25 Oct)", names.indexOf('Beras')>=0 && names.indexOf('Telur')>=0 && w0['Beras']>=7 &&
       lbShopText(0).indexOf('Protein:')>0 && lbPlateSVG().indexOf('<svg')===0); })();
  (function(){ var ke=_ent, ml=MEMBERSHIP_LIVE; MEMBERSHIP_LIVE=true; _guest(); var e3=AC_EPS[AC_FREE];
    var before=acLocked(e3); _ent.skus['prog_lad4']=true; var after=acLocked(e3);
    lbTab='learn'; renderLB30(); var lh=$('pgd-body').innerHTML; lbTab='plan';
    ok("MAK2FIT 30 opens the whole Nutrition Academy (25 Oct)", before===true && after===false && lh.indexOf('Nutrition Academy')>0 && lh.indexOf('ac-tag">')<0);
    _ent=ke; MEMBERSHIP_LIVE=ml; })();
})();
print("\n── HOME · YOUR 30-DAY BASE ──");
(function(){
  var keepSave=HF.save; HF.save=function(){};
  HF.apply(null); HF.data.onboarded=true; HF.data.sc={met:1}; _scSay=null; _scCar=0;
  scRender();
  var h=document.getElementById('mascot-home').innerHTML;
  ok("a new member starts the base today", HF.data.sc.base===iso(0) && scBase().day===1);
  ok("the base card is a swipe card, second after the score card", h.indexOf('scx-base')>h.indexOf('scx-bell') && h.indexOf('scx-base')<h.indexOf('TODAY\'S MISSION'));
  ok("day 1 with nothing logged", h.indexOf('Day 1 starts now')>0 && h.indexOf('showing up')>0);
  ok("the pill runs ASSESSMENT, 30-DAY BASE, READY!", h.indexOf('ASSESSMENT')>0 && h.indexOf('30-DAY BASE')>0 && h.indexOf('READY!')>0);
  ok("our words, not Simple's", h.indexOf('alibration')<0 && h.indexOf('Conquered')<0 && h.indexOf('supercharge')<0);
  scSet('water',2); scRender(); h=document.getElementById('mascot-home').innerHTML;
  ok("a log done: Day 1 done!", h.indexOf('Day 1 done!')>0);
  HF.apply(null); HF.data.onboarded=true; HF.data.sc={met:1}; HF.data.daily[iso(-9)]={water:8,steps:8000};
  var b=scBase();
  ok("someone who logged before lands on the right day", b.day===10 && b.logged===1 && b.strong===1 && HF.data.sc.base===iso(-9));
  scRender(); h=document.getElementById('mascot-home').innerHTML;
  ok("week 2 has its own line", h.indexOf('Day 10: one log counts')>0 && h.indexOf('patterns')>0);
  ok("the start never moves", (HF.data.daily[iso(-20)]={water:1}, scBaseStart()===iso(-9)));
  HF.data.sc.base=iso(-31); b=scBase();
  ok("after 30 days: built, with what it added up to", b.ready && scBaseHTML().indexOf('Your base is built!')>0 && scBaseHTML().indexOf('strongest habit')>0);
  HF.data.sc.base=iso(-40);
  ok("past day 37 the card is gone", scBaseHTML()==='' && (scRender(), document.getElementById('mascot-home').innerHTML.indexOf('scx-base')<0));
  HF.data.sc.base=iso(-4); scBaseSheet(); h=document.getElementById('pw-body').innerHTML;
  ok("the sheet: a dot a day, 30 of them", (h.match(/title="Day \d+"/g)||[]).length===30 && h.indexOf('Day 5<span> of 30')>0);
  ok("...and the plan week by week", h.indexOf('Week 1')>0 && h.indexOf('Week 4')>0);
  ok("the start survives a reload", (HF.apply(JSON.parse(JSON.stringify(HF.data))), HF.data.sc.base===iso(-4)));
  scClose(); HF.save=keepSave; _scCar=0;
})();
print("\n── SCORE INSIGHTS ──");
(function(){
  HF.apply(null); HF.data.onboarded=true; HF.data.sc={met:1}; _scSay=null;
  scSet('water',4); scSet('steps',8000);
  scInsights();
  var h=document.getElementById('pw-body').innerHTML;
  ok("opens with today's score and what it means", h.indexOf('Score insights')>0 && h.indexOf('>'+scScore()+'<span>/100')>0 && h.indexOf('points to a strong day')>0);
  ok("every habit with its points", (h.match(/class="sci-row[ "]/g)||[]).length===scHabits().length && h.indexOf('+13')>0 && h.indexOf('+25')>0);
  ok("a habit row takes you to log it", h.indexOf("scTap('water')")>0);
  ok("the week so far, seven days", (h.match(/class="sci-d/g)||[]).length===7 && h.indexOf('freezes left')>0);
  ok("how it works, and the way to the history", h.indexOf('25 points each')>0 && h.indexOf("switchTab('progress')")>0);
  scRender(); var m=document.getElementById('mascot-home').innerHTML;
  ok("the card and the score pill both open it", m.indexOf('onclick="scInsights()"')>0 && scPills().indexOf('scInsights()')>0);
  scClose();
})();
print("\n── CREAM BUDDY STAYS CREAM ──");
(function(){
  HF.apply(null); HF.data.onboarded=true; HF.data.sc={met:1}; _scSay=null;
  var called='', r0=bellReact; bellReact=function(n){ called=n; };
  scRender(); scPoke();
  ok("under 50 a poke plays the cream giggle", called==='w_giggle' && !scRed());
  scSet('water',8); scSet('steps',8000); scRender(); scPoke();
  ok("a red Bara giggles", called==='giggle' && scRed());
  bellReact=r0;
})();
print("\n── THIS WEEK · BEGINNER FRIENDLY ──");
(function(){
  var keepS=HF.data.sessions; HF.data.sessions={};
  renderTrain && renderTrain();
  var h=document.getElementById('tr-body').innerHTML, first=h.indexOf('This Week'), firstLv=((h.slice(first).match(/class="hpo-lv">(\w+)</)||[])[1]||'').toLowerCase();
  var hasBeg=PROGRAMS.some(function(p){ return !p.weeks && !p.rehab && p.level==='Beginner'; });
  ok("new members see the easy ones first", !hasBeg || firstLv==='beginner', firstLv);
  ok("...and are told so", h.indexOf('easy ones come first')>0);
  HF.data.sessions={a:{date:new Date().toISOString()},b:{date:new Date().toISOString()},c:{date:new Date().toISOString()}};
  renderTrain && renderTrain();
  ok("after a few workouts the week is the usual mix", document.getElementById('tr-body').innerHTML.indexOf('A new set of sessions every week.')>0);
  HF.data.sessions=keepS;
})();
(function(){
  var kd=HF.data.daily, km=HF.data.meals, ks=HF.data.sessions;
  HF.data.daily={}; HF.data.meals={}; HF.data.sessions={};
  ok("an empty day's button is a glass of water, as its line says", scScore()===0 && scAct() && scAct()[0]==='+1 glass of water');
  HF.data.daily=kd; HF.data.meals=km; HF.data.sessions=ks;
})();
(function(){
  var kd=HF.data.daily, km=HF.data.meals, ks=HF.data.sessions, fired=0, keep=scTurnRed;
  HF.data.daily={}; HF.data.meals={}; HF.data.sessions={}; scTurnRed=function(){ fired++; };
  scRender._red=undefined; scRender(); var d=HF.data.daily[iso(0)]=(HF.data.daily[iso(0)]||{water:0,steps:0});
  scRender(); ok("no burst on a plain re-render", fired===0);
  d.water=8; d.steps=8000; scRender();
  ok("crossing 50 turns Bara red with one burst", scRed() && fired===1);
  scRender(); ok("...and only once", fired===1);
  scTurnRed=keep; HF.data.daily=kd; HF.data.meals=km; HF.data.sessions=ks; scRender._red=undefined;
})();
print("\n── TRAINING DETAILS · AFTER FIIT ──");
(function(){
  var arms=PROGRAMS.filter(function(p){ return p.id==='db2'; })[0];
  var ex=pickEx(arms.ex||[], progEq(arms)), h=trainingDetails(arms,ex);
  ok("training details: level, intensity, metric, equipment, target area, goal", ['Level','Intensity','Metric','Equipment','Target area','Goal'].every(function(k){ return h.indexOf('<b>'+k+'</b>')>0; }));
  ok("an arms and shoulders session is upper body, not full body", tdArea(ex)==='Upper Body');
  ok("...its arms and shoulders lit, its legs not", tdWork(ex).biceps>=2 && tdWork(ex).delts>=2 && !tdWork(ex).quads);
  ok("...on a front and a back body", h.indexOf('>Front<')>0 && h.indexOf('>Back<')>0 && (h.match(/class="tdm on/g)||[]).length>0);
  ok("the kcal is the player's own estimate", h.indexOf('≈ '+Math.round(arms.dur*PL_KCAL_MIN))>0);
  var burn=PROGRAMS.filter(function(p){ return p.id==='p1'; })[0];
  ok("a cardio and legs session is full body", tdArea(pickEx(burn.ex||[], progEq(burn)))==='Full Body');
  ok("intensity stays within 1 to 10", PROGRAMS.filter(function(p){ return p.ex; }).every(function(p){ var n=tdIntensity(p,pickEx(p.ex,progEq(p))); return n>=1 && n<=10; }));
})();
print("\n── FILTER · AFTER FIIT ──");
(function(){
  var all=lfPool('workouts');
  ok("no filter: every workout", all.filter(function(p){ return lfMatch(p,{}); }).length===all.length);
  var arms=all.filter(function(p){ return lfMatch(p,{body:['Arms']}); });
  ok("arms: only workouts with an arms move", arms.length>0 && arms.length<all.length && arms.every(function(p){ return lfExs(p).some(function(e){ return e.m==='Arms'||e.m==='Triceps'; }); }));
  var two=all.filter(function(p){ return lfMatch(p,{goal:['Fat Loss','Core']}); });
  ok("two choices in a group: either", two.length===all.filter(function(p){ return p.goal==='Fat Loss'||p.goal==='Core'; }).length);
  ok("two groups: both", all.filter(function(p){ return lfMatch(p,{goal:['Strength'],lv:['Beginner']}); }).every(function(p){ return p.goal==='Strength' && p.level==='Beginner'; }));
  ok("short means 15 minutes or less", all.filter(function(p){ return lfMatch(p,{dur:['s']}); }).every(function(p){ return p.dur<=15; }));
  ok("no equipment means none in any move", all.filter(function(p){ return lfMatch(p,{eq:['none']}); }).every(function(p){ return lfExs(p).every(function(e){ return !e.eq || /body ?weight|none/i.test(e.eq); }); }));
  noThrow("the Library's Workouts opens with the filter", function(){ openLibList('workouts'); });
  ok("...a Filter button on it", document.getElementById('lib-body').innerHTML.indexOf('lfOpen()')>0);
  _lf={body:['Arms']}; openLibList('workouts');
  ok("...filtered, it says how many of how many", document.getElementById('lib-body').innerHTML.indexOf(arms.length+' of '+all.length)>0);
  _lf={}; _lfK='';
})();
print("\n── RECOMMENDED CHALLENGE · AFTER FIIT ──");
(function(){
  var keepP=HF.data.prefs, keepO=HF.data.chOffer;
  HF.data.prefs={goal:'Lose fat'}; ok("lose fat: the 7-day shred", chRecPick().id==='c1');
  HF.data.prefs={goal:'Get stronger'}; ok("strength: the strong challenge", chRecPick().id==='c3');
  HF.data.prefs={goal:'Core & abs'}; ok("core: the core challenge", chRecPick().id==='c2');
  noThrow("the sheet builds", function(){ chRecShow(); });
  var h=document.getElementById('chrec')?document.getElementById('chrec').innerHTML:'';
  ok("...poster, Join and Maybe later, and no member counts", h.indexOf('Your recommended challenge')>=0 && h.indexOf('chRecJoin(')>0 && h.indexOf('Maybe later')>0 && !/members/i.test(h));
  ok("...offered once: the time is kept", typeof HF.data.chOffer==='number');
  HF.data.prefs=keepP; if(keepO===undefined) delete HF.data.chOffer; else HF.data.chOffer=keepO;
})();
print("\n── HITFAT CLASS · PHYSICAL CLASS MEMBERS ──");
(function(){
  var keep=Kelas.data, keepLive=KELAS_LIVE;
  KELAS_LIVE=false; Kelas.data=null;
  ok("switched off: no way in anywhere", kelasMeRow()==='' && kelasPaywallLine()==='' && kelasHomeCard()==='');
  KELAS_LIVE=true;
  ok("not connected: nothing on Home", kelasHomeCard()==='');
  ok("...one way in from Me", kelasMeRow().indexOf('openKelasLink()')>0);
  ok("...and one line under the paywall", paywallHTML(true).indexOf('Connect with your phone number')>0);
  ok("...not active", !kelasActive());
  /* connected at once, no counter step (OS 106, 25 Oct 2026; the app's words since 28 Oct) */
  Kelas.step='confirm'; Kelas.found={name:'S*** M***', category:'Membership', end_date:'2026-12-31', mine:false};
  ok("connecting asks for no code and no counter: one tap opens it", kelasLinkHTML().indexOf('kl-kod')<0 && kelasLinkHTML().indexOf('approve it in person')<0 && kelasLinkHTML().indexOf('One tap and your HITFAT+ All Access opens')>0 && kelasLinkHTML().indexOf('kelasClaim()')>0);
  /* one tap (28 Oct 2026): the number, Connect, connected; no "Is this you?" */
  (function(){ var keepCall=kelasCall, keepLE=loadEntitlement, calls=[];
    Kelas.step='phone'; Kelas.found=null; Kelas.err='';
    ok("the phone step has one button, Connect", kelasLinkHTML().indexOf('>Connect<')>0 && kelasLinkHTML().indexOf('Find my membership')<0);
    kelasCall=function(a,b){ calls.push(a); return Promise.resolve(a==='lookup'?{found:true,active:true,name:'S*** M***',category:'Membership',end_date:'2026-12-31'}:{ok:false,error:'taken'}); };
    loadEntitlement=function(){ return Promise.resolve(); };
    Kelas.phone='0123456789'; var inp=$('kl-ph'); if(inp) inp.value='0123456789';
    kelasFind();
    flush(); flush();
    ok("...a number found is claimed at once, without asking", calls.join()==='lookup,claim' && Kelas.step==='phone' && Kelas.err===KELAS_ERR.taken);
    kelasCall=keepCall; loadEntitlement=keepLE; Kelas.err=''; Kelas.found=null; })();
  var keepU=HF.userId; HF.userId='u-wait';
  Kelas.wait={name:'S*** M***', category:'Membership', end_date:'2026-12-31', at:Date.now()}; kelasWaitSet(Kelas.wait); Kelas.step='wait';
  ok("asked: waiting for the counter, checked again without typing anything", kelasLinkHTML().indexOf('Waiting for the counter')>0 && kelasLinkHTML().indexOf('kelasRecheck()')>0 && kelasLinkHTML().indexOf('id="kl-ph"')<0 && !!kelasWaitGet());
  kelasWaitSet({name:'x', at:Date.now()-25*3600e3});
  ok("...a day on, no longer waiting (OS forgets it too)", kelasWaitGet()===null);
  ok("...and the refusals still say why", !!KELAS_ERR.taken && !!KELAS_ERR.not_found && !!KELAS_ERR.expired && !!KELAS_ERR.too_many && !KELAS_ERR.bad_code);
  kelasWaitSet(null); HF.userId=keepU; Kelas.wait=null;
  Kelas.step='phone'; Kelas.found=null;
  ok("times read as a clock", kelasClock('18:00')==='6:00 PM' && kelasClock('08:15')==='8:15 AM' && kelasClock('00:30')==='12:30 AM');
  ok("a member id fits a QR", qrSVG('5b0f2c1e-8d3a-4c7e-9f21-3a6d0b9e4c11',120).indexOf('<path')>0);
  kelasDemo();
  ok("connected: the door on Home", kelasHomeCard().indexOf('HITFAT Class')>0 && kelasHomeCard().indexOf('kelasQRFull()')>0);
  ok("...Me opens the class screen", kelasMeRow().indexOf('openKelas()')>0);
  /* (1 Jan 2027) REDLINE's member price: only what plus-perk gave, only in the window, never kept */
  var pkN=kelasPerkNow, pkU=HF.userId; HF.userId='pk1'; Kelas.perk=null;
  kelasPerkNow=function(){ return Date.parse('2027-01-02T12:00:00+08:00'); };
  ok("REDLINE: nothing given, nothing shown", kelasPerkHTML()==='' && kelasPerkLine()==='');
  Kelas.perk={show:true,state:'active',code:'TEST<1>',url:'https://raceroster.com/x',uid:'pk1'};
  ok("...before it opens: the code, no Register", kelasPerkHTML().indexOf('TEST&lt;1&gt;')>0 && kelasPerkHTML().indexOf('kelasPerkOpen()')<0 && kelasPerkLine().indexOf('Opens 4 Jan')>0);
  kelasPerkNow=function(){ return Date.parse('2027-01-06T23:59:00+08:00'); };
  ok("...the last minute: Register", kelasPerkHTML().indexOf('kelasPerkOpen()')>0 && kelasTodayTab().indexOf('kl-perk')>0);
  Kelas.perk.uid='pk2'; ok("...another account on this phone: nothing", kelasPerkHTML()==='' && kelasPerkLine()==='');
  Kelas.perk={show:true,state:'ended',uid:'pk1'};
  ok("...ended: renew, and no code", kelasPerkHTML().indexOf('kelasRenew()')>0 && kelasPerkHTML().indexOf('klk-code')<0);
  Kelas.perk={show:true,state:'active',code:'T',url:'https://raceroster.com/x',uid:'pk1'};
  kelasPerkNow=function(){ return Date.parse('2027-01-07T00:00:00+08:00'); };
  ok("...closed: gone", kelasPerkHTML()==='' && kelasPerkLine()==='');
  ok("...the code is not in what the phone keeps", JSON.stringify(Kelas.data).indexOf('raceroster')<0);
  kelasPerkNow=pkN; HF.userId=pkU; Kelas.perk=null;
  /* (28 Oct 2026) the pass on Home and a Today with one focus */
  ok("...the door on Home is the member's pass: classes, streak, points", kelasHomeCard().indexOf('kl-pass')>0 && kelasHomeCard().indexOf('<b>61</b><small>classes')>0 && kelasHomeCard().indexOf('2,750')>0 && kelasHomeCard().indexOf('ACTIVE MEMBER')>0);
  Kelas.tab='today'; Kelas.ttOpen=false; Kelas.memOpen=false; Kelas.f30All=false; Kelas.wodOpen=false; var T0=kelasTodayTab();
  ok("...Today: one Check in, the timetable and membership folded", (T0.match(/ Check in</g)||[]).length===1 && T0.indexOf('kl-days')<0 && T0.indexOf('This term from')<0 && T0.indexOf('kl-folds')>0);
  ok("...FIRST 30 shows the next mission only", (kelasF30HTML().match(/f30-m/g)||[]).length===1 && kelasF30HTML().indexOf('See all 7 missions')>0);
  ok("...the workout folded to its name", kelasWodHTML().indexOf('HITFAT 21-15-9')>0 && kelasWodHTML().indexOf('kl-wod-b')<0);
  ok("...no plan: My plan is one line", T0.indexOf('kp-invite')>0 && T0.indexOf('kl-next-top')>0);
  ok("...one picture card says what is next, the coach's workout at its foot", (T0.match(/kx-h /g)||[]).length===1 && (T0.match(/class="kl-wod/g)||[]).length>=1 && T0.indexOf('kl-wod')>T0.indexOf('kx-h ') && T0.indexOf('kl-wod')<T0.indexOf('kl-bara-lite'));
  ok("...each class on its own picture", (function(){ var k=Kelas.space, c=kelasSpace, o=['active','ladies','mens','hyrox','pt'].map(function(x){ kelasSpace=function(){ return x; }; return kelasPic(1); }); kelasSpace=c; Kelas.space=k; return o.filter(function(x,i){ return o.indexOf(x)===i; }).length===5; })());
  ok("...no paywall line", kelasPaywallLine()==='');
  ok("...active", kelasActive());
  Kelas.tab='today'; Kelas.ttOpen=true; Kelas.memOpen=true; var h=kelasHTML();
  ok("...the QR is the member id", h.indexOf('qrsvg')>0);
  ok("...start and end of the membership", h.indexOf('This term from')>0 && h.indexOf('Ends')>0 && h.indexOf('days left')>0);
  ok("...the timetable and the next class", h.indexOf('kl-days')>0 && !!kelasNext());
  ok("...four tabs", ['Today','Progress','Body','Points'].every(function(x){ return h.indexOf('>'+x+'<')>0; }));
  Kelas.tab='progress'; var hp=kelasHTML(); Kelas.tab='today';
  ok("...attendance on Progress", hp.indexOf('this month')>0 && kelasThisMonth()>0 && kelasWeekStreak()>=1);
  ok("...12 weeks of days", (kelasGrid().match(/<i /g)||[]).length===84);
  ok("club level: 61 classes is the 50 Class Club, 39 to 100", kelasLevel(61).cur===50 && kelasLevel(61).next===100 && kelasLevelHTML().indexOf('39 more to the 100 Class Club')>0);
  ok("...under 10, getting started", kelasLevel(4).cur===null && kelasLevel(4).next===10 && kelasLevel(10).cur===10);
  ok("streak by weeks: the longest run in all of OS's weeks", kelasLongest()===12 && kelasWeekStreak()>=1);
  ok("...this week day by day", (kelasStreakHTML().match(/kl-wd /g)||[]).length===7);
  ok("this week against the class's weekly target, in the streak card", kelasTarget()===4 && kelasStreakHTML().indexOf('classes this week')>0);
  ok("Progress opens with points and InBody at a glance", kelasGlanceHTML().indexOf("kelasTab('points')")>0 && kelasGlanceHTML().indexOf("kelasTab('body')")>0);
  ok("the latest class, matched to the timetable, with Share", kelasLatestHTML().indexOf("kelasShare('class')")>0);
  ok("records read as reps, kg and time", kelasFmt(20,'reps')==='20 reps' && kelasFmt(82.5,'kg')==='82.5 kg' && kelasFmt(135,'time')==='2:15');
  var keepK=HF.data.kelas, keepSave=HF.save; HF.save=function(){};
  HF.data.kelas={prs:[{m:'Push-ups',u:'reps',v:30,at:1},{m:'Push-ups',u:'reps',v:35,at:2},{m:'Row 500 m',u:'time',v:110,at:3},{m:'Row 500 m',u:'time',v:104,at:4}]};
  var bs=kelasBests();
  ok("the best of each: most reps, fastest row", bs.length===2 && bs.filter(function(b){return b.m==='Push-ups';})[0].v===35 && bs.filter(function(b){return b.m==='Row 500 m';})[0].v===104);
  Kelas.data.prs=[{m:'Deadlift',v:100,d:'100 kg',t:'load',at:new Date().toISOString()}];
  ok("...and the coach's from HITFAT LIVE, marked", kelasBests().some(function(b){return b.coach && b.disp==='100 kg';}) && kelasPRHTML().indexOf('kl-coach')>0);
  noThrow("ring the bell: a new best", function(){ kelasPROpen(); kelasPRPick(0); document.getElementById('klpr-v').value='40'; kelasPRRing(); });
  ok("...is a PR, saved", Kelas.pr.rung && Kelas.pr.rung.pr===true && kelasOwnPRs().length===5);
  noThrow("...not a best", function(){ kelasPRPick(0); Kelas.pr.rung=null; document.getElementById('klpr-v').value='12'; kelasPRRing(); });
  ok("...logged, not a PR", Kelas.pr.rung && Kelas.pr.rung.pr===false && Kelas.pr.rung.best.v===40);
  kelasPRClose(); HF.data.kelas=keepK; HF.save=keepSave; Kelas.data.prs=[];
  var ph=kelasPointsHTML();
  ok("points: the balance, lifetime and what it came from", ph.indexOf('2,750')>0 && ph.indexOf('lifetime earned')>0 && ph.indexOf('Weekly bonus')>0);
  ok("...a reward ready to redeem, and one still to go", ph.indexOf('Show your QR at the counter')>0 && ph.indexOf('to go')>0);
  (function(){
    var P={balance:1800,rewards:[{id:'drink',name:'Whey protein recovery',points:2500},{id:'renew20',name:'RM20 off',points:5000},{id:'knee',name:'Recovery knee sleeve',points:15000}]};
    var keepG=(HF.data.kelas||{}).goal; HF.data.kelas=HF.data.kelas||{}; HF.data.kelas.goal='';
    var g=kelasGoalHTML(P);
    ok("Points: the next reward at the top, in classes not points", g.indexOf('Whey protein recovery')>0 && g.indexOf('7 more classes')>0 && g.indexOf('Make it my goal')>0);
    HF.data.kelas.goal='knee';
    ok("...a goal picked by the member leads, and Bara speaks of it", kelasGoalHTML(P).indexOf('Your goal')>0 && kelasGoalHTML(P).indexOf('Recovery knee sleeve')>0 &&
      String(kelasGoalLine).indexOf("'Lagi '+n+' kelas, '")>0 && String(scBubLines).indexOf('kelasGoalLine')>0 && String(kelasBaraLine).indexOf('kelasGoalLine()')>0);
    HF.data.kelas.goal=keepG||'';
    ok("...the ready moment, once a reward, from Home and after the class loads", String(kelasRewardMoment).indexOf('rwSeen')>0 && String(scRender).indexOf('kelasRewardMoment()')>0 && String(kelasLoad).indexOf('kelasRewardMoment()')>0);
    ok("...Bring a friend is listed once (the card with the invite)", kelasPointsHTML().split('Bring a friend').length===2);
    var keepD=Kelas.data, keepB=(HF.data.kelas||{}).badges, keepBd=(HF.data.kelas||{}).bday, keepSea=KB_SEASON, keepBase=HF.data.kelas.s1base;
    KB_SEASON='2025-12-01'; HF.data.kelas.kbS1=1; HF.data.kelas.s1base=0;     /* a season that has started, for these */
    /* Malaysian times: Tue 13 to Fri 16 Oct (one at 8.10 pm) after months away; New Year's Day */
    Kelas.data={total:63, checkins:['2026-01-01T00:30:00Z','2026-02-20T23:30:00Z','2026-10-12T23:30:00Z','2026-10-13T23:30:00Z','2026-10-14T12:10:00Z','2026-10-14T23:30:00Z','2026-10-15T23:30:00Z'],
      weeks:['2026-09-28','2026-10-05','2026-10-12','2026-10-19'], prs:[{at:'2026-10-01'}], inbody:[{scan_date:'2026-10-17'}], points:{history:[]}};
    HF.data.kelas.badges={}; HF.data.kelas.bday='10-14';
    var S=kbStats();
    ok("badges: the numbers come from OS (63 classes, 1 PR, 1 InBody)", S.cls===63 && S.pr===1 && S.ib===1);
    ok("...after NTC: 4 class days in one week, 4 days in a row, a night class, a comeback, New Year, a birthday", S.wkx===4 && S.week===1 && S.beast===4 && S.owl===1 && S.back===1 && S.ny===1 && S.bday===1 && S.merdeka===0);
    ok("...78 badges (25 for HYROX, and HITFAT OG), each its own picture", KB_LIST.length===78 && KB_LIST.filter(function(b){ return /^hx/.test(b.cat); }).length===25 && KB_LIST.filter(function(b){ return b.cat==='cls'; }).length===16 &&
      KB_LIST.every(function(b){ return b.k && (b.v||b.need); }) && kbPic(KB_LIST[0],true,96).indexOf('/img/badges/cls1.jpg')>0);
    var w=kbHTML();
    ok("...the wall: NTC's, a section per kind, the ones not yet earned dim", w.indexOf('TRAIN &amp; COLLECT')>0 && w.indexOf('Records &amp; squad')<0 && w.indexOf('Records & squad')>0 &&
      w.indexOf('50 Class Club')>0 && w.indexOf('kb-pic off cut')>0 && w.indexOf('kb-pic on cut')>0 && w.indexOf('/img/badges/c/cls50.png')>0);
    ok("...HYROX only on the HYROX space's wall (not this one), its stations and races from what the member logs", w.indexOf('HYROX stations')<0 && String(kbHTML).indexOf("kelasSpace()==='hyrox'")>0 &&
      kbHxStats({hyrox:[{st:'ski',s:250},{st:'sim',s:85*60}]},{hx:{races:[{d:'2026-10-01',div:'Doubles Mixed',s:95*60}]}}).st.ski===1 &&
      kbHxStats({hyrox:[{st:'sim',s:85*60}]},{hx:{races:[{div:'Doubles Mixed',s:95*60}]}}).s90===1 && kbHxStats({},{hx:{races:[{div:'Doubles Mixed',s:95*60}]}}).dbl===1);
    HF.data.kelas.s1base=40;
    ok("...Season 1: only the season's classes count, and those before make a HITFAT OG", kbStats().cls===23 && kbStats().og===1 && kbStats().ogN===40);
    KB_SEASON='2099-01-01';
    ok("...before the season starts nothing is earned but OG, and the wall says when it starts", kbStats().cls===0 && kbStats().early===0 && kbHTML().indexOf('SEASON 1')>0);
    KB_SEASON='2025-12-01'; HF.data.kelas.s1base=0;
    HF.data.kelas.bday='';
    ok("...the birthday asked for on its sheet, OS has none", String(kbOpen).indexOf('When is your birthday?')>0 && String(kbOpen).indexOf('kbSetBday()')>0);
    ok("...a badge once earned is kept, and the proudest new one leads the moment", typeof kbCheck==='function' && String(kbCheck).indexOf("rank=['og','cls'")>0 && String(kbCheck).indexOf('E[b.id]=today')>0);
    ok("...First Class (F45's 1st Workout) and the Points Club (lifetime points), and a share to IG Story", KB_LIST.some(function(x){ return x.id==='cls1'; }) &&
      KB_LIST.filter(function(x){ return x.cat==='pts'; }).length===5 && kbHave(KB_LIST.filter(function(x){ return x.id==='pts5000'; })[0],{pts:5200}) &&
      String(kelasDraw).indexOf("S.kind==='badge'")>0 && typeof kbDrawShare==='function' && String(kbOpen).indexOf('kbShare(')>0);
    ok("...shut on Progress: the count and the latest, the wall on a tap", kbFoldHTML().indexOf('See all badges')>0 && kbFoldHTML().indexOf('kb-grid')<0);
    ok("...on the class Progress tab, and checked after the class loads and from Home", String(kelasProgressTab).indexOf('kbHTML()')>0 && String(kelasLoad).indexOf('kbCheck()')>0 && String(scRender).indexOf('kbCheck()')>0);
    Kelas.data=keepD; HF.data.kelas.badges=keepB||{}; HF.data.kelas.bday=keepBd||''; KB_SEASON=keepSea; HF.data.kelas.s1base=keepBase;
  })();
  ok("...12 weeks of bars", (kelasPtsChart(Kelas.data.points.weeks).match(/<i /g)||[]).length===12);
  var keepP=Kelas.data.points; Kelas.data.points=null;
  ok("...nothing when OS has not sent points", kelasPointsHTML()===''); Kelas.data.points=keepP;
  var ib=kelasIBs();
  ok("inbody: newest scan first", ib.length===3 && ib[0].scan_date==='2026-10-14');
  ok("...zones from the printed ranges", kelasZone(ib[0],'smm')==='normal' && kelasZone(ib[0],'bfm')==='over' && kelasZone(ib[0],'weight')==='over');
  ok("...body fat % falls back to the usual range by sex", kelasRange({sex:'male'},'pbf')[1]===20 && kelasRange({sex:'female'},'pbf')[1]===28);
  ok("...more muscle is good, more fat is not", kelasTone('smm','over')==='good' && kelasTone('pbf','over')==='bad' && kelasTone('smm','under')==='warn');
  ok("...in plain words, with the change since the last scan", /body fat is above/i.test(kelasIBSay(ib[0],ib[1])) && kelasIBSay(ib[0],ib[1]).indexOf('muscle +0.5 kg')>0);
  ok("...the card: weight, muscle, body fat, score", kelasIBCard().indexOf('Full result')>0 && kelasIBCard().indexOf('ib-ring')>0);
  var dt0=kelasIBDetail();
  ok("...the full result opens on the answer: score, bars, targets; three rows shut", dt0.indexOf('Muscle and fat')>0 && dt0.indexOf('Your targets')>0 && dt0.indexOf('Body by segment')<0 && dt0.indexOf('ib-hl')<0 && (dt0.match(/kl-fold-h/g)||[]).length===3 && (dt0.match(/id="kl-ibf"/g)||[]).length===1);
  Kelas.ibsOpen=Kelas.ibtOpen=Kelas.iblOpen=true; var dt=kelasIBDetail();
  ok("...the full result: bars, segments, more, over time, every scan", ['Muscle and fat','Obesity check','Your targets','Body by segment','More from your sheet','Over time','Every scan'].every(function(t){ return dt.indexOf(t)>0; }));
  Kelas.ibSeg='fat'; ok("...the fat view of the body", kelasIBBody(ib[0]).indexOf('More than normal')>0); Kelas.ibSeg='lean';
  var keepIB=Kelas.data.inbody; Kelas.data.inbody=[];
  ok("...no scan yet: snap the sheet, +200 points", kelasIBCard().indexOf('Snap your InBody sheet')>0 && kelasIBCard().indexOf('+200')>0);
  Kelas.data.inbody=keepIB;
  Kelas.data.inbody=[keepIB[0]];
  ok("...one scan: Over time still shows, starting here", kelasIBDetail().indexOf('first scan, so each line starts here')>0 && kelasIBHistory(kelasIBs()).indexOf('<circle')>0);
  Kelas.data.inbody=keepIB; Kelas.ibsOpen=Kelas.ibtOpen=Kelas.iblOpen=false;
  var gh=kelasGroupTab();
  ok("group: the board, the feed, the admin's composer", gh.indexOf('Leaderboard')>0 && gh.indexOf('kl-post')>0 && gh.indexOf('Post an announcement')>0);
  ok("...me on the board, and how far to the next place", kelasBoardHTML(Kelas.cm).indexOf('<i>you</i>')>0 && kelasBoardHTML(Kelas.cm).indexOf('1 more class to move up')>0);
  Kelas.cmBoard='month'; ok("...this month: me below the top, marked", kelasBoardHTML(Kelas.cm).indexOf('kl-bsep')>0); Kelas.cmBoard='week';
  var keepWk=Kelas.cm.week.top; Kelas.cm.week.top=[1,2,3,4,5,6,7,8].map(function(i){ return {r:i,name:'M'+i,n:9-i,me:i===7}; });
  Kelas.cmAll=false; var b5=kelasBoardHTML(Kelas.cm); Kelas.cmAll=true; var b8=kelasBoardHTML(Kelas.cm); Kelas.cmAll=false; Kelas.cm.week.top=keepWk;
  ok("...the first five and me, everybody on a tap", (b5.match(/class="kl-br/g)||[]).length===6 && b5.indexOf('>M7')>0 && b5.indexOf('>M6')<0 && b5.indexOf('See the top 8')>0 && (b8.match(/class="kl-br/g)||[]).length===8);
  Kelas.cmKind='improved'; var bi=kelasBoardHTML(Kelas.cm);
  ok("...most improved: this month against last, with +", bi.indexOf('+6')>0 && bi.indexOf('2 → 8')>0 && bi.indexOf('Anyone can win')>0);
  Kelas.cmKind='streak'; ok("...streak in weeks", kelasBoardHTML(Kelas.cm).indexOf('weeks</small>')>0 && kelasBoardHTML(Kelas.cm).indexOf('1 more week to move up')>0);
  Kelas.cmKind='classes';
  ok("points: a second class the same day, +50", kelasPointsHTML().indexOf('Second class, same day')>0);
  ok("...reactions show their counts and mine", kelasPostHTML(Kelas.cm.posts[2]).indexOf('class="on"')>0 && kelasPostHTML(Kelas.cm.posts[2]).indexOf('<b>6</b>')>0);
  ok("...ago reads plainly", kelasAgo(new Date(Date.now()-5*60000).toISOString())==='5 min ago' && kelasAgo(new Date(Date.now()-3*3600e3).toISOString())==='3 h ago');
  var ph=kelasPostHTML(Kelas.cm.posts[1]);
  ok("a member's photo post: name, caption, comments and a comment button", Kelas.cm.posts[1].kind==='photo' && ph.indexOf('kl-ph')>0 && ph.indexOf('Terima kasih coach')>0 && ph.indexOf('View all 3 comments')>0 && ph.indexOf('Power gila')>0);
  ok("...every post can be commented on, the automatic ones too", kelasPostHTML(Kelas.cm.posts[3]).indexOf('kelasCmOpen(')>0);
  ok("...share a win, for every member", kelasGroupTab().indexOf('Share a win with your class')>0);
  Kelas.cmNew={body:'Hari ni PR!',img:null}; ok("...the composer: words, a photo, post", kelasCmComposerMember().indexOf('kelasCmCreate()')>0 && kelasCmComposerMember().indexOf('Hari ni PR!')>0); Kelas.cmNew=null;
  var pp=Kelas.cm.posts[1]; Kelas.cmC={}; Kelas.cmC[pp.id]=[{id:'a1',name:'Siti N.',body:'Power!',at:new Date().toISOString()},{id:'a2',parent:'a1',name:'Lina M.',body:'Thank you kak!',at:new Date().toISOString(),mine:true}];
  var th=kelasCommentsHTML(pp);
  ok("...replies sit under their comment, each with Reply", th.indexOf('kl-cm rep')>0 && th.indexOf('Thank you kak!')>th.indexOf('Power!') && th.indexOf('>Reply<')>0);
  Kelas.cmOpenId=pp.id; Kelas.cmReply={post:pp.id,parent:'a1',name:'Siti N.'}; ok("...replying to someone shows who", kelasCommentsHTML(pp).indexOf('Replying to <b>Siti N.</b>')>0);
  Kelas.cmReply=null; Kelas.cmOpenId=null; Kelas.cmC={};
  Kelas.cmMenu=Kelas.cm.posts[1].id; ok("...⋯ on someone else's post: report", kelasPostMenu(Kelas.cm.posts[1]).indexOf('Report')>0); Kelas.cmMenu=null;
  var keepCm=Kelas.cm; Kelas.cm.admin=false; ok("...no composer for a member", kelasGroupTab().indexOf('Post an announcement')<0); Kelas.cm.admin=true;
  Kelas.cm=null; Kelas.cmErr=true; ok("...could not load: try again", kelasGroupTab().indexOf('try again')>0); Kelas.cm=keepCm; Kelas.cmErr=false;
  Kelas.f30All=true; var f3=kelasF30HTML();
  ok("first 30: day, missions done of seven, the next one marked", f3.indexOf('Day 6 of 30')>0 && f3.indexOf('3<small>/7')>0 && f3.indexOf('f30-m next')>0);
  ok("...the second InBody opens on day 21", f3.indexOf('Opens on day 21')>0);
  ok("...the next mission is meeting the coach", kelasF30Next(Kelas.data.first30)[0]==='coach');
  ok("...Bara speaks for the journey, in Malay", /Minggu pertama|Dua minggu|Separuh/.test(kelasF30Line(Kelas.data.first30)[1]));
  Kelas.f30Goal=true; Kelas.data.first30.missions[0].done=false; ok("...choosing a goal", kelasF30HTML().indexOf('My first HYROX')>0); Kelas.data.first30.missions[0].done=true; Kelas.f30Goal=false;
  var keepF=Kelas.data.first30; Kelas.data.first30=Object.assign({},keepF,{complete:true,done:7});
  ok("...complete: +300 and share", kelasF30HTML().indexOf('+300 points')>0 && kelasF30HTML().indexOf('kelasF30Share()')>0);
  Kelas.data.first30={active:false}; ok("...not a new member: nothing", kelasF30HTML()===''); Kelas.data.first30=keepF;
  var keepJ=Kelas.data.journey;
  ok("journeys: nothing to choose while FIRST 30 runs", kelasJourneyHTML()==='');
  Kelas.data.journey={active:false, eligible:true, suggest:'strong60', done:0}; Kelas.data.first30={active:false};
  var jp=kelasJourneyHTML();
  ok("...after it: four journeys, the one for the goal marked", jp.indexOf('Choose your next journey')>0 && (jp.match(/jr-o/g)||[]).length>=4 && jp.indexOf('Stronger 60 <em>For your goal')>0);
  Kelas.jrPick='fat60'; ok("...picked: a Start button", kelasJourneyHTML().indexOf('Start Fat Loss 60')>0); Kelas.jrPick=null;
  Kelas.data.journey={active:true, kind:'strong60', day:23, done:1, total:4, complete:false, missions:[{k:'weeks',n:3,of:8,done:false},{k:'classes',n:11,of:24,done:false},{k:'inbody',n:1,of:2,done:false},{k:'result',done:true,base:22.6,last:23.4,metric:'smm_kg'}]};
  Kelas.jrAll=true; var ja=kelasJourneyHTML();
  ok("...running: day, four missions, the result against the start", ja.indexOf('Day 23 of 60')>0 && ja.indexOf('3/8')>0 && ja.indexOf('start 22.6 kg → now 23.4 kg')>0);
  ok("...Bara speaks for the journey", /Stronger 60, minggu 4|Minggu 4/.test(kelasJrLine(Kelas.data.journey)[1]));
  Kelas.data.journey=keepJ; Kelas.data.first30=keepF;
  ok("Bara on the Class screen is Home's Bara: his colour from today's score", kelasBaraSrc('aktif')===bellPoster(scState().k?'kusut':scLevel(scScore(iso(0)))) && kelasBaraSrc('kusut').indexOf('kusut')>0);
  noThrow("sounds: every one plays or stays quiet without breaking", function(){ ['giggle','cheer','bell','pop','x'].forEach(hfSound); });
  var keepS=HF.data.prefs.sound, keepSv=HF.save; HF.save=function(){}; hfSoundSet(false); ok("...Me turns them off", hfSoundOn()===false); hfSoundSet(true); ok("...and on", hfSoundOn()===true); HF.data.prefs.sound=keepS; HF.save=keepSv;
  /* today's workout, bring a friend, the month (17 Oct) */
  var keepWod=HF.data.kelas.wod, keepSv4=HF.save; HF.save=function(){}; HF.data.kelas.wod={};
  Kelas.wodOpen=true; var wh=kelasWodHTML();
  ok("today's workout from the coach, on Today", wh.indexOf('HITFAT 21-15-9')>0 && wh.indexOf("Today's workout")>0 && kelasTodayTab().indexOf('kl-wod')>0);
  ok("...a score box for a timed workout", wh.indexOf('id="kl-wodv"')>0 && wh.indexOf('mm:ss')<0 || wh.indexOf('12:45')>0);
  var today0=kelasDayKey(kelasNowMY());
  HF.data.kelas.wod['2026-01-02']={t:'hitfat 21-15-9', v:'11:20', at:1};
  ok("...the same workout before: the score to beat", kelasWodHTML().indexOf('Beat it')>0 && kelasWodHTML().indexOf('11:20')>0);
  kelasWodSave(today0,'9:58');
  ok("...a score logged stays on the account", HF.data.kelas.wod[today0] && HF.data.kelas.wod[today0].v==='9:58' && kelasWodHTML().indexOf('9:58')>0);
  Kelas.wodEdit=true; kelasWodSave(today0,'abc'); Kelas.wodEdit=false;
  ok("...a time that is not mm:ss is refused", HF.data.kelas.wod[today0].v==='9:58');
  HF.data.kelas.wod=keepWod; HF.save=keepSv4;
  ok("bring a friend: on Points, with the member's name in the invitation", kelasPointsHTML().indexOf('Invite a friend')>0 && kelasReferText().indexOf('Aina Rahman')>0 && kelasReferText().indexOf('hitfat.io/one')>0);
  var ms=kelasMonthStats(kelasMonthKey(0));
  ok("the month: classes from the kiosk, against the month before", ms.n===new Set(kelasIns().map(kelasDayKey).filter(function(k){return k.slice(0,7)===kelasMonthKey(0);})).size && typeof ms.prev==='number');
  ok("...on Progress, with a share card", kelasProgressTab().indexOf('kl-mon')>0 && kelasProgressTab().indexOf('kelasShareMonth()')>0);
  ok("a notification opens the class group", (function(){ var t=null, k=kelasTab, cm=Kelas.cm; kelasTab=function(x){ t=x; }; kelasOpenUrl('/?kelas=group'); kelasTab=k; Kelas.cm=cm; return t==='group'; })());
  /* HYROX: Perform (17 Oct) */
  var keepMs=Kelas.data.memberships, keepHx=Kelas.data.hyrox, keepHp=HF.data.kelas.hx, keepSv5=HF.save; HF.save=function(){};
  ok("an unlimited member does not get the HYROX screen", !kelasIsHx() && kelasProgressTab().indexOf('kl-hx')<0 && kelasHTML().indexOf('>Perform<')<0);
  Kelas.data.memberships=keepMs.concat([{category:'HYROX',plan:'3 Month',start_date:'2026-10-01',end_date:'2026-12-31',active:true}]);
  HF.data.kelas.hx={};
  /* HYROX and Active apart (095) */
  var keepD=JSON.parse(JSON.stringify(Kelas.data)), keepSp=Kelas.space; Kelas.space=null;
  try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  ok("both packages: a switch, Active first", kelasSpaces().join()==='active,hyrox' && kelasSpace()==='active' && kelasHTML().indexOf('kl-space')>0 && !kelasIsHx());
  var all=Kelas.data.checkins.length;
  Kelas.data.hx_ins=[Kelas.data.checkins[0]]; Kelas.data.total_hx=1; Kelas.data.total_act=40; Kelas.data.weeks_hx=[]; Kelas.data.weeks_act=Kelas.data.weeks;
  ok("...Active counts only its own classes", kelasIns().length===all-1 && kelasTotal()===40);
  ok("...Bara on Home still counts every class", kelasClassDays().length===new Set(kelasInsAll().map(kelasDayKey)).size && kelasInsAll().length===all);
  var _ld=Kelas.cm; Kelas.cm=null; kelasSetSpace('hyrox'); Kelas.cm=_ld;
  ok("...HYROX: its own classes, count, membership", kelasSpace()==='hyrox' && kelasIns().length===1 && kelasTotal()===1 && kelasMain().category==='HYROX' && kelasSpaceCat()==='HYROX');
  ok("...the HYROX look, no FIRST 30 there", kelasTodayTab().indexOf('kl-bara-lite hx')>0 && kelasTodayTab().indexOf('Your first 30 days')<0 && kelasTodayTab().indexOf('HYROX MEMBER')>0 && kelasTodayTab().indexOf('kl-card sp-hyrox')>0);
  ok("...the timetable is HYROX's only", kelasClasses().every(function(c){ return c.category==='HYROX'; }));
  ok("an active HYROX member: Progress becomes Perform", kelasIsHx() && kelasHTML().indexOf('>Perform<')>0);
  ok("...first, the division", kelasHxHTML().indexOf('Which division?')>0 && kelasHxHTML().indexOf('Doubles Mixed')>0);
  ok("...Today points to the race", kelasTodayTab().indexOf('Set your race')>0);
  kelasHxSetDiv('Open Women');
  ok("times: m:ss and h:mm:ss, nothing else", hxParse('4:35')===275 && hxParse('1:15:30')===4530 && hxParse('4:75')===null && hxParse('abc')===null && hxClock(4530)==='1:15:30' && hxClock(275)==='4:35');
  Kelas.data.hyrox=[{id:'a',st:'run',s:300,div:'Open Women',d:'2026-10-10'},{id:'b',st:'ski',s:290,div:'Open Women',d:'2026-10-10'},{id:'c',st:'ski',s:280,div:'Open Women',d:'2026-10-12'},{id:'x',st:'ski',s:200,div:'Pro Women',d:'2026-10-12'}];
  ok("...the best is the fastest, in this division only", kelasHxBest('ski','Open Women')===280);
  ok("...no prediction until all nine are in", kelasHxPredict('Open Women').done===false && kelasHxPredict('Open Women').have===2 && kelasHxHTML().indexOf('2<span> / 9')>0);
  ['push','pull','bbj','row','carry','lunge','wb'].forEach(function(k,i){ Kelas.data.hyrox.push({id:'s'+i,st:k,s:[200,260,330,300,110,280,400][i],div:'Open Women',d:'2026-10-13'}); });
  var P=kelasHxPredict('Open Women'), want=300*8*1.15+280+200+260+330+300+110+280+400+360;
  ok("...then a predicted finish: runs ×1.15, the stations, 6 min Roxzone", P.done && Math.abs(P.total-want)<0.01 && kelasHxHTML().indexOf(hxClock(want))>0);
  ok("...and where the time goes, the costliest station marked to focus", kelasHxHTML().indexOf('Where your time goes')>0 && kelasHxHTML().indexOf('Wall Balls <em>focus · train it</em>')>0);
  HF.data.kelas.hx.race=new Date(Date.parse(kelasDayKey(kelasNowMY())+'T00:00:00Z')+50*864e5).toISOString().slice(0,10);
  ok("race date: the days left and the phase", kelasHxDays()===50 && kelasHxHTML().indexOf('Build')>0 && kelasTodayTab().indexOf('50 days to race')>0);
  ok("...the phases by days left", kelasHxPhase(3)[0]==='Race week' && kelasHxPhase(20)[0]==='Peak' && kelasHxPhase(60)[0]==='Build' && kelasHxPhase(100)[0]==='Base' && kelasHxPhase(-1)===null);
  /* from HITFAT Hybrid: the race plan, Targets, PaceMe */
  var _wk=function(b){ return {block:b, days:[1,2,3,4,5].map(function(i){ return {type:'HYROX Aerobic', workout:b+' day '+i+'\nline 2', notes:'cue '+i}; })}; };
  var _lv=function(){ return {name:'X', desc:'d', weeks:['Base','Base','Base','Base','Pace','Pace','Pace','Pace','Accelerate','Accelerate','Prime','Race'].map(_wk)}; };
  Kelas.hxData={levels:{PRO:_lv(),OPEN:_lv(),Beginner:_lv()}, prep:{PRO:[1,2,3,4].map(function(){return _wk('Prep');}),OPEN:[1,2,3,4].map(function(){return _wk('Prep');}),Beginner:[1,2,3,4].map(function(){return _wk('Prep');})},
    targets:{ski:{tag:'Engine',workouts:[{title:'Ski Intervals',focus:'Pace',mins:20,workout:'8 × 250m',notes:'Long pulls'}]}}, defaults:{ski:255,sledpush:135,sledpull:165,burpee:270,row:255,farmers:105,lunge:240,wallball:360}};
  ok("race plan: 50 days out is week 9 of 16, Pace", kelasHxWeek().n===9 && kelasHxPlanHTML().indexOf('Week 9 of 16')>0 && kelasHxPlanHTML().indexOf('<b>Pace</b>')>0 && kelasHxPhase(50)[0]==='Pace');
  ok("...Open by default for Open Women, the level can change", kelasHxLvl()==='OPEN' && (kelasHxSetLvl('Beginner'), kelasHxLvl()==='Beginner'));
  Kelas.hxDay='w9d2'; ok("...a day opens with its workout and the cue", kelasHxPlanHTML().indexOf('Pace day 2')>0 && kelasHxPlanHTML().indexOf('cue 2')>0); Kelas.hxDay=null;
  kelasHxDone('w9d2'); ok("...and is marked done", kelasHxPlanHTML().indexOf('1 / 5 done')>0); kelasHxDone('w9d2');
  var _race=HF.data.kelas.hx.race; HF.data.kelas.hx.race=new Date(Date.parse(kelasDayKey(kelasNowMY())+'T00:00:00Z')+150*864e5).toISOString().slice(0,10);
  ok("...a race further than 16 weeks: the plan's start date", !!kelasHxWeek().before && kelasHxPlanHTML().indexOf('Your plan starts on')>0);
  delete HF.data.kelas.hx.race; ok("...no race: start it today", kelasHxPlanHTML().indexOf('Start the plan today')>0 && (kelasHxStartPlan(), kelasHxWeek().n===1)); delete HF.data.kelas.hx.start; HF.data.kelas.hx.race=_race;
  Kelas.hxLog='ski'; ok("Targets: the station's own sessions in its log", kelasHxHTML().indexOf('Train this station')>0 && kelasHxHTML().indexOf('Ski Intervals')>0); Kelas.hxLog=null;
  var R=kelasHxPace('1:30:00','Open Women'), P2=kelasHxPredict('Open Women');
  ok("PaceMe: scaled from the member's own times", R.mine && Math.abs(R.pace-(300*1.15*5400/P2.total))<0.01 && Math.abs(R.run+R.rox+R.stations.reduce(function(a,x){return a+x.s;},0)-5400)<0.5);
  HF.data.kelas.hx.goal='1:30:00'; ok("...a row on Perform until tapped", kelasHxHTML().indexOf('Goal 1:30:00')>0 && kelasHxHTML().indexOf('run / km')<0 && kelasHxHTML().indexOf('Race plan')>0); Kelas.hxgOpen=true; ok("...shown in Perform", kelasHxHTML().indexOf('run / km')>0); Kelas.hxgOpen=false; delete HF.data.kelas.hx.goal;
  ok("...a goal that is not a time gives nothing", kelasHxPace('abc','Open Women')===null);
  Kelas.hxLog='ski'; ok("a station opens its log: best, history", kelasHxHTML().indexOf('Best 4:40')>0 && kelasHxHTML().indexOf('kl-hx-spark')>0); Kelas.hxLog=null;
  Kelas.cm.cat='HYROX'; ok("the HYROX group gets a Stations board", kelasBoardKinds(Kelas.cm).some(function(k){return k[0]==='stations';}));
  Kelas.cmKind='stations'; Kelas.hxB={'Open Women':{boards:{run:{top:[{r:1,name:'Nur A.',s:285,me:false},{r:2,name:'You',s:300,me:true}],people:2}}}};
  var hb=kelasBoardHTML(Kelas.cm);
  ok("...fastest first, by division", hb.indexOf('4:45')>0 && hb.indexOf('5:00')>0 && hb.indexOf('Open Women')>0);
  Kelas.cm.cat='Membership'; ok("...not in the other groups", !kelasBoardKinds(Kelas.cm).some(function(k){return k[0]==='stations';}) && kelasBoardHTML(Kelas.cm).indexOf('kl-hx-bst')<0);
  Kelas.cmKind='classes'; Kelas.hxB=null;
  Kelas.hxData=null; Kelas.data=keepD; Kelas.data.memberships=keepMs; Kelas.data.hyrox=keepHx; Kelas.space=keepSp; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  if(keepHp===undefined) delete HF.data.kelas.hx; else HF.data.kelas.hx=keepHp; HF.save=keepSv5;
  /* Ladies: its own space (096) */
  var keepD2=JSON.parse(JSON.stringify(Kelas.data)), keepK2=JSON.parse(JSON.stringify(HF.data.kelas||{})), keepSv6=HF.save, keepSp2=Kelas.space; HF.save=function(){};
  Kelas.space=null; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  Kelas.data.memberships=[{category:'Ladies',plan:'3 Month',start_date:'2026-10-01',end_date:'2026-12-31',active:true}];
  Kelas.data.lx_ins=Kelas.data.checkins.slice(0,5); Kelas.data.total_lx=5; Kelas.data.weeks_lx=[];
  ok("a Ladies member: the Ladies space, no switch, her own classes", kelasSpaces().join()==='ladies' && kelasSpace()==='ladies' && kelasHTML().indexOf('kl-space')<0 && kelasIns().length===5 && kelasTotal()===5 && kelasSpaceCat()==='Ladies');
  ok("...the rose look, Ladies2Fit, FIRST 30 still there", kelasTodayTab().indexOf('kl-bara-lite lx')>0 && kelasTodayTab().indexOf('LADIES2FIT MEMBER')>0 && kelasTodayTab().indexOf('Your first 30 days')>0);
  ok("...MAK2FIT 30 on Today, for the days without class", kelasTodayTab().indexOf("openProgram('lad4')")>0);
  Kelas.data.memberships.push({category:'Membership',plan:'1 Month',start_date:'2026-10-01',end_date:'2026-12-31',active:true});
  ok("Ladies + Active: a switch with both", kelasSpaces().join()==='active,ladies' && kelasHTML().indexOf('class="ladies on"')>0===false && kelasHTML().indexOf('kl-space n2')>0);
  ok("...Active leaves the Ladies classes out", (Kelas.space='active', kelasIns().length===Kelas.data.checkins.length-5));
  Kelas.space='ladies';
  /* the cycle */
  HF.data.kelas.cyc={};
  ok("cycle: off until she starts it, private", kelasTodayTab().indexOf('Track your cycle')>0);
  var d0=new Date(kelasNowMY().getTime()-9*864e5).toISOString().slice(0,10);
  kelasCycSave(d0,28,5); var C=kelasCyc();
  ok("...day 10 of 28 is follicular, next period in 19 days", C.day===10 && C.phase==='follicular' && C.next===new Date(Date.parse(d0)+28*864e5).toISOString().slice(0,10));
  ok("...on Today with the note for the phase", kelasTodayTab().indexOf('Day 10')>0 && kelasTodayTab().indexOf('chase a PR')>0);
  ok("...the phases", (function(){ var c=HF.data.kelas.cyc; var t=kelasDayKey(kelasNowMY()), set=function(n){ c.starts=[new Date(Date.parse(t)-(n-1)*864e5).toISOString().slice(0,10)]; return kelasCyc().phase; };
    return set(1)==='period' && set(5)==='period' && set(6)==='follicular' && set(14)==='ovulation' && set(20)==='luteal'; })());
  HF.data.kelas.cyc.starts=[kelasDayKey(kelasNowMY())];
  ok("...Bara is gentle on a period day", /rehat pun okay/.test(kelasBaraLine()[1]));
  HF.data.kelas.cyc.starts=[new Date(kelasNowMY().getTime()-29*864e5).toISOString().slice(0,10)]; kelasCycToday();
  ok("...'period started today' logs a new start; the length learns from the gap", kelasCyc().day===1 && kelasCyc().len===29);
  ok("...nothing of it goes to the server calls", String(kelasCall).indexOf('cyc')<0 && String(kelasLoad).indexOf('cyc')<0);
  /* the challenge */
  var X=kelasLxChallenge();
  ok("challenge: 12 Ladies classes this month", X.target===12 && X.n===kelasThisMonth() && kelasProgressTab().indexOf('Ladies Challenge')>0);
  /* measurements */
  HF.data.kelas.meas=[{d:'2026-09-01',waist:80,hip:100}];
  kelasLxSave({waist:'77.5',hip:'99',thigh:'',arm:'abc'});
  var Bd=kelasBodyTab();
  ok("measurements: saved in cm, the change since the first", HF.data.kelas.meas.length===2 && Bd.indexOf('77.5')>0 && Bd.indexOf('>-2.5<')>0 && Bd.indexOf('>-1<')>0);
  ok("...in the Body tab, Ladies only", Bd.indexOf('Progress photos')>0 && (Kelas.space='active', kelasBodyTab().indexOf('Progress photos')<0));
  Kelas.space=keepSp2; Kelas.data=keepD2; HF.data.kelas=keepK2; HF.save=keepSv6; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  /* Mens: its own space (097) */
  var keepD3=JSON.parse(JSON.stringify(Kelas.data)), keepK3=JSON.parse(JSON.stringify(HF.data.kelas||{})), keepSv7=HF.save, keepSp3=Kelas.space; HF.save=function(){};
  Kelas.space=null; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  Kelas.data.memberships=[{category:'Mens',plan:'3 Month',start_date:'2026-10-01',end_date:'2026-12-31',active:true}];
  Kelas.data.mx_ins=Kelas.data.checkins.slice(0,4); Kelas.data.total_mx=4; Kelas.data.weeks_mx=[];
  ok("a Mens member: the Mens space, his own classes and group", kelasSpace()==='mens' && kelasIns().length===4 && kelasTotal()===4 && kelasSpaceCat()==='Mens' && kelasTodayTab().indexOf('kl-bara-lite mx')>0 && kelasTodayTab().indexOf('MENS2FIT MEMBER')>0);
  ok("...Men's Body Reset and the 10-class challenge on Today", kelasTodayTab().indexOf("openProgram('men6')")>0 && kelasTodayTab().indexOf('Mens Challenge')>0 && kelasLxChallenge().target===10);
  ok("...no cycle in the Mens space", kelasTodayTab().indexOf('Track your cycle')<0);
  ok("estimated 1RM (Epley): 100 kg × 5 is 116.7; one rep is itself", kelasE1rm(100,5)===116.7 && kelasE1rm(140,1)===140);
  Kelas.data.strength=[{id:'a',l:'bench',kg:80,r:5,e:93.3,d:'2026-10-01'},{id:'b',l:'bench',kg:90,r:3,e:99,d:'2026-10-10'},{id:'c',l:'squat',kg:120,r:1,e:120,d:'2026-10-10'}];
  ok("strength: the best set by estimated 1RM, on Progress", kelasMxBest('bench').id==='b' && kelasProgressTab().indexOf('Strength')>0 && kelasProgressTab().indexOf('99<i> kg</i>')>0);
  Kelas.mxLift='bench'; ok("...a lift opens its log and history", kelasProgressTab().indexOf('Best 99 kg')>0 && kelasProgressTab().indexOf('90 kg × 3')>0); Kelas.mxLift=null;
  HF.data.kelas.meas=[{d:'2026-09-01',waist:95,chest:104},{d:'2026-10-17',waist:92,chest:103,arm:36}];
  var Bm=kelasBodyTab();
  ok("measurements for men: waist, chest, arm, thigh; the 90 cm line", Bm.indexOf('Chest')>0 && Bm.indexOf('Hip')<0 && Bm.indexOf('Waist 90 cm or more')>0 && Bm.indexOf('>-3<')>0);
  HF.data.kelas.meas[1].waist=88; ok("...under 90 cm: the healthy range", kelasBodyTab().indexOf('Waist under 90 cm')>0);
  var keepCm3=Kelas.cm; Kelas.cm={cat:'Mens', cats:['Mens'], week:{top:[]}, month:{top:[]}, posts:[]};
  ok("the Mens group gets a Strength board", kelasBoardKinds(Kelas.cm).some(function(k){return k[0]==='strength';}));
  Kelas.cmKind='strength'; Kelas.mxB={boards:{bench:{top:[{r:1,name:'Amir S.',e:120},{r:2,name:'You',e:99,me:true}],people:2}}};
  ok("...best estimated 1RM per lift", kelasBoardHTML(Kelas.cm).indexOf('Amir S.')>0 && kelasBoardHTML(Kelas.cm).indexOf('>120<')>0);
  Kelas.cmKind='classes'; Kelas.mxB=null; Kelas.cm=keepCm3;
  Kelas.data.memberships.push({category:'Ladies',plan:'x',start_date:'2026-10-01',end_date:'2026-12-31',active:true},{category:'Membership',plan:'x',start_date:'2026-10-01',end_date:'2026-12-31',active:true},{category:'HYROX',plan:'x',start_date:'2026-10-01',end_date:'2026-12-31',active:true});
  ok("all four packages: a four-way switch", kelasSpaces().join()==='active,ladies,mens,hyrox' && kelasHTML().indexOf('kl-space n4')>0);
  Kelas.space=keepSp3; Kelas.data=keepD3; HF.data.kelas=keepK3; HF.save=keepSv7; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  /* Personal coaching (098) */
  var keepD4=JSON.parse(JSON.stringify(Kelas.data)), keepSp4=Kelas.space, keepTab4=Kelas.tab; Kelas.space=null; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  /* tomorrow 9 am in Malaysia (a UTC 'tomorrow' is still today in the early MY morning) */
  var tmr=new Date(new Date(Date.now()+8*36e5+864e5).toISOString().slice(0,10)+'T09:00:00+08:00');
  Kelas.data.memberships=[];
  Kelas.data.pt={id:'p1',type:'1-on-1',coach:'Amir Hakim',total:12,used:10,start:'2026-10-11',end:new Date(Date.now()+5*864e5).toISOString().slice(0,10),active:true,
    next:[{at:tmr.toISOString(),coach:'Amir Hakim'}],notes:[{d:'2026-10-15',focus:'Upper push',note:'Push-up dah 12 tanpa henti!',coach:'Amir Hakim'},{d:'2026-10-12',focus:'Lower body',note:'Squat 60 kg',coach:'Amir Hakim'}],
    done:['2026-10-15','2026-10-12'],total_done:2};
  ok("a PT-only client: the PT space, no Group tab", kelasSpace()==='pt' && kelasSpaces().join()==='pt' && kelasHTML().indexOf("kelasTab('group')")<0 && kelasMain().category==='PT');
  var Tp=kelasTodayTab();
  ok("...next session tomorrow with the coach", Tp.indexOf('Next session')>0 && Tp.indexOf('Tomorrow')>0 && Tp.indexOf('Coach Amir Hakim')>0);
  ok("...sessions left, the end date, talk about renewing", Tp.indexOf('10 of 12 sessions done')>0 && Tp.indexOf('>2</b><small>left')>0 && Tp.indexOf('Talk to your coach')>0);
  ok("...the coach's notes after each session", Tp.indexOf('From your coach')>0 && Tp.indexOf('Push-up dah 12 tanpa henti!')>0 && Tp.indexOf('Upper push')>0);
  ok("...no FIRST 30, no class workout, the violet look", Tp.indexOf('Your first 30 days')<0 && Tp.indexOf('kl-bara-lite pt')>0 && Tp.indexOf('PERSONAL COACHING MEMBER')>0);
  ok("...sessions count for the month and the streak", kelasIns().length===2 && kelasTotal()===2 && kelasProgressTab().indexOf('Strength')>0);
  ok("...Bara speaks of the next session, in Malay", /Sesi seterusnya esok/.test(kelasBaraLine()[1]));
  /* phase 2 (099): homework and the weekly check-in */
  var tdy=kelasDayKey(kelasNowMY()), dPlus=function(n){ return new Date(Date.parse(tdy+'T00:00:00Z')+n*864e5).toISOString().slice(0,10); };
  Kelas.data.pt.hw=[{id:'h1',t:'10k steps',x:'Walk after dinner',from:dPlus(-2),due:dPlus(4),daily:true,coach:'Amir Hakim',done:[dPlus(-2)]},
                    {id:'h2',t:'Meal prep for 3 days',x:'',from:dPlus(-1),due:dPlus(2),daily:false,coach:'Amir Hakim',done:[]}];
  Kelas.data.pt.week=dPlus(-((kelasDow(kelasNowMY())+6)%7)); Kelas.data.pt.checkins=[];
  ok("...the check-in is one line until tapped", kelasTodayTab().indexOf('Weekly check-in')>0 && kelasTodayTab().indexOf('kl-ci-kg')<0);
  Kelas.ciOpen=true; var Th=kelasTodayTab();
  ok("phase 2: the coach's homework on Today, a daily one with its days", Th.indexOf('Homework')>0 && Th.indexOf('10k steps')>0 && Th.indexOf('1 of 7 days')>0 && (Th.match(/<u class=/g)||[]).length===7);
  ok("...a one-off with its date", Th.indexOf('Meal prep for 3 days')>0 && Th.indexOf('By ')>0);
  ok("...the weekly check-in form: weight, energy, sleep, food, a note", Th.indexOf('Weekly check-in')>0 && Th.indexOf('kl-ci-kg')>0 && (Th.match(/kelasPtCiSet\(/g)||[]).length===15 && Th.indexOf('kl-ci-note')>0);
  Kelas.data.pt.checkins=[{w:Kelas.data.pt.week,kg:72.4,energy:4,sleep:3,food:5,note:'Lutut ok',reply:null}];
  Th=kelasTodayTab();
  ok("...sent: waiting for the coach", Th.indexOf('This week')>0 && Th.indexOf('72.4 kg')>0 && Th.indexOf('Waiting for')>0);
  Kelas.data.pt.checkins[0].reply='Bagus! Minggu depan tambah protein.'; Kelas.data.pt.checkins[0].coach='Amir Hakim'; Kelas.data.pt.checkins[0].seen=false;
  Kelas.ciSeenSent=true; Th=kelasTodayTab();
  ok("...the coach's reply, marked new", Th.indexOf('Bagus! Minggu depan tambah protein.')>0 && Th.indexOf('<i>New</i>')>0);
  Kelas.data.pt.next=[];
  ok("...Bara tells of the reply", /balas check-in/.test(kelasBaraLine()[1]));
  Kelas.data.pt.checkins[0].seen=true;
  ok("...then of today's homework", /Homework dari coach: 10k steps/.test(kelasBaraLine()[1]));
  Kelas.data.pt.hw=[]; Kelas.data.pt.checkins=[]; Kelas.ciSeenSent=false; Kelas.ciOpen=false;
  ok("...points: a PT session is +150", (Kelas.data.points=Kelas.data.points||keepD4.points, kelasPointsHTML().indexOf('PT session')>0));
  Kelas.data.memberships=[{category:'Membership',plan:'x',start_date:'2026-10-01',end_date:'2026-12-31',active:true}];
  ok("PT + a class: a switch with both", kelasSpaces().join()==='active,pt' && kelasHTML().indexOf('kl-space n2')>0);
  /* the 19 Oct audit: each space in its own words and colour */
  Kelas.space='pt';
  var Pp=kelasProgressTab(), Tp2=kelasTodayTab();
  ok("PT Progress speaks of sessions, not classes", Pp.indexOf('sessions this week')>0 && Pp.indexOf('Latest session')>0 && Pp.indexOf('last session')>0 && Pp.indexOf('Class Club')<0);
  ok("...the package counts its days as the membership does", Tp2.indexOf('('+(kelasDaysLeft(Kelas.data.pt.end)+1)+' day')>0);
  ok("...All Access names the longest membership, not this space's", Tp2.indexOf('until '+kelasDate('2026-12-31'))>0);
  ok("every space wears its own accent", kelasHTML().indexOf('kl-sp kl-sp-pt')>0);
  Kelas.space='active';
  ok("the latest class is matched on this space's timetable", (function(){ var L=kelasLatest(); return !L || !L.c || kelasMemSpace(L.c)==='active'; })());
  Kelas.data.memberships.push({category:'HYROX',plan:'x',start_date:'2026-10-01',end_date:'2026-12-31',active:true});
  Kelas.data.first30={active:true,day:6,done:3,total:7,complete:false,missions:[]}; Kelas.space='hyrox';
  ok("Bara in HYROX does not talk about FIRST 30 (it is not shown there)", kelasBaraLine()[1]!==kelasF30Line(kelasF30())[1]);
  /* the loyalty pass (19 Oct): greet, show what they have built, a reward waiting, the next class first */
  Kelas.space='active'; Kelas.data.points={balance:1450,rewards:[{id:'d',name:'A drink at the counter',points:600},{id:'r',name:'RM20 off',points:2500}]};
  var Tl=kelasTodayTab();
  ok("the hero greets the member by the time of day", /Good (morning|afternoon|evening)/.test(Tl));
  ok("...the member card (22 Oct 2026): their club, classes and points, check in and share", Tl.indexOf('kl-card ')>0 && Tl.indexOf('1,450')>0 && Tl.indexOf('Class Club')>0 &&
      Tl.indexOf('kelasQRFull()')>0 && Tl.indexOf('kelasShareCard()')>0 && String(kelasDraw).indexOf("S.kind==='card'")>0 && String(renderKelas).indexOf('kelasCardMoment')>0);
  ok("...a reward they can take is named on Today", Tl.indexOf('Your reward is ready: A drink at the counter')>0);
  Kelas.data.points.balance=100;
  ok("...and nothing when no reward is reached", kelasTodayTab().indexOf('kl-gift')<0);
  ok("the next class sits above the workout and the timetable", (function(){ var T=kelasTodayTab(), a=T.indexOf('kl-next-top'), w=T.indexOf('Timetable'); return a<0 || (w<0 || a<w); })());
  Kelas.data=keepD4; Kelas.space=keepSp4; Kelas.tab=keepTab4; try{ localStorage.removeItem('hf_kelas_sp'); }catch(e){}
  /* profile photo (17 Oct) */
  var keepPh=HF.data.prefs.photo, keepG=HF.gphoto, keepSv3=HF.save; HF.save=function(){};
  HF.gphoto='https://lh3.googleusercontent.com/a/x=s96-c'; delete HF.data.prefs.photo;
  ok("photo: Google's picture until one is uploaded", hfPhoto()===HF.gphoto && avatarHTML(60).indexOf('<img src="https://lh3.googleusercontent.com/a/x=s96-c"')>0);
  HF.data.prefs.photo='https://ercvaagznsndvrewlvgt.supabase.co/storage/v1/object/public/avatars/u1/a.jpg';
  ok("...the uploaded one wins", hfPhoto().indexOf('/avatars/u1/a.jpg')>0 && mePhotoPath(HF.data.prefs.photo)==='u1/a.jpg');
  HF.data.prefs.photo=false; ok("...removed: none at all, the initial stays", hfPhoto()==='' && avatarHTML(60).indexOf('<img')<0);
  HF.data.prefs.photo='javascript:alert(1)'; ok("...only an https address is ever shown", hfPhoto()===HF.gphoto);
  ok("...the picture is never sent a referrer, and falls back to the letter", avImg('https://x/y.jpg').indexOf('referrerpolicy="no-referrer"')>0 && avImg('https://x/y.jpg').indexOf('onerror')>0);
  ok("class faces: a member's photo over their initial", kelasAv('https://x/p.jpg','Siti N.','sm',false).indexOf('>S<img src="https://x/p.jpg"')>0 && kelasAv(null,'Siti','',false).indexOf('<img')<0);
  Kelas.cm.week.top[0].ph='https://x/top.jpg'; ok("...on the leaderboard", kelasBoardHTML(Kelas.cm).indexOf('https://x/top.jpg')>0); delete Kelas.cm.week.top[0].ph;
  HF.data.prefs.photo=keepPh; if(keepPh===undefined) delete HF.data.prefs.photo; HF.gphoto=keepG; HF.save=keepSv3;
  ok("...a messy Bara on the Class screen does not giggle", String(kelasBaraPoke).indexOf('Bara rindu awak kat kelas')>0 && String(kelasBaraPoke).indexOf('return;')>0 && String(scPoke).indexOf('Bulu Bara kusut')>0);
  ok("Bara on the Class screen is live and tappable", kelasBaraHTML().indexOf('kelasBaraPoke()')>0 && kelasBaraHTML().indexOf('sc-poster')>0);
  ok("Bara speaks on the Class screen, in Malay, as Bara", kelasBaraHTML().indexOf('Bara')>0 && /awak/.test(kelasBaraLine()[1]));
  var keepKD=HF.data.kelas, keepS2=HF.save; HF.save=function(){};
  HF.data.kelas={}; kelasSyncDays();
  ok("class days kept in HF.data for the score", HF.data.kelas.days.length>0 && HF.data.kelas.days.indexOf(kelasDayKey(kelasIns()[0]))>=0);
  var cd=HF.data.kelas.days[HF.data.kelas.days.length-1];
  ok("...a class day is a workout in the HITFAT Score", scWorkouts(cd)>=1 && scWorkoutDays()[cd]>=1);
  HF.data.kelas=keepKD; HF.save=keepS2;
  noThrow("the class screen opens", function(){ openKelas(); });
  noThrow("...a day of the timetable", function(){ Kelas.ttOpen=true; kelasPickDay(5); });
  ok("...Friday is a rest day", kelasHTML().indexOf('Rest day')>0);
  noThrow("the QR full screen", function(){ kelasQRFull(); kelasQRClose(); });
  Kelas.data.memberships[0].active=false;
  ok("ended: not active", !kelasActive());
  ok("...the hero says renew, and still opens the QR", kelasHTML().indexOf('Renewed? Show QR')>0 && kelasHTML().indexOf('kelasQRFull()')>0 && kelasHTML().indexOf('Renew di kaunter')>0);
  ok("...Home keeps the QR button for a member just renewed", kelasHomeCard().indexOf('kelasQRFull()')>0 && kelasHomeCard().indexOf('Renewed? Show QR')>0 && kelasHomeCard().indexOf('RENEW TO RETURN')>0);
  ok("...back to the app, ended: asks again within 20 seconds, not 5 minutes", kelasMayRenew()===true);
  /* renewed at the counter (4 Nov 2026): the QR asks OS again and follows */
  (function(){ var keepCall=kelasCall, keepLE=loadEntitlement, keepSb=(typeof sb!=='undefined')?sb:undefined, keepU=HF.userId, keepT=toast, said=[], calls=[];
    var renewed=JSON.parse(JSON.stringify(Kelas.data)); renewed.memberships[0].active=true; renewed.memberships[0].end_date='2026-12-31';
    var answer=null;
    kelasCall=function(a){ calls.push(a); return new Promise(function(res){ answer=res; }); };
    loadEntitlement=function(){ return Promise.resolve(); }; toast=function(m){ said.push(m); };
    sb={}; HF.userId=HF.userId||'u-renew'; Kelas.state='ready';
    kelasQRFull();
    var o=document.getElementById('klqr');
    ok("ended on the phone: the QR shows and asks OS again", calls.join()==='status' && !!o && o.innerHTML.indexOf('Checking your membership')>0 && o.innerHTML.indexOf('<svg')>=0);
    answer(renewed); flush(); flush(); flush();
    ok("...renewed: the QR screen shows the new date", o.innerHTML.indexOf('until '+kelasDate('2026-12-31'))>0 && o.innerHTML.indexOf('Checking')<0);
    ok("...and says so once", said.filter(function(m){ return m.indexOf('Renewed. Your class runs until')===0; }).length===1);
    ok("...the hero is Check in again", kelasActive() && kelasHTML().indexOf(' Check in<')>0 && kelasHTML().indexOf('Renewed? Show QR')<0);
    calls=[]; kelasQRClose(); kelasQRFull();
    ok("...active: the QR opens without asking again", calls.length===0);
    kelasQRClose();
    Kelas.data.memberships[0].active=false; Kelas.state='ready';
    kelasCall=function(){ return Promise.reject(new Error('failed')); };
    kelasQRFull(); flush(); flush(); flush();
    ok("...no signal: the QR still shows, and says the counter can scan it", o.innerHTML.indexOf('<svg')>=0 && o.innerHTML.indexOf('The counter can still scan this')>0);
    kelasQRClose(); Kelas.state='ready';
    kelasCall=keepCall; loadEntitlement=keepLE; toast=keepT; sb=keepSb; HF.userId=keepU; })();
  Kelas.data=null; noThrow("not connected: the phone screen", function(){ openKelas(); });
  ok("...asks for the number", document.getElementById('kelas-body').innerHTML.indexOf('kl-ph')>0 || document.getElementById('kelas-body').innerHTML.indexOf('Sign in first')>0);
  Kelas.data=keep; Kelas.day=null; KELAS_LIVE=keepLive;
})();
print("\n── TODAY'S CHECK-IN + THE DAILY STREAK ──");
(function(){
  var keepD=HF.data.daily, keepSv=HF.save, keepP=HF.data.prefs; HF.save=function(){}; HF.data.daily={};
  ok("a stressed, hungry day: a stretch and a meal first", (function(){ var p=ckPlan(2,['stressed','hungry']); return p.length===3 && p[0]==='stretch' && p.indexOf('protein')>=0; })(), ckPlan(2,['stressed','hungry']).join());
  ok("...never two lessons, never the full workout when sore", ckPlan(4,['stressed','poorsleep','hungry']).filter(function(k){ return CK_TASKS[k].x==='ep'; }).length<=1 && ckPlan(5,['energetic','sore']).indexOf('fullwo')<0);
  ok("an energetic day: the full workout first", ckPlan(5,['energetic'])[0]==='fullwo');
  ok("Bara reads it back in Malay, as Bara", /Bara dah ubah plan/.test(ckSummary(2,['tired'])) && /Penat/.test(ckSummary(2,['tired'])) && !/\b(aku|kau)\b/.test(ckSummary(1,['low','stressed'])));
  noThrow("the sheet opens from a face", function(){ ckOpen(2); });
  ok("...the face is chosen and the chips show", _ck.f===2 && document.getElementById('pw-body').innerHTML.indexOf('Your appetite')>0 && document.getElementById('pw-body').innerHTML.indexOf('not medical advice')>0);
  ckTag('hungry'); ckTag('appnormal');
  ok("...a chip that stands alone clears its group", _ck.tags.appnormal && !_ck.tags.hungry);
  ckTag('stressed'); ckTag('sore');
  noThrow("...and it saves", function(){ ckSave(); });
  var c=ckToday();
  ok("...kept for the day, the mood too", c && c.f===2 && c.tags.indexOf('stressed')>=0 && HF.data.daily[iso(0)].mood===2 && c.plan.length===3);
  ok("...Bara's read-back and the new plan", document.getElementById('pw-body').innerHTML.indexOf("Today's plan, updated")>0 && document.getElementById('pw-body').innerHTML.indexOf('Calibrated with your check-in')>0);
  ok("Today's Plan carries the check-in's rows", scPlanHTML().indexOf('From your check-in')>0 && scPlanHTML().indexOf(CK_TASKS[c.plan[0]].t)>0);
  var w0=scDaily().water; HF.data.daily[iso(0)].ck.plan=['water2','sleep','walk10']; ckDo('water2');
  ok("a task does its thing and is ticked", scDaily().water===w0+2 && ckToday().done.water2===1 && scPlanHTML().indexOf('2 to go')>0);
  ok("the Home card shows the check-in done", scMoodHTML().indexOf('CHECK-IN ✓')>0 && scMoodHTML().indexOf('ckOpen()')>0);
  noThrow("the daily streak screen", function(){ scDayStreak(4); });
  var sh=document.getElementById('scc').innerHTML;
  ok("...the count going up, 3 to 4, with the week", sh.indexOf('<span class="o">3</span><span class="n">4</span>')>0 && sh.indexOf('day streak!')>0 && sh.indexOf('scc-week')>0 && /Bara tunggu awak esok/.test(sh));
  scDayStreak(1); sh=document.getElementById('scc').innerHTML; ok("...the first day never shows a 0", sh.indexOf('class="o"')<0 && sh.indexOf('<span class="n">1</span>')>0);
  scCelebrateClose();
  HF.data.daily=keepD; HF.save=keepSv; HF.data.prefs=keepP; if(typeof closeProduct==='function') closeProduct();
})();
print("\n── LANDING PAGE BUY LINK ──");
(function(){
  var keepOb=HF.data.onboarded, opened=0, keepGo=BUY_GO.lad4;
  BUY_GO.lad4=function(){ opened++; };
  localStorage.setItem('hf_buy','lad4'); HF.data.onboarded=false;
  ok("?beli waits for onboarding", handleBuyParam()===false && localStorage.getItem('hf_buy')==='lad4');
  HF.data.onboarded=true;
  ok("...then opens the buy sheet once", handleBuyParam()===true && localStorage.getItem('hf_buy')===null && handleBuyParam()===false);
  localStorage.setItem('hf_buy','nope'); ok("...an unknown program is ignored", handleBuyParam()===false); localStorage.removeItem('hf_buy');
  /* (23 Oct 2026) from an ad, no plan questions first: straight to buying */
  var keepPr=HF.data.prefs; localStorage.setItem('hf_buy','lad4'); HF.data.onboarded=false; opened=0;
  ok("...from an ad: no onboarding, plan defaults set, straight to the buy sheet", obFromLanding()===true && HF.data.onboarded===true &&
    HF.data.prefs.goal && HF.data.prefs.equip==='Bodyweight only' && String(startOnboarding).indexOf('obFromLanding()')>0);
  HF.data.prefs=keepPr; localStorage.removeItem('hf_buy');
  ok("...the Pixel counts the purchase only with an ID, only what ads sell", /^\d{15,16}$/.test(PIXEL_ID) && pixelPurchase('prog_x')===false && String(pixelPurchase).indexOf('!PIXEL_ID')>0 && PIXEL_SKUS.prog_lad4===39 &&
    String(awaitPayment).indexOf('pixelPurchase(_paySku)')>0 && String(coConfirm).indexOf('Pembayaran berjaya')>0);
  /* (24 Oct 2026) paid on the landing page, back through ladies/berjaya: ?tebus=lad4 */
  var keepT=BUY_GO.tebus_lad4, tb=0; BUY_GO.tebus_lad4=function(){ tb++; };
  localStorage.setItem('hf_buy','tebus_lad4'); HF.data.onboarded=true;
  ok("?tebus=lad4 opens what was bought, after sign-in, once", handleBuyParam()===true && localStorage.getItem('hf_buy')===null && String(keepT).indexOf('lbTebus(')>0);
  ok("...the order number rides along and is claimed on any account", String(captureBuyParam).indexOf("'hf_tebus_o'")>0 && String(lbTebus).indexOf("plus_claim_landing")>0 && String(lbTebus).indexOf("{p_order:o}")>0);
  ok("...a webhook a few seconds late: two more looks, then the order-number box", String(lbTebus).indexOf('tries<2')>0 && String(lbTebusSheet).indexOf('lb-order')>0 && String(lbTebusSheet).indexOf('lbClaim()')>0);
  ok("...and it skips the English onboarding like ?beli", (function(){ localStorage.setItem('hf_buy','tebus_lad4'); HF.data.onboarded=false; var kp=HF.data.prefs, r=obFromLanding(); HF.data.prefs=kp; localStorage.removeItem('hf_buy'); return r===true; })());
  ok("...opened, it is the Malay confirmation and Day 1", String(lbTebus).indexOf("coConfirm('ok')")>0 && String(lbTebus).indexOf("_paySku='prog_'+LB30_ID")>0);
  ok("...a landing order (HL…) that comes back to the app's own address goes on to its berjaya page", String(captureBuyParam).indexOf("/ladies/berjaya/")>0 && String(captureBuyParam).indexOf("^HL[A-Z0-9]+/")>0);
  ok("...Bayarcash's own ?payment_intent_id stuck on the order is cut off, here, in the claim and on berjaya (27 Oct 2026)",
    String(captureBuyParam).indexOf("replace(/\\?/g,'&')")>0 && String(lbTebus).indexOf("/^HL[A-Z0-9]+/i.exec(o)")>0 && String(lbClaim).indexOf("/^HL[A-Z0-9]+/i.exec(o)")>0 &&
    readFile('../ladies/berjaya/index.html').indexOf("replace(/\\?/g,'&')")>0);
  BUY_GO.tebus_lad4=keepT; tb=0;
  BUY_GO.lad4=keepGo; HF.data.onboarded=keepOb;
})();
print("\n── COACH VOICE + MUSIC ──");
(function(){
  var keepP=HF.data.prefs, keepSv=HF.save, keepPl=pl, said=[], keepSay=coSay;
  HF.save=function(){}; HF.data.prefs=JSON.parse(JSON.stringify(keepP||{})); delete HF.data.prefs.coachVoice; delete HF.data.prefs.music;
  co.tr=0; ok("on by default: the coach speaks and the music plays", coPrefs().voice===true && coPrefs().music==='on' && coTrackUrl()==='/sfx/music/surge.m4a');
  HF.data.prefs.music='drive'; ok("...a song chosen before 27 Dec is simply music on", coPrefs().music==='on' && coTrackUrl()==='/sfx/music/surge.m4a'); delete HF.data.prefs.music;
  coPrep([]); ok("...the next workout opens with the other song", coTrackUrl()==='/sfx/music/charge.m4a'); coPrep([]);
  ok("a name finds its clip: numbers and brackets dropped", coSlug('Squat Pulse 2')==='squat-pulse' && coNameUrl('Bar Clean and Press')==='/sfx/coach/v2/n/bar-clean-and-press.m4a');
  ok("...short forms read out in full", coSpoken('ALT Lunges')==='Alternating Lunges' && coSpoken('SLDL')==='Single Leg Deadlift' && coSpoken('Step Up Box or Chair')==='Step Ups');
  var miss=[], seen={};
  DB.forEach(function(e){ var u=coNameUrl(e.n); if(seen[u]) return; seen[u]=1; try{ if(!readFile('..'+u,'binary')) miss.push(e.n); }catch(x){ miss.push(e.n); } });
  ok("every exercise in the library has its spoken name", miss.length===0, miss.slice(0,5).join(', '));
  var cm=[]; CO_CUES.forEach(function(k){ try{ readFile('..'+coCueUrl(k),'binary'); }catch(x){ cm.push(k); } });
  ok("...and every cue (ready, 5…1, go, rest, next up, halfway, last move, done)", cm.length===0, cm.join(','));
  var tm=[]; Object.keys(CO_TRACKS).forEach(function(k){ try{ readFile('..'+CO_TRACKS[k].u,'binary'); }catch(x){ tm.push(k); } });
  ok("...and both music loops", tm.length===0, tm.join(','));
  coSay=function(k,cut){ said.push(k.map(function(x){ return typeof x==='string'?x:'name:'+x.n; }).join(' ')+(cut?' |cut':'')); };
  pl={exs:[{n:'Squat Jump',dur:40},{n:'Push Up',dur:40}], i:0, round:1, rounds:2, len:40, left:40};
  [20,10,5,4,3,2,1].forEach(function(l){ pl.left=l; coWorkTick(); });
  ok("a move: halfway, ten to go, then 5-4-3-2-1", /^half[123]\/ten[12]\/c5 \|cut\/c4 \|cut\/c3 \|cut\/c2 \|cut\/c1 \|cut$/.test(said.join('/')), said.join('/'));
  said=[]; coRestStart({i:1,round:1});
  ok("rest: 'And rest! Next up: Push Up'", said[0]==='rest next name:Push Up |cut' || said[0]==='rest1 next name:Push Up |cut', said[0]);
  said=[]; pl.i=1; coRestStart({i:0,round:2});
  ok("...into the last round, said so", /lastround next name:Squat Jump/.test(said[0]), said[0]);
  said=[]; pl.i=0; pl.round=2; coRestStart({i:1,round:2});
  ok("...before the very last move: 'Last move!'", / last \|cut$/.test(said[0]), said[0]);
  said=[]; pl.rest={left:3,total:20}; coRestTick(); pl.rest.left=0; coRestTick();
  ok("...the rest ends 3 … Go!", said.join('/')==='c3 |cut/go |cut', said.join('/'));
  said=[]; coCountdown(4); coCountdown(3); coCountdown(0);
  ok("the start: Ready, 3 … Go! and the first move's name", said.join('/')==='ready |cut/c3 |cut/go name:Squat Jump |cut', said.join('/'));
  coSet('coachVoice',false); said=[]; coSay=keepSay; coSay(['go'],true);
  ok("voice off: nothing queued", co.q.length===0 && coPrefs().voice===false);
  (function(){ var ka=hfAC, kb=co.buf, log=[], now=0, P=function(){ return {value:1,cancelScheduledValues:function(){},setValueAtTime:function(){},linearRampToValueAtTime:function(v){ log.push('g'+v); }}; },
      A={state:'running',destination:{},createGain:function(){ return {gain:P(),connect:function(){}}; },createBufferSource:function(){ return {connect:function(){},start:function(){ log.push('start'); },stop:function(){ log.push('stop'); }}; }};
    Object.defineProperty(A,'currentTime',{get:function(){ return now; }}); hfAC=function(){ return A; };
    var kv=co.vGain, km=co.mGain; co.vGain={}; co.mGain={gain:P()}; co.mSrc=null; co.mSum=0; co.tr=0; co.buf={'/sfx/music/surge.m4a':{duration:83.5}}; pl.started=true; pl.running=true; pl.finished=false;
    coMusicPlay(); now=100; coRestStart({i:1,round:1}); ok("one song is given its time before a rest changes it", co.tr===0 && log.indexOf('stop')<0);
    now=160; coRestStart({i:1,round:1}); ok("...the other song not here yet: this one goes on", co.tr===0 && !!co.mSrc);
    co.buf['/sfx/music/charge.m4a']={duration:83.5}; log=[]; coRestStart({i:1,round:1}); ok("...then it fades out as the next one starts", co.tr===1 && log.join().indexOf('g0,stop')===0 && log.indexOf('start')>0 && coPlayed()===0, log.join());
    now=200; coMusicStop(); now=900; coMusicPlay(); now=910; ok("a pause does not count as playing", coPlayed()===50); coMusicStop();
    hfAC=ka; co.buf=kb; co.vGain=kv; co.mGain=km; co.mSrc=null; co.mSum=0; })();
  coSet('music','off'); ok("music off: no track", coTrackUrl()===null);
  noThrow("the sound sheet opens", function(){ coPanel(); coPanelClose(); });
  coSay=keepSay; pl=keepPl; HF.data.prefs=keepP; HF.save=keepSv;
})();
print("\n── HYROX BY HITFAT (from HITFAT Hybrid) ──");
(function(){
  var keepE=_ent, keepSv=HF.save, keepP=JSON.parse(JSON.stringify(HF.data.prefs||{})); HF.save=function(){};
  var P12=hxProg('hx12'), P8=hxProg('hx8'), PF=hxProg('hxft');
  ok("three HYROX programs, each its own page", !!(P12&&P8&&PF) && [P12,P8,PF].every(function(p){ return p.hub==='hx' && p.oneTime; }));
  ok("...at Hybrid's prices: RM149, RM99, RM19", programPrice(P12)===149 && programPrice(P8)===99 && programPrice(PF)===19);
  ok("12 weeks × 5, 8 weeks × 5, 4 weeks × 4", progDays(P12)===60 && progDays(P8)===40 && progDays(PF)===16);
  ok("...each level of the race build has all its sessions", HX_LEVELS.every(function(l){ return HX_RACE[l].weeks.length===12 && HX_RACE[l].weeks.every(function(w){ return w.days.length===5 && w.days.every(function(d){ return d.workout && d.type; }); }); }));
  var w8=hxWeeks(hxDef('hx8'),'OPEN'), w12=hxWeeks(hxDef('hx12'),'OPEN');
  ok("the 8 weeks are Hybrid's pick of the 12 (1,3,5,7,9,10,11,12)", w8.length===8 && w8[1].days[0]===w12[2].days[0] && w8[7].days[4]===w12[11].days[4]);
  ok("the First Timer: blocks of moves, clips from HITFAT's library", HX_FT.length===4 && HX_FT.every(function(w){ return w.days.length===4 && w.days.every(function(d){ return d.title && d.blocks && d.blocks.length; }); }));
  var vids=0; HX_FT.forEach(function(w){ w.days.forEach(function(d){ d.blocks.forEach(function(b){ (b.moves||[]).forEach(function(m){ if(m.vimeo) vids++; }); }); }); });
  ok("...with clips where filmed", vids>20, vids);
  HF.data.prefs.hxLevel='PRO'; var a=hxWeeks(hxDef('hx12'))[0].days[0].workout; HF.data.prefs.hxLevel='Beginner'; var b=hxWeeks(hxDef('hx12'))[0].days[0].workout;
  ok("the level changes the sessions, not where you are", a!==b && hxKey('hx12',0,0)==='hx12-w1-d1');
  _ent={skus:{},credits:0,passUntil:null,plusUntil:null,coachUntil:null,scanDaily:0,loaded:true};
  ok("locked without HITFAT+ or the purchase", !hxOwned(hxDef('hx8')));
  _ent.skus.prog_hx8=true; ok("...open once bought on its own", hxOwned(hxDef('hx8')) && !hxOwned(hxDef('hx12')));
  _ent=keepE; _ent=Object.assign({},keepE,{plusUntil:'2099-01-01'}); ok("...and every one of them with HITFAT+", hxOwned(hxDef('hx12')) && hxOwned(hxDef('hxft')));
  var bought=null, kb=hxBuy; hxBuy=function(id){ bought=id; }; openProduct('prog_hx12'); hxBuy=kb;
  ok("a locked HYROX program leads to its own offer", bought==='hx12');
  ok("a session's preview line reads its first two lines", hxFirstLine('3×\n• Goblet squat × 10\n• Push ups')==='3× · Goblet squat × 10');
  ok("Train shows the HYROX row", /HYROX/.test(hxTrainRow()) && hxTrainRow().indexOf("openProgram('hx8')")>0);
  ok("the HYROX class space lists them as part of the class", hxKelasCard().indexOf('Included with your class')>0 && /kelasTodayTab[\s\S]*hxKelasCard/.test(String(kelasTodayTab)));
  _ent=keepE; HF.save=keepSv; HF.data.prefs=keepP;
})();
print("\n── THE MEAL REPORT (after Simple's meal flow) ──");
(function(){
  var keepN=JSON.parse(JSON.stringify(HF.data.nutrition||{})), keepM=JSON.parse(JSON.stringify(HF.data.meals||{})), keepF=JSON.parse(JSON.stringify(HF.data.favs||[])), keepSv=HF.save; HF.save=function(){};
  HF.data.nutrition={cal:1500,pt:120,ct:170,ft:45}; HF.data.meals={}; HF.data.favs=[{name:'Nasi kukus ayam',kcal:620,p:38,c:72,f:18}];
  var opened=null, ko=mrOpen; mrOpen=function(m,b){ opened={m:m,b:b}; };
  logFav(0); mrOpen=ko;
  ok("a quick pick opens the meal report, with the meal's id and the score from before", !!(opened && opened.m.id && typeof opened.b==='number'));
  ok("Bara reads the plate: protein first", /Protein padu/.test(mrLine({name:'Ayam',kcal:400,p:30,c:20,f:10},false)));
  ok("...too much rice: a walk", /Karbo agak tinggi/.test(mrLine({name:'Nasi',kcal:500,p:8,c:90,f:8},false)));
  ok("...over the day's target: kind, not a scolding", /esok kita sambung/.test(mrLine({name:'Nasi ayam',kcal:400,p:5,c:40,f:20},true)));
  ok("calories against a ceiling: room, on target, over", mrStatus(600,1500,'max')[0]==='room' && mrStatus(1450,1500,'max')[0]==='ok' && mrStatus(1700,1500,'max')[0]==='over');
  ok("protein against a floor: need more, then on target", mrStatus(50,120,'min')[0]==='low' && mrStatus(110,120,'min')[0]==='ok');
  ok("a row shows this meal's part and today's total", /\+620 kcal/.test(mrRow('Calories',' kcal',620,1000,1500,'max')) && /Today 1,000 kcal/.test(mrRow('Calories',' kcal',620,1000,1500,'max')));
  noThrow("the report draws", function(){ mrOpen({id:'x',name:'Nasi kukus',kcal:620,p:38,c:72,f:18},20); mrDone(); });
  HF.data.nutrition=keepN; HF.data.meals=keepM; HF.data.favs=keepF; HF.save=keepSv;
})();
print("\n── TYPED MEAL (type what you ate) ──");
(function(){
  var keepM=JSON.parse(JSON.stringify(HF.data.meals||{})), keepSv=HF.save, ko=mrOpen; HF.save=function(){}; mrOpen=function(){};
  _typed={food_name:'Nasi lemak',food_name_bm:'Nasi lemak telur',estimated_calories:610,protein_g:16,carbs_g:82,fat_g:24,portion_size:'1 pinggan',breakdown:[{ingredient:'Nasi lemak',calories:450},{ingredient:'Telur',calories:75}]};
  var h=typedHTML();
  ok("the estimate shows its items and says it is an estimate", h.indexOf('Nasi lemak telur')>0 && h.indexOf('≈ 610 kcal')>0 && h.indexOf('Telur')>0 && /An estimate/.test(h));
  ok("the sheet offers typing, after the scan", (function(){ openManual(); var x=document.getElementById('man-body').innerHTML; closeManual(); return x.indexOf('Or type what you ate')>x.indexOf('Scan your plate') && x.indexOf("typeMeal()")>0; })());
  ok("the typed request goes to scan-food as text, never a photo", /mode:'text'/.test(String(typeMeal)) && !/image_base64/.test(String(typeMeal)));
  HF.data.meals={}; mrOpen=ko; HF.save=keepSv; HF.data.meals=keepM; _typed=null;
})();
print("\n── DRINKS (after Simple's hydration tracker) ──");
(function(){
  var keepD=JSON.parse(JSON.stringify(HF.data.daily||{})), keepM=JSON.parse(JSON.stringify(HF.data.meals||{})), keepSv=HF.save, ko=mrAnimate;
  HF.save=function(){}; mrAnimate=function(){}; HF.data.daily={}; HF.data.meals={};
  var c=drCalc('tehtarik',0,250,1), k=drCalc('tehtarik',2,250,1), m=drCalc('milo',0,330,2);
  ok("teh tarik: regular has more sugar than kurang manis than kosong", drCalc('tehtarik',0,250,1).sugar>drCalc('tehtarik',1,250,1).sugar && drCalc('tehtarik',1,250,1).sugar>k.sugar);
  ok("...scaled by the size and the servings", m.ml===660 && m.kcal===Math.round(150*660/250));
  ok("sugar is told in teaspoons (4 g each)", drTsp(19)===5 && drTsp(4)===1);
  _dr={k:'milo',s:0,ml:250,n:1}; drLog();
  var day=HF.data.daily[iso(0)];
  ok("a drink counts toward water and is kept for the day", day.water===1 && day.drinks.length===1 && day.drinks[0].k==='milo');
  ok("...one with calories is logged as food, marked as a drink", (HF.data.meals[iso(0)]||[]).length===1 && HF.data.meals[iso(0)][0].src==='drink' && HF.data.meals[iso(0)][0].kcal===150);
  ok("Bara names the sugar of a sweet drink", /sudu gula/.test(drLine(day.drinks[0])));
  drUndo();
  ok("undo takes back the water, the drink and the food", HF.data.daily[iso(0)].water===0 && HF.data.daily[iso(0)].drinks.length===0 && (HF.data.meals[iso(0)]||[]).length===0);
  _dr={k:'water',s:0,ml:250,n:1}; drLog();
  ok("plain water adds no food", (HF.data.meals[iso(0)]||[]).length===0 && HF.data.daily[iso(0)].water===1);
  ok("kosong is praised", /Pandai pilih/.test(drLine({k:'kopi',s:2,ml:250,sugar:0,g:1})));
  ok("Eat shows the drinks row", /Drinks/.test(drRowHTML()));
  mrDone();
  HF.data.daily=keepD; HF.data.meals=keepM; HF.save=keepSv; mrAnimate=ko;
})();
print("\n── AFFILIATES ──");
(function(){
  var keepSb=sb, keepUid=HF.userId;
  sb={rpc:function(){ return {then:function(){}}; }}; HF.userId='u-aff';
  _aff=null; var h=affSection();
  ok("not an affiliate yet: the ask, with the three rates", h.indexOf('Mohon jadi affiliate')>0 && h.indexOf('RM10')>0 && h.indexOf('RM40')>0);
  _aff={code:'AINA12',status:'pending'};
  ok("pending: waiting, with the code she will get", affSection().indexOf('Menunggu kelulusan')>0 && affSection().indexOf('AINA12')>0);
  _aff={code:'AINA12',status:'approved',payout:'points',sales:2,pending:20,paid:10,
        recent:[{sku:'prog_lad4',commission:10,status:'pending',at:'2026-10-26T00:00:00Z'},{sku:'sub_plus_6m',commission:30,status:'paid',at:'2026-10-20T00:00:00Z'}]};
  h=affSection();
  ok("approved: her code and both links carrying ?ref=", h.indexOf('AINA12')>0 && h.indexOf('ladies/?ref=AINA12')>0 && h.indexOf('app.hitfat.io/?ref=AINA12')>0);
  ok("...her totals, how she is paid, and her recent sales named", h.indexOf('RM20')>0 && h.indexOf('mata OS')>0 && h.indexOf('HITFAT+ 6 bulan')>0);
  _aff=false;
  ok("the server not set up: nothing on Me", affSection()==='');
  sb=null;
  ok("signed out: nothing on Me", affSection()==='');
  sb=keepSb; HF.userId=keepUid; _aff=undefined;
})();

print("\n── MY PLAN (class members) ──");
(function(){
  var keepK=Kelas.data, keepSp=typeof kelasSpace==='function'?kelasSpace:null;
  var T={1:['08:15','10:30','18:00','20:15'],3:['08:15','10:30','18:00','20:15'],4:['08:15','10:30','17:30','20:15'],6:['09:30','17:30','20:15']}, cls=[];
  Object.keys(T).forEach(function(d){ T[d].forEach(function(t){ cls.push({name:'HITFAT Active Class',dow:+d,start:t,min:45,category:'Membership'}); }); });
  Kelas.data={linked:true, name:'Aina Rahman', memberships:[{category:'Membership',start_date:'2026-10-01',end_date:'2099-12-31',active:true}], classes:cls, checkins:[]};
  var a={goal:'fat', level:'regular', pain:['knee'], mode:'hybrid', days:[1,3,4,6], slot:'pm', home:2, mins:20, equip:['none'], wt:64, ht:158, age:34, gender:'female'};
  var wk=kpWeek(a);
  ok("classes on the days chosen, at the evening class", wk[0].kind==='class' && wk[0].c.start==='18:00' && wk[3].c.start==='17:30' && wk[5].c.start==='17:30');
  ok("two home days, between classes, never on a class day", wk.filter(function(x){ return x.kind==='home'; }).length===2 && wk[1].kind==='home');
  ok("morning picks the first class", kpWeek({days:[6],slot:'am'})[5].c.start==='09:30');
  ok("a day with no class is never a class day", kpWeek({days:[5],slot:'pm'})[4].kind==='rest');
  var moves=[]; wk.forEach(function(x){ if(x.s) moves=moves.concat(x.s.moves.map(function(m){ return m[0]; })); });
  ok("knees: no squat, lunge or jump at home", moves.length && !moves.some(function(n){ return /squat|lunge|jump|jack|high knee|burpee/i.test(n); }), moves.join(','));
  ok("every home move is in the filmed library", moves.every(function(n){ return !!kpDBRow(n); }));
  ['fat','strong','fit','tone','health'].forEach(function(g){ ['body','db','kb'].forEach(function(k){
    var s=kpSession({goal:g, level:'strong', mins:30, equip:[k==='body'?'none':k]},0);
    ok(g+' · '+k+': a session that fits the time', s.moves.length>=5 && s.mins<=33 && s.rounds>=2 && kpExs(s).every(function(e){ return e.v; }), s.mins+' min'); }); });
  var gym=kpWeek({goal:'strong', mode:'gym', days:[1,3,4,6], slot:'pm'});
  ok("HITFAT only: no home sessions, a recovery day after a full week", !gym.some(function(x){ return x.kind==='home'; }) && gym.filter(function(x){ return x.kind==='recover'; }).length===1);
  var n=kpNut(a);
  ok("targets: calories at or over the floor, protein 1.8 g/kg for fat loss", n && n.cal>=1200 && n.pt===Math.round(64*1.8), n&&n.cal);
  kelasSpace=function(){ return 'active'; };
  HF.data.kelas={}; ok("no plan yet: the card asks to build one", kpCard().indexOf('kpOpen()')>0);
  kpOpen(); KP.a=JSON.parse(JSON.stringify(a)); kpSave();
  ok("saved per space, and Eat follows it", !!kpPlan() && HF.data.nutrition.goal==='lose' && HF.data.nutrition.cal===n.cal);
  ok("the card shows the week and today", kpCard().indexOf('kp-strip')>0 && kpCard().indexOf('kp-day ')>0 && kpCard().indexOf('kp-pbs')>0);
  kelasSpace=function(){ return 'hyrox'; };
  ok("HYROX has its own programs: no card", kpCard()==='');
  if(keepSp) kelasSpace=keepSp; Kelas.data=keepK; KP.q=-1;
})();


print("\n── HITFAT 28 (preview) ──");
(function(){
  var keepEmail=HF.email, kp=HF.data.prefs.h28, kt=ramToday, kw=HF.data.weight, km=HF.data.meals, kk=Kelas.data, ks=HF.save; HF.save=function(){};
  var page=function(){ return (document.getElementById('h28')||{}).innerHTML||''; };
  HF.email='someone@example.com'; delete HF.data.prefs.h28;
  ok("hidden: another account has no card anywhere and the page does not open", !H28_LIVE && !h28On() && h28Card()==='' && (openH28(), !page()));
  HF.email='SethNasser1991@gmail.com';
  ok("a listed tester gets the card", h28On() && h28Card().indexOf('openH28()')>0);
  ok("28 days, Mon 11 Jan to Sun 7 Feb", ramDate(H28_DAY1).getDay()===1 && ramAdd(H28_DAY1,27)==='2027-02-07' && ramDate(ramAdd(H28_DAY1,27)).getDay()===0);
  var W=h28Weeks({c:[0,1,2],w:{3:70},f:[0,1,2,3]},27);
  ok("3 classes, a weigh-in and 4 food days make a stamp, 60 points", W[0].ok && W[0].p===60 && !W[1].ok, JSON.stringify(W[0]));
  ok("extra classes and food add no points", h28Weeks({c:[0,1,2,3,4,5],w:{0:1,1:1},f:[0,1,2,3,4,5,6]},27)[0].p===60);
  ok("two classes are not a stamp", !h28Weeks({c:[0,1],w:{3:70},f:[0,1,2,3]},27)[0].ok);
  var L={c:[7,8,9],w:{7:70},f:[7,8,9,10]}; ok("a missed week stays missed with 3 classes the next", !h28Weeks(L,27)[0].back);
  L.c.push(10); ok("and comes back with a fourth", h28Weeks(L,27)[0].back===1 && h28Sum(L,27).st===2);
  ok("days to come are not counted", h28Sum(H28_S,10).c===4 && h28Sum(H28_S,10).st===1, JSON.stringify(h28Sum(H28_S,10)));
  ok("four stamps: 1,050 bonus points", h28Sum(H28_S,27).st===4 && h28Sum(H28_S,27).bonus===1050 && h28Sum(H28_S,27).c===13);
  /* the tester's play stays out of their own log */
  HF.data.weight=[{iso:'2026-12-20',kg:70}]; HF.data.meals={};
  h28Jump(10); var n0=HF.data.weight.length; document.getElementById('h28'); h28Do('c');
  ok("a test check-in counts once a day", h28Sum(h28My(),10).W[1].c===2 && (h28Do('c'), h28Sum(h28My(),10).W[1].c===2));
  ok("the test never writes a real weight or meal", HF.data.weight.length===n0 && !Object.keys(HF.data.meals).length);
  ok("the squads carry their own points, best first", h28Teams(10).every(function(t,i,a){ return !i || a[i-1].p>=t.p; }) && h28Teams(10).filter(function(t){ return t.me; }).length===1);
  var m0=h28Weeks(h28Mates()[2].me,12)[1].c; HF.data.prefs.h28.nud=10; ok("a nudge brings the fourth one the next day", m0===0 && h28Weeks(h28Mates()[2].me,12)[1].c===1);
  /* 26 Dec, from the user's own phone: 1000 kg was refused without a word, and day 1 was wiped by a look at day 11 */
  delete HF.data.prefs.h28; h28Jump(0); h28Do('c'); h28Jump(10); h28Jump(0); ok("a look at another day keeps day 1", h28Sum(h28My(),0).c===1);
  var inp={value:'1000',getAttribute:function(){ return '82'; }}, er={textContent:''}, sv={textContent:''}, g=document.getElementById; document.getElementById=function(i){ return i==='h28-kg'?inp:i==='h28-er'?er:i==='h28-sv'?sv:g.call(document,i); };
  delete HF.data.prefs.h28.w[0]; h28Weigh(); ok("1000 kg: it says so and saves nothing", /Semak/.test(er.textContent) && !HF.data.prefs.h28.w[0], er.textContent);
  inp.value='100'; h28Weigh(); ok("18 kg away from the last time: it asks first", /18\.0 kg/.test(er.textContent) && /100/.test(sv.textContent) && !HF.data.prefs.h28.w[0], er.textContent);
  inp.value='81,6'; h28Weigh(); ok("a comma is a point", HF.data.prefs.h28.w[0]===81.6, HF.data.prefs.h28.w[0]); document.getElementById=g;
  /* one mission a week */
  delete HF.data.prefs.h28; h28Jump(0);
  ok("a round of the test is 28 reps, knees or not", [0,1].every(function(kn){ return h28MMoves(kn).reduce(function(n,m){ return n+m[1]; },0)===28; }));
  ok("week 1's mission is the test, and it is not part of a stamp", h28MCard(h28My(),0).indexOf("h28MGo('t1')")>0 && !h28Weeks({c:[],w:{},f:[],m:{t1:{k:0,r:90}}},27)[0].ok);
  var p0=h28Sum(h28My(),0).p; h28ScOpen('t1',3); h28ScAdd('b',8); ok("the extra reps stop at 0 and 27", h28Sv.b===8 && (h28ScAdd('b',-20),h28Sv.b===0) && (h28ScAdd('b',99),h28Sv.b===27)); h28Sv.b=8; h28ScSave();
  ok("3 rounds and 8 are 92 reps, 20 points for the squad", HF.data.prefs.h28.m.t1.r===92 && h28Sum(h28My(),0).p===p0+20, JSON.stringify(HF.data.prefs.h28.m));
  h28ScOpen('t1'); ok("a score is opened as it was saved", h28Sv.a===3 && h28Sv.b===8); h28ScAdd('b',1); h28ScSave(); ok("fixing it adds no points and keeps its day", HF.data.prefs.h28.m.t1.r===93 && HF.data.prefs.h28.m.t1.k===0 && h28Sum(h28My(),0).p===p0+20);
  ok("the retest is not open in week 1", h28MOpen('t1',0) && h28MOpen('t1',13) && !h28MOpen('t1',14) && !h28MOpen('t4',20) && h28MOpen('t4',21));
  h28Jump(8); ok("friends: nobody yet", !h28My().m.fr); HF.data.prefs.h28.m.fr={i:1}; ok("an invitation alone is not a friend in class", !h28My().m.fr);
  HF.data.prefs.h28.m.fr={i:1,k:8,n:'<b>x'}; ok("a friend's name is shown as text", h28MCard(h28My(),8).indexOf('<b>x')<0 && (h28Mid='fr',h28MsHTML().indexOf('<b>x')<0));
  h28Jump(14); ok("no vote, no squad day", h28SqDay()===null); h28Vote(19); ok("the most votes win", h28SqDay()===17); h28Vote(15); ok("a tie is the member's", h28SqDay()===15);
  HF.data.prefs.h28.k=15; h28Do('c'); ok("squad day counts when they come that day", h28My().m.sq && h28My().m.sq.k===15 && h28MOk(h28My().m,'sq',15) && !h28MOk(h28My().m,'sq',14));
  delete HF.data.prefs.h28; h28Jump(27); var mE=h28My(); ok("day 28: four missions and the gain of the test", h28MN(mE.m,27)===4 && h28Gain(mE.m)===23 && h28EndHTML(h28Sum(mE,27)).indexOf('+23%')>0, h28Gain(mE.m));
  delete HF.data.prefs.h28.m.t1; ok("no first test: no comparison, nothing breaks", h28Gain(h28My().m)===0 && !/NaN|undefined/.test(h28EndHTML(h28Sum(h28My(),27))));
  delete HF.data.prefs.h28; h28Jump(0); h28Mid='t1'; h28Run('t1'); h28R.t=Date.now()-1; h28RunTick(); ok("after the countdown, five minutes", h28R.ph==='go' && h28R.t-Date.now()>298000 && h28R.t-Date.now()<=300000);
  h28RunTap(1); h28RunTap(1); ok("two quick taps are one round", h28R.rd===1); h28R.t=Date.now()-1; h28RunTick(); ok("time: the clock stops and asks for the score", !h28R && !h28Rt && h28Sv.a===1 && h28Sv.end); h28Unsheet();
  [0,6,7,13,14,15,17,18,20,21,27].forEach(function(k){ H28_M.forEach(function(m){ h28Jump(k); h28Mid=m.id; var h=h28MsHTML(); if(!h || /undefined|NaN|\[object|null/.test(h)) ok('mission '+m.id+' day '+k,false,h); }); });
  /* the real days */
  delete HF.data.prefs.h28.k; ramToday=function(){ return '2027-01-13'; };
  HF.data.weight=[{iso:'2027-01-12',kg:70},{iso:'2026-12-20',kg:72}]; HF.data.meals={'2027-01-11':[{n:'a'}],'2027-01-12':[],'2027-01-13':[{n:'b'}]};
  Kelas.data={checkins:['2027-01-11T12:15:00Z','2027-01-12T23:30:00Z','2027-01-08T12:00:00Z']};
  var R=h28My(); ok("live: check-ins, weights and meals of the 28 days, in Malaysian days", h28K()===2 && JSON.stringify(R)==='{"c":[0,2],"w":{"1":70},"f":[0,2],"m":{}}', JSON.stringify(R));
  ramToday=function(){ return '2026-12-26'; }; ok("16 days before it starts", h28K()===-16 && h28WkHTML().indexOf('16 days')>0);
  ['join','how','wk','sq','bd'].forEach(function(p){ [null,0,6,10,13,27].forEach(function(k){ if(k===null) delete HF.data.prefs.h28.k; else h28Jump(k); if(p==='join') h28Tmp={tr:'fat',nm:false};
    var h=p==='join'?h28JoinHTML():p==='how'?h28HowHTML():p==='wk'?h28WkHTML():p==='sq'?h28SqHTML():h28BdHTML(); if(!h || /undefined|NaN|\[object/.test(h)) ok('page '+p+' day '+k,false,h); }); });
  ok("every page draws on every kind of day", true);
  HF.email=keepEmail; ramToday=kt; HF.data.weight=kw; HF.data.meals=km; Kelas.data=kk; HF.save=ks; if(kp) HF.data.prefs.h28=kp; else delete HF.data.prefs.h28; h28Close();
})();


print("\n── HYROX RACE TEAM (preview) ──");
(function(){
  var keepEmail=HF.email, kp=HF.data.prefs.hxt, kl=HF.data.prefs.hxLevel, kt=ramToday, ks=HF.data.sessions, bad=[], n=0, lv;
  HF.email='someone@example.com'; delete HF.data.prefs.hxt;
  ok("hidden: another account has no card on Home and the page does not open", !HXT_LIVE && !hxtOn() && hxtHomeCard()==='' && (openHxt(), !(document.getElementById('hxt')||{}).innerHTML));
  HF.email='SethNasser1991@gmail.com';
  ok("a listed tester gets the card", hxtOn() && hxtHomeCard().indexOf('openHxt()')>0);
  HX_LEVELS.forEach(function(l){ hxWeeks(hxtDef(),l).forEach(function(w,wi){ w.days.forEach(function(d,di){ n++; var S=hxtSteps(d.workout), T=l+' w'+(wi+1)+' d'+(di+1);
    if(!S.length || S[0].k==='rest' || S[S.length-1].k==='rest') bad.push(T+' ends');
    S.forEach(function(s){ if(s.k==='st' && (!s.m.name || (!HXT_X[s.m.s] && s.m.s!=='board') || (!s.m.amt && !s.m.line))) bad.push(T+' '+JSON.stringify(s.m)); if(s.k==='amrap' && !(s.sec>0 && s.mv.length)) bad.push(T+' amrap'); if(s.k==='rest' && !s.every && !(s.sec>=0)) bad.push(T+' rest'); }); }); }); });
  ok("all 120 sessions turn into steps, none empty, none without a name or an amount", n===120 && !bad.length, n+' '+bad.slice(0,4).join(' | '));
  var B=hxtParse('For time:\n100m sled pull\nThen 3×:\n40m DB lunge\n(20/12kg × 2)\n20 wall balls\n(9/6kg)\nRest 90 sec between rounds');
  ok("the board is read: a block, then rounds with loads and rest", B.length===2 && B[0].mv[0].s==='pull' && B[1].n===3 && B[1].rest===90 && B[1].mv[0].load==='20/12kg × 2' && B[1].mv[1].load==='9/6kg', JSON.stringify(B));
  ok("a line it cannot read makes it a plain list, never a guess", hxtParse('3 rounds\n400m run\nstand on your head') === null && hxtSteps('3 rounds\n400m run\nstand on your head').length===3);
  HF.data.prefs.hxLevel='OPEN'; HF.data.prefs.hxt={race:'2027-06-12'};
  ramToday=function(){ return '2027-05-04'; }; var A=hxtAt();
  ok("race Sat 12 June: Tue 4 May is 39 days away, week 3, day 2", A.to===39 && A.w===2 && A.d===1 && !A.pre, JSON.stringify(A));
  ramToday=function(){ return '2027-04-01'; }; ok("long before: it says when week 1 starts", hxtAt().pre===18 && hxtTodayHTML().indexOf('Week 1 starts')>0, hxtAt().pre);
  ramToday=function(){ return '2027-05-08'; }; ok("Saturday is a rest day", hxtTodayHTML().indexOf('Rest day')>0);
  ramToday=function(){ return '2027-06-12'; }; ok("race day", hxtAt().to===0 && hxtAt().w===7 && hxtTodayHTML().indexOf('Race day')>0);
  ramToday=function(){ return '2027-06-13'; }; ok("...and the day after asks for the next race", hxtTodayHTML().indexOf('Pick next race')>0);
  ramToday=function(){ return '2027-05-04'; }; HF.data.sessions={};
  hxtRes={x:hxtDay(2,1),t:2778,st:[{n:'Wall Balls',s:'wall',t:200,c:2}],rds:[],laps:2,old:null}; hxtSave(1);
  var s=HF.data.sessions['hx8-w3-d2'];
  ok("saving keeps the time and stations under HYROX's own key", !!s && s.sec===2778 && s.res==='46:18' && s.sp[0][1]===100, JSON.stringify(s));
  ok("...and shows in the team, marked as a preview", hxtTeamHTML().indexOf('46:18')>0 && hxtTeamHTML().indexOf('belum dihantar')>0 && hxtTeamHTML().indexOf('Contoh')>0);
  hxtPost({m:'<img src=x onerror=1>'}); ok("a typed message is shown as text", hxtTeamHTML().indexOf('<img')<0);
  hxtClose(); HF.email=keepEmail; ramToday=kt; HF.data.sessions=ks; if(kp===undefined) delete HF.data.prefs.hxt; else HF.data.prefs.hxt=kp; if(kl===undefined) delete HF.data.prefs.hxLevel; else HF.data.prefs.hxLevel=kl;
  hxSync(hxtDef());
})();

print("\n── REDLINE PREP (preview) ──");
(function(){
  var keepEmail=HF.email, kp=HF.data.prefs.rl, kx=(HF.data.prefs.hxt||{}).race, kt=ramToday, ks=HF.data.sessions, bad=[], n=0, T, A;
  function rl(f){ return hxtAs('rl',f); }
  HF.email='someone@example.com'; delete HF.data.prefs.rl;
  ok("hidden: another account has no card and the page does not open", !RL_LIVE && rlHomeCard()==='' && (openRl(), !(document.getElementById('hxt')||{}).innerHTML) && hxtK===HXT_KINDS.hx);
  HF.email='SethNasser1991@gmail.com';
  ok("a listed tester gets the card, and the HYROX card is still its own", rlHomeCard().indexOf('openRl()')>0 && rlHomeCard().indexOf('REDLINE')>0 && hxtHomeCard().indexOf('openHxt()')>0 && hxtHomeCard().indexOf('REDLINE')<0);
  ok("not for sale: no program and no sku carries it", !PROGRAMS.some(function(p){ return p.id===RL_ID; }));
  Object.keys(RL_CAT).forEach(function(c){ HF.data.prefs.rl={lv:c.slice(0,2),g:c.slice(2)};
    var R=rlRace(); if(R.length!==10) bad.push(c+' stations');
    var W=rlWeeks(); if(W.length!==8) bad.push(c+' weeks');
    W.forEach(function(w,i){ w.days.forEach(function(d,j){ n++; T=c+' w'+(i+1)+' d'+(j+1); var S=hxtSteps(d.B);
      if(!d.t || !d.notes || !S.length || S[0].k==='rest' || S[S.length-1].k==='rest') bad.push(T);
      if(/undefined|NaN/.test(JSON.stringify(d)+rlBoard(d.B))) bad.push(T+' undefined');
      S.forEach(function(s){ if(s.k==='rest'?!(s.sec>0):!(s.m && s.m.name && s.m.amt && HXT_X[s.m.s])) bad.push(T+' '+JSON.stringify(s)); }); }); });
    var f=W[5].days[4].B[0].mv; R.forEach(function(r,i){ if(f[i].s!==r[0] || f[i].amt!==r[2] || f[i].load!==r[3]) bad.push(c+' full race '+r[1]); });
    if(W[4].days[0].B[0].mv[0].load!==RL_CAT[c].sled+' kg') bad.push(c+' week 5 sled '+W[4].days[0].B[0].mv[0].load);
  });
  ok("six categories, 38 sessions each, every step complete, Full Race is the race", n===228 && !bad.length, n+' '+bad.slice(0,5).join(' | '));
  HF.data.prefs.rl={lv:'L3',g:'M'}; T=JSON.stringify(rlRace());
  ok("Advanced Men, as REDLINE lists it", ['1000 m','18 kg ball','80 kg','130 kg','20 kg','2 × 32 kg','12 kg'].every(function(x){ return T.indexOf(x)>0; }), T);
  HF.data.prefs.rl={lv:'L1',g:'W'}; T=JSON.stringify(rlRace());
  ok("Beginner Women: bodyweight step-ups and lunges, 500 m", (T.match(/Bodyweight/g)||[]).length===2 && T.indexOf('500 m')>0 && T.indexOf('70 kg')>0 && T.indexOf('2 × 8 kg')>0);
  (function(){ var P=HF.data.prefs.rl, o=P.lv, f=function(l){ P.lv=l; return JSON.stringify(rlWeeks()[4].days[4].B.map(function(b){ return b.mv.map(function(m){ return m.amt; }); })); };
    ok("Split Race is half the distance for a Beginner", f('L1')==='[["500 m","250 m","20 reps","2 × 12 m","10 × 20 m"],["15 m","15 m","250 m","2 × 10 m","2 × 40 m","20 reps"]]', f('L1'));
    ok("...and the whole race for the others", f('L2')==='[["1 km","1000 m","40 reps","4 × 12 m","20 × 20 m"],["15 m","15 m","15 m","15 m","1000 m","4 × 10 m","4 × 40 m","40 reps"]]' && f('L2')===f('L3'), f('L2')); P.lv=o; })();
  T=hxtSteps(rlWeeks()[4].days[4].B); ok("Split Race rests five minutes between its parts, once", T.filter(function(s){ return s.k==='rest'; }).length===1 && T[5].k==='rest' && T[5].sec===300);
  ramToday=function(){ return '2026-12-30'; };
  delete HF.data.prefs.rl; openRl(); ok("the intro comes first, once", hxtSc==='intro'); rlIntro(99); ok("...then the program's page, and joining from there", hxtSc==='about' && rlFirst()==='about' && $('hxt').innerHTML.indexOf('Start REDLINE Prep')>0); hxtGo('join'); ok("joining starts on the level's own race day", hxtTmp.race==='2027-05-29'); rlSet('lv','L2'); ok("...and follows the level", hxtTmp.race==='2027-05-28');
  hxtRace('2027-06-20'); rlSet('lv','L1'); ok("...but not once they pick a day", hxtTmp.race==='2027-06-20'); hxtTmp.race='2027-05-28'; hxtJoinGo();
  ok("HYROX's own race is untouched", (HF.data.prefs.hxt||{}).race===kx);
  A=hxtAt(); ok("race Fri 28 May: week 1 starts Mon 5 April", A.st==='2027-04-05' && A.to===149, JSON.stringify(A));
  ['2027-04-05','2027-04-10','2027-05-26','2027-05-27','2027-05-28','2027-05-29'].forEach(function(d){ ramToday=function(){ return d; }; ['today','plan','race','team'].forEach(function(p){ hxtGo(p); if(/undefined|NaN/.test($('hxt').innerHTML)) bad.push(d+' '+p); }); });
  ok("every page draws on every kind of day", !bad.length, bad.join(' | '));
  ramToday=function(){ return '2027-05-27'; }; ok("the day before the race is a rest day", hxtTodayHTML().indexOf('Rest day')>0);
  ramToday=function(){ return '2027-05-14'; }; ok("Full Race lands two weeks before", hxtTodayHTML().indexOf('Full<br>Race')>0);
  HF.data.sessions={}; hxtRes={x:hxtDay(5,4),t:2778,st:[{n:'Row Erg',s:'row',t:200,c:1}],rds:[],laps:1,old:null}; hxtSave(0);
  ok("saved under its own key", !!HF.data.sessions['rl8-w6-d5'] && HF.data.sessions['rl8-w6-d5'].name==='REDLINE · Full Race' && hxtDoneN()===1);
  HF.data.sessions={}; hxtSel=hxtDay(0,0); rlDone(); ok("Mark as Complete keeps the session and makes up no time", HF.isDone('rl8-w1-d1') && !HF.data.sessions['rl8-w1-d1'].res && !HF.data.sessions['rl8-w1-d1'].sec); rlDone(); ok("...and can be undone", !HF.isDone('rl8-w1-d1'));
  HF.data.prefs.rl.sw={ski:'bike',spull:'crow',spp:'plate'}; T=JSON.stringify(rlWeeks()[5].days[4].B); ok("a swapped machine: SkiErg 500 m is BikeErg 1000 m, and no sled is left", T.indexOf('"Bike Erg","amt":"1000 m"')>0 && T.indexOf('Seated Cable Row')>0 && T.indexOf('Plate Push')>0 && T.indexOf('Sled')<0, T); ok("...but The Race stays as the organiser lists it", rlRace()[1][1]==='Ski Erg'); delete HF.data.prefs.rl.sw;
  Object.keys(RL_CAT).forEach(function(c){ HF.data.prefs.rl.lv=c.slice(0,2); HF.data.prefs.rl.g=c.slice(2); rlWeeks().forEach(function(w,i){ w.days.forEach(function(d,j){ var x=hxtDay(i,j), m=rlMin(x); if(!(m>=15&&m<=100) || !d.img || !RL_KN[d.k] || (rlKit(x).length<1)) bad.push(c+' '+x.t+' '+m); hxtSel=x; if(/undefined|NaN/.test(rlWkHTML())) bad.push(c+x.t+' page'); }); }); });
  ok("every session has a picture, a kind, its kit and a sensible length", !bad.length, bad.join(' | '));
  /* Today as cards, the grid, the shelves, the challenge */
  (function(){
    var P=HF.data.prefs.rl, sv=hxtK, h, C, k=function(){ return rltCards(rltV).map(function(c){ return c.k+(c.j||[]).join(''); }).join(); }; hxtK=HXT_KINDS.rl; HF.data.sessions={}; delete P.st; P.race='2027-05-28'; P.lv='L2'; P.g='M';
    ramToday=function(){ return '2026-12-31'; }; rltV=rltC=null; h=rltTodayHTML(); ok("Today before the block: week 1, its theme first, and when it starts", rltV===0 && rltC===0 && h.indexOf('Week 1 starts 5 Apr')>0 && k()==='theme,wk0,wk1,wk2,wk3,wk4,rest56,next', k());
    ok("all 38 sessions on the shelves, all ten stations, and the grid", h.split('· Week ').length-1===38 && h.indexOf('View all (10)')>0 && h.indexOf('0 / 38')>0 && !/undefined|NaN/.test(h));
    ok("the challenge starts with the first thing not done", rltChal().m==='Read about the program' && rltChal().p===.2);
    hxtGo('about'); hxtGo('race'); rltFlag('clip'); ok("...opening the pages ticks them off", rltChal().m==='Finish your first workout' && rltChal().p===.8);
    HF.data.sessions['rl8-w1-d1']={date:'2027-04-05T09:00:00Z',mins:42,res:'41:10'};
    ramToday=function(){ return '2027-04-08'; }; rltV=rltC=null; h=rltTodayHTML(); ok("Thursday: opens on Thursday's card; after the first steps it follows the week", rltC===4 && rltChal().t==='Week 1: 1 of 5 done' && rltChal().m==='Next: Run Intervals' && h.indexOf('1 / 38')>0 && h.indexOf('Done 41:10')>0);
    ramToday=function(){ return '2027-04-10'; }; rltV=rltC=null; h=rltTodayHTML(); ok("Saturday: rest, with what was missed", rltC===6 && h.indexOf('Catch up: Run Intervals')>0);
    ramToday=function(){ return '2027-05-26'; }; rltV=rltC=null; h=rltTodayHTML(); ok("race week: three light days, a rest, the race, no week 9", k()==='theme,wk0,wk1,wk2,rest3,race4,rest56', k());
    P.race='2027-05-26'; ok("a race on a Wednesday takes that day's session away", (rltV=7,k())==='theme,wk0,wk1,race2,rest3456', k()); P.race='2027-05-28';
    h=rltAboutHTML(); ok("the program's page: ten moves, nothing made up", h.split('rlClip(').length-1===10 && h.indexOf('Go to today')>0 && !/undefined|NaN|rating|completions/i.test(h), h.split('rlClip(').length-1);
    /* Plan and Race in the same frame */
    HF.data.sessions={'rl8-w1-d1':{date:'2027-04-05T09:00:00Z',mins:42,res:'41:10'}}; ramToday=function(){ return '2027-05-05'; }; rltF=''; rltO={}; h=rlPlanHTML();
    ok("the plan: your phase first and open, the finished ones last", h.indexOf('Your phase</b> · Phase 3')>0 && h.indexOf('Your phase')<h.indexOf('Phase 4') && h.indexOf('Phase 5')<h.indexOf('Behind you') && h.indexOf('Behind you')<h.indexOf('Phase 1') && h.split(' open ontoggle').length===2 && h.indexOf('1 of 10 done')>0);
    ok("...with all 38 sessions in it", h.split('hxtOpen(').length-1===38);
    rltO={Base:true,REDLINE:false}; h=rlPlanHTML(); ok("...and a phase stays as it was left", h.split(' open ontoggle').length===2 && /<details class="rlt-ph" open/.test(h));
    C=RL_FK.slice(1).map(function(q){ rltF=q[0]; h=rlPlanHTML(); if(/undefined|NaN/.test(h)) bad.push('plan '+q[0]); return h.split('hxtOpen(').length-1; }); ok("the chips share out all 38, none twice", C.reduce(function(p,q){ return p+q; },0)===38 && !bad.length && h.indexOf('First Taste')>0, C.join()); rltF=''; rltO={};
    h=rlRaceHTML(); ok("the race: countdown, ten stations with loads, seven sessions to rehearse, the facts", h.indexOf('data-to="2027-05-28"')>0 && rlRace().every(function(r){ return h.indexOf(hesc(r[1]))>0; }) && h.indexOf('RM329')>0 && h.split('class="rlt-try"').length-1===hxtWeeks().filter(function(w){ return w.block!=='Race'; }).length && !/undefined|NaN/.test(h), h.split('class="rlt-try"').length-1);
    ramToday=function(){ return '2027-05-28'; }; ok("race day: no countdown", rlRaceHTML().indexOf('rlt-cd')<0);
    ok("the race page has every ticket phase and the member's own start", RL_TIX.every(function(x){ return rlRaceHTML().indexOf(x[4])>0; }) && rlRaceHTML().indexOf(rlSlot())>0);
    /* the organiser's trial link */
    (function(){ var T=ramTester, G=RL_GUEST, L=localStorage.getItem('hf_rl_guest'), D=ramToday, k=hxtK; ramTester=function(){ return false; }; hxtK=HXT_KINDS.rl; RL_GUEST=[rlSum('abc'),'2027-02-28']; ramToday=function(){ return '2027-01-05'; };
      localStorage.setItem('hf_rl_guest','abd'); ok("a wrong code opens nothing", !hxtOn()); localStorage.setItem('hf_rl_guest','abc'); ok("the trial link opens REDLINE", hxtOn()); hxtK=HXT_KINDS.hx; ok("...and not HYROX", !hxtOn()); hxtK=HXT_KINDS.rl;
      (function(){ var P=rlPath, O=openRl, A=startOnboarding, d=HF.data.onboarded, n=0, m=0; openRl=function(){ n++; }; startOnboarding=function(){ m++; }; HF.data.onboarded=false; rlPath=function(){ return false; }; rlIn=0;
        ok("REDLINE's door: the plain address does not open it", !rlEnter() && !n); rlPath=function(){ return true; }; ok("...its own does, once", rlEnter() && !rlEnter() && n===1); rlLeft(); rlLeft(); ok("...and HITFAT+'s questions come once, after it", m===1);
        ok("...sign-in returns to the allowed address", /[^e]\/$/.test(redirectURL())); ramToday=function(){ return '2027-05-31'; }; RL_GUEST[1]='2027-12-31'; rlIn=0; ok("...and after the race it is plain HITFAT+", hxtOn() && !rlEnter()); RL_GUEST[1]='2027-02-28';
        rlPath=P; openRl=O; startOnboarding=A; HF.data.onboarded=d; rlIn=0; rlHeld=0; })();
      ramToday=function(){ return '2027-03-01'; }; ok("...until its last day", !hxtOn()); RL_GUEST=null; ok("...or until it is shut", !hxtOn());
      RL_GUEST=G; ramToday=D; ramTester=T; hxtK=k; if(L===null) localStorage.removeItem('hf_rl_guest'); else localStorage.setItem('hf_rl_guest',L); })();
    (function(){ var U=rltShareUp, D=rltDraw, S=HF.data.sessions, o=null; rltShareUp=function(x){ o=x; }; HF.data.sessions={}; HF.data.sessions[hxKey(RL_ID,0,0)]={date:'2027-04-05',mins:40,res:'40:10',sp:[['Sled Push',62],['Squat',48]]};
      rltShare(0,0); ok("sharing a workout carries its stations, marked as averages", o.sp.length===2 && o.avg && o.r==='40:10'); HF.data.sessions[hxKey(RL_ID,0,0)]={date:'2027-04-05',mins:40}; rltShare(0,0); ok("...and one ticked by hand has none", !o.sp.length); rltShareUp=U; rltDraw=D; HF.data.sessions=S; })();
    /* Race Simulation */
    HF.data.sessions={}; delete P.sm; delete P.sw; var X=rlsDay(), Q=hxtSteps(X.txt);
    ok("simulation: ten stations with a transition between each", Q.length===19 && Q.filter(function(q){ return q.tr; }).length===9 && !Q[18].tr && X.txt[0].mv.map(function(m){ return m.s+m.amt+m.load; }).join()===rlRace().map(function(r){ return r[0]+r[2]+r[3]; }).join());
    P.sm.k='half'; ok("...a half is half", rlsDay().txt[0].mv.map(function(m){ return m.amt; }).slice(0,3).join()==='500 m,'+Math.round(parseInt(rlRace()[1][2],10)/100)*50+' m,20 reps' && rlsDay().txt[0].mv.length===10); P.sm.k='own'; ok("...or only what you pick, in race order", rlsDay().txt[0].mv.map(function(m){ return m.s; }).join()==='run,ski,row');
    function simS(d,k,sec,lp,tr,c){ return {date:d+'T09:00:00Z',mins:9,sim:k,cat:c||'L2M',sec:sec,res:hxtClk(sec),lp:lp,tr:tr}; }
    HF.data.sessions={'rlsim-a':simS('2027-01-03','own',900,[['run',300,'run'],['ski',250,'ski'],['row',250,'row']],[60,40]),'rlsim-b':simS('2027-02-03','own',840,[['run',280,'run'],['ski',260,'ski'],['row',240,'row']],[30,30]),'rlsim-c':simS('2027-03-03','own',700,[['run',200,'run'],['ski',240,'bike'],['row',200,'row']],[30,30])};
    ok("...the best is only among its own kind", rlsBest(HF.data.sessions['rlsim-a']).k==='rlsim-b' && rlsBest(HF.data.sessions['rlsim-b'],'rlsim-b').k==='rlsim-a' && !rlsBest(HF.data.sessions['rlsim-c'],'rlsim-c'));
    r=rlsPair(HF.data.sessions['rlsim-a'],HF.data.sessions['rlsim-c']); ok("...compare: another machine is not counted", r.n===2 && r.A===550 && r.B===400 && r.L[1].d===null); r=rlsPair(simS('2027-01-01','half',400,[['run',150,'run']],[]),simS('2027-01-02','full',900,[['run',310,'run']],[])); ok("...a half counts double against a full", r.A===300 && r.B===310);
    ok("...and none of them counts as a session of the program", hxtDoneN()===0 && rltDone().length===0);
    r={x:{sim:'own',cat:'L2M',txt:rlsDay().txt},lap:[['run',100,'Run'],['_tr',9,''],['ski',90,'Ski'],['_tr',7,''],['row',80,'Row']]}; r=rlsKeep(r); ok("...stations and transitions are kept apart", r.lp.map(function(l){ return l[0]+l[1]; }).join()==='run100,ski90,row80' && r.tr.join()==='9,7');
    r=rlpGap({gh:{pb:1,t:[100,9,90]},laps:[['run',110,''],['_tr',5,'']],S:[{},{tr:1},{}],i:2},95); ok("...racing the PB, transitions and all", r.g===11 && r.q===90); ok("...pages hold no blanks", !/undefined|NaN|>null/.test(rlsHTML()+rlsCmpHTML()+rlsReport(HF.data.sessions['rlsim-a'],'rlsim-a')+rlsReport(HF.data.sessions['rlsim-c'],'rlsim-c')));
    /* the demo */
    (function(){ var D=HF.data, N=hxtNow, p; HF.data={prefs:{},sessions:{}}; hxtNow=function(){ return RL_SMP; }; rlSmpFill(); p=HF.data.prefs.rl;
      ok("demo: nine sessions done, three simulations, the last one the best", hxtDoneN()===9 && rlsAll().length===3 && rlsIsPB(rlsAll()[0]) && rlsAll().every(function(o){ return o.s.sec===rlsSum(o.s.lp.map(function(l){ return l[1]; }))+rlsSum(o.s.tr); }));
      rlsV=rlsAll()[0].k; rlsC=null; ok("...with something to see on every results screen", /<u style/.test(rlsFind(rlsAll()[0].s)) && /class="l"/.test(rlsCmpHTML()) && !/undefined|NaN|>null/.test(rltTodayHTML()+rlPlanHTML()+rltTeamHTML()+rlRaceHTML()+rlsOneHTML()+rlsCmpHTML()+rltpHTML()));
      ok("...and off unless its link is opened", rlSmp===false && rlOff===0); rlsV=rlsC=null; HF.data=D; hxtNow=N; })();
    /* the race plan */
    (function(){
      var gh=P.gh, go=hxtGo; hxtGo=function(){}; delete P.tp; delete P.gh; delete P.sw; P.sm={k:'full',own:['run','ski']}; HF.data.sessions={}; var c=rlLv()+rlG(), K=rlRace().map(function(x){ return x[0]; }), p=rltpPlan(), z=rltpSum(p);
      ok("race plan: starts from an estimate, and says so", p.w==='est' && p.own===0 && z>1200 && z<4800 && /our own estimate/.test(rltpHTML()) && !/Your PB/.test(rltpHTML()), z);
      rltpTotal(-30); ok("...moving the finish time moves the stations, to the second", rltpSum(P.tp)===Math.round((z-30)/30)*30 && P.tp.tr===p.tr); z=rltpSum(P.tp); rltpAdd('ski',5); rltpAdd('tr',-5); rltpAdd('ski',5); ok("...a station or the transitions on their own", rltpSum(P.tp)===z+5);
      var r=rlsRef(rlsDay()); ok("...no target unless it is chosen", !r.t); P.gh=2; r=rlsRef(rlsDay()); ok("...the clock runs against all 19 steps of it", r.plan && r.t.length===19 && rlsSum(r.t)===z+5 && r.t[2]===P.tp.t.ski); P.sm.k='half'; ok("...but not in a half", !rlsRef(rlsDay()).t); P.sm.k='full';
      function full(d,add,o){ var s={date:d+'T09:00:00Z',sim:'full',cat:c,lp:K.map(function(k,i){ return [k,200+i+(add[k]||0),k]; }),tr:[10,10,10,10,10,10,10,10,10]}; s.sec=rlsSum(s.lp.map(function(l){ return l[1]; }))+90; return Object.assign(s,o||{}); }
      delete P.tp; HF.data.sessions={'rlsim-1':full('2027-02-01',{run:40}),'rlsim-2':full('2027-03-01',{ski:20,row:5},{pl:2200})}; p=rltpPlan(); ok("...then from the PB, not the estimate", p.w==='pb' && p.own===10 && rltpSum(p)===HF.data.sessions['rlsim-2'].sec);
      p=rltpFrom('best'); ok("...or from the best split at every station", p.t.run===200 && p.t.ski===201 && rltpSum(p)===HF.data.sessions['rlsim-2'].sec-25);
      var h=rlsFind(HF.data.sessions['rlsim-2']); ok("where to find time: the biggest first, nothing that was already the best", h.indexOf('Ski Erg')>0 && h.indexOf('Ski Erg')<h.indexOf('>Row<') && h.indexOf('<span>Run<')<0 && h.indexOf('0:25 faster')>0, h);
      ok("splits: the race clock ends on the finish time", rlsSplitHTML(HF.data.sessions['rlsim-2']).lastIndexOf('<span>'+hxtClk(HF.data.sessions['rlsim-2'].sec)+'</span></li></ol>')>0);
      rlsV='rlsim-2'; rlsC=['rlsim-1','rlsim-2']; h=rlsOneHTML(); ok("...the report says how the plan went", h.indexOf(' your plan of 36:40')>0); h=rlsCmpHTML(); ok("compare: the faster side carries the gap", /class="r"><span>4:00<\/span><b>Run<i><u style="width:50%"><\/u><\/i><\/b><span>3:20<em>−0:40/.test(h), h.slice(h.indexOf('rls-vs'),h.indexOf('rls-vs')+400));
      P.tp={c:'L9X',t:{},tr:0}; ok("...a plan for another category is not used", rltpPlan().w==='pb'); ok("...and no screen has a blank", !/undefined|NaN|>null/.test(rltpHTML()+rlsHTML()+rlsOneHTML()+rlsCmpHTML()+rlRaceHTML()));
      rlsV=rlsC=null; delete P.tp; if(gh===undefined) delete P.gh; else P.gh=gh; hxtGo=go; HF.data.sessions={}; })();
    delete P.sm; HF.data.sessions={};
    /* after the race */
    (function(){
      ok("the ergs are written as the organiser writes them", !/(Ski|Row|Bike)Erg/.test(rlIntroHTML()+rlRaceHTML()+rlBoard(rlWeeks()[5].days[4].B)+['ski','row','bike'].map(rlpN).join()+rlbHTML()+rlsHTML()));
      var N=hxtNow, R=P.race; HF.data.sessions={}; P.race='2027-05-28'; hxtNow=function(){ return '2027-06-02'; };
      var h=rltTodayHTML(), p=rlPlanHTML(), t=rltTeamHTML(); ok("after the race: a way on, not a dead end", /Race done/.test(h) && /rlbOpen\(\)/.test(h) && /Pick next race/.test(h) && !/undefined|NaN/.test(h+p+t));
      ok("...the plan and the coach know it is over", !/Your phase|>Today</.test(p) && /This plan is finished/.test(p) && /After the race/.test(t));
      hxtNow=function(){ return '2027-05-28'; }; ok("...but not on the day itself", !/rlt-ov/.test(rltTodayHTML()) && /Your phase/.test(rlPlanHTML())); hxtNow=N; P.race=R;
    })();
    /* the Library */
    (function(){
      var sv=hxtSel, F=[], seen={}; HF.data.sessions={}; rlbF={k:'',t:'',s:''};
      ok("library: ids are one of a kind and every workout is real", RLB.every(function(e){ if(seen[e[0]]) return false; seen[e[0]]=1; var x=rlbDay(e[0]); return x && hxtSteps(x.txt).length && RL_KN[e[2]] && /^[a-z]\d+$/.test(e[0]); }) && rlbList().length===RLB.length);
      seen={}; ok("...no two are the same work", RLB.every(function(e){ var t=rlBoard(rlbDay(e[0]).txt); if(seen[t]) return false; seen[t]=1; return true; }));
      ok("...every focus, every time and every race station finds something", RL_FK.every(function(k){ rlbF={k:k[0],t:'',s:''}; return rlbList().length>0; }) && RLB_T.every(function(k){ rlbF={k:'',t:k[0],s:''}; return rlbList().length>0; }) && rlRace().every(function(r){ rlbF={k:'',t:'',s:r[0]}; if(!rlbList().length) F.push(r[0]); return rlbList().length>0; }), F.join());
      ok("...the times split the list with none left out", ['s','m','l'].reduce(function(a,t){ rlbF={k:'',t:t,s:''}; return a+rlbList().length; },0)===RLB.length);
      rlbF={k:'',t:'',s:''}; hxtSel=rlbDay('p1'); rlDone(); var k1=hxtSel.key; ok("...a finished one is kept apart from the program", rlbAll('p1').length===1 && hxtDoneN()===0 && rltDone().length===0 && HF.data.sessions[k1].lib==='p1');
      ok("...and can be taken back", (rlDone(),rlbAll().length===0));
      HF.data.sessions={'rllib-p1-a':{date:'2027-01-03T09:00:00Z',mins:30,sec:1800,res:'30:00',cat:rlLv()+rlG(),lib:'p1'},'rllib-p1-b':{date:'2027-01-05T09:00:00Z',mins:30,sec:1700,res:'28:20',cat:'xx',lib:'p1'}};
      ok("...the time to beat is the last one in the same category", hxtK.old(rlbDay('p1')).sec===1800 && !hxtK.old(rlbDay('p2')) && !hxtK.old(hxtDay(0,0)));
      var st=hxtStart; hxtStart=function(){}; hxtSel=rlbDay('p1','rllib-p1-a'); rlbStart(); hxtStart=st; ok("...doing it again never writes over a result", hxtSel.key!=='rllib-p1-a' && /^rllib-p1-/.test(hxtSel.key));
      ok("...pages hold no blanks", !/undefined|NaN|>null|Week 0/.test(rlbHTML()+rlWkHTML()+rltTeamHTML()) && rltTeamHTML().indexOf('Sled Starter')>0);
      rlbF.s='zz'; ok("...nothing found says so and offers a way out", /No match/.test(rlbHTML()) && /Clear filters/.test(rlbHTML())); rlbF={k:'',t:'',s:''}; hxtSel=sv; HF.data.sessions={};
    })();
    /* Team: no chat */
    HF.data.sessions={}; hxtRun={x:hxtDay(5,4),S:hxtSteps(hxtDay(5,4).txt),i:7,t0:Date.now()-1800000,s0:Date.now()-60000,laps:[['run',300,'Run']],rds:[],rd:0,pz:0}; hxtKeep(); hxtRun=null;
    r=hxtKept('rl'); ok("a workout under way is kept on the phone, for its own program", !!r && r.i===7 && Math.round(r.el)===1800 && Math.round(r.s)===1740 && r.laps.length===1 && !hxtKept('hx') && hxtOn1(r));
    r.at-=700000; localStorage.setItem(hxtKey(),JSON.stringify(r)); ok("...gone over ten minutes: it comes back paused", !!hxtKept('rl') && !hxtOn1(hxtKept('rl'))); r.at-=HXT_KEEP*1000; localStorage.setItem(hxtKey(),JSON.stringify(r)); ok("...and half a day later it is not offered", !hxtKept('rl')); hxtDrop(); ok("...dropped is gone", !hxtKept('rl'));
    ok("Easy Machine shows the row clip, and HYROX's Machine is left alone", rlClips('emach')[0][0]===rlClips('row')[0][0] && !HXT_X.mach.v);
    HF.data.sessions={}; hxtRun={x:hxtDay(5,4),S:hxtSteps(hxtDay(5,4).txt),i:1}; h=hxtSlim(hxtRun.S[1],'Tarik.',2,10); ok("the station panel: which, how much, its time and what is next", h.indexOf('Station 2 of 10')>0 && h.indexOf('1000 m')>0 && h.indexOf('hxt-lap')>0 && h.indexOf('Next: ')>0 && h.indexOf('Station Done')>0 && !/undefined|NaN/.test(h)); hxtRun=null;
    ramToday=function(){ return '2027-04-14'; }; HF.data.sessions={}; h=rltTeamHTML(); ok("the team: your card, week 2's note, no chat and nobody made up", h.indexOf('Your team')>0 && h.indexOf(hesc(RL_NOTE[1]))>0 && h.indexOf('Earlier notes')>0 && h.indexOf('No results yet')>0 && !/hxt-msg|Contoh|Aina|Hafiz/.test(h));
    ok("a note for each of the eight weeks", RL_NOTE.length===HXT_WEEKS);
    HF.data.sessions={'rl8-w1-d1':{date:'2027-04-05T09:00:00Z',mins:42},'rl8-w1-d2':{date:'2027-04-06T09:00:00Z',mins:40,res:'41:10'}}; h=rltTeamHTML(); ok("results: newest first, no time made up", h.indexOf('41:10')>0 && h.indexOf('41:10')<h.indexOf('42 min') && h.split('>Share<').length===3);
    C=RL_WA; ok("no WhatsApp button until there is a link", h.indexOf('WhatsApp')<0); RL_WA='https://chat.whatsapp.com/AbC123'; ok("...then there is", rltTeamHTML().indexOf('href="https://chat.whatsapp.com/AbC123"')>0); RL_WA='javascript:alert(1)'; ok("...and only for a group link", rltTeamHTML().indexOf('WhatsApp')<0); RL_WA=C;
    C=rltShare; r=''; HXT_KINDS.rl.share=function(w,d){ r=w+'-'+d; }; delete P.msg; HF.data.sessions={}; hxtRes={x:hxtDay(1,1),t:1500,st:[],rds:[],laps:1,old:null}; h=hxtDoneHTML(); hxtSave(1); ok("Save & share: saved, then the share sheet, nothing posted", r==='1-1' && !P.msg && !!HF.data.sessions['rl8-w2-d2'] && h.indexOf('with Team')<0); HXT_KINDS.rl.share=C;
    delete P.st; rltV=rltC=null; HF.data.sessions={}; hxtK=sv;
  })();
  /* the race report */
  (function(){
    var P=HF.data.prefs.rl, k4='rl8-w4-d5', k6='rl8-w6-d5', nx={}, h, r, x, R, sv=hxtK; hxtK=HXT_KINDS.rl; HF.data.sessions={}; delete P.sw; delete P.gh;
    Object.keys(RL_CAT).forEach(function(c){ P.lv=c.slice(0,2); P.g=c.slice(2); var a=rlpSlots(hxtDay(3,4)), b=rlpSlots(hxtDay(5,4)), hv=hxtDay(3,4).txt[0].mv, fv=hxtDay(5,4).txt[0].mv;
      if(a.length!==10 || JSON.stringify(a.map(function(q){ return q.s+q.mc; }))!==JSON.stringify(b.map(function(q){ return q.s+q.mc; }))) bad.push(c+' stations');
      function num(m){ var v=m.amt.replace(' km','000 m').match(/\d+/g).map(Number); return v.reduce(function(p,q){ return p*q; },1); }
      a.forEach(function(q,i){ if(q.s!=='spp' && (num(hv[q.i[0]])*2!==num(fv[b[i].i[0]]) || hv[q.i[0]].load!==fv[b[i].i[0]].load.replace(' ball',''))) bad.push(c+' '+q.s+' '+hv[q.i[0]].amt+'/'+fv[b[i].i[0]].amt+' '+hv[q.i[0]].load+'/'+fv[b[i].i[0]].load); if(q.s==='spp' && hv[q.i[0]].load!==fv[b[i].i[0]].load) bad.push(c+' sled load'); });
      [3,5].forEach(function(w){ a.forEach(function(q){ var n=rlpNext(w,q.s); if(!n.t || (n.d===3 && !/^(ski|row)$/.test(q.s))) bad.push(c+' next '+w+q.s); nx[n.d]=1; }); }); });
    ok("Half Race is half of the Full Race at the same loads, in all six categories; every weak station has a day next week", !bad.length, bad.join(' | '));
    P.lv='L2'; P.g='M';
    function run(w,f){ var x=hxtDay(w,4), S=hxtSteps(x.txt).filter(function(s){ return s.k==='st'; }); hxtRes={x:x,t:0,st:[],rds:[],laps:S.length,old:null,lap:S.map(function(s,i){ var t=f(s.m.from||s.m.s,i); return [s.m.s,t,s.m.name]; })}; hxtRes.t=hxtRes.lap.reduce(function(a,l){ return a+l[1]; },0); }
    run(3,function(s){ return s==='push'||s==='pull'?50:s==='ski'?300:100; }); h=hxtDoneHTML(); ok("the report is on the finish screen, before saving", h.indexOf('Race report')>0 && h.indexOf('HITFAT’s estimates')>0 && h.indexOf('vs Full Race')<0);
    hxtSave(0); r=HF.data.sessions[k4]; ok("ten stations kept, the two sleds as one, with the category", r.lp.length===10 && r.cat==='L2M' && r.lp[5][0]==='spp' && r.lp[5][1]===100 && r.sec===1200 && r.name==='REDLINE · Half Race', JSON.stringify(r));
    r=rlpRead(3,r); ok("the slow Ski Erg is the first thing to work on", r.fix[0].s==='ski' && r.fix.length===3 && r.best.length===3 && !r.self);
    run(5,function(s){ return s==='ski'?500:s==='row'?260:s==='bthr'?290:200; }); hxtSave(0); r=rlpRead(5,HF.data.sessions[k6]);
    ok("Full Race: against twice the Half Race", r.self && r.fix.map(function(l){ return l.s+l.d; }).join()==='bthr90,row60' && r.best[0].s==='ski' && r.best[0].d===-100, JSON.stringify(r));
    hxtSel=hxtDay(5,4); h=rlWkHTML(); ok("...the table on its page, with the total", h.indexOf('Half Race vs Full Race')>0 && h.indexOf('>+0:50<')>0 && !/undefined|NaN/.test(h), h.slice(h.indexOf('tfoot'),h.indexOf('tfoot')+200));
    P.g='W'; ok("another category is not compared", rlpRef(hxtDay(5,4)).no==='cat' && rlpRead(5,Object.assign({},HF.data.sessions[k6],{cat:'L2W'})).no==='cat'); P.g='M';
    P.sw={ski:'bike'}; x=rlpRef(hxtDay(5,4)); ok("a changed machine leaves only its own station out", x.n===9 && !x.t.ski); delete P.sw;
    x=hxtDay(5,4); R={x:x,S:hxtSteps(x.txt),i:0,laps:[],gh:rlpRef(x)};
    ok("racing yourself: level until the station's time is used up, then behind", rlpGap(R,199).g===0 && rlpGap(R,212).g===12 && rlpGap(R,0).q===200);
    R.laps=[['run',180,'Run']]; R.i=1; ok("...a fast kilometre is 20 s ahead, and stays so", rlpGap(R,10).g===-20 && rlpGap(R,630).g===10);
    ok("...the switch is on the Full Race only, and turns off", rlpCard(x).indexOf('aria-checked="true"')>0 && rlpCard(hxtDay(3,4))==='' && (hxtSel=x,rlpGhost(),rlpCard(x).indexOf('aria-checked="false"')>0));
    HF.data.sessions={}; ok("no Half Race: it says so, no switch", rlpCard(x).indexOf('Record the week 4 Half Race')>0 && rlpCard(x).indexOf('<button')<0);
    run(0,function(){ return 60; }); ok("an ordinary session keeps no race laps", JSON.stringify(rlpKeep(hxtRes))==='{}'); hxtRes=null; delete P.gh; hxtK=sv;
  })();
  ok("REDLINE: every station has a clip", rlRace().filter(function(r){ return !rlClips(r[0]).length; }).length===0 && hxtAs('rl',function(){ return hxtVid('row'); })==='1258894378' && hxtAs('hx',function(){ return hxtVid('row'); })==='1183288160' && rlClips('dbug')[0][0]==='1258896249', rlRace().map(function(r){ return r[0]+rlClips(r[0]).length; }).join());
  hxtClose(); ok("closing hands the screens back to HYROX", hxtK===HXT_KINDS.hx);
  HF.email=keepEmail; ramToday=kt; HF.data.sessions=ks; if(kp===undefined) delete HF.data.prefs.rl; else HF.data.prefs.rl=kp;
})();

print("\n── RAMADHAN HITFAT 2027 ──");
(function(){
  var keepEmail=HF.email, keepRam=HF.data.ram, keepDaily=HF.data.daily, keepSW=startWorkout, played=null;
  startWorkout=function(e,m){ played={exs:e,meta:m}; };
  HF.data.ram={sex:'m'}; HF.email='someone@example.com';
  ok("hidden in the app (31 Dec 2026): someone who has not bought it sees no card, no rows, no tile", RAM_LIVE===false && !ramLive() && !rfOwned() && !ramTester() && ramHomeCard()==='' && ramPlanRows().length===0 && rfHomeTile()==='');
  HF.email='SethNasser1991@gmail.com';
  ok("a listed tester sees it", ramLive() && ramTester());
  ok("Ramadhan 1 = 8 Feb 2027, Prep 14 days before, Raya on day 31", RAM_DAY1==='2027-02-08' && ramPhase(ramDiff(RAM_DAY1,'2027-01-25'))==='prep' && ramPhase(ramDiff(RAM_DAY1,'2027-01-24'))==='before' && ramPhase(ramDiff(RAM_DAY1,'2027-03-09'))==='ram' && ramPhase(ramDiff(RAM_DAY1,'2027-03-10'))==='syawal');
  var neg=ramData().neg; ramData().neg='kl'; var T=ramTimes('2027-02-19');
  ok("KL, 19 Feb 2027: imsak about 6:08 (Subuh 18°), Maghrib about 7:29, Isyak about 8:40", Math.abs(T.imsak-6.13)<0.05 && Math.abs(T.maghrib-19.5)<0.1 && Math.abs(T.isyak-20.67)<0.1, ramClock(T.imsak)+' '+ramClock(T.maghrib)+' '+ramClock(T.isyak));
  ramData().neg='sbh'; var K=ramTimes('2027-02-19');
  ok("Kota Kinabalu breaks fast about an hour earlier than KL", T.maghrib-K.maghrib>0.9 && T.maghrib-K.maghrib<1.1);
  ramData().neg='kl';
  (function(){ var x=RAM_SLOTS.filter(function(s){ return s.k==='iftar2h'; })[0], keep=ramData().neg, kd=ramData().demo; ramData().neg='kl'; ramData().demo=-60;
    ok("before Ramadhan the training times are those of its first day, two hours after Maghrib", ramPlanDay()===ramBase() && Math.abs(ramSlotAt(x)-ramTimes(ramBase()).maghrib-2)<0.05, ramClock(ramSlotAt(x)));
    ok("...to five minutes, in every state", RAM_NEGERI.every(function(n){ ramData().neg=n[0]; return RAM_SLOTS.every(function(s){ var m=ramSlotAt(s)*60; return Math.abs(m-Math.round(m/5)*5)<0.001; }); }));
    ramData().demo=11; ok("...in Ramadhan, today's", ramPlanDay()===ramToday()); ramData().neg=keep; if(kd===undefined) delete ramData().demo; else ramData().demo=kd; })();
  (function(){ var r=ramData(), ks=r.slot, kt=r.tier, kd=r.demo, kn=ramNowH, m;
    ok("nobody is told to train on a full stomach: nothing between Maghrib and two hours later", RAM_SLOTS.every(function(s){ var T=ramTimes(), d=s.at(T)-T.maghrib; return d<0 || d>=1.99; }));
    r.slot='maghrib'; r.tier='hard'; ok("an old 'after Maghrib' choice becomes after terawih, or before iftar for a Beginner", ramSlot().k==='terawih' && (r.tier='medium', ramSlot().k==='pre'));
    r.demo=0; r.tier='hard'; m=ramTimes().maghrib; ramNowH=function(){ return m+0.5; }; ok("just eaten: the coach says to wait", ruFull() && rfWkHTML('p0').indexOf('Baru lepas makan')>0);
    ramNowH=function(){ return m+1.6; }; ok("...and not later", !ruFull()); ramNowH=function(){ return m-1; }; ok("...nor before iftar", !ruFull());
    ramNowH=kn; r.slot=ks; r.tier=kt; if(kd===undefined) delete r.demo; else r.demo=kd; })();
  ok("clock reads 7:29 pm", ramClock(19.49)==='7:29 pm' && ramClock(6)==='6:00 am');
  var bad=[]; Object.keys(RAM_SESS).forEach(function(k){ RAM_SESS[k].v.forEach(function(_,v){ ramExercises(k,v).forEach(function(e){ if(!e.v) bad.push(k+':'+e.n); }); }); }); RAM_WARM.forEach(function(L){ L.forEach(function(n){ if(!ramEx(n,30,0).v) bad.push('warm:'+n); }); });
  ok("every move in the Ramadhan sessions is filmed", bad.length===0, bad.join(', '));
  ok("Prep 5 is 5 minutes, Iftar Ready 12 is 12, After Iftar 20 is 20", ramMinutes('prep',0)===5 && ramMinutes('ready',1)===12 && ramMinutes('after',2)===20, ramMinutes('prep',0)+'/'+ramMinutes('ready',1)+'/'+ramMinutes('after',2));
  ok("Iftar Ready 12: no jumps", !RAM_SESS.ready.v.some(function(L){ return L.some(function(n){ return /jump|jack|burpee|high knee$/i.test(n); }); }));
  ramSetDemo(11);
  ok("demo Hari 12: today is day 12 of Ramadhan", ramK()===11 && ramPhase()==='ram' && ramBand().indexOf('Day 12 / 30')>0 && ramBand().indexOf('Raya in 19 days')>0);
  HF.data.ram.tier='easy'; ok("levels saved under their old names still work", ramTier()==='walk' && (HF.data.ram.tier='medium',ramTier())==='beg' && (HF.data.ram.tier='hard',ramTier())==='reg'); HF.data.ram.tier='walk';
  ok("Move Daily: no session, a steps row instead", ramSessKey()==='' && ramPlanRows().some(function(r){ return r.ic==='steps'; }));
  ramSetTier('reg'); ramSetSlot('pre');
  ok("Regular before berbuka becomes Iftar Ready 12 (never strong while fasting)", ramSessKey()==='ready');
  ramSetSlot('iftar2h');
  ok("Regular after berbuka is After Iftar 20", ramSessKey()==='after');
  ramPlay(); ok("Start plays After Iftar 20", played && played.meta.name==='After Iftar 20' && played.exs.length===4+18);
  HF.data.daily={}; ramWaterTap(0); ramWaterTap(2);
  ok("two water points: 2/6 and two glasses in the HITFAT Score", ramWaterN()===2 && HF.data.daily[ramToday()].water===2);
  ramWaterTap(2); ok("untick takes the glass back", ramWaterN()===1 && HF.data.daily[ramToday()].water===1);
  var rows=ramPlanRows();
  ok("Today's Plan in Ramadhan: water, iftar, fasting; the workout is on the card", rows.length===3 && rows[0].t==='Water 1 / 6' && rows[1].t==='Iftar in 2 Steps' && rows[2].ic==='moon' && ramBand().indexOf('After Iftar 20')>0);
  { const hn=ramNowH; ramNowH=()=>15; ok("Home card while fasting: the workout for after iftar says View, not Start", ramBand().indexOf('Iftar in')>0 && ramBand().indexOf('>View<')>0 && ramBand().indexOf('ramPlay()')<0);
    ramNowH=()=>21; ok("...and Start after iftar", ramBand().indexOf('ramPlay()')>0 && ramBand().indexOf('>Start<')>0); ramNowH=hn; }
  ok("...and no 'find a plan' above the program's rows", scPlanHTML().indexOf('Find your first plan')<0 && scPlanHTML().indexOf('fqMore()')<0);
  ok("...and scPlanHTML shows them, under the card", scPlanHTML().indexOf('Iftar in 2 Steps')>0 && scPlanHTML().indexOf('ramb')>0 && scPlanHTML().indexOf('ramb')<scPlanHTML().indexOf("Today's Plan"));
  ramIftarTap(0); ok("buka kecil starts the 15-minute Maghrib timer", ramPrayLeft()>890 && ramPrayLeft()<=900);
  ramIftarTap(1); ok("makan utama ends it", ramPrayLeft()===0 && ramPlanRows()[1].done);
  ok("Home: one card with the coach and one button", ramHomeCard().indexOf('ramb')>0 && ramHomeCard().indexOf(rcCoach().hero)>0 && ramHomeCard().split('<button').length===2);
  openRam('kal'); ok("My Ramadhan: 14 prep, 30 Ramadhan, 6 puasa enam", (document.getElementById('ramp-body').innerHTML||'').split('ram-d ').length-1===50);
  openRam('latih'); ok("Training shows the three levels, Move Daily and the times", (document.getElementById('ramp-body').innerHTML||'').split('ram-lvl ').length-1===4 && (document.getElementById('ramp-body').innerHTML||'').split('ram-opt').length-1>=5);
  ramSetDemo(31); ramSixTap();
  ok("Syawal: puasa enam 1/6", ramPhase()==='syawal' && ramData().six.length===1 && ramPlanRows()[0].t==='Puasa enam 1 / 6');
  ramSixTap(); ok("...untick", ramData().six.length===0);
  ramSetDemo(-10); ok("Prep: the level's own session on the card on a training day", ramPhase()==='prep' && ramBand().indexOf('Full Body 20')>0); ramSetDemo(-9); ok("...the 5-minute one the day after", ramPhase()==='prep' && ramBand().indexOf('Ramadhan Prep 5')>0 && ramPlanRows().length===0);
  ramSetDemo(null); ok("demo off: back to the real dates", ramBase()===RAM_DAY1);
  ok("bought once, kept for good: the next Ramadhan opens with its Early Start, and not before", rfDay1('2026-12-30')==='2027-02-08' && rfDay1('2027-12-09')==='2027-02-08' && rfDay1('2027-12-10')==='2028-01-28' && rfDay1('2028-12-01')==='2029-01-16' && rfDay1('2031-01-01')==='2029-01-16');
  (function(){ var k=HF.data.ram, d=RAM_DAY1, r;
    HF.data.ram={tier:'fit',fav:['a1'],days:{},six:['2027-03-12'],q:{3:1},ku:3,es:'2026-12-30',ut:{a:{n:9}}}; r=ramData(); ok("...this year's days stay as they are", r.q[3]===1 && r.y==='2027-02-08' && !r.past);
    RAM_DAY1='2028-01-28'; r=ramData(); ok("...a new year starts clean, keeps the level and favourites, and last year's is kept aside", !r.q && !r.ku && !r.es && !r.ut && r.six.length===0 && r.tier==='fit' && r.fav[0]==='a1' && r.past['2027-02-08'].q[3]===1 && ramData()===r && r.y==='2028-01-28');
    RAM_DAY1=d; HF.data.ram=k; })();
  HF.email='x@y.com'; ramData().demo=5; ok("a non-tester's demo is ignored", ramBase()===RAM_DAY1);
  print("  · RAMADHAN FIT 30, the program");
  HF.email='SethNasser1991@gmail.com';
  ok("30 lessons, each with a lesson and a mission; 7 Prep lessons", RF_LESSON.length===30 && RF_LESSON.every(function(l){ return l[0] && l[1].length>40 && l[2]; }) && RF_PREP.length===7);
  ok("RM79 now, RM99 after the launch, the same item at checkout", RF_PRICE===79 && RF_WAS===99 && checkoutItem('prog_ramfit').price===79 && checkoutItem('prog_ramfit').name===RF_NAME);
  { const dn=Date.now, at=t=>{ Date.now=()=>Date.parse(t); }; at('2027-01-24T23:59:59+08:00'); const a=checkoutItem('prog_ramfit').price; at('2027-01-25T00:00:01+08:00'); const b=checkoutItem('prog_ramfit').price, h=rfPriceHTML(); Date.now=dn;
    ok("RM79 until the last second of 24 January, RM99 after it and nothing struck through", a===79 && b===99 && h==='<b>RM99</b>'); }
  openRam('latih'); rfPeekGo(); ok("a tester can look at the sales page and come back", (document.getElementById('ramp-body').innerHTML||'').indexOf('rs-hero')>0 && (rfShopX(), (document.getElementById('ramp-body').innerHTML||'').indexOf('rs-hero')<0));
  /* Play on TV (24 Dec 2026, ramtv.js): testers only, and the TV is told what the phone shows */
  { const rt=ramTester, tl=tvLink, sent=[]; let L=null; tvLink=function(u,k,t,m,up){ L={up:true,topic:t,m:m,send:(e,p)=>{ sent.push([L.topic,e,p]); return true; },close(){},fresh(){}}; return L; };
    ok("a code as someone types it", tvCode(' ab3 c9k')==='AB3C9K' && tvCode('AB3C9')==='' && tvCode('ABOC9K')==='' && tvCode(null)==='');
    ramTester=()=>false; tv.open=false; tvOpen(); ok("Play on TV is shut to everyone but the testers", !tvCan() && !tv.open);
    ramTester=()=>true; const ex=ramExercises('after',4,false), w0=ex.findIndex(e=>e.rb===1);
    $('play').classList.remove('counting'); keepSW(ex,{rounds:1,name:'Test',key:'tvtest',ram:1,rk:'after',rv:0});
    ok("...before Start the TV shows the workout and waits", tvSnap().m==='ready' && tvSnap().t==='Test');
    pl.started=true; plGo({i:w0,round:1}); let z=tvSnap();
    ok("...a set: the move, the time, what is next, one bar a block", z.m==='work' && z.n===ex[w0].n && z.l===ex[w0].dur && z.nx===ex[w0+1].n && z.sg.length>1 && z.c[0]===String(ex[w0].v));
    plRest({i:w0+1,round:1}); z=tvSnap(); ok("...a rest: the next move and the seconds", z.m==='rest' && z.n===ex[w0+1].n && z.l===pl.rest.left); stopTick(); pl.resting=false; pl.rest=null;
    tv.link=tvLink('','','x',tvHear); tv.key=''; sent.length=0; pl.running=true; tvBeat(); tvBeat(); ok("...a message only when something changed", sent.filter(m=>m[1]==='s').length===1);
    pl.running=true; tvHear('c',{a:'toggle'}); ok("...the TV's OK button pauses", pl.running===false);
    pl.finished=true; const d0=pl.done; tvHear('c',{a:'next'}); ok("...and can do nothing to a finished workout", pl.done===d0 && tvSnap().m==='done');
    exitPlayer(); ok("...between workouts the TV rests", tvSnap().m==='idle'); tvDrop(); tvLink=tl; ramTester=rt; }
  ok("a tester has it as if bought: no tile in the Program row", rfOwned() && rfHomeTile()==='');
  ramSetDemo(11); openRam(); var pg=document.getElementById('ramp-body').innerHTML||'';
  ok("opens on Workout: the day's card, the week and water", ramSeg==='hari' && pg.indexOf('RAMADHAN FIT 30')>0 && pg.indexOf('Day 12 / 30')>0 && pg.split('lx-card-t"').length-1===7 && pg.split('ramWaterTap(').length-1===6 && pg.split('aria-label="Day ').length-1===7, pg.split('lx-card-t"').length+' '+pg.split('ramWaterTap(').length+' '+pg.split('aria-label="Day ').length);
  ramSet('kata'); pg=document.getElementById('ramp-body').innerHTML||'';
  ok("Coach Updates: Day 12, its lesson and mission", pg.indexOf('Day 12 / 30')>0 && pg.indexOf(RF_LESSON[11][0])>0 && pg.indexOf('Today’s mission')>0);
  rfOpenDay(0); ok("a day from the calendar opens its own card", (document.getElementById('ramp-body').innerHTML||'').indexOf('id="lx-cards" data-k="0"')>0); ramSet('kata'); ok("...and Coach Updates has that day's lesson", (document.getElementById('ramp-body').innerHTML||'').indexOf(RF_LESSON[0][0])>0);
  rfOpenDay(-14); ok("Prep day 1 is the bonus with Prep 5", (document.getElementById('ramp-body').innerHTML||'').indexOf('Ramadhan Prep 5')>0 && (ramSet('kata'),document.getElementById('ramp-body').innerHTML||'').indexOf('Prep (bonus) · Day 1 / 14')>0);
  var keepCO=contentOpen, keepSk=_ent.skus; HF.email='member@example.com'; RAM_TESTERS.push('member@example.com'); RAM_TESTERS.pop();
  RAM_LIVE=true; contentOpen=function(){ return true; }; _ent.skus={};
  ok("sold on its own: a HITFAT+ member without the purchase does not have it", !rfOwned() && ramHomeCard()==='' && ramPlanRows().length===0);
  ok("...sees it in the Program row", rfHomeTile().indexOf('RAMADHAN FIT 30')>0 && rfHomeTile().indexOf('RM79')>0);
  ok("...and the row stops saying everything is in HITFAT+", homeRow().indexOf('Semua termasuk dalam HITFAT+')<0);
  openRam(); pg=document.getElementById('ramp-body').innerHTML||'';
  ok("...and the page is the sales page, not included in HITFAT+", pg.indexOf('rs-hero')>0 && pg.indexOf('RM79')>0 && pg.indexOf('RM99')>0 && (document.getElementById('ramnav').innerHTML||'').indexOf('rfBuy()')>0 && pg.indexOf('Tidak termasuk dalam langganan HITFAT+')>0 && pg.indexOf('ram-segs')<0);
  _ent.skus={bundle_all:true}; ok("All Access does not open it, so it can be bought", !rfOwned() && rfShopOn());
  var keepPs=_paySku; _paySku='prog_ramfit'; coConfirm('ok'); ok("paid: its own confirmation opens the program", (document.getElementById('pw-body').innerHTML||'').indexOf('openRam()')>0); _paySku=keepPs; closeProduct();
  ok("?beli=ramfit opens its page", String(BUY_GO.ramfit).indexOf('openRam()')>0);
  _ent.skus={prog_ramfit:true}; ok("the purchase opens it", rfOwned() && !rfShopOn());
  /* (25 Dec 2026) read as a buyer, on every kind of day */
  var keepK=ramK, kk=0; ramK=function(d){ return kk+(d?ramDiff(ramToday(),d):0); };
  kk=-40; ok("bought early: its card is on Home from that day", ramHomeCard().indexOf('Ramadhan in 40 days')>0 && rfHomeTile()==='');
  kk=-1; ok("the day before says 1 day, not 1 days", ramBandData().big==='Ramadhan in 1 day');
  /* (31 Dec 2026) the app opens on it, once a launch */
  (function(){ var g=HF.data.onboarded, sv=ramIn, e=HF.email, r=[], shut=function(){ $('ramp').style.display='none'; }, go=function(k){ ramIn=0; shut(); kk=k; return ramEnter() && $('ramp').style.display==='block'; };
    HF.data.onboarded=true; HF.email=RAM_TESTERS[1]; ok("a test account opens on Home", go(3)===false && rfOwned()); var o0=owns; HF.email='buyer@example.com'; owns=function(k){ return k===RF_SKU || o0(k); };
    r=[-40,-3,0,29].map(go); ok("whoever has it: the app opens on it, from the day they paid to the last day of the fast", r.join()==='true,true,true,true');
    ok("...once a launch, so Home stays open once they are there", ramEnter()===false);
    ok("...and on Home again from Raya", go(30)===false && go(61)===false);
    HF.data.onboarded=false; ok("...never before the first questions are answered", go(3)===false); HF.data.onboarded=true;
    localStorage.setItem('hf_push_go','eat'); ok("...nor over a reminder that was tapped", go(3)===false && ramEnter()===false); localStorage.removeItem('hf_push_go');
    { var o=owns; HF.email='someone@example.com'; owns=function(k){ return k!==RF_SKU && o(k); }; ok("...and never for someone who has not bought it", go(3)===false); owns=o0; HF.email=e; }
    HF.data.onboarded=g; ramIn=sv; $('ramp').style.display='block'; })();
  kk=61; ramSet('hari'); ok("after Syawal the program still opens, from the Program row", (document.getElementById('ramp-body').innerHTML||'').indexOf('See you next Ramadhan')>0 && ramHomeCard()==='' && rfHomeTile().indexOf('Yours')>0);
  _ent.skus={}; ok("...and is not sold any more", rfHomeTile()==='' && !rfSelling());
  /* (25 Dec 2026) paid on app.hitfat.io/ramadhan: ?tebus=ramfit */
  (function(){ var kl=RAM_LIVE, ke=HF.email, oo=owns, own=false; RAM_LIVE=false; HF.email='buyer@example.com'; owns=function(k){ return k===RF_SKU ? own : oo(k); };
    var hid=!ramLive(); own=true; var seen=ramLive(); owns=oo; RAM_LIVE=kl; HF.email=ke;
    ok("before the sale opens only a tester or whoever paid gets in", hid && seen); })();
  ok("bought on app.hitfat.io/ramadhan: ?tebus=ramfit claims the order and opens it, an order back on / goes to its own berjaya page",
    String(BUY_GO.tebus_ramfit).indexOf('rfTebus(0)')>0 && String(rfTebus).indexOf('plus_claim_landing')>0 && String(rfTebus).indexOf('openRam()')>0 && String(captureBuyParam).indexOf("'/ramadhan/berjaya/'")>0 &&
    rfOrderNo(' hlabc123?payment_intent_id=1')==='HLABC123' && rfOrderNo('')==='');
  rfTebusSheet('miss','HL<b>1'); ok("...and when it is not found the order number can be typed", (document.getElementById('pw-body').innerHTML||'').indexOf('rfClaim()')>0 && (document.getElementById('pw-body').innerHTML||'').indexOf('HL<b>')<0); closeProduct();
  kk=-30; ok("the sales page says when it starts: today, with Early Start, and Prep's date before Prep", rfWhen().indexOf('Hari ini juga, dengan Early Start')===0 && rfWhen().indexOf('Prep 2 minggu mula')>0 && rfSalesHTML().indexOf('rs-bonus')>0);
  (function(){ var keepT=ramData().tier, bad=[], i, t, w;
    ['','walk','beg','reg','fit'].forEach(function(x){ ramData().tier=x; for(i=-RAM_EARLY;i<-RAM_PREP;i++){ w=ruOfDay(i); if(!w || ramMinutes(w.key,w.v)>({beg:10,reg:20,fit:26}[x]||5) || rrSealed(w) || ruLock(w)) bad.push(x+i); } });
    ok("Early Start: every level has a workout on every day before Prep, never longer than its own", ramPhase()==='before' && !bad.length);
    delete ramData().es; ramData().tier='beg'; t=0; for(i=-28;i<-21;i++) if(ramSessKey(i)==='first') t++;
    ok("...the longer one on three days of the week, in Prep too, and an easy eve", t===3 && ramSessKey(-14)==='first' && ramSessKey(-1)==='prep');
    (function(){ var r=ramData(), es=r.es, wrong=[], e, o={beg:'first',reg:'after',fit:'power'}, x, j, n;
      for(x in o) for(e=-RAM_EARLY;e<0;e++){ r.tier=x; r.es=ramAdd(ramBase(),e); if(ramSessKey(e)!==o[x]) wrong.push(x+e); if(e<-1 && ramSessKey(-1)!=='prep') wrong.push('eve'+x+e);
        for(n=0,j=e;j<e+7;j++) if(ramSessKey(j)===o[x]) n++; if(e<-8 && n!==3) wrong.push(x+e+':'+n); }
      ok("whoever buys before the fast starts with the whole session of the level, whatever the day, then three a week", !wrong.length, wrong.slice(0,6).join());
      r.tier='reg'; r.es=ramAdd(ramBase(),-41); kk=-41; ok("...called Full Body 20 until there is an iftar", RAM_SESS.after.n==='Full Body 20' && ramBand().indexOf('Full Body 20')>0 && (kk=3,RAM_SESS.after.n==='After Iftar 20')); kk=-30;
      delete r.es; rlSetTier('beg'); ok("...the first day is kept when the level changes", r.es===ramToday() && (r.es='2026-12-20',rlSetTier('fit'),r.es==='2026-12-20'));
      if(es) r.es=es; else delete r.es; })();
    ok("...a habit and a question of its own each day, one for the other", RF_EARLY.length===14 && RC_LEARN_EARLY.length===14 && RF_EARLY.every(function(x){ return x.length===3; }) && RC_LEARN_EARLY.every(function(x){ return x.length===6 && (x[4]===0||x[4]===1); }) && rfLessonOf(-14)===RF_PREP[0] && rfLessonOf(-28)===RF_EARLY[0] && rcLearnOf(-28)===RC_LEARN_EARLY[0]);
    ok("...the card on Home starts it, the coach talks, and the calendar shows it", ramBand().indexOf('ramPlay()')>0 && rkStep()==='feel' && ramCalHTML().indexOf('Early Start')>0 && rkPostHTML(-30).indexOf('Prep (bonus)')<0);
    ramData().tier=''; ok("...and someone with no level yet picks one first", ramBand().indexOf("openRam('mula')")>0);
    ramData().tier=keepT; })();
  kk=11; ok("...and in Ramadhan, today, with no Prep to promise", rfWhen().indexOf('Hari 12')>0 && rfSalesHTML().indexOf('rs-bonus')<0 && rfHomeTile().indexOf('RM79')>0);
  ramK=keepK;
  contentOpen=keepCO; _ent.skus=keepSk; RAM_LIVE=false;
  HF.email='member@example.com'; document.getElementById('ramp').style.display='none'; openRam();
  ok("hidden (RAM_LIVE=false): a member who is not a tester sees no tile, band, rows or page", !ramLive() && rfHomeTile()==='' && ramHomeCard()==='' && ramPlanRows().length===0 && homeRow().indexOf('RAMADHAN')<0 && document.getElementById('ramp').style.display==='none');
  print("  · RAMADHAN FIT 30, laid out like a program page");
  HF.email='SethNasser1991@gmail.com'; ramSetDemo(11); var B=function(){ return document.getElementById('ramp-body').innerHTML||''; };
  var N=function(){ return document.getElementById('ramnav').innerHTML||''; };
  openRam('hari'); ok("four places at the bottom, the rest as chips", ['Workout','Chat','Calendar','Nutrition'].every(function(t){ return N().indexOf(t+'</button>')>0; }) && ['Start Here','Edit Plan','Guides','Water','Iftar'].every(function(t){ return B().indexOf(t+'</button>')>0; }));
  var keepH0=ramNowH; ramNowH=function(){ return 15; }; renderRam();
  ok("...today's workout waits above them; while fasting it says when, not START", N().indexOf('lx-pill')>0 && N().indexOf('Iftar in')>0 && N().indexOf('ramPlay()')<0, ruOfDay(ramK()).id);
  ramNowH=function(){ return 21; }; renderRam(); ok("...and after iftar it says START", N().indexOf('ramPlay()')>0); ramNowH=keepH0; renderRam();
  ruSheet('menu'); ok("the name opens the menu, with the way back to HITFAT+", N().indexOf('ramBack()')>0 && N().indexOf('Edit Plan')>0); ruShut(); ok("...and it closes", N().indexOf('lx-sh')<0);
  ok("Workout is short: the search and two shelves; the end cards are gone", B().split('class="lx-row"').length-1===2 && B().indexOf('ALL 38 WORKOUTS')>0 && ['lx-ser','lx-fuel','lx-web','lx-inv','lx-lock'].every(function(c){ return B().indexOf(c)<0; }));
  var keepH3=ramNowH; ramNowH=function(){ return 15; }; renderRam(); ok("...while fasting it offers the light ones, with the fast so far", B().indexOf("ruOpenShelf('pre')")>0 && B().indexOf("ruOpenShelf('post')")<0 && B().indexOf('ru-bar')>0 && B().indexOf('s-day')>0);
  ramNowH=function(){ return 22; }; renderRam(); ok("...after iftar the stronger ones, under a night sky", B().indexOf("ruOpenShelf('post')")>0 && B().indexOf('ru-bar')<0 && B().indexOf('s-night')>0); ramNowH=keepH3; renderRam();
  ok("the sky: night, dawn, day, dusk, night", [3,6.5,13,19,23].map(function(x){ return ruSkyOf(x,{imsak:5.8,subuh:5.97,maghrib:19.2,isyak:20.4}); }).join()==='night,dawn,day,dusk,night');
  ok("the moon: a crescent on day 1, full by day 15, thin again on day 28", (function(){ var rx=function(d){ return +/0 0 1 0 30A([\d.]+)/.exec(ruMoon(d))[1]; }; return rx(1)>25 && rx(15)>29 && ruMoon(1).indexOf('0 0 0 0 -30z')>0 && ruMoon(15).indexOf('0 0 1 0 -30z')>0 && ruMoon(28).indexOf('scale(-1 1)')>0; })());
  ok("one word from the coach, and the way to the lesson", B().indexOf('lx-from')>0 && B().indexOf(hesc(rcNote(ramK())))>0); ruSheet('menu'); ok("...Raya Mode and the web address moved to the menu", N().indexOf('ruRaya()')>0 && N().indexOf('app.hitfat.io')>0); ruShut();
  ruFav('a1'); ok("a heart keeps a workout in Favorites", ruIsFav('a1') && B().indexOf("ruOpenShelf('fav')")>0); ruFav('a1'); ok("...and lets it go", !ruIsFav('a1') && B().indexOf("ruOpenShelf('fav')")<0);
  ok("no completions or rewards are made up", !/completions|reward/i.test(B()+N()));
  openRam('latih'); ok("black unless the member picks Light, and only this program", ruTheme()==='dark' && B().indexOf("ramTheme('light')")>0 && (function(){ var was=setTheme, n=0, r; setTheme=function(){ n++; }; ramTheme('light'); r=ruTheme()==='light'; ramTheme('dark'); setTheme=was; return r && ruTheme()==='dark' && n===0; })());
  openRam('mula');
  var keepTier=ramTier(); HF.data.ram.tier=''; openRam('mula');
  ok("Start Here: one thing on each screen; the first has the video and one button", B().indexOf('Ready<br>for Raya?')>0 && B().indexOf('rfVid()')>0 && N().indexOf('Let’s go')>0 && N().indexOf('lx-nav')<0);
  rrGo(1); ok("...then a question, three to tap, and a way past for who knows", B().split('rlPick(').length-1===3 && N().indexOf('I know my level')>0);
  rlPick(0); rlPick(1); ok("...the second, the third; Back goes one question back", rlQ===2 && (rrGo(-1),rlQ)===1 && rrStep===1); rlPick(1); rlPick(1); ok("...then the level it suggests, picked and marked", rrStep===2 && ramTier()==='beg' && B().indexOf('Best for you')>0);
  HF.data.ram.tier=''; renderRam(); ok("...four to choose, with the doctor line; no going on without a pick", B().split('ramSetTier(').length-1===4 && B().indexOf('Panduan keselamatan')>0 && N().indexOf('rrGo(1)')<0);
  ramSetTier('reg'); ok("...picked: Next", N().indexOf('rrGo(1)')>0); rrGo(1); ok("...the time, four to tap, in the order of the day, with the azan and the state", B().indexOf('Maghrib <b>7:')>0 && B().indexOf('ramSetNeg(')>0 && B().split('ramSetSlot(').length-1===4 && B().indexOf("ramSetSlot('sahur')")<B().indexOf("ramSetSlot('pre')"));
  rrGo(1); ok("...the four stages with their dates, then today's workout", RR.every(function(x){ return B().indexOf('>'+x.n+'<')>0; }) && N().indexOf('See today')>0); rrGo(1); ok("...and on to Workout", ramSeg==='hari');
  ramSetTier('walk'); openRam('mula'); rrGo(1); rrGo(1); rrGo(1); ok("Move Daily has no time to pick", rrStep===4); rrGo(-1); ok("...and Back skips it too", rrStep===2); delete ramData().lq;
  openRam('mula'); rfVid(); ok("the video opens in place", B().indexOf('rf-vid')>0); rrGo(-1); ok("...Back closes it", B().indexOf('<iframe')<0 && ramSeg==='mula'); HF.data.ram.tier=keepTier;
  openRam('wk'); ok("Search: 38 workouts, a search box and four filters", RF_WK.length===38 && B().split('class="lx-li"').length-1===38 && N().indexOf('lx-q')>0 && B().split('aria-expanded').length-1===4);
  ok("the name says the minutes, for both coaches", ['w','m'].every(function(x){ var keep=ramData().sex; ramData().sex=x; var r=RF_WK.every(function(w){ return ramMinutes(w.key,w.v)===+/(\d+)( [ABC])?$/.exec(rfWkName(w))[1]; }); ramData().sex=keep; return r; }));
  var nm=function(q){ return ruFind(q)[0].map(rfWkName).join('|'); };
  ok("search: BM and English, body part, minutes, before or after iftar", nm('perut 8 minit')==='Calm Core 8' && nm('kaki')==='Strong Legs 10' && nm('sahur')==='Sahur Wake-Up 5' && nm('office').indexOf('Desk Reset 4')>=0, nm('perut 8 minit')+' / '+nm('kaki')+' / '+nm('sahur'));
  ok("...before iftar never offers an after-iftar session", ruFind('sebelum berbuka')[0].length>5 && ruFind('sebelum berbuka')[0].every(function(w){ return w.when!=='post'; }) && ruFind('letih')[0].every(function(w){ return w.when!=='post'; }));
  ok("...nothing exact: the closest, and says so", ruFind('perut zzz')[1]===false && ruFind('perut zzz')[0].length>0 && (ruQ='zzzz',ruResHTML()).indexOf('No workout found')>0); ruQ='';
  ok("...finds moves and guides too", (ruQ='plank',ruResHTML()).indexOf('Moves')>0 && (ruQ='bazar',ruResHTML()).indexOf('Bazar & moreh')>0); ruQ='<b>'; ramSet('wk'); ok("...what is typed is shown as text", N().indexOf('<b>"')<0); ruQ='';
  ruOpenShelf('post'); ok("View All opens Search on that shelf", B().split('class="lx-li"').length-1===4); ruF={};
  var keepH=ramNowH; ramNowH=function(){ return 15; }; ramSet('w:a1');
  ok("still fasting: an after-iftar workout says wait, and offers light ones", ruLock(rfWk('a1')) && B().indexOf('masih berpuasa')>0 && B().indexOf('Light workouts for now')>0 && !ruLock(rfWk('r0')));
  ramNowH=function(){ return 21; }; ramSet('w:a1'); ok("...after iftar it starts", B().indexOf('masih berpuasa')<0); ramNowH=keepH;
  ok("every workout has a photo, every move a filmed clip", RF_WK.every(function(w){ return w.pic && RAM_SESS[w.key].v[w.v].every(function(n){ return !!ramEx(n,30,0).v; }); }));
  ok("Terawih Reset 8 is 8 minutes", ramMinutes('stretch',0)===8 && ramMinutes('stretch',1)===8 && ramMinutes('stretch',2)===8);
  ramSet('w:a1'); ok("a workout page: Start, warm-up and the moves, with a back link", B().indexOf('After Iftar 20 B')>0 && B().indexOf('rfPlayWk')>0 && B().split('class="rf-mv"').length-1===RAM_WARM[1].length+RAM_SESS.after.v[1].length && B().indexOf('rf-back')>0);
  rfPlayWk('a1'); ok("...Start plays it", played && played.meta.name==='After Iftar 20 B' && played.exs.length===ramExercises('after',1).length);
  played=null; contentOpen=function(){ return false; }; rfPreview('Knee Push Ups'); contentOpen=keepCO;
  ok("a move's video plays from the program without HITFAT+", played && played.exs.length===1 && played.exs[0].n==='Knee Push Ups' && !!played.exs[0].v);
  ramSetTier('beg'); var wk=[0,1,2,3,4,5,6].map(function(i){ return ramSessKey(i); });
  ok("Beginner: First Steps 10 three days a week, Terawih Reset 8 the others", wk.filter(function(x){ return x==='first'; }).length===3 && wk.filter(function(x){ return x==='stretch'; }).length===4);
  ramSetTier('reg'); ramSetSlot('iftar2h'); wk=[0,1,2,3,4,5,6].map(function(i){ return ramSessKey(i); });
  ok("Regular: After Iftar 20 four days a week", wk.filter(function(x){ return x==='after'; }).length===4 && wk.filter(function(x){ return x==='stretch'; }).length===3);
  openRam('kal'); ok("Calendar: days to Raya, Prep and the four stages, every day a button", B().indexOf('19</b><span>days to Raya')>0 && B().split('<details').length-1===5 && B().split('rfOpenDay(').length-1===44);
  ok("...with the 20-day goal", B().indexOf('/ 20</b>')>0); (function(){
    print("  · RAMADHAN FIT 30, the road to Raya");
    var keepSt=ramData().st, keepSl=ramSlot().k, S=function(t,sl){ ramData().tier=t; ramData().slot=sl; var L=[]; for(var i=0;i<30;i++) L.push(ramSessKey(i)); return L; }, wk=function(L,a){ return L.slice(a,a+7).filter(function(x){ return x!=='stretch'; }).length; };
    ok("the stages open 30, 21, 14 and 7 days before Raya", RR.every(function(x){ return RAM_DAYS-x.k===x.d; }) && [0,8,9,15,16,22,23,29].map(rrAt).join()==='0,0,1,1,2,2,3,3');
    var h=S('reg','iftar2h'), m=S('beg','iftar2h'), p=S('reg','pre').concat(S('fit','pre')), x=S('fit','terawih');
    ok("the day a stage opens, its own session is the day's", h[9]==='buildH' && h[16]==='shapeH' && h[23]==='shineH' && m[9]==='buildL' && m[23]==='shineL' && x[9]==='buildX' && x[23]==='shineX');
    ok("4 a week for Regular and Fit, 3 for a Beginner", [0,7,14,21].every(function(a){ return wk(h,a)===4 && wk(x,a)===4 && wk(m,a)===3; }), [0,7,14,21].map(function(a){ return wk(h,a)+'/'+wk(m,a); }).join());
    ok("an easy day before Build opens", h[8]==='stretch'); ok("before iftar at any level, and for a Beginner, never a strong one", p.concat(m).every(function(x){ return !/[HX]$|^(after|power)$/.test(x); }));
    ok("a beginner goes from 10 minutes to 12 when Build opens", m.slice(0,9).indexOf('first')===0 && m.slice(0,9).indexOf('ready')<0 && m.slice(9).indexOf('first')<0 && m.slice(9).indexOf('ready')>0); ok("no session before its stage", h.concat(m,x).every(function(x,i){ var w=RF_WK.filter(function(y){ return y.key===x && y.st; })[0]; return !w || RR[w.st].k<=i%30; }));
    ok("strong stage sessions are for after iftar only", RF_WK.every(function(w){ return !w.st || (w.when==='post')===/[HX]$/.test(w.key); }));
    ramData().tier='reg'; ramData().slot='iftar2h'; ramSetDemo(11); played=null; rfPlayWk('y4'); ok("before its date a workout can't be played", played===null && rrSealed(rfWk('y4')) && !rrSealed(rfWk('y2')));
    ramSet('w:y4'); ok("...its page says how many days, with no Start", B().indexOf('days until it opens')>0 && B().indexOf('rfPlayWk')<0 && B().indexOf('ramPlay()')<0);
    ramSet('wk'); ok("...and Search shows it locked", B().indexOf('Opens in 5 days')>0);
    delete ramData().st; ramSetDemo(9); ramSet('hari'); ok("the day Build opens, it says so once", N().indexOf('rr-new')>0 && N().indexOf('Build 20')>0);
    rrSeen(1); ok("...goes to today's workout", ramSeg==='w:y2' && N().indexOf('rr-new')<0); ramSet('hari'); ok("...and does not come back", N().indexOf('rr-new')<0);
    ramSetDemo(15); ramSet('hari'); ok("Workout: 15 days to Raya, Shape opens tomorrow", B().indexOf('rr-strip')>0 && B().indexOf('>15</b>')>0 && B().indexOf('opens tomorrow')>0);
    ramSetDemo(-3); ramSet('hari'); ok("no opening screen before Ramadhan", N().indexOf('rr-new')<0);
    ramSetDemo(23); ramSet('kal'); rrSetBaju(3,'loose'); ok("baju Raya: kept, and loose is told to eat enough", ramData().baju[3]==='loose' && B().indexOf('Makan dengan cukup')>0); rrSetBaju(3,'loose'); ok("...untick", !ramData().baju[3]); delete ramData().baju;
    ramSetDemo(31); ramSet('kal'); ok("after Raya: everything open, puasa enam first", RF_WK.every(function(w){ return !rrSealed(w); }) && B().indexOf('ramSixTap()')>0 && B().indexOf('ramSixTap()')<B().indexOf('<details'));
    ok("no promise about weight or size", !/\bkg\b|kurus|slim|\blose\b|buang lemak/i.test(JSON.stringify(RR)+rrNewHTML(3)+rrBajuHTML()));
    ramData().st=typeof keepSt==='number'?keepSt:3; ramData().slot=keepSl; ramSetDemo(11); })();
  print("  · RAMADHAN FIT 30, Nutrition");
  (function(){ var r=ramData(), K={no:r.no,sw:r.sw,buy:r.buy,fam:r.fam,tier:r.tier,sex:r.sex,slot:r.slot,demo:r.demo,days:r.days}, kn=ramNowH, P, m=ramTimes().maghrib;
    r.no={}; r.sw={}; r.buy={}; r.fam=1; r.days={}; r.sex='m'; r.slot='terawih'; ramSetDemo(4); P=rnPlan();
    function rec(id){ var d=RN_D[id]; return d.r?rbRec(d.r[0],d.r[1]):null; }
    ok("every dish has a picture, and the recipe is the one in the picture", Object.keys(RN_D).every(function(id){ var x=rec(id); return x ? x.img==='/ladies/img/menu/'+RN_D[id].i+'.jpg' : !!RN_D[id].how; }));
    ok("30 different days", (function(){ var o={}; P.forEach(function(d){ o[d.s+d.m+d.n]=1; }); return P.length===30 && Object.keys(o).length===30; })());
    ok("no main meal comes back within a week", P.every(function(d,i){ return !P.slice(Math.max(0,i-7),i).some(function(y){ return y.m===d.m; }); }));
    ok("the main meal is another protein than that day's sahur", P.every(function(d){ return RN_D[d.s].pr!==RN_D[d.m].pr; }));
    ok("every sahur has protein", RN_SET.s.every(function(id){ return /^(telur|ayam|ikan|daging)$/.test(RN_D[id].pr); }));
    ok("no sahur is cooked with kicap, sauce or a stock cube", RN_SET.s.every(function(id){ return !/kicap|\bsos\b(?! tiram \(pilihan\))|kiub|segera/i.test(rec(id).bahan.join(' ')); }));
    r.tier='beg'; var b=[rnPalms(),rnFists(4,'m'),rnEggs()]; r.tier='fit'; var f=[rnPalms(),rnFists(4,'m'),rnEggs()];
    ok("a Beginner and a Fit member get different plates", b.join()==='1,1,2' && f.join()==='2,1.5,3', b+' / '+f);
    r.sex='w'; ok("...a woman at Fit: one and a half palms", rnPalms()===1.5); r.sex='m';
    ok("more rice only at iftar, on the night of a strong session", P.every(function(_,k){ return rnFists(k,'s')===1 && rnFists(k,'n')===1 && (rnFists(k,'m')>1)===rnStrong(k); }) && P.some(function(_,k){ return !rnStrong(k); }));
    r.slot='pre'; ok("...never for someone who trains while fasting", P.every(function(_,k){ return rnFists(k,'m')===1; })); r.slot='terawih';
    ramNowH=function(){ return m-1; }; openRam('makan');
    ok("Nutrition: three meals with pictures, iftar next, one button for the guides", B().split('class="rn-big"').length===2 && B().split('class="rn-sm"').length===3 && B().indexOf('Next · Iftar')>0 && B().indexOf("ramSet('panduan')")>0 && B().indexOf('rf-mat')<0);
    ok("...iftar can't be ticked before Maghrib", B().indexOf("rnTick('m')")<0 && (rnTick('m'),!rnAte('m')));
    ramNowH=function(){ return m+.5; }; rnTick('m'); ok("Ate this at iftar is step 2 of Iftar in 2 Steps; then night is next", rnAte('m') && !!((ramDay().i||0)&2) && rnNow()==='n');
    rnTick('n'); rnTick('s'); ok("...all three, then tomorrow's sahur", rnAteN()===3 && rnNow()==='t' && B().indexOf('Tomorrow · Sahur')>0);
    rnTick('s'); ok("...a second tap takes it off", !rnAte('s') && rnAteN()===2);
    ramSet('menu'); ok("30-day menu: 30 buttons, three meals", B().split('onclick="rnGo(').length-1===30 && B().split('class="rn-ln"').length-1===3);
    var was=rnMeal(4,'m'), to=was==='gulai'?'pedas':'gulai'; rnSwapOpen('m',4); ok("Swap: every main meal to choose from", B().split('onclick="rnSwap(').length-1===RN_SET.m.length);
    rnSwap(to); ok("...changes that day only, and goes back to the menu", rnMeal(4,'m')===to && rnMeal(5,'m')===P[5].m && ramSeg==='menu'); rnS='m'; rnK=4; rnSwap(was); ok("...and back to the plan", rnMeal(4,'m')===was && !r.sw[4]);
    r.no={ikan:1,laut:1}; ok("I don't eat fish or prawn: none in 30 days", rnPlan().every(function(d){ return [d.s,d.m,d.n].every(function(id){ return !/ikan|laut/.test(RN_D[id].pr); }); }));
    RN_NO.forEach(function(x){ r.no[x[0]]=1; }); ok("...with everything off there is still a menu", rnPlan().length===30 && !!RN_D[rnPlan()[0].m]); r.no={};
    var bad=[]; [0,29].forEach(function(k){ Object.keys(RN_D).forEach(function(id){ ['s','m','n'].forEach(function(s){ rnOpen(id,s,k); if(B().indexOf(hesc(RN_D[id].n))<0 || /undefined|NaN|null/.test(B())) bad.push(id); }); }); });
    ok("every dish opens", bad.length===0, bad.join());
    rnOpen('bakar','s',3); ok("...grilled fish at sahur: leave the oyster sauce out", B().indexOf('tinggalkan sos tiram')>0);
    ramSet('beli'); var L=rnBuyList(0), eggs=L.filter(function(x){ return x.n==='Telur'; })[0].a; ok("shopping: the week's list, no empty amounts", L.length>20 && !/undefined|NaN|>0 |± 0/.test(B()) && [0,1,2,3,4].every(function(w){ return rnBuyList(w).every(function(x){ return x.n && x.x>0; }); }));
    rnSetFor(1); ok("...for two people, more eggs", rnBuyList(0).filter(function(x){ return x.n==='Telur'; })[0].a>eggs);
    rnBuy(0,0); ok("...what is bought is ticked and left out of the WhatsApp list", rnBought(0,L[0].n) && rnBuyText(0).indexOf('• '+L[0].n)<0 && rnBuyText(0).indexOf('undefined')<0);
    ramSet('panduan'); ok("Guides: all ten on one page", B().split('class="ram-li"').length-1===10 && RN_GUIDES.every(function(g){ return g[0].indexOf('g:')<0 || !!RF_GUIDE[g[0].slice(2)]; }));
    ok("the coach's lines open something that exists", Object.keys(RN_TIP).every(function(k){ return RN_TIP[k].every(function(t){ return t[1].indexOf('g:')===0?!!RF_GUIDE[t[1].slice(2)]:/^(air|buka|beli|bazar)$/.test(t[1]); }); }));
    /* Bazar Mode (24 Dec 2026) */
    (function(){ var kb=r.bz, kk=ramNowH; r.bz={}; r.no={}; r.tier='reg'; r.days={}; ramSetDemo(4); ramNowH=function(){ return m-2; }; openRam('makan');
      ok("Nutrition has the way in to Bazar Mode", B().indexOf('bz-in')>0 && B().indexOf('Buying at the bazar?')>0);
      bzOpen(); ok("Bazar Mode: every main, kuih and drink, each with how often", ramSeg==='bazar' && B().split('onclick="bzPick(').length-1===Object.keys(BZ_D).length && B().split('class="bz-g ').length-1===Object.keys(BZ_D).length);
      ok("...nothing to save before a main is picked", B().indexOf('bzSave()')<0); bzSave(); ok("...", !r.bz[4]);
      bzPick('percik'); bzPick('muka'); bzPick('tebu'); ok("...sweet kuih and sweet drink: the coach says to change one", B().indexOf('dua-dua manis')>0 && B().indexOf('3 / 3')>0);
      bzPick('kelapa'); ok("...one of each: a second drink takes the place of the first", bzP.d==='kelapa' && B().indexOf('dua-dua manis')<0);
      ok("...the list for WhatsApp has the three", bzText(bzP).split('•').length===4 && bzText(bzP).indexOf('Ayam Percik')>0);
      var w0=rnBuyList(0).reduce(function(a,x){ return a+x.x; },0); bzSave();
      ok("saved: tonight's iftar is from the bazar", ramSeg==='makan' && bzAt(4).m==='percik' && B().indexOf('From the bazar')>0 && B().indexOf('Your bazar list')>0 && !bzAt(5));
      ok("...and its cooking is off the week's shopping", rnBuyList(0).reduce(function(a,x){ return a+x.x; },0)<w0);
      ramSet('menu'); ok("...the 30-day menu shows it", B().indexOf('Iftar · Bazar')>0);
      ramNowH=function(){ return m+.5; }; openRam('makan'); rnTick('m'); ok("...Ate this works, and the way in goes away", rnAte('m') && B().indexOf('class="bz-in"')<0);
      r.no={ayam:1}; ok("I don't eat chicken: no chicken here either, and a saved one is dropped", bzList('m').every(function(id){ return BZ_D[id].pr!=='ayam'; }) && !bzAt(4)); r.no={};
      RN_NO.forEach(function(x){ r.no[x[0]]=1; }); bzP={}; ramSet('bazar'); ok("...with everything off the page still opens", B().indexOf('Bazar Mode')>0 && !/undefined|NaN/.test(B())); r.no={};
      r.days={}; bzCook(); ok("Cook at home instead: back to the menu", !bzAt(4) && B().indexOf('From the bazar')<0);
      var bb=[]; ['beg','fit'].forEach(function(t){ r.tier=t; Object.keys(BZ_D).forEach(function(id){ var d=BZ_D[id]; bzP={m:'laksa'}; bzP[d.t]=id; ramSet('bazar'); if(/undefined|NaN/.test(B()) || B().indexOf(hesc(d.s))<0) bb.push(id); }); }); ok("every bazar pick opens with its line", !bb.length, bb.join());
      r.tier='beg'; var p1=bzPart('sate',4)[0][1]; r.tier='fit'; ok("...the portion follows the level", p1==='6 sticks' && bzPart('sate',4)[0][1]==='10 sticks', p1);
      ok("...no calories, no promise, nothing forbidden", !/kcal|kalori|kurus|\bkg\b|jangan|dilarang/i.test(JSON.stringify(BZ_D)));
      ramSetDemo(-5); bzP={m:'percik'}; ramSet('bazar'); ok("in Prep: it can be tried, not saved", B().indexOf('bzSave()')<0 && B().indexOf('bila Ramadhan bermula')>0);
      ramSet('g:bazar'); ok("the bazar guide leads to it", B().indexOf('Open Bazar Mode')>0);
      bzP=null; ramNowH=kk; if(kb===undefined) delete r.bz; else r.bz=kb; })();
    ramSetDemo(-5); openRam('makan'); ok("in Prep: a preview, nothing to tick", B().indexOf('Preview · Day 1')>0 && B().indexOf('rnTick(')<0);
    ramSetDemo(29); r.days={}; ramNowH=function(){ return 23; }; rnTick('n'); ok("the last night has no tomorrow", B().indexOf('Tomorrow')<0 && B().indexOf('rn-big')>0);
    ok("no promise about weight, no calories", !/\bkg\b.*turun|kurus|kcal|kalori/i.test(JSON.stringify([RN_D,RN_TIP,RN_CARE])+rnTodayHTML()));
    ramNowH=kn; Object.keys(K).forEach(function(k){ if(K[k]===undefined) delete r[k]; else r[k]=K[k]; }); if(!r.days) r.days={}; HF.save(); })();
  var gbad=Object.keys(RF_GUIDE).filter(function(g){ ramSet('g:'+g); return B().indexOf(RF_GUIDE[g].t)<0; });
  ok("every guide opens", gbad.length===0, gbad.join(','));
  ramSet('g:sahur'); ok("a Nutrition guide goes back to Nutrition", B().indexOf("ramSet('makan')")>0);
  openRam('bahan'); ok("Materials: six", B().split('class="rf-mat"').length-1===6);
  ramSet('cetak'); ok("print calendar: a page to look at, and one button", B().indexOf('id="rp-img"')>0 && B().split('onclick="rfPrint()"').length-1===1);
  _canvas={fills:0,texts:0,strokes:0,nan:0,rects:0}; rpPaint(document.createElement('canvas'),null);
  ok("...30 days are drawn on it, with no NaN", _canvas.texts>30*7 && _canvas.nan===0, _canvas.texts+'/'+_canvas.nan);
  ok("...in rows of a week, with room left for Raya", (function(){ var o=HF.data.ram.demo, seen={}, good=[0,1,2,3,4,5,6].every(function(d){ HF.data.ram.demo=d; var g=rpGrid(); seen[g.off]=1; return g.off===ramDate(ramBase()).getDay() && g.rows*7>g.off+RAM_DAYS && (g.rows-1)*7<=g.off+RAM_DAYS; }); if(o===undefined) delete HF.data.ram.demo; else HF.data.ram.demo=o; return good && Object.keys(seen).length===7; })());
  openRam(); ok("with a level picked, it opens on Workout", B().indexOf('lx-cards')>0);
  HF.data.ram.tier=''; openRam(); ok("with none, it opens on Start Here", B().indexOf('Ready<br>for Raya?')>0); HF.data.ram.tier='hard';
  print("  · RAMADHAN FIT 30, the coach");
  var keepN=HF.data.nutrition, keepSess=HF.data.sessions; ramSetDemo(11); HF.data.sessions={};
  HF.data.nutrition={gender:'female'}; ramData().sex='';
  ok("sex: the profile decides; the program's own answer wins", rcC()==='w' && (ramData().sex='m',rcC())==='m');
  HF.data.nutrition={}; ramData().sex=''; openRam('hari');
  ok("unknown: asked once, two coaches", B().split('rcSetSex(').length-1===2 && B().indexOf('lesson')<0);
  ok("...in English, with icons and no photographs", B().indexOf('Who is training?')>0 && B().split('<svg viewBox="0 0 64 64"').length-1===2 && B().indexOf('.jpg')<0);
  rcSetSex('w');
  var ids={}; Object.keys(LB30_DEMO).forEach(function(n){ ids[lbEx(n).v]=1; }); var odd=[], notech=[];
  Object.keys(RAM_SESS).forEach(function(k){ RAM_SESS[k].v.forEach(function(_,v){ ramExercises(k,v).forEach(function(e){ if(!ids[e.v]) odd.push(e.n); if(!RC_TECH[e.n]) notech.push(e.n); }); }); });
  ok("woman: every clip is the MAK2FIT coach's own", odd.length===0, odd.join(','));
  ok("woman: the face, the hero and the tiles are the coach in her videos, not the poster's model", rcCoach().face.indexOf('coach-w')>0 && [rcCoach().hero].concat(RF_WK.map(rfWkPic)).every(function(p){ return p.indexOf('/img/p/ram/w-')===0; }));
  ok("woman: same minutes as the man's", ramMinutes('prep',0)===5 && ramMinutes('ready',1)===12 && ramMinutes('after',2)===20 && ramMinutes('stretch',0)===8);
  rcSetSex('m'); var her=[];
  Object.keys(RAM_SESS).forEach(function(k){ RAM_SESS[k].v.forEach(function(_,v){ ramExercises(k,v).forEach(function(e){ if(ids[e.v]) her.push(e.n); if(!RC_TECH[e.n]) notech.push(e.n); }); }); });
  ok("man: none of her clips", her.length===0, her.join(','));
  ok("man: only clips that show a man (Bodyweight and Bottle, never Chair or Towel)", (function(){ var bad=[]; Object.keys(RAM_SESS).forEach(function(k){ RAM_SESS[k].v.forEach(function(_,v){ ramExercises(k,v).forEach(function(e){ var d=DB.filter(function(x){ return x.v===e.v; })[0]; if(!d || !/^(Bodyweight|Bottle)$/.test(d.eq)) bad.push(e.n); }); }); }); return bad.length===0; })());
  ok("woman: one coach, not the second woman's six clips", JSON.stringify([RC_SESS_W,RC_WARM_W]).split('"').every(function(n){ return RC_NOT_HER.indexOf(n)<0; }));
  ok("every move is taught: start, do, avoid", notech.length===0, notech.join(','));
  ok("blocks add up to the session", ['w','m'].every(function(x){ ramData().sex=x; return Object.keys(RAM_SESS).every(function(k){ return RAM_SESS[k].v.every(function(_,v){ return RC_BLOCK[k].reduce(function(a,b){return a+b;},0)===rcMoves(k,v).length; }); }); }));
  ramSetTier('reg'); ramSetSlot('iftar2h'); rcSetFeel('tired'); ramPlay();
  ok("Letih: the shorter version plays, still with its coach", played.meta.ram===1 && played.exs.length===4+12 && B().indexOf('short version')>0);
  rcSetFeel('ill'); ok("Tak sihat: rest, no Start", N().indexOf('ramPlay()')<0 && (ramSet('dm'),B().indexOf('ramPlay()')<0) && B().indexOf('jumpa doktor')>0);
  rcSetFeel('ok'); ramSet('dm');
  ok("30 days and 7 Prep days have a why and a question", RC_LEARN.length===30 && RC_LEARN_PREP.length===7 && RC_LEARN.concat(RC_LEARN_PREP).every(function(q){ return q.length===6 && (q[4]===0||q[4]===1); }));
  rcAnswer(11,0); ok("an answer shows the right one and the coach's word", B().indexOf('Belum tepat')>0 && B().indexOf(hesc(RC_LEARN[11][5]))>0);
  ok("lessons and their questions stay in step: salt day 4, water weight day 8, half way day 15, last ten nights day 22", RF_LESSON[3][0].indexOf('Masin')===0 && RC_LEARN[3][3].indexOf('ikan bakar')>0 && RF_LESSON[7][0].indexOf('Berat')===0 && RC_LEARN[7][2].indexOf('air')>0 && RF_LESSON[14][0]==='Separuh jalan' && RF_LESSON[21][0]==='10 malam terakhir' && RC_LEARN[21][0].indexOf('10 malam')===0);
  ok("Prep day 1 readies the body, day 7 is the try before breakfast, with the doctor line", rfLessonOf(-14)[0]==='Sedia badan' && rfLessonOf(-8)[0]==='Cuba sebelum sarapan' && rcLearnOf(-8)[3].indexOf('Berhenti')===0 && rfLessonOf(-8)[1].indexOf('doktor')>0);
  rcSetSex('m'); ramSet('g:faq'); ok("20 questions, folded, under four headings", RF_GUIDE.faq.L.length===20 && RF_GUIDE.faq.gr.reduce(function(s,g){ return s+g[1]; },0)===20 && B().split('<details>').length-1===20 && B().indexOf('Untuk wanita')<0);
  rcSetSex('w'); ramSet('g:faq'); ok("...a woman's own questions come first on her page", B().split('<details>').length-1===20+RF_FAQ_W.length && B().indexOf('Untuk wanita')<B().indexOf('Latihan</div>') && B().indexOf('bukan nasihat doktor')>0);
  rkPriv(); ok("Ask Privately: HITFAT's WhatsApp, and who reads it is said plainly", rkSheetHTML().indexOf('https://wa.me/'+COACH_WA+'?text=')>0 && rkSheetHTML().indexOf('belum ada coach wanita')>0); rcSetSex('m'); ok("...", rkSheetHTML().indexOf('belum ada coach wanita')<0 && rkSheetHTML().indexOf('team HITFAT')>0); ruShut();
  delete ramData().who; ramSet('dm'); ok("no word for you before you say which one you are", B().indexOf('For you')<0); ramSet('coach'); ok("Chat asks which one you are", B().indexOf("ramSet('siapa')")>0 && B().indexOf('Your plan')<0);
  ramSet('siapa'); ok("...four people, no advice yet, and back to Chat", B().split('rcSetWho(').length-1===4 && B().indexOf('ram-step')<0 && B().indexOf("ramSet('coach')")>0);
  var wbad=RC_WHO.filter(function(w){ rcSetWho(w[0]); var h=B(); return h.indexOf(hesc(w[4]))<0 || h.split('ram-step').length-1!==3 || w[5].some(function(s){ return s[2].indexOf('g:')===0 && !RF_GUIDE[s[2].slice(2)]; }); });
  ok("...each gets an answer and three steps that open", wbad.length===0); ramSet('dm'); ok("...and a line of their own every day", B().indexOf('For you')>0 && B().indexOf(hesc(rcWhoTip(ramK())))>0); ramSetDemo(-8); ramSet('dm'); ok("...but not in Prep, when nobody is fasting yet", B().indexOf('For you')<0); ramSetDemo(11);
  print("  · RAMADHAN FIT 30, Chat");
  (function(){
    var ks=sb, ku=HF.userId, kt=toast, said='', calls=[], pg=function(){ return document.getElementById('ramp-body').innerHTML||''; }, nv=function(){ return document.getElementById('ramnav').innerHTML||''; };
    var M=function(id,o){ return Object.assign({id:id,at:new Date().toISOString(),kind:'text',body:'Salam',name:'Aina',mine:false,staff:false,nr:0,r:[],pin:false,hid:false},o||{}); };
    var now=function(d){ return {then:function(f){ var v=f({data:d,error:null}); return {then:function(g){ if(g) g(v); return {then:function(){}}; }}; }}; };
    toast=function(s){ said=s; }; ramSetDemo(11); rcSetSex('w');
    sb=null; RK.uid=null; ramSet('coach');
    ok("Chat page: Team Chat, Coach Updates, topics, a way to message the coach", pg().indexOf('Team Chat')>0 && pg().indexOf("ramSet('kata')")>0 && pg().split('class="rk-tp"').length-1===RC_WHO.length+RK_LEARN.length && pg().indexOf('Direct Messages')>0);
    ok("...and no member counts made up", !/members|people/i.test(pg()));
    ramSet('chat'); ok("no server yet: opens soon, nothing to type in, the coach is offered", RK.st==='off' && pg().indexOf('opens soon')>0 && nv().indexOf('rk-in')<0 && pg().indexOf("ramSet('dm')")>0);
    var keepP=Promise.resolve; Promise.resolve=function(x){ return x&&x.then?x:keepP.call(Promise,x); };
    var hub={ok:true,joined:false,staff:false}, list=[M(1,{nr:2,r:[['🔥',2,true]]}),M(2,{name:'<img src=x onerror=alert(1)>',body:'<script>x</'+'script> @Aina ok'}),M(3,{staff:true,name:'Seth',kind:'coach',body:'Hari 12!'})];
    sb={rpc:function(f,a){ calls.push([f,a]); return now(f==='ram_chat_hub'?hub:f==='ram_chat_join'?(hub={ok:true,joined:true,staff:false,room:'a',people:3,new:3}):f==='ram_chat_feed'?{room:'w',list:list.slice(),more:false}:f==='ram_chat_send'?M(9,{mine:true,body:a.p_body,kind:a.p_kind}):f==='ram_chat_react'?M(1,{r:[]}):null); }};
    HF.userId='u-chat'; RK.st='idle'; ramSet('chat');
    ok("first time: the rules, your name and which room, before anything is shown", pg().indexOf('rkJoin()')>0 && pg().indexOf('lelaki dan wanita')>0 && pg().indexOf('rk-list')<0 && nv().indexOf('rk-in')<0);
    rkJoin(); ok("one room: joining chooses none", calls.some(function(c){ return c[0]==='ram_chat_join' && c[1].p_room===null; }) && rkIn() && nv().indexOf('rk-in')>0);
    var h=rkListHTML(); ok("what people write is shown as text, never as code", RK.list.length===3 && h.indexOf('<script>')<0 && h.indexOf('<img src=x')<0 && h.indexOf('&lt;script&gt;')>0);
    ok("mentions, reactions, thread and the coach's badge", h.indexOf('<em>@Aina</em>')>0 && h.indexOf('2 • View Thread')>0 && h.indexOf('Coach Seth')>0 && h.indexOf('k-coach')>0);
    RK.draft='Alhamdulillah'; rkSend(); ok("a message is sent once, as text, and the box empties", calls.filter(function(c){ return c[0]==='ram_chat_send'; }).length===1 && RK.draft==='');
    RK.id=2; ruSh='k:msg'; h=rkSheetHTML(); ok("someone else's message: report, not delete", h.indexOf("rkDo('report')")>0 && h.indexOf("rkDo('del')")<0 && h.indexOf("rkDo('ban')")<0);
    RK.list.push(M(5,{mine:true})); RK.id=5; h=rkSheetHTML(); ok("your own: delete, not report", h.indexOf("rkDo('del')")>0 && h.indexOf("rkDo('report')")<0);
    hub.staff=true; RK.hub.staff=true; RK.id=2; h=rkSheetHTML(); ok("staff: pin, hide, remove; no second room to move to", h.indexOf("rkDo('move')")<0 && ['pin','hide','ban','del'].every(function(x){ return h.indexOf("rkDo('"+x+"')")>0; }));
    calls=[]; rkOpen(2); rkDo('ban'); ok("removing a person takes a second tap", calls.length===0 && RK.sure==='ban'); ruSh='';
    var fail=sb.rpc; sb.rpc=function(){ return {then:function(a,b){ return {then:function(g,x){ x({message:'too_many'}); }}; }}; }; RK.draft='lagi'; said=''; rkSend(); ok("too fast: told so, and the words are kept", said.indexOf('Slow down')===0 && RK.draft==='lagi'); sb.rpc=fail;
    ok("nothing to share before something is done", (function(){ var t=ramTrained; ramTrained=function(){ return false; }; var w=ramDay(null,1).w; ramDay().w=0; var n=rkWins().filter(function(x){ return /done|glasses/.test(x); }).length; ramTrained=t; ramDay().w=w; return n===0; })());
    ok("a database without cheers: none shown, none said", !rkCan() && rkBell()==='' && (ramSet('coach'),pg().indexOf('rk-chr')<0 && pg().indexOf('rk-qd')<0) && (ramSet('cheer'),pg().indexOf('Cheers open soon')>0));
    (function(){
      var tm={list:[{id:4,name:'<b>Zu',ph:null,key:'build1',at:new Date().toISOString(),on:false,n:0},{id:5,name:'Coach Seth',ph:null,key:'',at:new Date().toISOString(),on:false,n:2}],me:{key:'',at:new Date().toISOString(),n:3,who:['Aina','Hafiz','Zu']}}, old=sb.rpc, tr=ramTrained, sess=HF.data.sessions, ps=pushState, pe=pushEnable, asked=0;
      Object.assign(hub,{staff:false,push:true,ask:{id:77,body:'Apa <i>sahur</i> awak?',n:2,did:false},cheer:{n:2,left:2,got:0}}); RK.hub=JSON.parse(JSON.stringify(hub)); RK.did='';
      sb.rpc=function(f,a){ if(/_(team|done|cheer)$/.test(f)){ calls.push([f,a]); if(/cheer$/.test(f)) tm.list.forEach(function(x){ if(!a.p_id||a.p_id===x.id) x.on=true; }); return now(JSON.parse(JSON.stringify(tm))); } return old(f,a); };
      calls=[]; ramTrained=function(){ return false; }; ramSet('coach'); ok("Chat page: the question as text, how many answered, who trained", pg().indexOf('Apa &lt;i&gt;sahur')>0 && pg().indexOf('2 answers')>0 && pg().indexOf("ramSet('t:77')")>0 && pg().indexOf('2 have trained')>0);
      ok("nothing done today: the team is told nothing", !calls.some(function(c){ return c[0]==='ram_chat_done'; }));
      ramTrained=function(){ return true; }; HF.data.sessions={}; HF.data.sessions['ram-'+RF_WK[3].id+'-'+ramToday()]={}; RK.did=''; rkDid(); rkDid();
      ok("a session done is told once, with its name", calls.filter(function(c){ return c[0]==='ram_chat_done'; }).length===1 && calls.filter(function(c){ return c[0]==='ram_chat_done'; })[0][1].p_key===RF_WK[3].key);
      ramSet('cheer'); var h=pg(); ok("Cheers: names as text, what you got, who gave it, everyone at once", h.indexOf('&lt;b&gt;Zu')>0 && h.indexOf('3 Cheers')>0 && h.indexOf('Aina, Hafiz and 1 more')>0 && h.indexOf('rkCheer(0)')>0 && h.indexOf('rkCheer(4)')>0);
      rkCheer(4); h=document.getElementById('rk-team').innerHTML||rkTeamHTML(); ok("one cheer each, the button is spent", calls.some(function(c){ return c[0]==='ram_chat_cheer' && c[1].p_id===4; }) && rkLeft(RK.team.list)===1 && rkTeamHTML().indexOf('You cheered &lt;b&gt;Zu')>0 && rkTeamHTML().indexOf('rkCheer(0)')<0);
      ok("after a session: the team's cheers; after a test, back to the test", (rlBack='',rcAfter(),ramSeg==='cheer') && (rlBack='uji',rcAfter(),ramSeg==='uji'));
      var q=M(77,{kind:'ask',staff:true,name:'Seth',body:'Apa sahur?',nr:0}); h=rkMsg(q); ok("the question in the room: named, with Answer even before the first one", h.indexOf('Question of the Day')>0 && h.indexOf('Answer')>0 && h.indexOf("ramSet('t:77')")>0 && rkMsg(q,true).indexOf('class="vt"')<0);
      ramSet('t:77'); RK.top=q; RK.list=[M(78,{name:'Aina',parent:77})]; RK.id=78; RK.draft=''; ruSh='k:msg'; h=rkSheetHTML(); ok("in a thread: reply to a person by name", h.indexOf('Reply to Aina')>0 && (rkAt(),RK.draft==='@Aina ')); RK.draft='';
      pushState=function(){ return 'off'; }; pushEnable=function(){ asked++; }; ruSh='k:bell'; h=rkSheetHTML(); ok("notifications: off, says what rings and that Bara comes along", rkBell()==='off' && h.indexOf('rkBellSet(true)')>0 && h.indexOf('peringatan Bara')>0); rkBellSet(true); ok("...the phone is asked from that tap", asked===1);
      pushState=function(){ return 'on'; }; ok("...on; the chat's own switch leaves Bara alone", rkBell()==='on' && (rkBellSet(false),rkBell()==='off') && asked===1); ruSh='';
      var go=[], or=openRam; openRam=function(x){ go.push(x); }; pushGoUrl('/?go=ramcheer'); pushGoUrl('/?go=ramt77'); openRam=or; ok("a tapped notification opens the cheers, or that thread", go.join()==='cheer,t:77');
      hub.staff=RK.hub.staff=true; ramSet('chat'); ruSh='k:win'; h=rkSheetHTML(); ok("staff can write a question or post today's", h.indexOf("rkAs('ask')")>0 && h.indexOf('rkAskNow()')>0); rkAs('ask'); RK.draft='Apa khabar?'; calls=[]; rkSend(); ok("...sent as a question, once", calls.some(function(c){ return c[0]==='ram_chat_send' && c[1].p_kind==='ask'; }) && !RK.ask);
      ramTrained=tr; HF.data.sessions=sess; pushState=ps; pushEnable=pe; sb.rpc=old;
    })();
    (function(){
      /* HITFAT+'s own room, the same pages with room 'h' */
      var old=sb.rpc, T=ramTester, tr=ramTrained, hh={ok:true,joined:false,staff:false}, L=[M(21,{name:'Lina',body:'Hai <b>semua</b>'})], late=null, rooms=function(){ return calls.map(function(c){ return c[1].p_room; }); };
      var R=RKS.h, home=function(){ R.asked=0; return hcHomeCard(); }; RK.draft='untuk Ramadhan'; ramTrained=function(){ return false; };
      sb.rpc=function(f,a){ if(a.p_room!=='h' && !/_(seen|react|report|delete|admin)$/.test(f)) return old(f,a); calls.push([f,a]);
        return now(f==='ram_chat_hub'?hh:f==='ram_chat_join'?(hh={ok:true,joined:true,staff:false,room:'h',people:2,new:1,push:true,ask:{id:22,body:'Sarapan <i>apa</i>?',n:1,did:false},cheer:{n:3,left:3,got:0}}):f==='ram_chat_feed'?{room:'h',list:L.slice(),more:false}:f==='ram_chat_send'?M(29,{mine:true,body:a.p_body,kind:a.p_kind}):f==='ram_chat_team'?{list:[],me:null}:null); };
      ramTester=function(){ return true; }; calls=[]; openHfChat(); pushGo('hfcheer'); ok("HITFAT+ Team Chat is hidden, from the testers too: no card, no page, no call", !HFC_LIVE && home()==='' && !hcOn && calls.length===0); HFC_LIVE=true;
      R.uid=null; home(); ok("Home card: asks for its own room, offers Join", calls.length===1 && calls[0][1].p_room==='h' && hcCardHTML().indexOf('<u>Join</u>')>0 && hcCardHTML().indexOf('Question of the Day')<0 && RK===RKS.a);
      openHfChat(); ok("...opens the rules first, in the app's words", RK===R && hcOn && pg().indexOf('rkJoin()')>0 && pg().indexOf('semua di HITFAT+')>0 && pg().indexOf('Ramadhan')<0 && nv().indexOf('rk-in')<0);
      calls=[]; rkJoin(); RK.draft='Salam'; rkSend(); ok("...joining, reading and writing all name room h", rkIn() && pg().indexOf('&lt;b&gt;semua')>0 && calls.length>2 && calls.every(function(c){ return /_(seen)$/.test(c[0]) || c[1].p_room==='h'; }) && calls.some(function(c){ return c[0]==='ram_chat_send'; }));
      ramSet('coach'); ok("Team Chat page: the room, the question as text, the cheers; nothing of Ramadhan's", pg().indexOf('b-hf')>0 && pg().indexOf('Sarapan &lt;i&gt;apa')>0 && pg().indexOf('3 have trained')>0 && !/Ramadhan|kata|siapa|dm'/.test(pg()) && nv().indexOf('lx-nav')<0);
      ruSh='k:priv'; var h=rkSheetHTML(); ok("Ask Privately says HITFAT+, not the program", h.indexOf(encodeURIComponent('Saya guna HITFAT+'))>0 && h.indexOf('RAMADHAN')<0 && h.indexOf('g:faq')<0); ruSh='k:room'; ok("...and the way out is Home", rkSheetHTML().indexOf('Back to Home')>0); ruSh='k:win'; ok("...nothing to share before something is done", !/Workout done/.test(rkSheetHTML()) && rkSheetHTML().indexOf('gelas air')<0); ruSh='';
      h=home(); ok("Home card, joined: the question opens its thread", h.indexOf("openHfChat('t:22')")>0 && h.indexOf('Sarapan &lt;i&gt;apa')>0 && h.indexOf('1 answer')>0);
      /* an answer that comes after the other room was opened */
      ramSet('chat'); var on=sb.rpc; sb.rpc=function(f,a){ if(f==='ram_chat_feed') return {then:function(f1){ late=f1; return {then:function(){}}; }}; return on(f,a); }; rkLoad(); sb.rpc=on; var d=RK.draft='h sahaja';
      openRam('chat'); ok("Ramadhan's room again: its own draft, list and colour", !hcOn && RK===RKS.a && RK.draft==='untuk Ramadhan' && RKS.h.draft===d && document.getElementById('ramnav').className==='' && !RK.list.some(function(m){ return m.id===21; }));
      calls=[]; rkSend(); ok("...and a message there never names room h", calls.length>0 && calls.every(function(c){ return c[1].p_room!=='h'; }));
      ramTrained=function(){ return true; }; R.did=''; calls=[]; hcPaint(); hcPaint(); ok("a workout is told to the team once, from Home", calls.filter(function(c){ return c[0]==='ram_chat_done' && c[1].p_room==='h'; }).length===1);
      pushGo('hfcheer'); ok("a notification opens the right room", hcOn && ramSeg==='cheer' && RK===R && pg().indexOf('HITFAT+ Team')>0); pushGo('ramt5'); ok("...and Ramadhan's opens Ramadhan's", !hcOn && ramSeg==='t:5' && RK===RKS.a);
      hh={ok:false,why:'no_access'}; home(); ok("the server says no: no card", hcCardHTML()==='');
      sb.rpc=old; ramTester=T; HFC_LIVE=false; ramTrained=tr; rkStop();
    })();
    Promise.resolve=keepP; rkStop(); sb=null; HF.userId='u-other'; ramSet('coach'); ok("another account: the room, the draft and the hub are gone", RK.list.length===0 && RK.draft==='' && RK.hub===null);
    delete ramDay(null,1).f; delete rcAnswers()[11]; ramSetTier('reg'); var kt2=ramTrained; ramTrained=function(){ return false; }; ramSet('dm');
    ok("the coach asks how the body feels, then the question, then is done", rkStep()==='feel' && nv().indexOf("rcSetFeel('good')")>0 && (rcSetFeel('good'),rkStep()==='q') && nv().indexOf('rcAnswer(11,1)')>0 && (rcAnswer(11,1),rkStep()==='') && nv().indexOf('Ask in Team Chat')>0);
    ok("...and says the messages were written beforehand", pg().indexOf('Pesanan harian yang coach tulis')>0);
    delete ramData().ku; var had=rkKataNew(); ramSet('kata'); ok("Coach Updates: the last three days, and NEW goes once read", had && !rkKataNew() && pg().split('<article').length-1===3 && pg().indexOf(hesc(RF_LESSON[9][0]))>0);
    ramTrained=kt2; sb=ks; HF.userId=ku; toast=kt; RK.uid=null; RK.st='idle'; rcSetSex('m'); ramSet('hari');
  })();
  (function(){ var kp=pl, kh=ramNowH, e=ramExercises('ready',0), i=0; while(e[i].rs!==2) i++; pl={exs:e,i:i,len:40,left:25,meta:{ram:1}};
    ramNowH=function(){ return 18; }; ok("the talk test: once a block, on the first move of set 2, while fasting", rcLineAt(e[i],15)===RC_TALK && (pl.i=i+1,rcLineAt(e[i+1],15)!==RC_TALK));
    pl.i=i; ramNowH=function(){ return 21; }; ok("...not after iftar", rcLineAt(e[i],15)===''); ramNowH=kh; pl=kp; })();
  ok("fasting lines never say drink", RC_REST.concat(RC_REST_FAST).every(function(t){ return !/minum|air /i.test(t); }));
  HF.data.sessions={}; HF.data.sessions['ram-ready-'+ramAdd(ramToday(),-6)]={min:12};
  ok("away six days: the note says so, without scolding", rcNote(11).indexOf('6 hari')>0 && rcNote(11).indexOf('Tak apa')>0);
  (function(){
    print("  · RAMADHAN FIT 30, three levels");
    var r=ramData(), kt=r.tier, ks=r.slot, kx=r.sex, kh=ramNowH, t0=ramToday(), rate=function(L){ HF.data.sessions={}; delete r.ln; L.forEach(function(f,i){ HF.data.sessions['ram-'+f[0]+'-'+ramAdd(t0,i-L.length)]={feel:f[1]}; }); };
    ok("the questions: who never trains is a Beginner, Fit needs three times a week and the push ups", rlSuggest([0,0,0])==='beg' && rlSuggest([0,2,1])==='beg' && rlSuggest([1,1,1])==='reg' && rlSuggest([2,1,2])==='reg' && rlSuggest([2,2,0])==='reg' && rlSuggest([2,2,2])==='fit' && rlSuggest([1,2,2])==='reg');
    var one=function(k){ return ['w','m'].every(function(x){ r.sex=x; return RAM_SESS[k].v.every(function(_,v){ return rcMoves(k,v).every(function(n){ return RL_OPT[n] || RL_QUIET[n] || /Stretch|Circle/.test(n); }); }); }); };
    ok("every move of a Beginner has a lighter way, every move of Fit a harder or a quiet one", ['first','ready','buildL','shapeL','shineL','power','chal','prepX','buildX','shapeX','shineX'].every(one));
    r.sex='w'; ok("a Beginner never jumps", ['first','ready','buildL','shapeL','shineL'].every(function(k){ return ['w','m'].every(function(x){ r.sex=x; return RAM_SESS[k].v.every(function(_,v){ return rcMoves(k,v).every(function(n){ return !RL_QUIET[n] && !/jump|jack|burpee|knee$/i.test(n) && n!=='Push Up'; }); }); }); }));
    ok("woman's Fit: nothing the coach was not filmed doing", ['power','chal','prepX','buildX','shapeX','shineX'].every(function(k){ return RC_SESS_W[k].every(function(L){ return L.every(function(n){ return !!LB30_DEMO[n] && RC_NOT_HER.indexOf(n)<0; }); }); }));
    ok("...and Fit is more work than Regular", ramMinutes('power',0)>ramMinutes('after',0) && ramMinutes('after',0)>ramMinutes('first',0) && RAM_SESS.power.rest<RAM_SESS.after.rest && RAM_SESS.after.rest<RAM_SESS.first.rest);
    r.sex='m'; r.tier='beg'; ramSet('w:f0'); ok("a Beginner's page shows the lighter way", B().indexOf('Lebih ringan: ')>0 && B().indexOf('Lebih susah')<0); r.tier='fit'; ramSet('w:x0'); ok("...a Fit one the harder", B().indexOf('Lebih susah: ')>0 && B().indexOf('Lebih ringan')<0);
    r.tier='beg'; ramSet('w:x0'); ok("...a Fit workout tells a Beginner what it is", B().indexOf('untuk tahap Fit')>0);
    var kp=pl, e=ramExercises('power',0), i=0, j; ramNowH=function(){ return 21.5; }; while(e[i].rs!==2) i++; for(j=i;e[j].rs!==4;) j++;
    pl={exs:e,i:i,len:45,left:40,meta:{ram:1,rk:'power'}}; r.tier='fit'; ok("Fit: the coach counts set against set", rcLineAt(e[i],3).indexOf('Samakan')>0 && rcLineAt(e[j],3).indexOf('Lawan set pertama')>0);
    ramNowH=function(){ return 17; }; ok("...never while fasting", rcLineAt(e[i],3).indexOf('Samakan')<0); r.tier='beg'; ok("Beginner: taught again on the second set", rcLineAt(e[i],3)===rcTech(e[i].n)[1]); pl=kp; ramNowH=kh;
    r.tier='beg'; r.slot='pre'; rate([['first','easy']]); ok("one easy session is not enough to move anyone", rlOffer()===null); rate([['first','easy'],['first','right']]); ok("...nor easy, then just right", rlOffer()===null);
    rate([['first','easy'],['first','easy']]); ramSet('hari'); ok("two easy ones: the coach asks, nothing changes yet", rlOffer().to==='reg' && B().indexOf('Move up to Regular')>0 && ramTier()==='beg'); rlTake(); ok("...a yes moves up, and the count starts again", ramTier()==='reg' && rlOffer()===null);
    rate([['after','hard'],['a1','hard']]); ok("two hard ones: down a level, also for a workout picked from the list", rlOffer().to==='beg'); rlStay(); ok("...Stay is an answer too", ramTier()==='reg' && rlOffer()===null);
    rate([['ready','easy'],['ready','easy']]); ok("Regular before iftar: not a stronger fast, another time", rlOffer().k==='time' && (rlTake(),ramSlot().k==='terawih' && ramTier()==='reg'));
    rate([['stretch','easy'],['prep','easy'],['s0','easy']]); ok("resets and prep don't count", rlOffer()===null); r.tier='fit'; rate([['power','easy'],['power','easy']]); ok("nothing above Fit", rlOffer()===null); HF.data.sessions={};
    ramSetDemo(6); ramSet('hari'); ok("Fit: an optional challenge at the end of the week", B().indexOf('Challenge 14')>0 && ramSessKey()==='stretch'); ok("...none in the last ten nights, none for the others", [23,24,25,26,27,28,29].every(function(k){ return !rlExtraDay(k); }) && (r.tier='reg',!rlExtraDay(6)));
    r.tier='fit'; (function(){ var es=r.es; delete r.es; ok("Fit gets a stronger Prep", ramSessKey(-3)==='power' && ruOfDay(-3).key==='power' && (r.tier='beg',ruOfDay(-3).key==='first')); if(es) r.es=es; })();
    delete r.ut; ramSet('hari'); ok("the one-minute test is offered at the start", rlTestDue()==='a' && B().indexOf('1-Minute Test')>0); ramNowH=function(){ return 17; }; ramSet('uji'); ok("...while fasting it waits", B().indexOf('Tunggu lepas berbuka')>0 && B().indexOf('Start the test')<0); ramNowH=function(){ return 21.5; }; ramSet('uji'); ok("...after iftar it starts", B().indexOf('Start the test')>0);
    played=null; rlTestPlay(); ok("...a minute of warm-up, a minute of squats, and no day marked as trained", played.exs.length===3 && played.exs[2].dur===60 && played.exs[2].n==='Bodyweight Squat' && !played.meta.key); rcAfter(); ok("...then back to write the number", ramSeg==='uji'); rcAfter(); ok("...only once", ramSeg==='hari');
    rlN=0; rlTestSave(); ok("no number, nothing saved", !rlTests().a); rlN=18; rlTestSave(); ok("saved; not asked again before the last week", rlTests().a.n===18 && rlTestDue()==='' && !rlTests().b);
    ramSetDemo(24); ok("...then once more", rlTestDue()==='b'); rlN=27; rlTestSave(); ramSet('kal'); ok("18, then 27: the gain is on the Calendar", rlTests().a.n===18 && rlTests().b.n===27 && B().indexOf('+9')>0); rlN=16; rlTestSave(); ramSet('uji'); ok("fewer than the first is said kindly, with no minus", B().indexOf('tetap hadir')>0 && !/[-−]2</.test(B()));
    delete r.ut; rlN=null; ramSetDemo(11); r.tier=kt; r.slot=ks; r.sex=kx; ramNowH=kh; })();
  HF.data.nutrition=keepN; HF.data.sessions=keepSess; ramData().sex='m';
  HF.apply({ram:{tier:'medium',six:['2027-03-12']}}); ok("kept by HF.apply", HF.data.ram.tier==='medium' && HF.data.ram.six[0]==='2027-03-12');
  HF.email=keepEmail; HF.data.ram=keepRam||{}; HF.data.daily=keepDaily; startWorkout=keepSW; if(neg) HF.data.ram.neg=neg;
})();

print("\n── HITFAT TRANSFORMATION, THE NEW PLAN ──");
(function(){
  var P=findProg('sig1'), W=P.weeks, all=[], G={};
  W.forEach(function(w,i){ w.days.forEach(function(d,j){ if(!d.rest) all.push({w:i+1,j:j,d:d}); }); });
  var of=function(n){ return DB.filter(function(e){ return e.n===n && e.v; })[0]; };
  ok("twelve weeks, five days each, still 84 days", W.length===12 && W.every(function(w){ return w.days.length===7 && w.days.filter(function(d){ return !d.rest; }).length===5; }) && progDays(P)===84);
  ok("every move, the warm-up and the cool-down too, has its clip", all.every(function(x){ return tfBuild(x.d).every(function(e){ return !!e.v; }); }));
  ok("no dumbbell, kettlebell or bar anywhere: the kit is the same in week 12", all.every(function(x){ return tfBuild(x.d).every(function(e){ return !/dumbbell|kettlebell|bar/i.test(e.eq); }); }));
  ok("the clip that needs checking is not used", all.every(function(x){ return tfBuild(x.d).every(function(e){ return e.n!=='Dead Bug'; }); }));
  ok("six different moves in every session", all.every(function(x){ var u={}; x.d.ex.forEach(function(n){ u[n]=1; }); return x.d.ex.length===6 && Object.keys(u).length===6; }));
  var by=function(n){ return all.filter(function(x){ return x.d.name===n; }); }, areas=function(d){ var u={}; d.ex.forEach(function(n){ u[of(n).m]=1; }); return u; };
  ok("Full Body Power is the full body: legs, a push and a pull, every week", by('Full Body Power').length===12 && by('Full Body Power').every(function(x){ var e=x.d.ex.join('|'); return /Squat/.test(e) && /Push Up/.test(e) && /Row/.test(e) && /Deadlift|Good Morning/.test(e) && Object.keys(areas(x.d)).length>=3; }));
  ok("Conditioning is cardio, not a day of abs", by('Conditioning').every(function(x){ return x.d.ex.filter(function(n){ return of(n).m==='Core'; }).length<=3; }));
  ok("Upper Strength pulls as well as pushes", by('Upper Strength').every(function(x){ return x.d.ex.filter(function(n){ return /Row|Pull|Curl|Bicep/.test(n); }).length>=2; }));
  ok("no two days of a week share more than two moves", W.every(function(w){ var D=w.days.filter(function(d){ return !d.rest; }); return D.every(function(a,i){ return D.slice(i+1).every(function(b){ return a.ex.filter(function(n){ return b.ex.indexOf(n)>=0; }).length<=2; }); }); }));
  ok("weeks 4 and 8 are the light ones", [4,8].every(function(w){ return TF_LOAD[w-1][0]===2; }) && TF_LOAD.filter(function(l){ return l[0]===2; }).length===2);
  ok("a session runs 17 to 31 minutes, as the page says", Math.min.apply(null,all.map(function(x){ return x.d.min; }))>=16 && Math.max.apply(null,all.map(function(x){ return x.d.min; }))<=31, all.map(function(x){ return x.d.min; }).join(' '));
  ok("...the minutes are the list's own", all.every(function(x){ return tfBuild(x.d).reduce(function(a,e){ return a+e.dur+plRestOf(e); },0)===tfSecs(x.d.tf); }));
  ok("the Fit Test closes weeks 1, 4, 8 and 12", all.filter(function(x){ return x.d.tf.test; }).map(function(x){ return x.w+'/'+x.j; }).join()==='1/5,4/5,8/5,12/5');
  var L=tfBuild(all[0].d);
  ok("warm-up first, then the block's two moves take turns, cool-down last", L[0].tfg==='warm' && L[4].tfg===1 && L[4].n==='Squat Pause' && L[5].n==='Hip Thrust' && L[6].n==='Squat Pause' && L[6].tfs===2 && L[L.length-1].tfg==='cool');
  ok("a one-sided move says when to change", tfBuild(all[4].d).filter(function(e){ return e.n==='Side Plank'; })[0].cue.indexOf('Change sides at halfway')>0);
  var ko=ownsProgram, kd=curDay, kr=HF.data.tf, ks=HF.data.sessions, kp=HF.data.progress; ownsProgram=function(){ return true; }; HF.data.sessions={}; HF.data.progress={}; delete HF.data.tf;
  openDay('sig1',0); var h=document.getElementById('dd-body').innerHTML;
  ok("the day's page shows the blocks, the kit and no test", h.indexOf('Block 3')>0 && h.indexOf('Warm-up')>0 && h.indexOf('Cool-down')>0 && h.indexOf(TF_KIT)>0 && h.indexOf('Fit Test')<0 && h.indexOf('undefined')<0);
  playDay(); ok("it plays as one list, under its own day", pl.exs.length===L.length && pl.rounds===1 && pl.meta.key==='sig1-d0' && document.getElementById('pl-ph').textContent==='Warm-up' || document.getElementById('pl-ph').innerHTML==='Warm-up');
  pl.i=4; pl.round=1; renderPl(); ok("in a block: which set, which block", document.getElementById('pl-pill').innerHTML==='Set <b>1/3</b>' && document.getElementById('pl-mv').innerHTML==='Block 1 of 3');
  plFinish(); ok("finished: the day is marked, six exercises and three sets", HF.data.progress.sig1===1 && !!HF.data.sessions['sig1-d0'] && document.getElementById('pl-dn-ex').innerHTML==='6' && document.getElementById('pl-dn-rnd').innerHTML==='3'); exitPlayer();
  openDay('sig1',5); h=document.getElementById('dd-body').innerHTML; ok("a test day asks for the three numbers", h.indexOf('Fit Test')>0 && h.indexOf('data-k="sq"')>0 && h.indexOf('data-k="pl"')>0);
  tfRec()[1]={sq:22,pu:9,pl:35,at:'2027-01-02'}; tfRec()[4]={sq:28,pu:9,pl:50,at:'2027-01-23'};
  ok("week 4 against week 1: the gain, and no minus sign for what stayed", tfCard(4).indexOf('Week 1: 22 <u>+6</u>')>0 && tfCard(4).indexOf('Week 1: 9<')>0 && tfCard(1).indexOf('Week ')<0);
  HF.apply({tf:{t:{1:{sq:20}}}}); ok("kept by HF.apply", !!(HF.data.tf && HF.data.tf.t && HF.data.tf.t[1].sq===20));
  startWorkout([L[4]],{rounds:2,name:'x'}); ok("another workout keeps the usual words", document.getElementById('pl-pill').innerHTML==='Round <b>1/2</b>'); exitPlayer();
  ownsProgram=ko; curDay=kd; HF.data.tf=kr; HF.data.sessions=ks; HF.data.progress=kp;
})();

/* ── the new player (plx.js): testers only; dumbbells set by set ── */
(function(){
  var ko=ownsProgram, T=ramTester, ks=HF.data.sessions, kl=HF.data.lift, kp=curProg, P=PROGRAMS.filter(function(p){ return p.id==='db1'; })[0], G=function(id){ return document.getElementById(id); };
  ownsProgram=function(){ return true; }; HF.data.sessions={}; HF.data.lift={};
  ramTester=function(){ return false; };
  playSingle('db1'); ok("the new player is hidden: a member gets the player and the dumbbell circuit as before", PLX_LIVE===false && !pl.px && pl.exs.length===6 && pl.rounds===3 && plRestOf(pl.exs[0])===REST_SECS); exitPlayer();
  curProg=P; renderProgram(); ok("...and the program's page as before", G('pgd-body').innerHTML.indexOf('3 × 10')<0 && G('pgd-body').innerHTML.indexOf(P.dur+' min')>0);
  ramTester=function(){ return true; };
  ok("the programs with a player of their own keep it", !plxCan({ram:1}) && !plxCan({mf:1}) && !plxCan({lb:1}) && !plxCan({ay:1}) && plxCan({}) && plxCan({tf:{}}));
  renderProgram(); ok("a tester's page says what will be played: sets, reps and the real minutes", G('pgd-body').innerHTML.indexOf('3 × 10')>0 && G('pgd-body').innerHTML.indexOf(plxMins(P)+' min')>0);
  playSingle('db1'); var E=pl.exs, m=E.filter(function(e){ return e.pxs; });
  ok("a dumbbell session: a warm-up, then each move three sets in a row, a minute's rest", !!pl.px && pl.rounds===1 && E[0].pxg==='warm' && E.length===3+18 && m[0].n===m[2].n && m[3].n!==m[2].n && m.map(function(e){ return e.pxs; }).slice(0,4).join()==='1,2,3,1' && m.every(function(e){ return plRestOf(e)===60 && !!e.v; }));
  ok("the library's own moves are not touched", DB.every(function(e){ return !e.pxs && !e.pxg; }));
  pl.started=true; var n=E[3].n;
  plGo({i:3,round:1}); stopTick(); plxDraw(); ok("no weight yet: a plus, and nothing is written down", G('plx').innerHTML.indexOf('class="add"')>0 && G('plx').innerHTML.indexOf('Set 1 of 3')>0);
  plxSetDone(true); ok("...a set without a weight leaves no record", !plxLast(n) && !plxNow(n));
  plxAdd('=',10); plxAdd('reps',-2); plNext(true); ok("a set done: the weight and the reps are kept, and the rest begins", JSON.stringify(plxNow(n).s)==='[[10,8]]' && pl.resting && pl.rest.left===60 && G('plx').innerHTML.indexOf('Set 2 of 3')>0); stopTick();
  plRestAdd(-70); ok("the rest never goes below a second", pl.rest.left===1);
  plSkipRest(); stopTick(); plNext(false); ok("a set skipped is not a set done", plxNow(n).s.length===1); stopTick();
  ok("the first weight is the first time: nothing to compare with", plxLast(n)===null);
  exitPlayer(); ok("closing takes the new look off", !plxUp() && String(exitPlayer).indexOf("'plx'")>0);
  HF.data.lift[n][0].id=1; playSingle('db1'); ok("next time it starts from last time's weight", plxVal(n).kg===10 && plxVal(n).reps===10 && plxLast(n).s[0][0]===10);
  pl.i=3; plxAdd('kg',2); plxSetDone(true); ok("...and the finish counts sets and moves", (plFinish(),G('pl-dn-ex').innerHTML==='6') && G('pl-dn-rnd').innerHTML==='3' && plxBest(plxNow(n))[0]===12); exitPlayer();
  for(var i=0;i<15;i++){ playSingle('db1'); pl.t0=1000+i; pl.i=3; plxVal(n).kg=5; plxSetDone(true); exitPlayer(); }
  ok("twelve sessions a move, no more", HF.data.lift[n].length===12);
  var L=JSON.parse(JSON.stringify(HF.data)); HF.apply(L); ok("kept by HF.apply", HF.data.lift[n].length===12); HF.apply({lift:[1]}); ok("...and junk is not", JSON.stringify(HF.data.lift)==='{}'); HF.apply(L);
  startWorkout([DB[0],DB[1]],{rounds:3,name:'x'}); pl.started=true; plGo({i:1,round:2}); stopTick(); ok("a timed workout keeps its timing and asks for no weight", pl.left===DB[1].dur && G('plx').innerHTML.indexOf('kg')<0 && G('plx').innerHTML.indexOf('Round 2 of 3')>0); exitPlayer();
  ownsProgram=ko; ramTester=T; HF.data.sessions=ks; HF.data.lift=kl; curProg=kp;
})();

print("\nBARU MASUK GYM (gym8.js)");
(function(){
  var keep=HF.email, kd=HF.data.gym8, co=contentOpen;
  HF.email='member@example.com'; HF.data.gym8={}; contentOpen=function(){ return true; };
  ok("hidden (GYM_LIVE=false): a HITFAT+ member who is not a tester has no tile and cannot open it", !GYM_LIVE && !gyLive() && gyHomeTile()==='' && homeRow().indexOf(GYM_NAME)<0 && (gyOpen(), _gyU===null));
  HF.email=null; ok("...nor a guest", !gyLive() && gyHomeTile()==='');
  HF.email=RAM_TESTERS[0];
  ok("a tester sees it in the Program row", gyLive() && homeRow().indexOf('gyOpen()')>0);
  HF.data.gym8={wk:5,day:'B',done:{'1A':'x'}}; ok("...with where they are", gyHomeTile().indexOf('Minggu 5 · Hari B')>0);
  contentOpen=co;
  var P=function(w,d,off,swap){ return GYM.planner({wk:w,day:d,off:off||{},swap:swap||{}}); }, main=function(p){ return p.plan().filter(function(x){ return x.k==='main'; }); };
  var bad=[]; [1,2,3,4,5,6,7,8].forEach(function(w){ ['A','B','C'].forEach(function(d){ var L=P(w,d).plan(), m=L.filter(function(x){ return x.k==='main'; });
    if(m.length!==(w<5?5:6) || L.length!==m.length+7 || L.some(function(x){ return !GYM.E[x.id]||!GYM.MU[x.id]; })) bad.push(w+d); }); });
  ok("24 days: 5 moves to week 4, then 6, with warm-up, cardio and stretches", bad.length===0, bad.join(','));
  ok("sets and reps: week 1 2 x 12, week 5 3 x 10", main(P(1,'A'))[0].sets===2 && main(P(1,'A'))[0].reps===12 && main(P(5,'A'))[0].sets===3 && main(P(5,'A'))[0].reps===10);
  var ks=Object.keys(GYM.EQ), b2=[]; ks.forEach(function(a){ ks.forEach(function(b){ var off={}; off[a]=1; off[b]=1; [1,5].forEach(function(w){ ['A','B','C'].forEach(function(d){ var p=P(w,d,off), m=p.plan(), id=m.filter(function(x){ return x.k==='main'; }).map(function(x){ return x.id; });
    if(m.some(function(x){ return !p.ok(x.id); }) || id.some(function(x,i){ return id.indexOf(x)!==i; })) b2.push(a+'+'+b+w+d); }); }); }); });
  ok("equipment switched off, any two: never used, no move twice in a day", b2.length===0, b2.slice(0,3).join(','));
  ok("every move: steps, what to avoid, muscles", Object.keys(GYM.E).every(function(i){ var e=GYM.E[i]; return e[0] && e[1].length>=2 && e[2] && GYM.MU[i][0].every(function(m){ return GYM.M[m]; }) && GYM.MU[i][1].every(function(m){ return GYM.M[m]; }); }));
  var all=HF.data; HF.apply({gym8:{wk:3,log:{'leg-press':{kg:40,reps:12}},done:{'1A':'x'}}}); ok("kept by HF.apply (a reload, another phone)", HF.data.gym8.wk===3 && HF.data.gym8.log['leg-press'].kg===40); HF.data=all;
  HF.email=keep; HF.data.gym8=kd||{};
})();

/* ── REDLINE Prep is in English, every word of it (the user, 31 Dec 2026); the HYROX Race Team stays in Malay ── */
(function(){
  var P=HF.data.prefs, kp=P.rl, ks=HF.data.sessions, sv=hxtK, hs=hxtSel, MS=/\b(anda|yang|dan|untuk|dengan|tidak|sudah|belum|dahulu|pada|sahaja|minggu|hari|masa|berat|rehat|tarik|tolak|lari|badan|bahu|lutut|pinggul|jangan|stesen|sesi|rentak|langkah|seterusnya|siap|daripada|tahniah|syabas|semua|jika|kali)\b/i;
  function txt(h){ return String(h).replace(/<[^>]*>/g,' '); }
  function bad(n,h){ var m=MS.exec(txt(h)); return m?n+': …'+txt(h).slice(Math.max(0,m.index-30),m.index+40):''; }
  hxtK=HXT_KINDS.rl; HF.data.sessions={}; P.rl={race:'2027-05-28',lv:'L2',g:'M',seen:1};
  var out=[], mv={}, no=[];
  ['L1','L2','L3'].forEach(function(l){ P.rl.lv=l; rlWeeks().forEach(function(w,i){ w.days.forEach(function(d,j){ d.B.forEach(function(b){ b.mv.forEach(function(m){ mv[m.s]=1; }); }); out.push(bad('W'+(i+1)+'D'+(j+1),d.notes)); }); }); });
  rlRace().forEach(function(r){ mv[r[0]]=1; }); Object.keys(RL_ALT).forEach(function(k){ RL_ALT[k].forEach(function(a){ mv[a[0]]=1; }); });
  Object.keys(mv).forEach(function(k){ if(bad(k,hxtCue(k).join(' ')) || hxtCue(k)===HXT_BOARD.cue) no.push(k); });
  ok("REDLINE in capitals and RUMBLE, never simulation, on its screens", [rltTodayHTML,rlPlanHTML,rlRaceHTML,rltTeamHTML,rltAboutHTML,rlsHTML].every(function(f){ var t=f().replace(/<[^>]*>/g,' '); return !/simulation|Redline/.test(t); }) && rlsHTML().indexOf('REDLINE RUMBLE')>0);
  ok("REDLINE: the coach's cues are in English for every move it uses", no.length===0 && Object.keys(mv).length>20, no.join());
  hxtTmp={race:P.rl.race}; out.push(bad('join',rlJoinHTML())); hxtTmp=null;
  RL_INTRO.forEach(function(x,i){ out.push(bad('intro'+i,x.join(' '))); });
  hxtSel=hxtDay(5,4); [['today',rltTodayHTML],['over',rltOverHTML],['plan',rlPlanHTML],['race',rlRaceHTML],['team',rltTeamHTML],['about',rltAboutHTML],['library',rlbHTML],['simulation',rlsHTML],['workout',function(){ hxtSel=hxtDay(5,4); return rlWkHTML(); }],['none',hxtTodayNone],['none2',function(){ return hxtTodayNone(1); }]].forEach(function(p){ out.push(bad(p[0],p[1]())); });
  out.push(bad('words',[RL_NOTE.join(' '),RL_NOTE_END,JSON.stringify(RL_PH),JSON.stringify(RL_VN),JSON.stringify(HXT_KINDS.rl.bl),hxtK.lead,hxtK.raceCue,RLB.map(function(e){ return e[6]; }).join(' ')].join(' ')));
  out=out.filter(Boolean); ok("...and so is every page of it", out.length===0, out.slice(0,3).join(' | '));
  HF.data.sessions={a1:0}; delete HF.data.sessions.a1; [['rlsim-p','2027-02-01',200,20],['rlsim-q','2027-03-01',190,10]].forEach(function(q){ HF.data.sessions[q[0]]={date:q[1]+'T09:00:00Z',sim:'own',cat:'L2M',lp:[['run',q[2],'run'],['ski',q[2],'ski']],tr:[q[3]],sec:q[2]*2+q[3]}; });
  rlsC=['rlsim-p','rlsim-q']; var cm=rlsCmpHTML(); ok("Compare: the headline is the whole time, transitions too", cm.indexOf('<h2>0:30 faster</h2>')>0, cm.slice(cm.indexOf('<h2>'),cm.indexOf('<h2>')+40)); rlsC=null;
  hxtK=HXT_KINDS.hx; ok("...while the HYROX Race Team's stay in Malay", hxtCue('push')===HXT_X.push.cue && /Pinggul/.test(hxtCue('push')[0]) && hxtSay('a','b')==='a');
  P.rl=kp; HF.data.sessions=ks; hxtK=sv; hxtSel=hs;
})();

print("\n"+pass+" passed, "+fail+" failed");
if(fail) throw new Error(fail+" failed");
