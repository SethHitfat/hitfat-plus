/* ═══════════════ RAMADHAN FIT 30: ITS OWN FRAME ═══════════════
   23 Dec 2026, Seth, with a recording of Ladder's app: "aku nak 100% semua sama
   dengan video aku bagi, dan try buat darkmode balik sebijik mcm video tu".
   So: black by default whatever the app's own theme is, a lime accent, and the
   same screens in the same order. Light stays as a choice (foot of Edit Plan).

   What is followed is the look and the order of the screens. The name, mark,
   people, words, sessions and numbers are HITFAT's; nothing that is Ladder's
   (logo, names, photographs, videos, texts) is in here, and nothing is made up
   to fill a place: no invented completions, rewards or trial. Only this program
   looks like this (design.css scopes it all to #ramp and #ramnav).

     Header      HF mark (back to HITFAT+) · Ramadhan ⌄ (everything else) · invite
     Workout     countdown · week · the day's card · days to Raya · water ·
                 the library: search and shelves · nutrition · coach · Raya
     Coach       what the coach says today, how the body feels, the lesson
     Calendar · Nutrition
     All Workouts (a sheet)   21 workouts, filters, search in BM or English
     A workout   full photograph, five actions, START WORKOUT
   A session that is for after iftar is never offered with a plain Start while
   the fast is on. ES5. */

/* ── more workouts, on top of the twelve of the plan. Man's moves here, woman's
   just below; the same filmed clips and rules as ramcoach.js ── */
var RU_MORE={
  legs:  {n:'Strong Legs 10',    r:2, w:40, rest:20, v:[['Squat Pause','Reverse Lunges','Backpack Good Morning','Side Lunges','Calf Raises']]},
  glutes:{n:'Glutes 10',         r:2, w:40, rest:20, v:[['Hip Thrust','Backpack Deadlift','Squat Pause','Side Lunges','Bird Dog']]},
  upper: {n:'Upper Body 10',     r:2, w:40, rest:20, v:[['Knee Push Ups','Bottle Bent Over Row','Bottle Shoulder Press','Bottle Lateral Raises','Wall Push Up']]},
  core:  {n:'Calm Core 8',       r:2, w:40, rest:20, v:[['Dead Bug','Plank','Bird Dog','Side Plank']]},
  stand: {n:'Standing 10',       r:2, w:40, rest:20, v:[['Bodyweight Squat','Wall Push Up','Bottle Shoulder Press','Bottle Lateral Raises','Calf Raises']]},
  full:  {n:'Full Body 15',      r:3, w:40, rest:20, v:[['Bodyweight Squat','Knee Push Ups','Backpack Deadlift','Bottle Bent Over Row','Plank']]},
  wake:  {n:'Sahur Wake-Up 5',   r:1, w:45, rest:15, v:[['Bottle Shoulder Rotation','Bird Dog','Bodyweight Squat','Wall Push Up','Calf Raises']]},
  desk:  {n:'Desk Reset 4',      r:1, w:35, rest:5,  v:[['Bottle Shoulder Rotation','Wall Push Up','Calf Raises','Bodyweight Squat','Bird Dog','Dead Bug']]},
  raya:  {n:'Raya Ready 12',     r:3, w:40, rest:20, v:[['Bodyweight Squat','High Knee','Knee Push Ups','Fast Feet']]}};
var RU_MORE_W={
  legs:  [['Bodyweight Squat','Reverse Lunges','Side Lunges','Squat Pulse','Calf Raises']],
  glutes:[['Hip Thrust','Curtsy Lunges','Single Leg Glutes Bridge','Side Lunges','Squat Hold']],
  upper: [['Knee Push Ups','Arm Forward Circle','High Plank','Arm Back Circle','Plank']],
  core:  [['Bicycle Crunch','Plank','Mountain Climber','Side Plank']],
  stand: [['Bodyweight Squat','Side Lunges','Calf Raises','Side Abs Stretch','Squat Hold']],
  full:  [['Bodyweight Squat','Knee Push Ups','Hip Thrust','Alternating Lunges','Plank']],
  wake:  [['Arm Back Circle','Side Abs Stretch','Bodyweight Squat','Hip Thrust','Calf Raises']],
  desk:  [['Arm Forward Circle','Arm Back Circle','Side Abs Stretch','Back Stretch','Calf Raises','Butterfly Stretch']],
  raya:  [['Bodyweight Squat','Mountain Climber','Reverse Lunges','Bicycle Crunch']]};
var RU_WHY={
  legs:'Kaki ialah otot terbesar kita. Turun perlahan, bangun dengan tumit.', glutes:'Punggung yang kuat bantu pinggang. Rasa punggung yang bekerja, bukan belakang.',
  upper:'Dada, bahu dan tangan. Badan lurus, siku terkawal.', core:'Perut dan pinggang. Perlahan lebih susah dari laju, dan lebih selamat.',
  stand:'Semua gerakan berdiri. Tak perlu tikar, boleh buat di mana-mana.', full:'Satu badan dalam satu sesi. Kekalkan rentak yang awak boleh pegang sampai habis.',
  wake:'Bangunkan sendi dulu, bukan kejar peluh. Lima minit, lepas tu makan sahur.', desk:'Lama duduk buat badan kaku. Empat minit untuk buka bahu dan pinggang.',
  raya:'Pendek dan bertenaga. Sesuai sebelum keluar beraya.'};
(function(){ for(var k in RU_MORE){ var s=RU_MORE[k]; s.warm=false; s.min=+/(\d+)$/.exec(s.n)[1];
  RAM_SESS[k]=s; RC_SESS_W[k]=RU_MORE_W[k]; RC_BLOCK[k]=[s.v[0].length]; RC_BLOCK_N[k]=[s.n.replace(/ \d+$/,'')]; RC_BLOCK_WHY[k]=[RU_WHY[k]]; } })();

/* ── every workout: [id, session, version, shelf, when, focus, man's picture,
   woman's picture, words the search also knows]. "post" = after iftar only ── */
var RU_LIST=[
  ['r0','ready',0,'pre','pre','Full Body','ready-a','squat','ringan light'],
  ['r1','ready',1,'pre','pre','Full Body','ready-b','rlunge','ringan light'],
  ['r2','ready',2,'pre','pre','Full Body','ready-c','pulse','ringan light'],
  ['s-stand','stand',0,'pre','pre','Full Body','stand','side','berdiri tikar ringan light office pejabat'],
  ['a0','after',0,'post','post','Full Body','after-a','hplank','berat hard peluh sweat kardio cardio kuat'],
  ['a1','after',1,'post','post','Full Body','after-b','kpush','berat hard peluh sweat kardio cardio kuat'],
  ['a2','after',2,'post','post','Full Body','after-c','curtsy','berat hard peluh sweat kardio cardio kuat'],
  ['s-full','full',0,'post','post','Full Body','full','plank','berat hard peluh sweat kuat'],
  ['s-legs','legs',0,'focus','post','Legs','legs','lunge','kuat'],
  ['s-glutes','glutes',0,'focus','post','Glutes','glutes','bridge','kuat pinggul hip'],
  ['s-upper','upper',0,'focus','post','Upper Body','upper','arm','kuat'],
  ['s-core','core',0,'focus','pre','Core','core','bike','ringan light'],
  ['s0','stretch',0,'reset','any','Mobility','reset-a','butter','ringan light tidur malam night'],
  ['s1','stretch',1,'reset','any','Mobility','reset-b','back','ringan light tidur malam night'],
  ['s2','stretch',2,'reset','any','Mobility','reset-c','arm','ringan light tidur malam night'],
  ['s-desk','desk',0,'reset','pre','Mobility','desk','stand','ringan light office pejabat duduk meja'],
  ['s-wake','wake',0,'reset','pre','Mobility','wake','abs','ringan light pagi morning bangun'],
  ['p0','prep',0,'prep','any','Full Body','prep-a','squat','ringan light sedia mula beginner baru'],
  ['p1','prep',1,'prep','any','Full Body','prep-b','splank','ringan light sedia mula beginner baru'],
  ['p2','prep',2,'prep','any','Full Body','prep-c','kpush','ringan light sedia mula beginner baru'],
  ['s-raya','raya',0,'prep','post','Full Body','raya','climb','syawal hari raya kardio cardio peluh sweat']];
var RU_SHELF=[['pre','Before Iftar'],['post','After Iftar'],['focus','Strength & Core'],['reset','Reset & Recovery'],['prep','Prep & Raya']];
var RU_WHEN={pre:'Any time',post:'After iftar',any:'Any time'};
RF_WK=RU_LIST.map(function(x){ return {id:x[0],key:x[1],v:x[2],shelf:x[3],when:x[4],focus:x[5],pic:x[6],w:x[7],words:x[8]}; });

function ruShelf(k){ return RF_WK.filter(function(w){ return k==='fav'?ruIsFav(w.id):w.shelf===k; }); }
/* the workouts a member has put a heart on */
function ruFavs(){ var r=ramData(); return r.fav||(r.fav=[]); }
function ruIsFav(id){ return ruFavs().indexOf(id)>=0; }
function ruFav(id){ var L=ruFavs(), i=L.indexOf(id); if(i<0) L.push(id); else L.splice(i,1); HF.save(); toast(i<0?'Added to Favorites':'Removed from Favorites'); renderRam(); }
function ruShelfName(k){ if(k==='fav') return 'Favorites'; for(var i=0;i<RU_SHELF.length;i++) if(RU_SHELF[i][0]===k) return RU_SHELF[i][1]; return ''; }
function ruEquip(w){ if(rcC()==='w') return 'No equipment';
  var M=RAM_SESS[w.key].v[w.v].concat(RAM_SESS[w.key].warm?RAM_WARM[w.v]:[]).join(' '), L=[]; if(/Backpack/.test(M)) L.push('Backpack'); if(/Bottle/.test(M)) L.push('Bottles'); if(/Chair|Bulgarian/.test(M)) L.push('Chair'); return L.join(', ')||'No equipment'; }
function ruPic(w){ return 'background-image:url(\''+rfWkPic(w)+'\')'; }
/* the workout of a day of the program; none on a Move Daily day */
function ruOfDay(k){ var key=ramSessKey(k), i; if(!key) return null; for(i=0;i<RF_WK.length;i++) if(RF_WK[i].key===key && RF_WK[i].v===ramV(k)%RAM_SESS[key].v.length) return RF_WK[i]; return null; }
/* for after iftar only, and the fast is on now */
/* just eaten: from Maghrib until an hour and a half later */
function ruFull(){ if(ramPhase()!=='ram') return false; var m=ramTimes().maghrib, h=ramNowH(); return h>=m && h<m+1.5; }
function ruLock(w){ return !!w && w.when==='post' && rcFasting(); }

/* ── icons: filled for the four places at the bottom, plain lines elsewhere ── */
var RU_FILL={
  hari:'<circle cx="12" cy="5" r="2.6"/><path d="M8.6 9h6.8l2.1 3.2-1.5 1.2-1.3-1.5V15l1.7 6h-2.7L12 16.6 10.3 21H7.6l1.7-6v-3.1L8 13.4l-1.5-1.2z"/><rect x="1" y="10.4" width="2" height="4.6" rx="1"/><rect x="3.6" y="9.2" width="2.1" height="7" rx="1"/><rect x="18.3" y="9.2" width="2.1" height="7" rx="1"/><rect x="21" y="10.4" width="2" height="4.6" rx="1"/>',
  coach:'<path fill-rule="evenodd" d="M12 3.2c5.4 0 9.6 3.6 9.6 8.3s-4.2 8.3-9.6 8.3c-1.1 0-2.2-.2-3.2-.5L4.3 21.4l.9-4C3.4 15.9 2.4 13.8 2.4 11.5 2.4 6.8 6.6 3.2 12 3.2zM8 10.2a1.350 1.350 0 1 0 0 2.7 1.350 1.350 0 0 0 0-2.7zm4 0a1.350 1.350 0 1 0 0 2.7 1.350 1.350 0 0 0 0-2.7zm4 0a1.350 1.350 0 1 0 0 2.7 1.350 1.350 0 0 0 0-2.7z"/>',
  kal:'<path fill-rule="evenodd" d="M8 2.5a1 1 0 0 1 1 1V5h6V3.5a1 1 0 1 1 2 0V5h1a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h1V3.5a1 1 0 0 1 1-1zM5 10.5V18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.5z"/><rect x="7" y="12.5" width="4" height="4" rx="1"/>',
  makan:'<path d="M3 4.5c5-1.7 11.3-1.3 14.7 2.3 3.3 3.5 3 8.2.7 11.3L21 20.7 19.7 22l-2.8-2.7c-3.3 1.9-7.6 1.5-10.2-1.3C3.9 15 3.6 9.7 3 4.5zm4.6 4.3 8.6 8.9.9-.9z"/>'};
var RU_ICON={
  wk:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5M10.5 8v5M8 10.5h5"/>',
  down:'<path d="M6 9.5l6 6 6-6"/>', back:'<path d="M14.5 5.5 8 12l6.5 6.5"/>', go:'<path d="M9.5 5.5 16 12l-6.5 6.5"/>', x:'<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>', sort:'<path d="M8 20V4M8 4 4.5 7.5M8 4l3.5 3.5M16 4v16M16 20l-3.5-3.5M16 20l3.5-3.5"/>',
  up:'<circle cx="12" cy="12" r="9"/><path d="M12 16.5v-9M8.5 11 12 7.5l3.5 3.5"/>', plan:'<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M3.5 9h17M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01"/>', drop:'<path d="M12 3.5c3.5 4.3 6 7.3 6 10.5a6 6 0 0 1-12 0c0-3.2 2.5-6.2 6-10.5z"/>',
  plate:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>', book:'<path d="M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V20"/>', add:'<circle cx="10" cy="8" r="4"/><path d="M3 20c.5-4 3.3-6 7-6 1.3 0 2.5.2 3.5.700M18 14.5v6M15 17.5h6"/>',
  heart:'<path d="M12 20S4 15.3 4 9.5A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8 2.2C20 15.3 12 20 12 20z"/>', share:'<path d="M12 15V3.5M8 7l4-3.5L16 7M7 10.5H5.5v10h13v-10H17"/>', list:'<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>', pen:'<path d="M4.5 19.5l1-4L16 5l3 3L8.5 18.5z"/>', dots:'<path d="M5.5 12h.01M12 12h.01M18.5 12h.01"/>', check:'<path d="M6 12.5l4 4 8-9"/>', lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', moon:'<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>', home:'<path d="M4 11l8-6.5 8 6.5V20h-5.5v-5h-5v5H4z"/>'};
function ruI(k){ return RU_FILL[k]&&!RU_ICON[k] ? '<svg class="fi" viewBox="0 0 24 24" aria-hidden="true">'+RU_FILL[k]+'</svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true">'+RU_ICON[k]+'</svg>'; }

/* ── light or dark is the program's own choice, black unless someone picks Light;
   the rest of the app keeps its own Appearance ── */
function ruTheme(){ return ramData().th==='light'?'light':'dark'; }
function ruPaintTheme(on){
  var d=document.documentElement, m=document.querySelector&&document.querySelector('meta[name="theme-color"]');
  try{ if(on) d.setAttribute('data-ram',ruTheme()); }catch(e){}
  try{ m.setAttribute('content', (on?ruTheme():currentTheme())==='dark' ? (on?'#101011':'#000000') : '#F2F2F7'); }catch(e){}
}
/* called by hidePanels: another page of the app is opening */
var _ruOn=false;
function ruLeave(){ if(!_ruOn) return; _ruOn=false; ruSh=''; ruPaintTheme(false); }

/* ── the frame: what stands above and below every page ── */
var RU_TOP={hari:1,coach:1,kal:1,makan:1}, ruFrom='hari', ruSh='', _ruSpl=false;
function ruHead(sg){
  if(RU_TOP[sg] || sg==='wk') ruFrom=sg;
  if(sg==='mula') return rrHead();
  if(sg==='wk') return '<div class="lx-grab ram-noprint"></div><div class="lx-hd lx-hd-c ram-noprint"><button class="lx-ic" aria-label="Close" onclick="ramSet(\'hari\')">'+ruI('x')+'</button><b>All Workouts</b><button class="lx-ic" aria-label="Sort by length" onclick="ruSort()">'+ruI('sort')+'</button></div>';
  if(sg.indexOf('w:')===0) return '<div class="lx-hd lx-over ram-noprint"><button class="lx-ic rf-back" aria-label="Close" onclick="ramSet(\''+rfParent(sg)+'\')">'+ruI('x')+'</button><b></b><button class="lx-ic" aria-label="More" onclick="ruSheet(\'more\')">'+ruI('dots')+'</button></div>';
  if(!RU_TOP[sg]){ var up=rfParent(sg);
    return '<div class="lx-hd lx-sub ram-noprint"><button class="lx-ic rf-back" aria-label="Back" onclick="ramSet(\''+up+'\')">'+ruI('back')+'</button><b>'+rfTabName(up)+'</b></div>'; }
  return '<div class="lx-top ram-noprint"><div class="lx-hd"><button class="lx-mark" aria-label="Back to HITFAT+" onclick="ramBack()"><img src="/img/brand/hfplus-duo.png" alt=""></button>'+
      '<button class="lx-name" aria-label="'+RF_NAME+': menu" onclick="ruSheet(\'menu\')">Ramadhan'+ruI('down')+'</button>'+
      '<button class="lx-ic" aria-label="Invite a friend" onclick="ruInvite()">'+ruI('add')+'</button></div>'+
    (sg==='hari'?'<div class="lx-chips">'+[['mula','Start Here','up'],['latih','Edit Plan','plan'],['bahan','Guides','book'],['air','Water','drop'],['buka','Iftar','plate']].map(function(x,i){
      return '<button class="'+(i?'':'on')+'" onclick="ramSet(\''+x[0]+'\')">'+ruI(x[2])+x[1]+'</button>'; }).join('')+'</div>':'')+'</div>';
}
/* the bar at the bottom, with today's workout above it. All Workouts has only
   the search box there; a workout has nothing: its START is on the page */
function ruNav(sg){
  var el=$('ramnav'); if(!el) return;
  if(!sg){ el.innerHTML=''; return; }
  var top=RU_TOP[sg]?sg:rfParent(sg), h='';
  if(sg==='wk') h+='<label class="lx-find"><span class="gl"></span>'+ruI('wk')+'<b>Smart Search.</b><input id="lx-q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Search workouts" placeholder="Describe your workout" value="'+hesc(ruQ).replace(/"/g,'&quot;')+'" oninput="ruType(this.value)"></label>';
  else if(sg==='mula') h+=rrNext();
  else if(sg.indexOf('w:')!==0){
    if(RU_TOP[sg]) h+=ruPill();
    h+='<div class="lx-nav">'+[['hari','Workout'],['coach','Coach'],['kal','Calendar'],['makan','Nutrition']].map(function(x){
      return '<button class="'+(top===x[0]?'on':'')+'"'+(top===x[0]?' aria-current="page"':'')+' onclick="ramSet(\''+x[0]+'\')">'+ruI(x[0])+(x[0]==='coach'&&ruUnread()?'<i class="dot" aria-label="new"></i>':'')+x[1]+'</button>'; }).join('')+'</div>';
  }
  if(ruSh) h+=ruSheetHTML(sg);
  if((top=rrNew())>=0) h+=rrNewHTML(top);
  if(!_ruSpl){ _ruSpl=true; h+='<div class="lx-spl" aria-hidden="true"><img src="/img/brand/hfplus-duo.png" alt=""></div>'; }
  el.innerHTML=h;
}
/* today's question from the coach is not answered yet */
function ruUnread(){ var k=ramK(), p=ramPhase(); if(p!=='ram' && p!=='prep') return false; var a=rcAnswers()[k]; return !(a===0||a===1); }
function ruPill(){
  var w=ruOfDay(ramK()), T=ramTimes(), h=ramNowH(); if(!w || ramTrained() || rcFeel()==='ill') return '';
  var min=ramMinutes(w.key,w.v,rcShort()), sub=ramPhase()!=='ram'?'At home • <i>'+min+' min</i>' : ruLock(w)?'Iftar in <i id="ru-cd">'+ramLeft(T.maghrib-h)+'</i>' : min+' min • <i>'+ramClock(ramSlot().at(T))+'</i>';
  return '<div class="lx-pill"><span class="ph" style="'+ruPic(w)+'"></span><div><b>'+hesc(RAM_SESS[w.key].n)+'</b><span>'+sub+'</span></div>'+
    (ruLock(w)?'<button onclick="ramSet(\'w:'+w.id+'\')">VIEW</button>':'<button class="go" onclick="ramPlay()">START</button>')+'</div>';
}
/* ── a sheet from the bottom: the menu behind the name, and "…" ── */
function ruSheet(k){ ruSh=k; ruNav(ramSeg); }
function ruShut(){ ruSh=''; ruNav(ramSeg); }
function ruTo(sg){ ruSh=''; ramSet(sg); }
function ruSheetHTML(sg){
  var w=sg.indexOf('w:')===0?rfWk(sg.slice(2)):ruOfDay(ramPick===null?ramK():ramPick), today=!!w&&ruOfDay(ramK())===w, L;
  if(ruSh==='menu') L=[['home','Back to HITFAT+','ramBack()'],['up','Start Here','ruTo(\'mula\')'],['plan','Edit Plan','ruTo(\'latih\')'],['drop','Water','ruTo(\'air\')'],['plate','Iftar in 2 Steps','ruTo(\'buka\')'],['book','Guides','ruTo(\'bahan\')'],['add','Invite a friend','ruShut();ruInvite()'],['moon','Raya Mode','ruRaya()'],['share','Use it on a laptop','ruShut();ruCopy(\'https://app.hitfat.io\')']];
  else{
    L=[]; if(w && sg.indexOf('w:')!==0) L.push(['go','Open this workout','ruTo(\'w:'+w.id+'\')']);
    if(today && !ramTrained()) L.push(rcShort()?['pen','Full version today','ruSh=\'\';rcSetFeel(\'ok\')']:['pen','Shorter version today','ruSh=\'\';rcSetFeel(\'tired\')']);
    if(w) L.push(['heart',ruIsFav(w.id)?'Remove from Favorites':'Add to Favorites','ruSh=\'\';ruFav(\''+w.id+'\')']);
    L.push(['plan','Change level or time','ruTo(\'latih\')'],['share','Share','ruShut();ruInvite()']);
  }
  return '<div class="lx-sh" onclick="ruShut()"><div role="dialog" aria-label="Menu" onclick="event.stopPropagation()"><div class="lx-grab"></div>'+L.map(function(x){
    return '<button onclick="'+x[2]+'">'+ruI(x[0])+x[1]+'</button>'; }).join('')+'<button class="cl" onclick="ruShut()">Close</button></div></div>';
}
/* the phone's own share sheet; where there is none, the link is copied */
function ruInvite(){
  var u='https://app.hitfat.io/', t='Jom berlatih sama-sama dengan HITFAT+ Ramadhan ini.';
  try{ if(navigator.share){ navigator.share({title:'HITFAT+',text:t,url:u}).then(null,function(){}); return; } }catch(e){}
  ruCopy(t+' '+u);
}
function ruCopy(s){ try{ navigator.clipboard.writeText(s).then(function(){ toast('Link copied'); },function(){ toast(s); }); }catch(e){ toast(s); } }

/* ── Workout ── */
/* the sky over the page follows the real one: before imsak, dawn, day, dusk, night */
function ruSkyOf(h,T){ return h<T.imsak||h>=T.isyak?'night':h<T.subuh+1.2?'dawn':h<T.maghrib-1.2?'day':'dusk'; }
/* the moon of that day of the month: a crescent on day 1, full about day 15 */
function ruMoon(d){
  var p=((d%29.53)+29.53)%29.53/29.53, k=Math.cos(2*Math.PI*p), r=30, wan=p>.5; if(k>0) k*=.9;
  return '<svg class="lx-moon" viewBox="-36 -36 72 72" aria-hidden="true"><circle r="'+r+'" class="d"/><g transform="rotate('+(wan?-50:50)+')'+(wan?' scale(-1 1)':'')+'"><path d="M0 -'+r+'A'+r+' '+r+' 0 0 1 0 '+r+'A'+(Math.abs(k)*r).toFixed(2)+' '+r+' 0 0 '+(k>0?0:1)+' 0 -'+r+'z"/></g></svg>';
}
var RU_LINE='<svg class="lx-town" viewBox="0 0 390 74" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 74V58h22l12-9 12 9h16V46h26v12h14l9-7 9 7h10V40l3-5 3 5v18h12V36l4-2V20l3-9 3 9v14l4 2v14h8v-6h6c0-13 11-17 19-25l1-7 1 7c8 8 19 12 19 25h6v6h8V36l4-2V20l3-9 3 9v14l4 2v22h16l11-8 11 8h14V48h22v10h16l12-9 12 9H390v16z"/></svg>';
function ruBarP(T,h){ return Math.max(0,Math.min(100,(h-T.imsak)/(T.maghrib-T.imsak)*100)); }
function ruNote(){
  var x=ramBandData(), T=ramTimes(), h=ramNowH(), ph=ramPhase(), k=ramK(), f=ph==='ram'&&h>=T.imsak&&h<T.maghrib, p=f?ruBarP(T,h):0;
  return '<div class="lx-sky s-'+ruSkyOf(h,T)+'" aria-hidden="true"><i></i>'+RU_LINE+'</div>'+
    '<div class="lx-note"><div><span>'+hesc(x.kick)+'</span><b>'+x.big.replace(' 🌙','').replace(/ days$/,'&nbsp;days')+'</b>'+(f?'':'<span>'+hesc(x.sub)+'</span>')+'</div>'+ruMoon(ph==='ram'?k+1:1)+'</div>'+
    (f?'<div class="lx-fast"><i><u id="ru-bar" style="width:'+p.toFixed(1)+'%"></u></i><span>Imsak '+ramClock(T.imsak)+'</span><span>Maghrib '+ramClock(T.maghrib)+'</span></div>':'');
}
function ruWeekOf(k){ var s=k<0?-RAM_PREP+Math.floor((k+RAM_PREP)/7)*7:Math.floor(k/7)*7, e=Math.min(k<0?0:RAM_DAYS,s+7), L=[], i; for(i=s;i<e;i++) L.push(i); return L; }
function ruDone(i){ var d=ramAdd(ramBase(),i); return d<=ramToday() && ramTrained(d); }
function ruStrip(k){
  return ruWeekOf(k).map(function(i){ var d=ramDate(ramAdd(ramBase(),i)), dn=ruDone(i);
    return '<button aria-label="'+(i<0?'Prep day '+(RAM_PREP+i+1):'Day '+(i+1))+(dn?', done':'')+'" class="'+(i===k?'on ':'')+(i===ramK()?'now ':'')+(dn?'done':'')+'" onclick="rfOpenDay('+i+')"><i>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+'</i><b>'+(dn?ruI('check'):d.getDate())+'</b></button>'; }).join('');
}
function ruCard(i){
  var w=ruOfDay(i), now=i===ramK(), d=ramDate(ramAdd(ramBase(),i)), day=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()], ph=ramPhase(i), n=ruActive();
  var easy=!w && ramTier()==='walk', sh=now&&rcShort(), t=w?RAM_SESS[w.key].n:easy?'Move Daily':'Pick your level';
  var meta=w?ramMinutes(w.key,w.v,sh)+' min • '+w.focus+(sh?' • short version':''):easy?'6,000 steps • walks to the surau count':'Beginner, Regular or Fit';
  var tag=ruDone(i)?'<em>'+ruI('check')+'Completed</em>':now?'<em class="now">'+(rcFeel()==='ill'?'Rest today':'★ Today')+'</em>':rrSealed(w)?'<em>'+ruI('lock')+rrOpens(w.st)+'</em>':w&&w.when==='post'&&ph==='ram'?'<em>After iftar</em>':'';
  return '<div class="lx-card'+(w?'':' none')+'" data-k="'+i+'" onclick="ramSet(\''+(w?'w:'+w.id:'latih')+'\')" style="'+(w?ruPic(w):'background-image:url(\''+rcCoach().hero+'\')')+'"><div class="lx-card-t"><span>'+day+'</span>'+tag+'</div>'+
    '<div class="lx-card-b"><b class="lx-w">'+hesc(t)+'</b><span>'+hesc(meta)+'</span><div class="lx-by"><button onclick="event.stopPropagation();ramSet(\''+(ph==='ram'?'kal':'coach')+'\')">'+rcFace('s')+(ph==='ram'?'<b>'+n+'</b> of 30 days done':'<b>'+rcCoach().n+'</b> is with you')+ruI('go')+'</button><button class="lx-dots" aria-label="More" onclick="event.stopPropagation();'+(now?'':'ramPick='+i+';')+'ruSheet(\'more\')">'+ruI('dots')+'</button></div></div></div>';
}
function rfTodayHTML(){
  var now=ramK(), k=(ramPick===null?now:ramPick), ph=ramPhase(k), h='';
  if(ph==='before'){ k=-RAM_PREP; ph='prep'; }
  if(ph==='syawal' || ph==='after') return ruNote()+
    '<div class="rf-day"><div class="rf-day-k">Syawal</div><div class="rf-day-t">Selamat Hari Raya!</div><div class="rf-day-p">Awak dah habis RAMADHAN FIT 30 dengan '+ramFasted()+' hari puasa. Raya Mode dan puasa enam ada dalam Calendar.</div>'+
    '<button class="ram-go" onclick="ramSet(\'kal\')">'+glyph('calendar')+'Open Raya Mode</button></div>'+ruLibrary();
  h+=ruNote()+'<div class="lx-week" id="lx-week">'+ruStrip(k)+'</div>';
  h+='<div class="lx-cards" id="lx-cards" data-k="'+k+'" onscroll="ruSwipe()">'+ruWeekOf(k).map(ruCard).join('')+'</div>'+rlOfferHTML()+rlExtraHTML()+rrStrip()+rlTestStrip()+ruFromCoach();
  if(ramPhase()==='ram') h+=ruWater();
  return h+ruLibrary();
}
/* one word from the coach; the lesson and the rest are in Coach */
function ruFromCoach(){
  var k=ramK(); if(ramPhase()==='before') k=-RAM_PREP;
  return '<button class="lx-from" onclick="ramPick=null;ramSet(\'coach\')">'+rcFace()+'<span><b>'+hesc(rcCoach().n)+(ruUnread()?'<i class="dot"></i>':'')+'</b>'+hesc(rcNote(k))+'<em>Today’s lesson'+ruI('go')+'</em></span></button>';
}
/* the six glasses, one tap each */
function ruWater(){
  return '<div class="lx-water"><div class="lx-water-l"><svg viewBox="0 0 96 30" aria-hidden="true"><path d="M4 20c10-14 22-18 24-10s-12 14-14 6S34 2 40 8 34 24 30 18 48 6 54 12s12 8 34 3M80 8l10 7-9 7"/></svg><b>Tap a glass</b><span>'+ramWaterN()+' of 6 today</span></div>'+RAM_WATER.map(function(x,i){ var on=!!((ramDay().w||0)&(1<<i));
    return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" aria-label="'+x[0]+'" onclick="ramWaterTap('+i+')"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 57.6A29 29 0 1 1 44 57.6"/></svg><span>'+(on?ruI('check'):ruI('drop'))+'</span><i>'+['Wake','Sahur','Iftar','Dinner','Terawih','Bed'][i]+'</i></button>'; }).join('')+'</div>';
}

/* ── Coach: a conversation. What the coach says, how the body feels, the day's
   lesson and question, and what to tick today ── */
function ruCoachHTML(){
  var now=ramK(), k=(ramPick===null?now:ramPick), ph=ramPhase(k), h='', dy=(typeof scDaily==='function')?scDaily():{}, today;
  if(ph==='before'){ k=-RAM_PREP; ph='prep'; }
  today=k===now;
  h+='<div class="lx-who">'+rcFace('l')+'<div><b>'+rcCoach().n+'</b><span>With you every day of Ramadhan</span></div></div>';
  if(ph==='syawal' || ph==='after') return '<div class="lx-chat">'+h+rcSays('Tahniah, awak dah sampai ke Syawal. Makan perlahan, bergerak sikit setiap hari, dan sambung puasa enam bila bersedia. Penimbang naik minggu Raya? Sebahagian besarnya air, jadi jangan risau.')+rcWhoRow()+'</div>';
  h+='<div class="lx-dayk">'+(ph==='prep'?'Prep (bonus) · Day '+(RAM_PREP+k+1)+' / '+RAM_PREP:'Day '+(k+1)+' / '+RAM_DAYS)+(today?'':'<button onclick="ramPick=null;renderRam()">Back to today</button>')+'</div>';
  if(today){ h+=rcSays(rcNote(k),(ph==='prep'?'':RR[rrAt(k)].n+': ')+rcWeek(k).n); if(ph==='ram' && rcWho()) h+=rcSays(rcWhoTip(k),'For you'); if(ruOfDay(k) && !ramTrained()) h+=rcFeelHTML(); }
  h+=rcLearnHTML(k); if(today) h+=rcWhoRow();
  if(ph==='ram' && today) h+='<div class="ram-card"><div class="ram-li" onclick="ramSet(\'buka\')"><span class="ram-ico">'+glyph('food')+'</span><div class="ram-li-b"><b>Iftar in 2 Steps</b><span>Small bite → Maghrib → main meal</span></div><span class="ram-chk'+(((ramDay().i||0)&3)===3?' on':'')+'"></span></div>'+
      '<div class="ram-li" onclick="scRamToggle();ramRefresh()"><span class="ram-ico">'+glyph('moon')+'</span><div class="ram-li-b"><b>Fasting today</b><span>Mark it once you have broken your fast</span></div><span class="ram-chk'+(dy.ram?' on':'')+'"></span></div></div>';
  return '<div class="lx-chat">'+h+(today?ramBaraHTML(ramPose(),ramBara()):'')+'</div>';
}
/* the cards scroll sideways; when they stop on another day, the week above and the Coach tab follow */
var _ruSw=null;
function ruSwipe(){
  if(_ruSw) clearTimeout(_ruSw);
  _ruSw=setTimeout(function(){
    var el=$('lx-cards'), i, c, best=null, m; if(!el || !el.children) return; m=el.scrollLeft+el.clientWidth/2;
    for(i=0;i<el.children.length;i++){ c=el.children[i]; var g=Math.abs(c.offsetLeft+c.offsetWidth/2-m); if(!best||g<best.g) best={g:g,k:+c.getAttribute('data-k')}; }
    if(!best || String(best.k)===el.getAttribute('data-k')) return;
    el.setAttribute('data-k',best.k); ramPick=best.k===ramK()?null:best.k;
    $('lx-week').innerHTML=ruStrip(best.k);
  },140);
}
function ruCentre(){
  var el=$('lx-cards'), c=el&&el.getAttribute&&el.querySelector&&el.querySelector('[data-k="'+el.getAttribute('data-k')+'"]');
  if(c && c.offsetWidth && el.clientWidth) el.scrollLeft=c.offsetLeft-(el.clientWidth-c.offsetWidth)/2;
}
/* the thirty days as one piece of work: active on 20 of them */
var RU_GOAL=20;
function ruActive(){ var n=0,i; for(i=0;i<RAM_DAYS;i++) if(ruDone(i)) n++; return n; }
function ruTile(w,i){
  return '<div class="lx-tile'+(i==null?' nn':'')+'" onclick="ramSet(\'w:'+w.id+'\')">'+(i==null?'':'<u>'+(i+1)+'</u>')+'<span class="ph" style="'+ruPic(w)+'"></span><b>'+hesc(rfWkName(w))+'</b><span>'+ramMinutes(w.key,w.v)+' min • '+w.focus+'</span><span>'+ruEquip(w)+'</span></div>';
}
/* on Workout: the search and the two shelves that suit this hour; all the rest is one tap away */
function ruShelvesNow(){ var ph=ramPhase(), h=ramNowH(), T=ramTimes();
  return ph==='ram'?(h>=T.maghrib||h<T.imsak?['post','reset']:['pre','reset']):ph==='syawal'||ph==='after'?['prep','focus']:['prep','pre']; }
function ruLibrary(){
  var S=(ruFavs().length?['fav']:[]).concat(rlShelves(ruShelvesNow()));
  return '<div class="lx-lib"><b class="lx-w lx-lib-t">Workouts</b>'+
    '<button class="lx-vibe" onclick="ruGoSearch()">'+ruI('wk')+'<b>Smart Search.</b><span>Describe your workout</span></button>'+
    S.map(function(s,j){ var L=ruShelf(s);
      return '<div class="lx-h"><b>'+hesc(ruShelfName(s))+'</b><button onclick="ruOpenShelf(\''+s+'\')">View All ('+L.length+')</button></div><div class="lx-row">'+L.map(function(w,i){ return ruTile(w,j?i:null); }).join('')+'</div>'; }).join('')+
    '<button class="lx-out" onclick="ruF={};ruOpen=\'\';ruQ=\'\';ramSet(\'wk\')">ALL '+RF_WK.length+' WORKOUTS</button></div>';
}
function ruGoSearch(){ ruF={}; ruQ=''; ruOpen=''; ramSet('wk'); try{ $('lx-q').focus(); }catch(e){} }
function ruOpenShelf(k){ ruF={shelf:k}; ruQ=''; ruOpen=''; ramSet('wk'); try{ $('screen').scrollTop=0; }catch(e){} }

/* ── nutrition: water, the fast and steps, from what the member really did ── */
function ruHM(h){ var m=Math.max(0,Math.round(h*60)); return Math.floor(m/60)+'h '+('0'+m%60).slice(-2)+'m'; }
function ruWidgets(){
  var n=ramWaterN(), T=ramTimes(), t=ramNowH(), f=rcFasting(), p=f?Math.min(1,(t-T.imsak)/(T.maghrib-T.imsak)):0, dy=(typeof scDaily==='function')?scDaily():{}, st=dy.steps||0, sp=Math.min(1,st/RAM_STEPS), C=2*Math.PI*24, y=62-46*n/6;
  return '<div class="lx-wg"><div class="lx-wg-a">'+ruI('drop')+'<div><b class="lx-w">'+n+' / 6</b><span>glasses today</span></div><svg class="bt" viewBox="0 0 40 72" aria-hidden="true"><defs><clipPath id="ru-bt"><path d="M7 14h26l-3 50a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z"/></clipPath></defs><g clip-path="url(#ru-bt)"><rect width="40" height="72" class="b0"/><rect y="'+y.toFixed(1)+'" width="40" height="72" class="b1"/></g><rect x="4" y="8" width="32" height="6" rx="2.5" class="b2"/><path d="M22 8V1" class="b3"/></svg></div>'+
    '<div class="lx-wg-b">'+ruI('moon')+'<svg class="rg" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24"/><circle cx="30" cy="30" r="24" class="v" stroke-dasharray="'+(C*p).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 30 30)"'+(p>0?'':' style="display:none"')+'/></svg><div><b class="lx-w">'+(f?ruHM(T.maghrib-t):'—')+'</b><span>'+(f?'to iftar':'not fasting now')+'</span></div></div>'+
    '<div class="lx-wg-c"><div><span>Steps</span><b class="lx-w">'+st.toLocaleString('en-US')+'</b><span>of '+RAM_STEPS.toLocaleString('en-US')+' today</span></div><svg viewBox="0 0 120 60" aria-hidden="true"><rect x="8" y="8" width="104" height="44" rx="22"/><rect x="8" y="8" width="104" height="44" rx="22" class="v" pathLength="100" stroke-dasharray="'+(sp*100).toFixed(1)+' 100"'+(sp?'':' style="display:none"')+'/><text x="60" y="35">'+Math.round(sp*100)+'%</text></svg></div></div>';
}
/* the Nutrition tab opens with the same three, then the day's menu and the guides */
function ruNutriHTML(){
  return '<div class="lx-nu"><b class="lx-w">Fuel your<br>fast</b>'+ruWidgets()+'<ul>'+['6 glasses, from sahur to bedtime','Iftar in 2 steps, no calorie counting','A 30-day menu of everyday Malaysian food'].map(function(x){ return '<li>'+ruI('check')+x+'</li>'; }).join('')+'</ul>'+
    '<button class="lx-start" onclick="openScan(\'meal\')">Scan my meal</button></div>'+rfNutriHTML();
}
/* Raya Mode sits in the menu until it opens */
function ruRaya(){ if(ramPhase()==='syawal'||ramPhase()==='after') ruTo('kal'); else { ruShut(); toast('Raya Mode opens on 1 Syawal'); } }

/* ── Search ── */
var ruF={}, ruQ='', ruOpen='', ruAsc=0;
var RU_FILT=[
  ['shelf','Category',[['fav','Favorites']].concat(RU_SHELF)],
  ['when','Time',[['pre','While fasting'],['post','After iftar']]],
  ['focus','Focus',[['Full Body','Full Body'],['Legs','Legs'],['Glutes','Glutes'],['Upper Body','Upper Body'],['Core','Core'],['Mobility','Mobility']]],
  ['len','Length',[['5','5 min or less'],['10','6–10 min'],['20','11–20 min']]]];
function ruPass(w){
  var m; if(ruF.shelf && (ruF.shelf==='fav'?!ruIsFav(w.id):w.shelf!==ruF.shelf)) return false;
  if(ruF.when && !(ruF.when==='pre'?w.when!=='post':w.when==='post'||w.when==='any')) return false;
  if(ruF.focus && w.focus!==ruF.focus) return false;
  if(ruF.len){ m=ramMinutes(w.key,w.v); if(ruF.len==='5'?m>5:ruF.len==='10'?(m<6||m>10):m<11) return false; }
  return true;
}
/* words people type, BM or English, turned into the words the list knows */
var RU_SYN=[[/sebelum (ber)?buka( puasa)?|(masa|semasa|sedang|waktu) (ber)?puasa|before iftar|while fasting/g,' @pre '],[/(lepas|selepas) (ber)?buka( puasa)?|after iftar/g,' @post '],
  [/(lepas|selepas) t[ae]rawih|after t[ae]rawih/g,' tidur '],[/(tak|tiada|tanpa|no) (ada )?(alat|equipment)/g,' @bare '],[/(tak|tiada|tanpa|no) (lompat|jump\w*)/g,' '],[/hari raya|syawal/g,' raya '],
  [/\b(perut|abs|abdomen|pinggang)\b/g,' core '],[/\b(kaki|peha|paha|leg)\b/g,' legs '],[/\b(punggung|bontot|butt|glute)\b/g,' glutes '],[/\b(tangan|lengan|bahu|dada|arms?|chest|shoulders?)\b/g,' upper '],
  [/\b(letih|penat|lemah|tired|easy|senang|santai)\b/g,' ringan '],[/\b(regang\w*|stretch\w*|kaku|sengal|recovery|rehat)\b/g,' mobility '],[/\b(seluruh badan|satu badan|badan penuh)\b/g,' full body ']];
var RU_STOP=/^(nak|yang|untuk|saya|aku|workout|latihan|senaman|sesi|session|gerakan|a|an|the|for|me|my|i|want|with|dan|and|di|ke|pada|buat|boleh|min|mins|minit|minutes?|kurang|dari|under|bawah)$/;
function ruParse(q){
  var s=' '+String(q||'').toLowerCase().replace(/[^\w\s@]/g,' ')+' ', mins=0, m; RU_SYN.forEach(function(x){ s=s.replace(x[0],x[1]); });
  if((m=/(\d+)\s*(m|min|mins|minit|minutes?)\b/.exec(s))){ mins=+m[1]; s=s.replace(m[0],' '); }
  return {min:mins, t:s.split(/\s+/).filter(function(x){ return x && !RU_STOP.test(x); })};
}
function ruHay(w){ return (rfWkName(w)+' '+(w.shelf==='focus'?'strength':ruShelfName(w.shelf))+' '+w.focus+' '+w.words+' '+rcMoves(w.key,w.v).join(' ')+' '+ruEquip(w)).toLowerCase()+(w.when==='post'?' @post':w.when==='any'?' @pre @post':' @pre')+(ruEquip(w)==='No equipment'?' @bare':''); }
/* [workouts, exact?]: all the words first; when none fits them all, the nearest */
function ruFind(q){
  var P=ruParse(q), L=RF_WK.filter(ruPass).map(function(w){ var y=ruHay(w), n=0; P.t.forEach(function(t){ if(y.indexOf(t)>=0) n++; });
    var d=P.min?Math.abs(ramMinutes(w.key,w.v)-P.min):0; return {w:w,n:n,d:d}; });
  var all=L.filter(function(x){ return x.n===P.t.length && (!P.min || x.d<=2); }), ok=all.length>0;
  if(!ok) all=L.filter(function(x){ return x.n>0 || (P.min && x.d<=2); });
  all.sort(function(a,b){ return b.n-a.n || a.d-b.d; });
  return [all.map(function(x){ return x.w; }).slice(0,ok?99:6), ok];
}
function ruRow(w){
  var tk=ruOfDay(ramK());
  return '<div class="lx-li" onclick="ramSet(\'w:'+w.id+'\')"><span class="ph" style="'+ruPic(w)+'"></span><div><i>'+hesc(ruShelfName(w.shelf))+(tk===w?' · <em>Today</em>':'')+'</i><b>'+hesc(rfWkName(w))+'</b><span>'+(rrSealed(w)?rrOpens(w.st):ramMinutes(w.key,w.v)+' min · '+ruEquip(w))+'</span></div>'+ruI(rrSealed(w)?'lock':'go')+'</div>';
}
function ruResHTML(){
  var q=ruQ.trim(), P=ruParse(q), R=ruFind(q), L=R[0].slice(), h='', mv=[], gd=[];
  if(ruAsc) L.sort(function(a,b){ return ruAsc*(ramMinutes(a.key,a.v)-ramMinutes(b.key,b.v)); });
  if(q && !R[1] && L.length) h+='<div class="ram-p">Nothing matches every word. The closest:</div>';
  h+=L.map(ruRow).join('');
  if(q.length>2){
    var lo=q.toLowerCase(), seen={};
    RF_WK.forEach(function(w){ rcMoves(w.key,w.v).forEach(function(n){ if(!seen[n]){ seen[n]=1; if(n.toLowerCase().indexOf(lo)>=0) mv.push(n); } }); });
    Object.keys(RF_GUIDE).forEach(function(g){ if((RF_GUIDE[g].t+' '+RF_GUIDE[g].p+' '+RF_GUIDE[g].L.map(function(x){ return x.join(' '); }).join(' ')).toLowerCase().indexOf(lo)>=0) gd.push(g); });
    if(mv.length) h+='<div class="lx-h"><b>Moves</b></div><div class="ram-card">'+mv.slice(0,8).map(rfMoveRow).join('')+'</div>';
    if(gd.length) h+='<div class="lx-h"><b>Guides</b></div><div class="ram-card">'+gd.map(function(g){ return '<div class="ram-li" onclick="ramSet(\'g:'+g+'\')"><span class="ram-ico">'+RF_GUIDE[g].ic+'</span><div class="ram-li-b"><b>'+RF_GUIDE[g].t+'</b><span>'+hesc(RF_GUIDE[g].p)+'</span></div></div>'; }).join('')+'</div>';
  }
  if(!L.length && !mv.length && !gd.length) h+='<div class="lx-0"><b>No workout found</b><span>Try “perut 8 minit”, “before iftar” or “letih”.</span><button onclick="ruClear()">Clear search</button></div>';
  return h;
}
function ruFiltHTML(){
  var any=ruF.shelf||ruF.when||ruF.focus||ruF.len, h='<div class="lx-chips lx-filt">'+(any?'<button class="x" aria-label="Clear filters" onclick="ruF={};ruOpen=\'\';ruPaint()">'+ruI('x')+'</button>':'');
  h+=RU_FILT.map(function(f){ var v=ruF[f[0]], n=f[1]; f[2].forEach(function(o){ if(o[0]===v) n=o[1]; });
    return '<button class="'+(v?'sel ':'')+(ruOpen===f[0]?'open':'')+'" aria-expanded="'+(ruOpen===f[0])+'" onclick="ruOpen=ruOpen===\''+f[0]+'\'?\'\':\''+f[0]+'\';ruPaint()">'+hesc(n)+ruI('down')+'</button>'; }).join('')+'</div>';
  RU_FILT.forEach(function(f){ if(ruOpen===f[0]) h+='<div class="lx-opt">'+f[2].map(function(o){ return '<button class="'+(ruF[f[0]]===o[0]?'on':'')+'" onclick="ruPick(\''+f[0]+'\',\''+o[0]+'\')">'+hesc(o[1])+'</button>'; }).join('')+'</div>'; });
  return h;
}
function ruPick(f,v){ if(ruF[f]===v) delete ruF[f]; else ruF[f]=v; ruOpen=''; ruPaint(); }
function ruPaint(){ var a=$('lx-f'), b=$('lx-res'); if(a) a.innerHTML=ruFiltHTML(); if(b) b.innerHTML=ruResHTML(); }
function ruType(v){ ruQ=v; ruPaint(); }
function ruClear(){ ruQ=''; ruF={}; ruOpen=''; var i=$('lx-q'); if(i) i.value=''; ruPaint(); }
function ruSort(){ ruAsc=ruAsc===1?-1:1; ruPaint(); toast(ruAsc===1?'Shortest first':'Longest first'); }
function rfWorkoutsHTML(){ return '<div id="lx-f">'+ruFiltHTML()+'</div><div id="lx-res">'+ruResHTML()+'</div>'; }

/* ── one workout ── */
function ruActs(w){
  return '<div class="lx-acts">'+[['heart','Favorite','ruFav(\''+w.id+'\')'],['plan','Schedule','ruSched()'],['share','Share','ruInvite()'],['list','Moves','ruMoves()'],['pen','Edit','ramSet(\'latih\')']].map(function(x,i){
    var on=!i&&ruIsFav(w.id); return '<button class="'+(on?'on':'')+'"'+(i?'':' aria-pressed="'+on+'"')+' onclick="'+x[2]+'"><span>'+ruI(x[0])+'</span>'+x[1]+'</button>'; }).join('')+'</div>';
}
function ruInto(id){ try{ $(id).scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
function ruMoves(){ ruInto('ru-moves'); }
function ruSched(){ ramSet('latih'); ruInto('ru-time'); }
function rfWkHTML(id){
  var w=rfWk(id); if(!w) return rfWorkoutsHTML();
  if(rrSealed(w)) return rrSealedHTML(w);
  var S=RAM_SESS[w.key], today=ruOfDay(ramK())===w, sh=today&&rcShort(), lock=ruLock(w), ill=today&&rcFeel()==='ill', mn=ramMinutes(w.key,w.v,sh), go=today?'ramPlay()':'rfPlayWk(\''+w.id+'\')', h='';
  h+='<div class="lx-hero" style="'+ruPic(w)+'"><div><em>'+(today?'★ Today':w.when==='post'?'After iftar':hesc(ruShelfName(w.shelf)))+'</em><span>'+(today?ramDate(ramToday()).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short',year:'numeric'}):hesc(ruShelfName(w.shelf)))+' • '+mn+' min'+(sh?' • short version':'')+'</span><b class="lx-w">'+hesc(rfWkName(w))+'</b><i>'+ruEquip(w)+(w.lv?' • '+RL_NAME[w.lv]+' level':'')+'</i>'+ruActs(w)+'</div></div>';
  if(ill) h+=rcSays(rcFeelLine());
  else if(lock) h+='<button class="lx-start" onclick="ruF={when:\'pre\'};ruQ=\'\';ramSet(\'wk\')">Light workouts for now</button>'+
    rcSays('Awak masih berpuasa. Sesi ini berat, kita tunggu lepas berbuka supaya awak boleh minum. Kalau nak bergerak sekarang, pilih yang ringan.')+
    '<button class="ram-go2" onclick="'+go+'">I am not fasting today · Start</button>';
  else h+='<button class="lx-start" onclick="'+go+'">Start workout</button>';
  if(!ill && !lock && ruFull() && w.shelf!=='reset') h+=rcSays('Baru lepas makan? Biar perut turun dulu. Lebih kurang '+ramClock(Math.ceil((ramTimes().maghrib+1.5)*12)/12)+' baru sedap nak latih.');
  if(w.lv==='fit' && ramTier()!=='fit') h+=rcSays('Sesi ini untuk tahap Fit. Nak cuba juga? Berhenti bila bentuk rosak, bukan bila jam habis.');
  if(today && !ramTrained()) h+=rcFeelHTML();
  h+='<div class="lx-facts"><div><b>'+mn+'</b><span>min</span></div><div><b>'+Math.max(1,S.r-(sh?1:0))+'</b><span>'+(S.r-(sh?1:0)>1?'sets':'set')+'</span></div><div><b>'+S.w+'s</b><span>work</span></div><div><b>'+S.rest+'s</b><span>rest</span></div></div>';
  h+='<div id="ru-moves"></div>'+rcBlocksHTML(w.key,w.v,sh);
  return h+'<div class="ram-note">Tap ▶ to watch a move first.'+(w.when==='post'&&ramPhase()!=='prep'?' Sesi ini untuk lepas berbuka sahaja: boleh minum air sepanjang sesi.':'')+'</div>';
}
