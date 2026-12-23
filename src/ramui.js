/* ═══════════════ RAMADHAN FIT 30: THE BLACK LOOK ═══════════════
   23 Dec 2026, Seth, with a recording of Ladder's app: "aku nak kau tiru kalau
   boleh sebiji … UI dia warna hitam … color dia mengikut workout aku … aku suka
   yang cari … khas untuk bulan Ramadan saja".

   Borrowed is how the screens are laid out: black page, one big card for the
   day, a week strip, shelves, a floating Start bar, a search over every
   workout. The name, mark, red, photographs, words and sessions are HITFAT's;
   nothing of Ladder's is copied in. Only this program looks like this; the rest of
   HITFAT+ keeps its own theme (design.css scopes it all to #ramp and #ramnav).

     Header      ‹ back to HITFAT+, the program's name, the coach (Edit Plan)
     Today       countdown · week · the day's card (swipe for the other days) ·
                 the coach's check · water · lesson · the 30 days · shelves
     Search      21 workouts, filters, and words typed in BM or English
                 ("perut 8 minit", "before iftar", "letih"); also moves and guides
     Start bar   today's session, always one tap away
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
  ['r0','ready',0,'pre','pre','Full Body','c1','squat','ringan light'],
  ['r1','ready',1,'pre','pre','Full Body','m3','rlunge','ringan light'],
  ['r2','ready',2,'pre','pre','Full Body','m2','pulse','ringan light'],
  ['s-stand','stand',0,'pre','pre','Full Body','p32','side','berdiri tikar ringan light office pejabat'],
  ['a0','after',0,'post','post','Full Body','bws8','hplank','berat hard peluh sweat kardio cardio kuat'],
  ['a1','after',1,'post','post','Full Body','p5','kpush','berat hard peluh sweat kardio cardio kuat'],
  ['a2','after',2,'post','post','Full Body','c3','curtsy','berat hard peluh sweat kardio cardio kuat'],
  ['s-full','full',0,'post','post','Full Body','c2','plank','berat hard peluh sweat kuat'],
  ['s-legs','legs',0,'focus','post','Legs','p33','lunge','kuat'],
  ['s-glutes','glutes',0,'focus','post','Glutes','br-strength','bridge','kuat pinggul hip'],
  ['s-upper','upper',0,'focus','post','Upper Body','p15','arm','kuat'],
  ['s-core','core',0,'focus','pre','Core','p21','bike','ringan light'],
  ['s0','stretch',0,'reset','any','Mobility','rh2','butter','ringan light tidur malam night'],
  ['s1','stretch',1,'reset','any','Mobility','rh6','back','ringan light tidur malam night'],
  ['s2','stretch',2,'reset','any','Mobility','rh1','arm','ringan light tidur malam night'],
  ['s-desk','desk',0,'reset','pre','Mobility','am21','stand','ringan light office pejabat duduk meja'],
  ['s-wake','wake',0,'reset','pre','Mobility','sig3','abs','ringan light pagi morning bangun'],
  ['p0','prep',0,'prep','any','Full Body','p4','squat','ringan light sedia mula beginner baru'],
  ['p1','prep',1,'prep','any','Full Body','p28','splank','ringan light sedia mula beginner baru'],
  ['p2','prep',2,'prep','any','Full Body','p20','kpush','ringan light sedia mula beginner baru'],
  ['s-raya','raya',0,'prep','post','Full Body','ay30','climb','syawal hari raya kardio cardio peluh sweat']];
var RU_SHELF=[['pre','Before Iftar'],['post','After Iftar'],['focus','Strength & Core'],['reset','Reset & Recovery'],['prep','Prep & Raya']];
var RU_WHEN={pre:'Any time',post:'After iftar',any:'Any time'};
/* pictures shot with the person at the right of a wide frame */
var RU_RIGHT=/^(c1|p5|p32|p33|br-strength|p4|p28|p15|p20|rh2)$/;
RF_WK=RU_LIST.map(function(x){ return {id:x[0],key:x[1],v:x[2],shelf:x[3],when:x[4],focus:x[5],pic:x[6],w:x[7],words:x[8]}; });

function ruShelf(k){ return RF_WK.filter(function(w){ return w.shelf===k; }); }
function ruShelfName(k){ for(var i=0;i<RU_SHELF.length;i++) if(RU_SHELF[i][0]===k) return RU_SHELF[i][1]; return ''; }
function ruEquip(w){ if(rcC()==='w') return 'No equipment';
  var M=RAM_SESS[w.key].v[w.v].concat(RAM_SESS[w.key].warm?RAM_WARM[w.v]:[]).join(' '), L=[]; if(/Backpack/.test(M)) L.push('Backpack'); if(/Bottle/.test(M)) L.push('Bottles'); if(/Chair/.test(M)) L.push('Chair'); return L.join(', ')||'No equipment'; }
function ruPic(w){ return 'background-image:url(\''+rfWkPic(w)+'\')'+(rcC()!=='w'&&RU_RIGHT.test(w.pic)?';background-position:82% 50%':''); }
/* the workout of a day of the program; none on a Move Daily day */
function ruOfDay(k){ var key=ramPhase(k)==='prep'?'prep':ramSessKey(k), i; if(!key) return null; for(i=0;i<RF_WK.length;i++) if(RF_WK[i].key===key && RF_WK[i].v===ramV(k)) return RF_WK[i]; return null; }
/* for after iftar only, and the fast is on now */
function ruLock(w){ return !!w && w.when==='post' && rcFasting(); }

/* ── icons for the bar at the bottom, plain lines like the app's own ── */
var RU_ICON={
  hari:'<path d="M3 12h2M19 12h2M7 7v10M17 7v10M5 9v6M19 9v6M7 12h10"/>',
  wk:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  kal:'<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  makan:'<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 12.5V21M17 21v-7h-2V7c0-2 1-3.5 2-4z"/>',
  down:'<path d="M6 9.5l6 6 6-6"/>', back:'<path d="M14.5 5.5 8 12l6.5 6.5"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', sort:'<path d="M8 5v14M8 5 5 8M8 5l3 3M16 19V5M16 19l-3-3M16 19l3-3"/>'};
function ruI(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+RU_ICON[k]+'</svg>'; }

/* ── the frame: what stands above and below every page ── */
var RU_TOP={hari:1,wk:1,kal:1,makan:1}, ruFrom='hari';
function ruHead(sg){
  if(RU_TOP[sg]) ruFrom=sg;
  if(sg==='wk') return '<div class="lx-hd lx-hd-c ram-noprint"><button class="lx-ic" aria-label="Close" onclick="ramSet(\'hari\')">'+ruI('x')+'</button><b>All Workouts</b><button class="lx-ic" aria-label="Sort by length" onclick="ruSort()">'+ruI('sort')+'</button></div>';
  if(!RU_TOP[sg]){ var up=rfParent(sg);
    return '<div class="lx-hd ram-noprint"><button class="lx-ic rf-back" aria-label="Back" onclick="ramSet(\''+up+'\')">'+ruI('back')+'</button><b>'+rfTabName(up)+'</b></div>'; }
  return '<div class="lx-hd ram-noprint"><button class="lx-ic" aria-label="Back to HITFAT+" onclick="ramBack()">'+ruI('back')+'</button><b>'+RF_NAME+'</b>'+
      '<button class="lx-me" aria-label="Edit Plan" onclick="ramSet(\'latih\')">'+rcFace('s')+'</button></div>'+
    (sg==='hari'?'<div class="lx-chips ram-noprint">'+[['mula','Start Here'],['latih','Edit Plan'],['air','Water'],['buka','Iftar'],['bahan','Guides']].map(function(x,i){
      return '<button class="'+(i?'':'on')+'" onclick="ramSet(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>':'');
}
/* the bar at the bottom, with today's Start above it, or the search box on Search */
function ruNav(sg){
  var el=$('ramnav'); if(!el) return;
  if(!sg){ el.innerHTML=''; return; }
  var top=RU_TOP[sg]?sg:sg.indexOf('w:')===0?'wk':rfParent(sg), h='';
  if(sg==='wk') h+='<label class="lx-find">'+ruI('wk')+'<input id="lx-q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Search workouts" placeholder="Describe your workout" value="'+hesc(ruQ).replace(/"/g,'&quot;')+'" oninput="ruType(this.value)"></label>';
  else if(sg==='hari' || sg==='kal') h+=ruPill();
  h+='<div class="lx-nav">'+[['hari','Today'],['wk','Search'],['kal','Calendar'],['makan','Nutrition']].map(function(x){
    return '<button class="'+(top===x[0]?'on':'')+'" onclick="ramSet(\''+x[0]+'\')">'+ruI(x[0])+x[1]+'</button>'; }).join('')+'</div>';
  el.innerHTML=h;
}
function ruPill(){
  var w=ruOfDay(ramK()), T=ramTimes(), h=ramNowH(); if(!w || ramTrained() || rcFeel()==='ill') return '';
  var sub=ramPhase()!=='ram'?ramMinutes(w.key,w.v,rcShort())+' min · at home' : ruLock(w)?'Iftar in <i id="ru-cd">'+ramLeft(T.maghrib-h)+'</i>' : ramMinutes(w.key,w.v,rcShort())+' min · <i>'+ramClock(ramSlot().at(T))+'</i>';
  return '<div class="lx-pill"><span class="ph" style="'+ruPic(w)+'"></span><div><b>'+hesc(RAM_SESS[w.key].n)+'</b><span>'+sub+'</span></div>'+
    (ruLock(w)?'<button onclick="ramSet(\'w:'+w.id+'\')">VIEW</button>':'<button class="go" onclick="ramPlay()">START</button>')+'</div>';
}
/* the phone's own bar goes black with the page, and back when it is left */
function ruBar(on){ try{ var m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', on||currentTheme()==='dark'?'#0B0B0D':'#F2F2F7'); }catch(e){} }
function ruLeave(){ var e=$('ramp'); if(e && e.style.display==='block') ruBar(false); }

/* ── Today ── */
function ruNote(){
  var x=ramBandData(), ph=ramPhase(), after=ph==='ram' && ramNowH()>=ramTimes().maghrib;
  var b=ph==='ram'?(after?['buka','IFTAR']:['air','WATER '+ramWaterN()+'/6']):ph==='syawal'?['kal','RAYA MODE']:['mula','START HERE'];
  return '<div class="lx-note"><div><em>'+hesc(x.kick)+'</em><b>'+x.big+'</b><span>'+hesc(x.sub)+'</span></div><button onclick="ramSet(\''+b[0]+'\')">'+b[1]+'</button></div>';
}
function ruWeekOf(k){ var s=k<0?-RAM_PREP+Math.floor((k+RAM_PREP)/7)*7:Math.floor(k/7)*7, e=Math.min(k<0?0:RAM_DAYS,s+7), L=[], i; for(i=s;i<e;i++) L.push(i); return L; }
function ruDone(i){ var d=ramAdd(ramBase(),i); return d<=ramToday() && ramTrained(d); }
function ruStrip(k){
  return ruWeekOf(k).map(function(i){ var d=ramDate(ramAdd(ramBase(),i)), dn=ruDone(i);
    return '<button class="'+(i===k?'on ':'')+(i===ramK()?'now ':'')+(dn?'done':'')+'" onclick="rfOpenDay('+i+')"><i>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+'</i><b>'+(dn?'✓':(i<0?RAM_PREP+i+1:i+1))+'</b></button>'; }).join('');
}
function ruCard(i){
  var w=ruOfDay(i), now=i===ramK(), d=ramDate(ramAdd(ramBase(),i)), day=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()], ph=ramPhase(i);
  var easy=!w && ramTier()==='easy', sh=now&&rcShort(), t=w?RAM_SESS[w.key].n:easy?'Move Daily':'Pick your level';
  var meta=w?ramMinutes(w.key,w.v,sh)+' min · '+w.focus+(sh?' · short version':''):easy?'6,000 steps · walks to the surau count':'Move Daily, Iftar Ready 12 or After Iftar 20';
  var tag=ruDone(i)?'<em class="ok">✓ Done</em>':now?'<em>'+(rcFeel()==='ill'?'Rest today':'★ Today')+'</em>':'';
  return '<div class="lx-card'+(w?'':' none')+'" data-k="'+i+'" onclick="ramSet(\''+(w?'w:'+w.id:'latih')+'\')" style="'+(w?ruPic(w):'background-image:url(\''+rcCoach().hero+'\')')+'"><div class="lx-card-t"><span>'+day+'</span>'+tag+'</div>'+
    '<div class="lx-card-b"><b class="lx-w">'+hesc(t)+'</b><span>'+hesc(meta)+'</span><div class="lx-by">'+rcFace('s')+'<span>With '+rcCoach().n+(w&&ph==='ram'?' · '+ramClock(ramSlot().at(ramTimes())):'')+'</span></div></div></div>';
}
function rfTodayHTML(){
  var now=ramK(), k=(ramPick===null?now:ramPick), ph=ramPhase(k), h='';
  if(ph==='before'){ k=-RAM_PREP; ph='prep'; }
  if(ph==='syawal' || ph==='after') return ruNote()+
    '<div class="rf-day"><div class="rf-day-k">Syawal</div><div class="rf-day-t">Selamat Hari Raya!</div><div class="rf-day-p">Awak dah habis RAMADHAN FIT 30 dengan '+ramFasted()+' hari puasa. Raya Mode dan puasa enam ada dalam Calendar.</div>'+
    '<button class="ram-go" onclick="ramSet(\'kal\')">'+glyph('calendar')+'Open Raya Mode</button></div>'+ruShelves()+ramBaraHTML('cheer','Maaf zahir batin! Satu pinggan setiap rumah terbuka ya.');
  h+=ruNote()+'<div class="lx-week" id="lx-week">'+ruStrip(k)+'</div>';
  h+='<div class="lx-cards" id="lx-cards" data-k="'+k+'" onscroll="ruSwipe()">'+ruWeekOf(k).map(ruCard).join('')+'</div>';
  h+='<div id="lx-day">'+ruDayHTML(k)+'</div>';
  return h+ruSeries()+ruShelves()+ruMenuCard()+ramBaraHTML(ramPose(),ramBara());
}
/* what belongs to the day on the card */
function ruDayHTML(k){
  var today=k===ramK(), ph=ramPhase(k), h='', dy=(typeof scDaily==='function')?scDaily():{};
  if(today){ h+=ruOfDay(k) && !ramTrained() ? rcFeelHTML() : ''; h+=rcSays(rcNote(k),rcCoach().n+(ph==='prep'?' · ':' · Week '+(Math.floor(k/7)+1)+': ')+rcWeek(k).n); }
  if(ph==='ram' && today){
    h+='<div class="lx-water"><div class="lx-water-l"><b>Tap a glass</b><span>'+ramWaterN()+' of 6 today</span></div>'+RAM_WATER.map(function(x,i){
      return '<button class="'+((ramDay().w||0)&(1<<i)?'on':'')+'" aria-label="'+x[0]+'" onclick="ramWaterTap('+i+')"><span>'+glyph('water')+'</span><i>'+['Wake','Sahur','Iftar','Dinner','Terawih','Bed'][i]+'</i></button>'; }).join('')+'</div>';
    h+='<div class="ram-card"><div class="ram-li" onclick="ramSet(\'buka\')"><span class="ram-ico">'+glyph('food')+'</span><div class="ram-li-b"><b>Iftar in 2 Steps</b><span>Small bite → Maghrib → main meal</span></div><span class="ram-chk'+(((ramDay().i||0)&3)===3?' on':'')+'"></span></div>'+
      '<div class="ram-li" onclick="scRamToggle();ramRefresh()"><span class="ram-ico">'+glyph('moon')+'</span><div class="ram-li-b"><b>Fasting today</b><span>Mark it once you have broken your fast</span></div><span class="ram-chk'+(dy.ram?' on':'')+'"></span></div></div>';
  }
  h+='<div class="lx-h"><b>'+(ph==='prep'?'Prep (bonus) · Day '+(RAM_PREP+k+1)+' / '+RAM_PREP:'Day '+(k+1)+' / '+RAM_DAYS)+'</b>'+(today?'':'<button onclick="ramPick=null;renderRam()">Back to today</button>')+'</div>';
  return h+rcLearnHTML(k);
}
/* the cards scroll sideways; when they stop on another day, the page under them follows */
var _ruSw=null;
function ruSwipe(){
  if(_ruSw) clearTimeout(_ruSw);
  _ruSw=setTimeout(function(){
    var el=$('lx-cards'), i, c, best=null, m; if(!el || !el.children) return; m=el.scrollLeft+el.clientWidth/2;
    for(i=0;i<el.children.length;i++){ c=el.children[i]; var g=Math.abs(c.offsetLeft+c.offsetWidth/2-m); if(!best||g<best.g) best={g:g,k:+c.getAttribute('data-k')}; }
    if(!best || String(best.k)===el.getAttribute('data-k')) return;
    el.setAttribute('data-k',best.k); ramPick=best.k===ramK()?null:best.k;
    $('lx-week').innerHTML=ruStrip(best.k); $('lx-day').innerHTML=ruDayHTML(best.k);
  },140);
}
function ruCentre(){
  var el=$('lx-cards'), c=el&&el.getAttribute&&el.querySelector&&el.querySelector('[data-k="'+el.getAttribute('data-k')+'"]');
  if(c && c.offsetWidth && el.clientWidth) el.scrollLeft=c.offsetLeft-(el.clientWidth-c.offsetWidth)/2;
}
/* the thirty days as one piece of work: active on 20 of them */
var RU_GOAL=20;
function ruActive(){ var n=0,i; for(i=0;i<RAM_DAYS;i++) if(ruDone(i)) n++; return n; }
function ruSeries(){
  var b=ramBase(), n=ruActive(), i, wd=['Su','Mo','Tu','We','Th','Fr','Sa'], s=ramDate(b).getDay(), h='';
  h+='<div class="lx-h"><b>Ramadhan Series</b><button onclick="ramSet(\'kal\')">Calendar</button></div><div class="lx-ser"><div class="lx-ser-p lx-'+rcC()+'" style="background-image:url(\''+rcCoach().hero+'\')"><b class="lx-w">30 DAYS</b><span>'+ramNice(b)+' – '+ramNice(ramAdd(b,RAM_DAYS-1))+' · estimated</span></div>';
  h+='<div class="lx-goal"><span class="lx-badge">'+glyph('moon')+'</span><div><div class="lx-goal-n"><b>'+n+' / '+RU_GOAL+'</b><i><u style="width:'+Math.min(100,n/RU_GOAL*100)+'%"></u></i></div><span>'+(n>=RU_GOAL?'Goal reached. Keep the rhythm to Syawal.':'Train on '+RU_GOAL+' of the 30 days.')+'</span></div></div><div class="lx-grid"><span></span>';
  for(i=0;i<7;i++) h+='<em>'+wd[(s+i)%7]+'</em>';
  for(i=0;i<RAM_DAYS;i++){ if(i%7===0) h+='<span>W'+(i/7+1)+'</span>'; h+='<button aria-label="Day '+(i+1)+'" class="'+(ruDone(i)?'x ':'')+(i===ramK()?'now':'')+'" onclick="rfOpenDay('+i+')"></button>'; }
  return h+'</div></div>';
}
function ruTile(w,i){
  return '<div class="lx-tile" onclick="ramSet(\'w:'+w.id+'\')">'+(i==null?'':'<u>'+(i+1)+'</u>')+'<span class="ph" style="'+ruPic(w)+'"></span><b>'+hesc(rfWkName(w))+'</b><span>'+ramMinutes(w.key,w.v)+' min · '+w.focus+'</span><span>'+ruEquip(w)+'</span></div>';
}
function ruShelves(){
  return RU_SHELF.map(function(s){ var L=ruShelf(s[0]);
    return '<div class="lx-h"><b>'+hesc(s[1])+'</b><button onclick="ruOpenShelf(\''+s[0]+'\')">View All ('+L.length+')</button></div><div class="lx-row">'+L.map(ruTile).join('')+'</div>'; }).join('');
}
function ruOpenShelf(k){ ruF={shelf:k}; ruQ=''; ruOpen=''; ramSet('wk'); try{ $('screen').scrollTop=0; }catch(e){} }
function ruMenuCard(){
  var d=Math.min(RAM_DAYS-1,Math.max(0,ramK())), m=rfMenuDay(d);
  return '<div class="lx-h"><b>Nutrition</b><button onclick="ramSet(\'makan\')">Open</button></div><div class="rf-menu1" onclick="ramSet(\'menu\')"><div class="rf-wel-k">Menu day '+(d+1)+'</div><div class="rf-m-r"><i>Sahur</i>'+hesc(m[0])+'</div><div class="rf-m-r"><i>Iftar</i>'+hesc(m[1]+' → '+m[2])+'</div></div>';
}

/* ── Search ── */
var ruF={}, ruQ='', ruOpen='', ruAsc=0;
var RU_FILT=[
  ['shelf','Category',RU_SHELF],
  ['when','Time',[['pre','While fasting'],['post','After iftar']]],
  ['focus','Focus',[['Full Body','Full Body'],['Legs','Legs'],['Glutes','Glutes'],['Upper Body','Upper Body'],['Core','Core'],['Mobility','Mobility']]],
  ['len','Length',[['5','5 min or less'],['10','6–10 min'],['20','11–20 min']]]];
function ruPass(w){
  var m; if(ruF.shelf && w.shelf!==ruF.shelf) return false;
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
  return '<div class="lx-li" onclick="ramSet(\'w:'+w.id+'\')"><span class="ph" style="'+ruPic(w)+'"></span><div><i>'+hesc(ruShelfName(w.shelf))+(tk===w?' · <em>Today</em>':'')+'</i><b>'+hesc(rfWkName(w))+'</b><span>'+ramMinutes(w.key,w.v)+' min · '+ruEquip(w)+'</span></div><u>›</u></div>';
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
function rfWkHTML(id){
  var w=rfWk(id); if(!w) return rfWorkoutsHTML();
  var S=RAM_SESS[w.key], today=ruOfDay(ramK())===w, sh=today&&rcShort(), lock=ruLock(w), ill=today&&rcFeel()==='ill', mn=ramMinutes(w.key,w.v,sh), go=today?'ramPlay()':'rfPlayWk(\''+w.id+'\')', h='';
  h+='<div class="lx-hero" style="'+ruPic(w)+'"><div><span class="lx-tag">'+(today?'★ Today':hesc(ruShelfName(w.shelf)))+'</span><b class="lx-w">'+hesc(rfWkName(w))+'</b><span>'+mn+' min · '+w.focus+' · '+ruEquip(w)+(sh?' · short version':'')+'</span></div></div>';
  h+='<div class="lx-facts"><div><b>'+mn+'</b><span>min</span></div><div><b>'+Math.max(1,S.r-(sh?1:0))+'</b><span>'+(S.r-(sh?1:0)>1?'sets':'set')+'</span></div><div><b>'+S.w+'s</b><span>work</span></div><div><b>'+S.rest+'s</b><span>rest</span></div></div>';
  if(ill) h+=rcSays(rcFeelLine());
  else if(lock) h+=rcSays('Awak masih berpuasa. Sesi ini berat, kita tunggu lepas berbuka supaya awak boleh minum. Kalau nak bergerak sekarang, pilih yang ringan.')+
    '<button class="ram-go" onclick="ruF={when:\'pre\'};ruQ=\'\';ramSet(\'wk\')">Light workouts for now</button><button class="ram-go2" onclick="'+go+'">I am not fasting today · Start</button>';
  else h+='<button class="ram-go" onclick="'+go+'">'+glyph('play')+'Start · '+mn+' min</button>';
  h+='<div style="height:14px"></div>'+rcBlocksHTML(w.key,w.v,sh);
  return h+'<div class="ram-note">Tap ▶ to watch a move first.'+(w.when==='post'?' Sesi ini untuk lepas berbuka sahaja: boleh minum air sepanjang sesi.':'')+'</div>';
}
