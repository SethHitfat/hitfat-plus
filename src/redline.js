/* ═══════════════ REDLINE PREP (30 Dec 2026) ═══════════════
   Eight weeks to REDLINE Fitness Games Kuala Lumpur, 28-30 May 2027. The user
   asked for it in Ladder's style with REDLINE's colours and facts, and not
   public yet: RL_LIVE=false, only the tester accounts see it. "REDLINE Prep"
   is a working name. It runs on the Race Team's own screens and player
   (hxteam.js, HXT_KINDS.rl); what is here is REDLINE's race and the sessions.

   Every race number is from redlinefitnessgames.com/kuala-lumpur/raceworkout/,
   read on 30 Dec 2026 (ten stations; 2026 had twelve). The sessions are ours.
   No REDLINE logo, photo or font is used.

   HF.data.prefs.rl = {race, lv:'L1'|'L2'|'L3', g:'W'|'M', msg}
   HF.data.sessions['rl8-w1-d1'] like any other session */
var RL_LIVE=false, RL_ID='rl8';
/* the organiser's own people try it before the talks are done: app.hitfat.io/?redline=<code> opens REDLINE, and only
   REDLINE, on that phone until RL_GUEST[1]. The code is not kept here, only its sum. RL_GUEST=null shuts the link. */
var RL_GUEST=['da5ea5c20282fc1f','2027-02-28'];
function rlSum(s){
  var a=0xdeadbeef, b=0x41c6ce57, i, c; function x(n){ return ('0000000'+(n>>>0).toString(16)).slice(-8); }
  for(i=0;i<s.length;i++){ c=s.charCodeAt(i); a=Math.imul(a^c,2654435761); b=Math.imul(b^c,1597334677); }
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909); b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return x(b)+x(a);
}
function rlGuest(){ if(!RL_GUEST || ramToday()>RL_GUEST[1]) return false; if(rlSmp) return true; try{ return rlSum(localStorage.getItem('hf_rl_guest')||'')===RL_GUEST[0]; }catch(e){ return false; } }
/* REDLINE's own door (31 Dec 2026): app.hitfat.io/redline?k=<code> is the same app with REDLINE's icon and a co-branded
   first page; it opens on REDLINE every time until the race is over, then it is plain HITFAT+. The code stays in the
   address there: an iPhone saves the address with the icon and gives the saved app an empty storage of its own. */
var RL_LAST='2027-05-30', rlSmp=false, rlOff=0, rlIn=0, rlAsk=null, rlHeld=0;
function rlPath(){ return /^\/redline\/?$/.test(location.pathname); }
function rlDoor(){ return rlPath() && ramToday()<=RL_LAST && hxtAs('rl',hxtOn); }
(function(){ try{
  var q=new URLSearchParams(location.search), c=q.get('redline')||(rlPath()?q.get('k'):null); if(c===null) return;
  if(RL_GUEST && rlSum(c)===RL_GUEST[0]){
    /* &sample=1: the demo, see rlSample. It leaves nothing on the phone, not even the code */
    if(q.get('sample')==='1' && ramToday()<=RL_GUEST[1]){ if(rlPath() && q.get('k')===c) rlSmp=true; else { q.delete('redline'); q.set('k',c); location.replace('/redline?'+q.toString()); } return; }
    localStorage.setItem('hf_rl_guest',c); localStorage.setItem('hf_push_go','redline');
    if(!rlPath() || q.get('k')!==c){ q.delete('redline'); q.set('k',c); location.replace('/redline?'+q.toString()+location.hash); } return;   // a real visit: a phone reads the name and icon from the page as it arrives
  }
  q.delete('redline'); q.delete('k'); c=(rlPath()?'/':location.pathname)+((c=q.toString())?'?'+c:'')+location.hash; if(rlPath()) location.replace(c); else history.replaceState(null,'',c);
}catch(e){} })();
/* build.py writes /redline.html with REDLINE's name and icon already in it, and no manifest: an iPhone reads one before
   any script runs, and takes its name and address. Android needs one to install, so it gets it here */
function rlHead(){
  if(!rlDoor() || hfPhone()==='ios' || document.querySelector('link[rel="manifest"]')) return;
  var m=document.createElement('link'); m.rel='manifest'; m.href='/redline.webmanifest'; document.head.appendChild(m);
}
/* signed in through the door: straight to REDLINE. HITFAT+'s own questions wait until REDLINE is closed */
function rlEnter(){
  if(rlIn || !rlDoor()) return false; rlIn=1; rlHeld=!HF.data.onboarded; rlHead();
  try{ if(localStorage.getItem('hf_push_go')==='redline') localStorage.removeItem('hf_push_go'); }catch(e){}
  openRl(); return true;
}
function rlLeft(){ if(rlHeld){ rlHeld=0; if(!HF.data.onboarded) startOnboarding(); } }
/* the first page, over the sign-in screen */
/* the sign-in screen itself in REDLINE's colours, only at the door: a class, so HITFAT+'s own stays as it is */
function rlAuth(){
  var a=$('auth'), on=rlDoor(), k; if(!a || !a.classList) return; a.classList.toggle('rl',!!on); if(!on) return;
  if(!$('rla')){ k=document.createElement('div'); k.id='rla'; k.className='rld-lk'; k.innerHTML='<b class="hxt-w">HITFAT+</b>'+(RL_LOGO?'<i>×</i>'+rlLogo():''); a.insertBefore(k,a.firstChild); }
  if(authMode!=='reset') $('auth-lead').textContent=authMode==='up'?'One HITFAT+ account for your 8 weeks. Your results follow you to any phone.':'Sign in with your HITFAT+ account to open your prep.';
}
function rlCover(step){
  var a=$('auth'), e=$('rld'), ph=hfPhone(), save=ph && !pushStandalone() && !hfInApp(); if(!a || !rlDoor() || (rlCover.done && !step)) return;
  if(!e){ e=document.createElement('div'); e.id='rld'; a.appendChild(e); }
  e.innerHTML='<div class="rld-in"><div class="rld-lk"><b class="hxt-w">HITFAT+</b>'+(RL_LOGO?'<i>×</i>'+rlLogo():'')+'</div>'+
    (step?'<h1 class="hxt-w">Save the app</h1><p>It opens straight to your prep, full screen. No '+(ph==='ios'?'App':'Play')+' Store needed.</p><ol>'+
        hfInstallSteps(hfBrowser()||'safari').map(function(t){ return '<li>'+t.replace('HITFAT+','REDLINE Prep').replace('<b>app.hitfat.io</b>','this link')+'</li>'; }).join('')+'</ol><button class="rld-b gh" onclick="rlCoverGo(1)">Continue here instead</button>'
      :'<h1 class="hxt-w">REDLINE Prep</h1><p>8 weeks to 10 stations and one finish line.</p><small>Kuala Lumpur · 28–30 May 2027</small>'+
        (save?'<button class="rld-b" onclick="rlSave()">Save the app</button><button class="rld-b gh" onclick="rlCoverGo(1)">Continue in browser</button>':'<button class="rld-b" onclick="rlCoverGo(1)">Get started</button>')+
        '<button class="rld-t" onclick="rlCoverGo(0)">I have a HITFAT+ account</button>')+
    '<em>Preview. Not an official REDLINE Fitness Games product.'+(RL_LOGO?' Logo © Fresh Events Asia.':'')+'</em></div>';
}
function rlSave(){ var p=rlAsk; rlAsk=null; if(!p) return rlCover(1); try{ p.prompt(); }catch(e){ rlCover(1); } }
function rlCoverGo(up){ rlCover.done=1; var e=$('rld'); if(e) e.remove(); if((authMode==='up')!==!!up) authToggle(); }
/* REDLINE Fitness Games' logo belongs to Fresh Events Asia; it is here for the talks with them (the user's call, 31 Dec 2026).
   '' takes it out of every screen and picture; then delete the file too. */
var RL_LOGO='/img/p/rl/rfg.webp';
function rlLogo(){ return RL_LOGO?'<img class="rl-lg" src="'+RL_LOGO+'" alt="REDLINE Fitness Games">':''; }
function rlLogoNote(){ return RL_LOGO?' The REDLINE Fitness Games logo belongs to Fresh Events Asia and is shown for this proposal only.':''; }
var RL_DAYS={L1:'2027-05-29',L2:'2027-05-28',L3:'2027-05-28'};   // the provisional schedule, singles
var RL_LV={L1:'Beginner',L2:'Intermediate',L3:'Advanced'};
/* race loads: m = ski and row metres, kg for the rest; 0 = bodyweight */
var RL_CAT={
  L1W:{m:500, box:0, pull:50,sled:70, bag:0, farm:8, ball:4},
  L1M:{m:500, box:8, pull:60,sled:90, bag:10,farm:16,ball:6},
  L2W:{m:1000,box:8, pull:60,sled:90, bag:10,farm:16,ball:6},
  L2M:{m:1000,box:12,pull:70,sled:110,bag:15,farm:24,ball:9},
  L3W:{m:1000,box:12,pull:70,sled:110,bag:15,farm:24,ball:9},
  L3M:{m:1000,box:18,pull:80,sled:130,bag:20,farm:32,ball:12}
};
/* the stations HYROX does not have, for the player: the picture, and what the coach says */
[['step','Box Step-Up','m-step',['Whole foot on the box, drive through the heel.','Switch legs in rhythm. Step down, never jump.']],
 ['spull','Seated Sled Pull','m-spull',['Sit tall, heels pressed into the floor.','Long pulls, hand over hand. Look after your grip.']],
 ['shut','Shuttle Run','m-shut',['Both feet and one hand touch down past the line.','Get low early, before the turn.']],
 ['spp','Sled Push & Pull','m-push',['Push with short steps, hips low.','On the pull, face the sled and walk backwards.']],
 ['emach','Easy Machine','m-emach',['A pace you can hold.','Relaxed shoulders.']],
 ['bthr','Burpee Thruster','m-bthr',['Chest to the floor, then take the ball straight overhead.','One breath, one rep. Do not sprint the start.']]
].forEach(function(x){ HXT_X[x[0]]={k:x[0],n:x[1],img:x[2],v:'',cue:x[3]}; });

/* the coach's cues in English for the moves shared with HYROX's Race Team, whose own stay in Malay */
var RL_CUE={
  ski:['Pull with your body, not just your arms.','Soft knees, steady rhythm.'],
  push:['Hips low, short steps.','Do not stop. It is hard to get moving again.'],
  pull:['Sit low and pull with your body weight.','Mind the rope. Do not step on it.'],
  farmer:['Shoulders down, eyes forward.','Small, quick steps.'],
  bag:['Back knee to the floor.','Chest up, breathe every step.'],
  trx:['Body straight as a plank.','Pull your chest to your hands.'],
  rdl:['Push your hips back.','Flat back the whole way.'],
  split:['Straight down.','Weight on the front heel.'],
  goblet:['Elbows inside the knees.','Go deep, push the floor away.'],
  pushup:['Body straight as a plank.','Break the sets early, before you fail.'],
  plank:['Glutes tight, lower back flat.','Breathe normally.'],
  dbug:['Lower back pressed to the floor.','Move slowly.'],
  bike:['Push and pull with your arms.','Find a rhythm. Do not sprint the start.'],
  row:['Legs first, then back, arms last.','Long strokes, not fast ones.'],
  run:['Relaxed shoulders, short steps.','Start easy, finish strong.']
};
/* every picture shows someone doing that very move (the user, 31 Dec 2026: "kena ada model yang buat"). The four
   people are made with AI and are nobody real. A move added to the plan needs its picture here too: m-<move>.jpg */
var RL_PIC={spp:'m-push',bike:'m-emach'};
'ski row emach run push pull spull step shut bag farmer bthr rdl split dbug goblet plank pushup trx plate brow2 crow'.split(' ').forEach(function(k){ RL_PIC[k]='m-'+k; });
/* a result to share is the member's own, so with no photo of theirs it gets a picture with nobody in it */
var RL_SHP={power:'sled',run:'run',grip:'pull',easy:'bike',race:'race'};

/* HITFAT's own clips (Vimeo) for this program only: the Race Team keeps its own. The ones from 1258894371 up
   were filmed for the race's stations (the user, 31 Dec 2026). A station made of two moves has a clip of each. */
var RL_V={
  run:[['1258894379','Run']],
  spull:[['1258894380','Seated sled pull']],
  row:[['1258894378','Row']],
  bag:[['1258894377','Sandbag lunges']],
  farmer:[['1258894381','Farmer carry']],
  push:[['1258894371','Sled push']],
  emach:[['1258894378','Row']],   /* any machine; its own key, so HYROX's "Machine" stays as it is */
  step:[['1183237101','Step up']],
  shut:[['1257681331','Shuttle run']],
  dbug:[['1258896249','Dead bug']],
  spp:[['1258894371','Sled push'],['1185408273','Sled pull']],
  bthr:[['1258894376','Burpee ball thruster']]
};
var RL_VN={emach:'This clip shows the rower. The ski or bike is fine too, as long as you keep it easy.',spp:'Push 15 m, then pull 15 m. Twice.',step:'In the race you hold a ball as you step up.'};
function rlClips(k){ return RL_V[k]||(hxtSt(k).v?[[hxtSt(k).v,hxtSt(k).n]]:[]); }
/* the clip, to watch before starting. It opens over the page, which stays where it was */
function rlClip(k,i){
  var C=rlClips(k), s=hxtSt(k), e=$('hxt').querySelector('.rl-vid'), from=e?e.from:document.activeElement, still=!!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); if(!C.length) return; i=i||0; rltFlag('clip');
  if(!e){ e=document.createElement('div'); e.className='rl-vid'; e.from=from; e.setAttribute('role','dialog'); e.setAttribute('aria-modal','true'); e.setAttribute('aria-label',s.n); e.onkeydown=function(q){ if(q.key==='Escape') rlClipX(); }; $('hxt').appendChild(e); }
  e.innerHTML='<header><h2>'+hesc(s.n)+'</h2><button class="hxt-ic" aria-label="Close video" onclick="rlClipX()">'+hxtIc('x')+'</button></header>'+
    (C.length>1?'<div class="rl-vt">'+C.map(function(c,j){ return '<button aria-pressed="'+(j===i)+'" onclick="rlClip(\''+k+'\','+j+')">'+(j+1)+' · '+hesc(c[1])+'</button>'; }).join('')+'</div>':'')+
    '<div class="rl-vf" style="background-image:url(\''+hxtImg(hxtPic(k))+'\')"><iframe title="'+hesc(C[i][1])+'" src="https://player.vimeo.com/video/'+C[i][0]+'?'+(still?'':'autoplay=1&')+'muted=1&loop=1&title=0&byline=0&portrait=0&dnt=1&playsinline=1" allow="autoplay; fullscreen"></iframe></div>'+
    '<ul>'+hxtCue(k).concat(RL_VN[k]||[]).map(function(t){ return '<li>'+hesc(t)+'</li>'; }).join('')+'</ul>';
  var b=e.querySelector('header button'); if(b && b.focus) b.focus();
}
function rlClipX(){ var e=$('hxt').querySelector('.rl-vid'), f=e&&e.from; if(!e) return; e.remove(); if(f && f.focus) f.focus(); }

/* a gym without the machine: what stands in for it. [station, name, amount, load] from the move */
var RL_ALT={
  ski:[['row','Row Erg',1],['bike','Bike Erg',2]],
  row:[['ski','Ski Erg',1],['bike','Bike Erg',2]],
  push:[['plate','Plate Push',1,'15–20 kg plate']],
  spp:[['plate','Plate Push','4 × 15 m','15–20 kg plate']],
  pull:[['brow2','Heavy Band Row','15 reps','RPE 8']],
  spull:[['crow','Seated Cable Row','15 reps','RPE 8']]
};
[['plate','Plate Push','m-plate',['Arms straight, hips low.','Short, quick steps.']],
 ['brow2','Heavy Band Row','m-brow2',['Drive the elbows back and hold for a second.','Chest up, no swinging.']],
 ['crow','Seated Cable Row','m-crow',['Sit tall and pull to your stomach.','Grip hard, release slowly.']]
].forEach(function(x){ HXT_X[x[0]]={k:x[0],n:x[1],img:x[2],v:'',cue:x[3]}; });
function rlSwapped(m){
  var a=(RL_ALT[m.s]||[]).filter(function(x){ return x[0]===(rlD().sw||{})[m.s]; })[0], n; if(!a) return m;
  n=typeof a[2]==='string'?(/^(\d+) × /.test(m.amt)&&m.s==='spull'?/^\d+/.exec(m.amt)[0]+' × '+a[2]:a[2]):a[2]===1?m.amt:m.amt.replace(/\d+/,function(x){ return x*a[2]; });
  return {s:a[0],name:a[1],amt:n,load:a[3]||'',from:m.s};
}
function rlSwap(k,to){
  if(!RL_ALT[k]) return; var d=rlD(), g, y; d.sw=d.sw||{};
  if(RL_ALT[k].some(function(x){ return x[0]===to; })) d.sw[k]=to; else delete d.sw[k];
  HF.save(); if(hxtSel&&hxtSel.sim) return rlsRe(); hxtSel=hxtSel&&hxtSel.lib?rlbDay(hxtSel.lib,hxtSel.key):hxtDay(hxtSel.w,hxtSel.d); g=$('hxt').querySelector('.hxt-pg'); y=g?g.scrollTop:0; hxtGo('wk'); g=$('hxt').querySelector('.hxt-pg'); if(g) g.scrollTop=y;
}
function rlD(){ var p=HF.data.prefs; return p.rl && typeof p.rl==='object' ? p.rl : (p.rl={}); }
function rlLv(){ var l=rlD().lv; return RL_LV[l]?l:'L1'; }
function rlG(){ return rlD().g==='W'?'W':'M'; }
function rlCat(){ return RL_CAT[rlLv()+rlG()]; }
function rlLvN(){ return RL_LV[rlLv()]; }

/* ── loads: a share of the race load, down to what a gym really has ── */
var RL_HAVE={box:[4,6,8,10,12,15,18,20],bag:[5,10,15,20,25],farm:[6,8,12,16,20,24,28,32,36,40],ball:[3,4,5,6,7,9,10,12]};
function rlKg(k,kg,p){
  if(!kg) return 0; var x=kg*p+.01, h=RL_HAVE[k]; if(!h) return Math.max(20,Math.floor(x/5)*5);
  return h.filter(function(v){ return v<=x; }).pop()||h[0];
}
function rlTx(k,kg){ return !kg?'Bodyweight':k==='farm'?'2 × '+kg+' kg':kg+' kg'; }

/* ── the race itself: [station, name, what, load, the standard] ── */
function rlRace(){
  var c=rlCat(), m=c.m+' m', ball=c.box?c.box+' kg ball':'Bodyweight';
  return [
    ['run','Run','1 km','','Start at your own pace. Nine more stations to go.'],
    ['ski','Ski Erg',m,'','Pull with your body weight, not just your arms.'],
    ['step','Box Step-Up','40 reps',ball,'Stand tall on the box every rep.'],
    ['spull','Seated Sled Pull','4 × 12 m',c.pull+' kg','Sit and pull. This is where grip tires fastest.'],
    ['shut','Shuttle Run','20 × 20 m','','Both feet and one hand must touch down past the line.'],
    ['spp','Sled Push & Pull','2 × (15 m + 15 m)',c.sled+' kg','60 m in total. Push 15 m, pull 15 m, repeat.'],
    ['row','Row Erg',m,'','Legs first, arms last.'],
    ['bag','Sandbag Lunges','4 × 10 m',c.bag?c.bag+' kg':'Bodyweight','Bag on your shoulders, back knee to the floor.'],
    ['farmer','Farmer’s Carry','4 × 40 m','2 × '+c.farm+' kg','Shoulders down, small quick steps.'],
    ['bthr','Burpee Thruster','40 reps',c.ball+' kg','Chest to the floor, ball overhead.']
  ];
}

/* ── the eight weeks ──
   Mon legs and sled, Tue running, Wed pull and grip, Thu easy, Fri race mix.
   The blocks have the shape hxtParse gives, so the player runs them as they are. */
var RL_BLOCK=['Base','Base','Build','Build','REDLINE','REDLINE','Sharpen','Race'];
var RL_PCT=[.7,.8,.9,.8,1,1.1,.9,.7];
function rlM(s,amt,load,name){ return {s:s,name:name||hxtSt(s).n,amt:amt,load:load||''}; }
function rlR(n,rest,mv,o){ var b={k:'rounds',n:n,rest:rest,mv:mv}; for(var q in o) b[q]=o[q]; return b; }
function rlWeeks(){
  var c=rlCat(), L={L1:0,L2:1,L3:2}[rlLv()], out=[], w;
  function v(a,b,d){ return [a,b,d][L]; }
  RL_BLOCK.forEach(function(block,w){
    var p=RL_PCT[w], q=Math.min(p,1);
    function kg(k,f){ return rlTx(k,rlKg(k,c[k],f||q)); }
    function erg(f){ return Math.round(c.m*f/50)*50+' m'; }
    var push=function(d,f){ return rlM('push',d+' m',kg('sled',f||p)); }, pull=function(d,f){ return rlM('pull',d+' m',kg('sled',f||p)); };
    var seat=function(n,f){ return rlM('spull',(n>1?n+' × ':'')+'12 m',kg('pull',f||p)); };
    var step=function(n){ return rlM('step',n+' reps',kg('box')); }, bag=function(n){ return rlM('bag',(n>1?n+' × ':'')+'10 m',kg('bag')); };
    var farm=function(n,f){ return rlM('farmer',(n>1?n+' × ':'')+'40 m',kg('farm',f||q)); }, bt=function(n){ return rlM('bthr',n+' reps',kg('ball')); };
    var run=function(a,n){ return rlM('run',a,'',n); }, shut=function(n){ return rlM('shut',n+' × 20 m'); };
    var ski=function(f){ return rlM('ski',erg(f)); }, row=function(f){ return rlM('row',erg(f)); };
    var days=[];
    function day(t,B,note,o){ var d={t:t,B:B,notes:note}; for(var z in o) d[z]=o[z]; days.push(d); }

    /* Mon · legs and sled */
    if(w<7){
      day('Sled Power',[
        rlR([4,5,5,4,5,6,3][w],120,[push(15),pull(15)]),
        w%2?rlR(w===6?2:3,75,[rlM('rdl','10 reps','RPE 7'),rlM('split','8 reps each leg','RPE 7'),rlM('dbug','10 reps each side')])
           :rlR(w===6?2:3,75,[rlM('goblet','12 reps','RPE 7'),step([16,0,20,0,24,0,16][w]),rlM('plank','40 sec')])
      ],[ 'This week is light on purpose. Master short steps and low hips first.',
          'Same as last week with more weight. Do not stop halfway down the lane.',
          'Take the full 2 minutes of rest. Every set should be as fast as the first.',
          'A lighter week. Save your energy for Friday’s Half Race.',
          'Today is real race weight. Get used to 15 metres at this load.',
          'Heavier than the race, so race day feels light. If the sled will not move, take weight off.',
          'Sharp, not tired. Stop while you still feel strong.'][w]);
    } else day('Openers',[rlR(2,120,[run('400 m'),ski(.25),push(15),bt(6)])],'Just enough to wake the body up. If you want to do more, that means you are ready.');

    /* Tue · running */
    if(w<7) day(['Run Intervals','Run Intervals','Race Kilometre','Kilometre Test','Run Intervals','Run & Ski','Race Pace'][w],[
        [rlR(v(4,5,6),90,[run('400 m')]), rlR(4,60,[shut(5)])],
        [rlR(v(3,4,5),120,[run('600 m')]), rlR(4,60,[shut(6)])],
        [rlR(v(2,3,4),150,[run('1 km')]), rlR(3,75,[shut(8)])],
        [rlR(1,0,[run('1 km','Run Test')],{gap:240}), rlR(1,0,[shut(20)])],
        [rlR(v(3,4,5),120,[run('800 m')]), rlR(3,75,[shut(10)])],
        [rlR(v(2,3,3),180,[run('1 km'),ski(.5)]), rlR(2,90,[shut(10)])],
        [rlR(v(3,4,4),90,[run('400 m')]), rlR(2,90,[shut(6)])]
      ][w],['Run at a pace where you can still say one short sentence. Hold the same speed to the last set.',
        'Longer runs, same pace. On the shuttles, practise the hand touch at every turn.',
        'This is the distance that opens the race. Find a pace that leaves something for the Ski Erg.',
        'Test day. Run 1 km as fast as you can, rest 4 minutes, then 20 shuttles as in the race. Save your time.',
        'Your 1 km race pace, broken into sets. Hold back on the first two.',
        'Run straight to the Ski Erg, as in the race. Learn to bring your heart rate down while you move.',
        'Race pace on fresh legs. It is fine to finish early.'][w]);
    else day('Easy Run',[rlR(1,0,[run('15 min','Easy Run')]), rlR(4,40,[run('20 sec','Strides')])],'Easy running. Strides are quick but smooth, not a sprint.');

    /* Wed · pull and grip */
    if(w<7) day('Pull & Grip',[
        rlR([4,4,5,3,5,6,3][w],90,[seat(1),farm(w<2?1:2,p)]),
        rlR(3,60,[rlM('trx','10 reps'),rlM('pushup',v('8','12','15')+' reps')]),
        rlR([4,4,3,3,4,4,3][w],75,[(w%2?ski:row)([.25,.25,.5,.25,.5,.5,.25][w])])
      ],['Pulling from a seat may be new to you. Keep your back tall and avoid swinging.',
        'Your grip will tire first, and that is the point.',
        'Carries are now two lengths. Put them down if you must, but pick them straight back up.',
        'A light week. Focus on long pulls.',
        'Race weight today. Count your pulls for 12 metres and remember that number.',
        'Heavier than the race. Use chalk if you have it.',
        'A short session. Clean technique comes first.'][w]);
    else day('Primer',[rlR(3,90,[run('200 m'),bt(4)])],'Ten minutes only. After this, rest, eat well and sleep early.');

    /* Thu · easy */
    if(w<7){ var t=[30,35,40,30,45,45,30][w]-v(5,0,0), a=Math.round(t*.6/5)*5;
      day('Easy Engine',[rlR(1,0,[run(a+' min',v('Easy Run / Walk','Easy Run','Easy Run')),rlM('emach',(t-a)+' min','','Easy Machine'),rlM('dbug','10 reps each side')])],'Keep a pace where you can talk. This session builds your engine and lets your legs recover, not tire further.'); }

    /* Fri · race mix */
    if(w===0) day('First Taste',[rlR(3,120,[run('400 m'),ski(.5),step(12),bag(1),bt(8)])],'Meet five of the ten stations first. Technique before speed.');
    if(w===1) day('First Half',[rlR(2,180,[run('500 m'),ski(.5),step(20),seat(2,q),shut(10)])],'The first five stations of the race, in race order, at half the amount. Two rounds.');
    if(w===2) day('Second Half',[rlR(2,180,[push(15,q),pull(15,q),row(.5),bag(2),farm(2),bt(20)])],'The last five stations, at half the amount. This is where the race is won, when your legs are already heavy.');
    if(w===3) day('Half Race',[rlR(1,0,[run('500 m'),ski(.5),step(20),seat(2,1),shut(10),push(15,1),pull(15,1),row(.5),bag(2),farm(2),bt(20)].map(rlFull))],'Ten stations, half the amount, race weight. Let the clock run between stations. This is your benchmark.',{test:1});
    /* a Beginner does half of it: the Full Race a week later is their first whole one (the user, 30 Dec 2026) */
    if(w===4){ var hf=L===0; day('Split Race',[
        rlR(1,0,[run(hf?'500 m':'1 km'),ski(hf?.5:1),step(hf?20:40),seat(hf?2:4,1),shut(hf?10:20)],{gap:300,h:'Part 1'}),
        rlR(1,0,[push(15,1),pull(15,1)].concat(hf?[]:[push(15,1),pull(15,1)],[row(hf?.5:1),bag(hf?2:4),farm(hf?2:4),bt(hf?20:40)]),{h:'Part 2'})],
        (hf?'Ten stations at half the amount, split in two with 5 minutes of rest.':'The full race, split in two with 5 minutes of rest.')+' Use the break to practise drinking and settling your breathing.'); }
    if(w===5) day('Full Race',[rlR(1,0,rlRace().map(function(r){ return rlM(r[0],r[2],r[3],r[1]); }))],'A full rehearsal, two weeks before the race. Wear your race shoes and kit, and eat as you will on race day. Control your pace until the sled, then finish strong.',{test:1});
    if(w===6) day('Last Mix',[rlR(2,150,[run('400 m'),push(15,q),pull(15,q),bag(1),farm(1),bt(10)])],'The last mix. The hard work is done. From here on, rest is part of the training.');

    var im=['push rdl step split push rdl goblet ski','run shut run2 shut run3 ski run2 easy','spull farmer row spull trx farmer row bthr','easy emach easy emach easy emach easy','bag ski pull finish step finish farmer'].map(function(l){ return l.split(' '); });   /* each is a move from that session */
    days.forEach(function(d,j){ d.img='m-'+im[j][w]; d.k=w===7?(j===1?'easy':'race'):RL_KIND[j]; d.B.forEach(function(b){ b.mv=b.mv.map(rlSwapped); }); });
    out.push({label:'Week '+(w+1),block:block,days:days});
  });
  return out;
  /* in the Half Race the loads are the race's own, not the week's */
  function rlFull(m){ var k={step:'box',bag:'bag',farmer:'farm',bthr:'ball'}[m.s]; if(k) m.load=rlTx(k,c[k]); return m; }
}
var RL_KIND=['power','run','grip','easy','race'];
var RL_KN={power:'Power',run:'Run',grip:'Grip',easy:'Engine',race:'Race'};
/* about how long a move takes, in seconds: for the minutes on a card, never for a score */
function rlSecs(m){
  var a=m.amt, t=/^(\d+) × /.exec(a), n=t?+t[1]:1, x=t?a.slice(t[0].length):a, q=parseFloat((/[\d.]+/.exec(x)||[1])[0]), L=rlLv();
  if(/ km$/.test(x)) q*=1000;
  if(/min$/.test(x)) return n*q*60; if(/sec$/.test(x)) return n*q;
  if(m.s==='spp') return 240;
  if(/ (km|m)$/.test(x)) return n*q*({run:{L1:.42,L2:.35,L3:.3}[L],ski:.27,row:.26,bike:.14,shut:.5,push:1.8,pull:2,plate:1.8,spull:3.5,farmer:.8,bag:2.2}[m.s]||1);
  return n*q*({bthr:6,step:3.5}[m.s]||3)*(/each/.test(x)?2:1);
}
function rlBlkMin(b){ return Math.max(1,Math.round((b.n*b.mv.reduce(function(a,m){ return a+rlSecs(m)+10; },0)+(b.n-1)*(b.rest||0)+(b.gap||0))/60)); }
function rlMin(x){ return Math.round((x.txt.reduce(function(a,b){ return a+rlBlkMin(b); },0)+(x.block==='Race'?10:15))/5)*5; }
/* the same session as words, for the whiteboard */
function rlBoard(B){
  return B.map(function(b){ return [b.h||'',b.n>1?b.n+' rounds':b.h?'':'For time'].filter(Boolean).join('\n')+'\n'+b.mv.map(function(m){ return '• '+m.amt+' '+m.name+(m.load?' ('+m.load+')':''); }).join('\n')+(b.rest&&b.n>1?'\nRest '+hxtClk(b.rest)+' between rounds':'')+(b.gap?'\nRest '+hxtClk(b.gap):''); }).join('\n\n');
}
var RL_WARM=['5 min easy row or jog','10 air squats','10 lunges','10 push ups','One easy set of the first station'];
var RL_COOL=['3 min easy walk','Hip flexor stretch, 45 sec each side','Calf and hamstring stretch, 45 sec each side'];

/* ── the intro: five cards, shown once before joining, and again from the plan ── */
var rlIn=0;
var RL_INTRO=[
  ['From day one to the finish line','Eight weeks, five phases. Each phase has one purpose, and together they take you to race day.'],
  ['Five kinds of training','Every week has five different sessions: Power, Run, Grip, Engine and Race. All ten stations are trained.'],
  ['Weights for your category','Choose your category once. The distance and weight of every session follow your race standard.'],
  ['Missing some equipment?','Swap machines inside the session. No Ski Erg? Choose Row or Bike and the distance adjusts by itself.'],
  ['See your progress','Half Race in week 4, Full Race in week 6. Every station is timed, so you know what to work on.']
];
function rlFirst(){ if(rlD().seen) return 'about'; rlIn=0; return 'intro'; }
function rlIntroArt(i){
  if(i===0) return '<div class="rl-ph0">'+['Base','Build','REDLINE','Sharpen','Race'].map(function(b,j){ return '<i style="height:'+[38,58,96,66,48][j]+'%"><b>'+b+'</b></i>'; }).join('')+'</div>';
  if(i===1) return '<div class="rl-kinds">'+Object.keys(RL_KN).map(function(k){ return '<span>'+rlGi(k)+RL_KN[k]+'</span>'; }).join('')+'</div>';
  if(i===2) return '<div class="rl-kinds one"><span>'+rlGi('sled')+'Women Beginner<b>70 kg</b></span><span>'+rlGi('sled')+'Men Intermediate<b>110 kg</b></span><span>'+rlGi('sled')+'Men Advanced<b>130 kg</b></span></div>';
  if(i===3) return '<div class="rl-kinds one"><span>'+rlGi('ski')+'Ski Erg<b>500 m</b></span><span class="on">'+rlGi('bike')+'Bike Erg<b>1000 m</b></span></div>';
  return '<div class="rl-kinds one"><span>'+rlGi('race')+'Half Race<b>Week 4</b></span><span class="on">'+rlGi('race')+'Full Race<b>Week 6</b></span></div>';
}
function rlIntroHTML(){
  var i=rlIn, n=RL_INTRO.length, x=RL_INTRO[i];
  return '<div class="rl-in"><section aria-live="polite"><div class="rl-art" style="background-image:url(\''+hxtImg(['m-run','m-shut','m-push','m-ski','m-finish'][i])+'\')">'+rlIntroArt(i)+'</div><button class="hxt-ic rl-x" aria-label="Skip" onclick="rlIntro(99)">'+hxtIc('x')+'</button>'+
    '<h1>'+hesc(x[0])+'</h1><p>'+hesc(x[1])+'</p><div class="rl-bt">'+(i?'<button class="hxt-btn gh" onclick="rlIntro(-1)">Back</button>':'')+'<button class="hxt-btn" onclick="rlIntro(1)">'+(i===n-1?'Let’s go':'Next')+'</button></div></section>'+
    '<div class="rl-dots" role="img" aria-label="Card '+(i+1)+' of '+n+'">'+RL_INTRO.map(function(q,j){ return '<i'+(j===i?' class="on"':'')+'></i>'; }).join('')+'</div></div>';
}
function rlIntro(d){ rlIn=Math.max(0,rlIn+d); if(rlIn<RL_INTRO.length) return hxtGo('intro'); rlIn=0; rlD().seen=1; HF.save(); hxtGo(rlD().race?'plan':'about'); }

/* ── small pictures of the kit, drawn here ── */
var RL_GI={
  ski:'<path d="M8 3h8M12 3v12M8 3l2 7M16 3l-2 7M8 21h8M9 15h6v3H9z"/>',row:'<circle cx="6" cy="13" r="3.5"/><path d="M9.500 14.500L21 17M9 11l6-3M13 14v-2h4v3M4 20h17"/>',
  bike:'<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="3"/><path d="M6 16l4-8h5l3 8M10 8L8 5M15 8l1-3h2"/>',sled:'<path d="M3 19h18M6 19v-3h12v3M8 16V4M16 16V4M10 13h4"/>',
  rope:'<path d="M3 18h7v-4H3zM10 16c3 0 3-4 6-4s3-4 5-4"/>',box:'<path d="M4 9l8-4 8 4v8l-8 4-8-4zM4 9l8 4 8-4M12 13v8"/>',kb:'<path d="M9 9a3.500 3.500 0 1 1 6 0M8.500 9h7a6 6 0 1 1-7 0z"/>',
  bag:'<rect x="3" y="9" width="18" height="8" rx="4"/><path d="M8 9V7h8v2M8 9v8M16 9v8"/>',ball:'<circle cx="12" cy="12" r="8"/><path d="M5 8c4 3 10 3 14 0M5 16c4-3 10-3 14 0"/>',db:'<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  run:'<circle cx="15" cy="4.500" r="1.800"/><path d="M7 10l4-3 3 2 1 3 3 1M12 9l-2 5 4 3v4M10 14l-2 3H4"/>',mat:'<path d="M3 17h18M5 17l3-6 6 2 5-2"/>',
  power:'<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="currentColor"/>',grip:'<path d="M7 12V7a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v1a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0v6a7 7 0 0 1-7 7c-4 0-5-2-7-6l-1-2a1.500 1.500 0 0 1 3-1z"/>',
  easy:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',race:'<path d="M6 21V4M6 5h12l-2.500 4L18 13H6"/>',clock:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M10 2.500h4"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
};
function rlGi(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+RL_GI[k]+'</svg>'; }
var RL_KIT={ski:['ski','Ski Erg'],row:['row','Row Erg'],bike:['bike','Bike Erg'],emach:['bike','Any machine'],push:['sled','Sled'],pull:['sled','Sled'],spp:['sled','Sled'],spull:['rope','Sled and rope'],step:['box','Box'],farmer:['kb','Kettlebells'],goblet:['kb','Kettlebells'],
  bag:['bag','Sandbag'],bthr:['ball','Wall ball'],rdl:['db','Dumbbells'],split:['db','Dumbbells'],crow:['rope','Cable'],brow2:['rope','Band'],trx:['rope','TRX or rings'],plate:['mat','Plate'],run:['run','Running space'],shut:['run','Running space']};
function rlKit(x){ var o=[], s={}; x.txt.forEach(function(b){ b.mv.forEach(function(m){ var k=RL_KIT[m.s]; if(k && !s[k[1]]){ s[k[1]]=1; o.push(k); } }); }); return o; }
function rlKitRow(x,n){ var K=rlKit(x); return '<span class="rl-kit" role="img" aria-label="'+hesc(K.map(function(k){ return k[1]; }).join(', '))+'">'+K.slice(0,n).map(function(k){ return rlGi(k[0]); }).join('')+(K.length>n?'<em>+'+(K.length-n)+'</em>':'')+'</span>'; }

/* ── the plan: a big card for each phase, yours first, its weeks inside; the chips show one kind of session ── */
var RL_PH={Base:'Two weeks to learn the stations at light weights. Legs, lungs and grip build together, without rushing.',
  Build:'Weights go up and rest stays the same. The phase ends with a Half Race, your first real look at your pace.',
  REDLINE:'Race weight and above. These are the two hardest weeks, and they end with a full rehearsal of all ten stations.',
  Sharpen:'Less work so the body recovers, but the pace stays fast.',
  Race:'Three short sessions, two days of rest, then the race.'};
var RL_PP={Base:'m-step',Build:'m-push',REDLINE:'m-ski',Sharpen:'m-row',Race:'m-finish'};
var RL_FK=[['','All'],['power','Power'],['run','Run'],['grip','Pull & Grip'],['easy','Engine'],['race','Race Mix']];
function rlPlanHTML(){
  if(!rlD().race) return hxtTodayNone();
  var A=hxtAt(), W=hxtWeeks(), P=[], ov=A.to<0, cur=ov?'':W[A.w].block, L=[], old, h;
  W.forEach(function(w,i){ if(!P.length||P[P.length-1].b!==w.block) P.push({b:w.block,q:P.length,w:[]}); P[P.length-1].w.push(i); });
  h=rltHead('Plan',[['Library','rlbOpen()',hxtIc('lib')]].concat(RL_FK.map(function(k){ return [k[1],"rltKind('"+k[0]+"')",k[0]?rlGi(k[0]):hxtIc('plan'),k[0]===rltF]; })));
  if(rltF){
    W.forEach(function(w,i){ w.days.forEach(function(d,j){ if(d.k===rltF) L.push([w,i,d,j]); }); });
    return h+'<section class="rlt-s fl"><header><h2>'+hesc(RL_FK.filter(function(k){ return k[0]===rltF; })[0][1])+'</h2><span>'+L.filter(function(l){ return HF.isDone(hxKey(RL_ID,l[1],l[3])); }).length+' of '+L.length+' done</span></header><div class="rlt-mv">'+L.map(function(l){ var s=HF.data.sessions[hxKey(RL_ID,l[1],l[3])];
      return '<button onclick="hxtOpen('+l[1]+','+l[3]+')"><i style="background-image:url(\''+hxtImg(l[2].img)+'\')">'+(s?hxtIc('check'):'')+'</i><span><b>'+hesc(l[2].t)+'</b><small>Week '+(l[1]+1)+' · '+RLT_DN[l[3]].slice(0,3)+' '+ramNice(ramAdd(A.st,l[1]*7+l[3]))+' · '+rltMin(l[0],l[2])+' min'+(s&&s.res?' · '+hesc(s.res):'')+'</small></span></button>'; }).join('')+'</div></section>';
  }
  function card(p){
    var n=0, t=0, lo=999, hi=0, me=p.b===cur, op=rltO[p.b]===undefined?me:rltO[p.b];
    p.w.forEach(function(i){ W[i].days.forEach(function(d,j){ var m=rltMin(W[i],d); t++; if(HF.isDone(hxKey(RL_ID,i,j))) n++; lo=Math.min(lo,m); hi=Math.max(hi,m); }); });
    return '<details class="rlt-ph'+(me?' me':'')+'"'+(op?' open':'')+' ontoggle="rltO[\''+p.b+'\']=this.open"><summary class="su"><i class="rlt-pp" style="background-image:url(\''+hxtImg(RL_PP[p.b])+'\')"></i><div><span class="k">'+(me?'<b>'+(A.pre?'Starts '+ramNice(A.st):'Your phase')+'</b> · ':'')+'Phase '+(p.q+1)+'</span><strong class="hxt-w">'+hesc(p.b)+'</strong><p>'+hesc(hxtBl(p.b))+'</p><ul><li>'+hxtIc('plan')+(p.w.length>1?'Week '+(p.w[0]+1)+'–'+(p.w[p.w.length-1]+1):'Week '+(p.w[0]+1))+' · '+ramNice(ramAdd(A.st,p.w[0]*7))+'</li><li>'+rlGi('clock')+(lo===hi?lo:lo+' – '+hi)+' min</li><li>'+hxtIc('check')+n+' of '+t+' done</li></ul></div><em>'+hxtIc('back')+'</em><u><i style="width:'+Math.round(n/t*100)+'%"></i></u></summary>'+
      '<p class="rlt-pd">'+hesc(RL_PH[p.b])+'</p>'+p.w.map(function(i){ return '<h3>Week '+(i+1)+'<span>'+ramNice(ramAdd(A.st,i*7))+' – '+ramNice(ramAdd(A.st,i*7+6))+'</span></h3>'+rltRow(W[i].days.map(function(d,j){ var s=HF.data.sessions[hxKey(RL_ID,i,j)];
        return {t:d.t,m:RLT_DN[j].slice(0,3)+' · '+rltMin(W[i],d)+' min',img:d.img,go:'hxtOpen('+i+','+j+')',dn:!!s,tag:!ov&&!A.pre&&i===A.w&&j===A.d?'Today':d.test&&!s?'Test':''}; })); }).join('')+'</details>';
  }
  h+='<p class="hxt-ld">'+hesc(ov?'This plan is finished. You can still repeat any session at any time.':hxtK.lead)+'</p>'; if(ov) return h+P.map(card).join(''); old=P.filter(function(p){ return p.w[p.w.length-1]<A.w; });
  h+=P.filter(function(p){ return p.w[p.w.length-1]>=A.w; }).map(card).join('');
  if(old.length) h+='<h2 class="rlt-od">Behind you</h2>'+old.map(card).join('');
  return h+'<button class="hxt-tx" onclick="rlIn=0;hxtGo(\'intro\')">How this plan works</button>';
}
function rltKind(k){ rltF=k; hxtGo('plan'); }

/* ── the session: time and kit first, then warm up, the work and cool down, each to open and shut ── */
function rlLi(a){ return '<ul class="rl-li">'+a.map(function(t){ return '<li>'+hesc(t)+'</li>'; }).join('')+'</ul>'; }
function rlMv(m){
  var k=m.from||m.s, A=RL_ALT[k], sel='';
  if(A) sel='<label class="rl-sw"><select aria-label="Swap '+hesc(rlpN(k))+'" onchange="rlSwap(\''+k+'\',this.value)"><option value="">'+hesc(rlpN(k))+'</option>'+A.map(function(a){ return '<option value="'+a[0]+'"'+(m.from&&a[0]===m.s?' selected':'')+'>'+hesc(a[1])+'</option>'; }).join('')+'</select><span>Swap</span></label>';
  var pic='style="background-image:url(\''+hxtImg(hxtPic(m.s))+'\')"';
  return '<div class="hxt-rw">'+(rlClips(m.s).length?'<button class="rl-pb" '+pic+' aria-label="Watch '+hesc(m.name)+'" onclick="rlClip(\''+m.s+'\')">'+hxtIc('play')+'</button>':'<i '+pic+'></i>')+'<div><b>'+hesc(m.name)+'</b><span>'+hesc(hxtAmt(m))+'</span></div>'+sel+'</div>';
}
function rlWkHTML(){
  var x=hxtSel, s=HF.data.sessions[x.key], race=x.block==='Race', K=rlKit(x), B=x.txt, h;
  function sec(t,m,body,open){ return '<details'+(open?' open':'')+'><summary><b>'+hesc(t)+'</b><span>'+m+' min</span></summary>'+body+'</details>'; }
  h='<div class="hxt-hero wk" style="background-image:url(\''+hxtImg(x.img)+'\')"></div><button class="hxt-ic hxt-fl" aria-label="Back" onclick="hxtGo(rltFrom)">'+hxtIc('back')+'</button>'+
    '<div class="hxt-wh"><i class="hxt-k">'+(x.lib?'Library · '+RL_KN[x.k]:'Week '+(x.w+1)+' · Day '+(x.d+1)+' · '+hesc(x.block))+'</i><h1 class="hxt-w">'+hesc(x.t).replace(' ','<br>')+'</h1></div>';
  h+='<section class="rl-if"><p>'+rlGi('clock')+'<b>About '+rlMin(x)+' min</b><span>'+rlLvN()+'</span></p><ul>'+K.map(function(k){ return '<li>'+rlGi(k[0])+hesc(k[1])+'</li>'; }).join('')+'</ul></section>';
  if(s) h+='<div class="hxt-dn">'+hxtIc('check')+'<span>Done '+ramNice(String(s.date).slice(0,10))+'</span><b>'+hesc(s.res||'')+'</b></div>';
  h+=rlpCard(x)+'<div class="rl-ac2"><button class="hxt-btn gh" onclick="rlDone()">'+(s?'Undo complete':'Mark as Complete')+'</button><button class="hxt-btn gh" onclick="rlWall()">'+rlGi('full')+'Whiteboard</button></div>';
  if(s) h+='<button class="hxt-btn gh rl-sh" onclick="rltShare('+x.w+','+x.d+',hxtSel)">Share result</button>'+rlpHTML(x,s);
  h+='<div class="rl-acc wk">'+sec('Warm up',race?5:10,rlLi(race?RL_WARM.slice(0,3):RL_WARM));
  B.forEach(function(b,i){ h+=sec(b.h||(B.length>1?'Part '+(i+1):'The work'),rlBlkMin(b),'<p>'+(b.n>1?b.n+' rounds'+(b.rest?' · '+hxtClk(b.rest)+' rest between rounds':''):x.test?'Without stopping, for time':'Once through')+(b.gap?' · then rest '+hxtClk(b.gap):'')+'</p><div class="hxt-bk">'+b.mv.map(rlMv).join('')+'</div>',1); });
  h+=sec('Cool down',5,rlLi(RL_COOL))+'</div>'+hxtBub(x.notes,'nt')+(x.lib?rlbPast(x):'');
  return h+'<div class="hxt-ft"><button class="hxt-btn" onclick="'+(x.lib?'rlbStart()':'hxtStart()')+'">'+(s?'Do it again':'Start')+'</button></div>';
}
/* done without the player: no time is made up for it */
function rlDone(){
  var x=hxtSel; if(!x) return;
  if(HF.isDone(x.key)) HF.undone(x.key);
  else { HF.markDone(x.key,Object.assign({name:'REDLINE · '+x.t,mins:rlMin(x)},x.lib?{lib:x.lib,cat:rlLv()+rlG()}:{})); if(typeof scEvent==='function') scEvent('workout'); }
  HF.save(); hxtGo('wk');
}
/* the board, as big as the screen: to prop up a phone, or for the gym's TV */
function rlWall(){
  var x=hxtSel, e=document.createElement('div'); if(!x) return; e.className='rl-wall'; e.setAttribute('role','dialog'); e.setAttribute('aria-label','Whiteboard');
  e.innerHTML='<header><b class="hxt-w">'+hesc(x.t)+'</b><button class="hxt-ic" aria-label="Close whiteboard" onclick="this.parentNode.parentNode.remove()">'+hxtIc('x')+'</button></header><div>'+x.txt.map(function(b,i){
    return '<section><h2>'+(b.h?b.h+' · ':x.txt.length>1?'Part '+(i+1)+' · ':'')+(b.n>1?b.n+' rounds':'For time')+'</h2>'+b.mv.map(function(m){ return '<p><b>'+hesc(m.amt)+'</b> '+hesc(m.name)+(m.load?' <i>'+hesc(m.load)+'</i>':'')+'</p>'; }).join('')+(b.rest&&b.n>1?'<h3>Rest '+hxtClk(b.rest)+'</h3>':'')+(b.gap?'<h3>Then rest '+hxtClk(b.gap)+'</h3>':'')+'</section>'; }).join('')+'</div>';
  $('hxt').appendChild(e);
}

/* ── the race report (30 Dec 2026) ──
   Half Race (week 4) and Full Race (week 6) keep every station, in race order:
   HF.data.sessions[key].lp = [[station, seconds, machine, expected seconds], …], .cat = 'L1M'
   Half Race: each station against RL_YARD/rlSecs, scaled to the member's own total, so it says where
   THEIR time went and never how they rank. Full Race: against twice their Half Race (it is exactly half
   the amount at the same load), and only where category and machine are the same. */
var RL_YARD={spp:150};   // 60 m of sled with the turns, seconds; a draft for the coach, like rlSecs
function rlpIs(x){ return !!(x && x.test && (x.w===3||x.w===5)); }
/* the ten stations of a session: the Half Race's push and pull are one station */
function rlpSlots(x){
  var o=[]; x.txt[0].mv.forEach(function(m,i){
    var k=m.from||m.s, sled=k==='push'||k==='pull', s=sled?'spp':k, e=!m.from&&sled?RL_YARD.spp/4:!m.from&&k==='spp'?RL_YARD.spp:rlSecs(m), l=o[o.length-1], mc=m.from?m.s:s;
    if(l && l.s===s){ l.i.push(i); l.e+=e; if(l.mc!==mc) l.mc+='+'+mc; } else o.push({s:s,i:[i],e:e,mc:mc}); });
  return o;
}
function rlpKeep(r){
  if(!rlpIs(r.x) || !r.lap || r.lap.length!==r.x.txt[0].mv.length) return {};
  return {cat:rlLv()+rlG(),lp:rlpSlots(r.x).map(function(q){ return [q.s,q.i.reduce(function(a,i){ return a+r.lap[i][1]; },0),q.mc,Math.round(q.e)]; })};
}
/* the Half Race as a yardstick for these stations: {station: seconds for the whole amount}, or why not */
function rlpHalf(cat,mcs){
  var s=HF.data.sessions[hxKey(RL_ID,3,4)], o={}, n=0; if(!s || !s.lp) return {no:'none'}; if(s.cat!==cat) return {no:'cat'};
  s.lp.forEach(function(l){ if(mcs[l[0]]===l[2] && l[1]>0){ o[l[0]]=l[1]*2; n++; } });
  return n<7?{no:'kit'}:{t:o,n:n};
}
function rlpMcs(a,k,m){ var o={}; a.forEach(function(q){ o[q[k]]=q[m]; }); return o; }
/* {self, no, L:[{s,t,e,d}], fix, best}: e = what to compare with, d = seconds over it */
function rlpRead(w,ses){
  var H=w===5?rlpHalf(ses.cat,rlpMcs(ses.lp,0,2)):{no:'half'}, self=!!H.t, T=0, E=0, L, S;
  ses.lp.forEach(function(l){ T+=l[1]; E+=l[3]; });
  L=ses.lp.map(function(l){ var e=self?H.t[l[0]]:l[3]*T/Math.max(1,E); return {s:l[0],mc:l[2],t:l[1],e:e===undefined?null:Math.round(e),d:e===undefined?null:l[1]-Math.round(e)}; });
  S=L.filter(function(l){ return l.d!==null; }).sort(function(a,b){ return b.d-a.d; });
  var fix=S.filter(function(l){ return l.d>0; }).slice(0,3);
  return {self:self,no:H.no,L:L,fix:fix,best:S.filter(function(l){ return fix.indexOf(l)<0; }).slice(-3).reverse()};
}
function rlpN(s){ return s==='spp'?'Sled Push & Pull':hxtSt(s).n.replace(/^(Ski|Row|Bike)Erg$/,'$1 Erg'); }
function rlpD(d){ return (d>0?'+':d<0?'−':'')+hxtClk(Math.abs(d)); }
/* where next week trains it: the first day that has the station itself */
function rlpNext(w,s){
  var W=rlWeeks()[w+1], j, has=function(d){ return d.B.some(function(b){ return b.mv.some(function(m){ var k=m.from||m.s; return k===s || (s==='spp'&&(k==='push'||k==='pull')); }); }); }, D='Mon Tue Wed Thu Fri'.split(' ');
  for(j=0;j<W.days.length;j++) if(W.days[j].k!=='easy' && has(W.days[j])) return {d:j,t:'Work on it on '+D[j]+', in '+W.days[j].t+'.'};
  return {d:3,t:'Next week has no '+rlpN(s)+' session of its own. Use that machine for the Easy Machine part on Thu.'};
}
function rlpHTML(x,ses){
  if(!rlpIs(x) || !ses || !ses.lp) return '';
  var r=rlpRead(x.w,ses), f=r.fix[0], h, nx, a=0, b=0;
  function li(l){ return '<li><b>'+hesc(rlpN(l.s))+'</b><span>'+hxtClk(l.t)+'</span><em'+(l.d<=0?' class="g"':'')+'>'+rlpD(l.d)+'</em></li>'; }
  h='<section class="hxt-bx rlp"><h2>Race report</h2><p>'+(r.self?'Compared with twice your Half Race time.':'Compared with HITFAT’s estimates, scaled to your total time. This shows where your time went, not how you rank.'+
      ({none:' No Half Race is recorded yet, so there is no time of your own to compare with.',cat:' Your Half Race was in another category, so it is not compared.',kit:' Too many machines differ from your Half Race, so it is not compared.'}[r.no]||''))+'</p>';
  if(r.fix.length) h+='<h3>Work on these</h3><ul>'+r.fix.map(li).join('')+'</ul>';
  if(r.best.length) h+='<h3>Your strongest</h3><ul class="g">'+r.best.map(li).join('')+'</ul>';
  if(f){ nx=rlpNext(x.w,f.s); h+='<div class="rlp-f"><i class="hxt-k">Focus for week '+(x.w+2)+'</i><b>'+hesc(rlpN(f.s))+'</b><p>'+hesc(nx.t)+' '+hesc(hxtCue(f.mc.split('+')[0])[0])+'</p></div>'; }
  h+='</section>';
  if(r.self){
    r.L.forEach(function(l){ if(l.d!==null){ a+=l.e; b+=l.t; } });
    h+='<section class="hxt-bx rlp"><h2>Half Race vs Full Race</h2><p>The Half Race is half the amount, so its times are doubled. This is only an estimate, as a full race usually slows down with fatigue.</p><table><thead><tr><th scope="col">Station</th><th scope="col">Half × 2</th><th scope="col">Full</th><th scope="col">Diff</th></tr></thead><tbody>'+
      r.L.map(function(l){ return '<tr><th scope="row">'+hesc(rlpN(l.s))+'</th><td>'+(l.d===null?'–':hxtClk(l.e))+'</td><td>'+hxtClk(l.t)+'</td><td'+(l.d<=0&&l.d!==null?' class="g"':'')+'>'+(l.d===null?'–':rlpD(l.d))+'</td></tr>'; }).join('')+
      '</tbody><tfoot><tr><th scope="row">Total</th><td>'+hxtClk(a)+'</td><td>'+hxtClk(b)+'</td><td'+(b<=a?' class="g"':'')+'>'+rlpD(b-a)+'</td></tr></tfoot></table>'+(r.L.some(function(l){ return l.d===null; })?'<p>A dash (–) means a different machine. That station is not counted in the total.</p>':'')+'</section>';
  }
  return h;
}
/* racing yourself: the Full Race against the Half Race's pace, live */
function rlpRef(x){ return x&&x.test&&x.w===5?rlpHalf(rlLv()+rlG(),rlpMcs(rlpSlots(x),'s','mc')):{no:'x'}; }
function rlpGhost(){ rlD().gh=rlD().gh===0?1:0; HF.save(); hxtGo('wk'); }
function rlpCard(x){
  if(!x.test || x.w!==5) return ''; var r=rlpRef(x), on=rlD().gh!==0;
  return '<div class="rlp-c"><div><b>Race your Half Race</b><span>'+(r.t?'See whether you are ahead of or behind your Half Race pace, all the way through.':{none:'Record the week 4 Half Race with the Start button to turn this on.',cat:'Your Half Race was in another category, so it cannot be compared.',kit:'Too many machines differ from your Half Race.'}[r.no])+'</span></div>'+
    (r.t?'<button role="switch" aria-checked="'+on+'" aria-label="Race your Half Race" onclick="rlpGhost()"><i></i></button>':'')+'</div>';
}
/* seconds behind (+) or ahead (−) of the pace. In a station you only fall behind once its time is used up */
function rlpGap(R,e){
  var g=0, n=0, t=R.gh.t, cur=R.S[R.i], z;
  if(R.gh.pb){ R.laps.forEach(function(l,i){ g+=l[1]-t[i]; n++; }); z=t[R.i]; if(e>z) g+=e-z; return {g:Math.round(g),n:n,q:cur&&cur.tr?0:z||0}; }
  R.laps.forEach(function(l,i){ var q=t[R.S[i].m.from||R.S[i].m.s]; if(q){ g+=l[1]-q; n++; } });
  var q=cur&&t[cur.m.from||cur.m.s]; if(q && e>q) g+=e-q;
  return {g:Math.round(g),n:n,q:q||0};
}
function rlpTick(R,e){
  if(R.gh===undefined) R.gh=R.x.sim?rlsRef(R.x):rlD().gh===0?{}:rlpRef(R.x);
  var p=$('hxt-gap'), r; if(!p || !R.gh.t || !R.S[R.i]) return; r=rlpGap(R,e);
  p.hidden=false; p.className=r.g>0?'b':r.n?'a':'';
  p.textContent=(r.g>0?hxtClk(r.g)+' behind':r.n?(r.g<0?hxtClk(-r.g)+' ahead':'On pace'):R.gh.plan?'Plan pace':R.gh.pb?'PB pace':'Half Race pace')+(r.q?' · target '+hxtClk(r.q):'')+(R.i===1&&r.g<-15?' · ease off':'');
}

/* ── the screens that are REDLINE's own ── */
function rlNiceD(s){ return ramDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); }
function rlSet(k,x){
  var d=rlD(), def=RL_DAYS[rlLv()], r=hxtTmp?hxtTmp.race:d.race;
  if(k==='lv'?!RL_LV[x]:!/^[WM]$/.test(x)) return;
  d[k]=x; if(hxtTmp && r===def) hxtTmp.race=RL_DAYS[rlLv()];   /* the day follows the level until they pick their own */
  HF.save(); hxtGo('join');
}
function rlJoinHTML(){
  var r=hxtTmp.race, mem=!!rlD().race;
  return '<div class="hxt-hero" style="background-image:url(\''+hxtImg('m-team')+'\')"></div><button class="hxt-ic hxt-fl" aria-label="Close" onclick="'+(mem?"hxtGo('today')":'hxtClose()')+'">'+hxtIc('x')+'</button>'+
    '<div class="hxt-jn">'+rlLogo()+'<i class="hxt-k">8 weeks · 10 stations</i><h1 class="hxt-w">REDLINE<br>Prep</h1><p>From the opening 1 km run to the last burpee, you will train it all before race day.</p>'+
    '<div class="hxt-lv two" role="group" aria-label="Category">'+[['W','Women'],['M','Men']].map(function(g){ return '<button aria-pressed="'+(g[0]===rlG())+'" onclick="rlSet(\'g\',\''+g[0]+'\')">'+g[1]+'</button>'; }).join('')+'</div>'+
    '<div class="hxt-lv" role="group" aria-label="Level">'+Object.keys(RL_LV).map(function(l){ return '<button aria-pressed="'+(l===rlLv())+'" onclick="rlSet(\'lv\',\''+l+'\')">'+RL_LV[l]+'</button>'; }).join('')+'</div>'+
    '<label class="hxt-rd"><span>Race date</span><b>'+rlNiceD(r)+'</b><input type="date" aria-label="Race date" min="'+hxtNow()+'" value="'+r+'" onchange="hxtRace(this.value)"></label>'+
    '<button class="hxt-btn" onclick="hxtJoinGo()">'+(mem?'Save':'Start Prep')+'</button><small>A HITFAT training program, not an official REDLINE Fitness Games product. You need a gym with a sled and ergs. If you have an injury, see a doctor first.</small></div>';
}
/* the race: a page of its own like the program's, the ten stations as its movements, then the sessions that rehearse it */
/* the organiser's page, read 31 Dec 2026: [phase, first day, last day, who and when, RM] */
var RL_TIX=[['Gym Access','2027-01-04','2027-01-06','Partner gyms · 4–6 Jan','RM269'],['Returning Racers','2027-01-11','2027-01-13','KL 2026 racers · 11–13 Jan','RM269'],['Priority Access','2027-01-18','2027-01-20','Sign up on their website · 18–20 Jan','RM299'],['Public Access','2027-01-25','2027-01-27','Everyone · 25–27 Jan','RM329']];
function rlSlot(){ var l=rlLv(), m=rlG()==='M'; return 'Singles '+(m?'Men’s ':'Women’s ')+RL_LV[l]+': '+(l==='L1'?'Saturday 29 May, '+(m?'midday.':'late afternoon.'):'Friday 28 May, '+(l==='L3'?(m?'early morning.':'midday.'):m?'late morning.':'late afternoon.')); }
function rlRaceHTML(){
  var r=rlD().race||RL_DAYS[rlLv()], to=ramDiff(hxtNow(),r), W=hxtWeeks(), R=[];
  W.forEach(function(w,i){ w.days.forEach(function(d,j){ if(d.k==='race' && w.block!=='Race') R.push([w,i,d,j]); }); });
  function it(g,t,b){ return '<div>'+rlGi(g)+'<h2>'+t+'</h2><p>'+b+'</p></div>'; }
  return '<div class="rlt-ah rc" style="background-image:url(\''+hxtImg('m-finish')+'\')"></div>'+rltHead('The Race',[['Edit Category',"hxtGo('join')",hxtIc('plan')],['RUMBLE',"hxtGo('sim')",rlGi('clock')],['Stations',"rltJump('st')",rlGi('sled')],['Rehearse',"rltJump('re')",rlGi('race')],['Share',"rltShareRace()",rltCam],['Good to Know',"rltJump('in')",hxtIc('team')]])+
    '<div class="rlt-at rc">'+rlLogo()+'<span>Kuala Lumpur · 28–30 May 2027</span><h1 class="hxt-w">10 stations.<br>1 finish line.</h1><p>'+(rlG()==='W'?'Women':'Men')+' · '+rlLvN()+'</p>'+(to>0?rltCount(r):'<p><b>'+(to===0?'It is race day.':'This race is behind you.')+'</b></p>')+'</div>'+
    '<section class="rlt-ab"><div class="two">'+it('race','Your race',rlNiceD(r))+it('clock','Finish time','30 – 55 min')+'</div></section>'+rlsCard()+'<button class="rls-pl" onclick="hxtGo(\'simp\')">'+rlGi('clock')+'<span><b>Race Plan</b><small>'+(rlD().tp?'Target '+hxtClk(rltpSum(rltpPlan())):'Set a time for every station')+'</small></span>'+hxtIc('back')+'</button>'+
    '<section class="rlt-s" id="rlt-st"><header><h2>The 10 Stations</h2></header><div class="rlt-mv n">'+rlRace().map(function(r,i){ var c=rlClips(r[0]).length; return '<'+(c?'button aria-label="Watch '+hesc(r[1])+'" onclick="rlClip(\''+r[0]+'\')"':'div')+'><i style="background-image:url(\''+hxtImg(hxtPic(r[0]))+'\')">'+(c?hxtIc('play'):'')+'<u class="hxt-w">'+(i+1)+'</u></i><span><b>'+hesc(r[1])+'</b><strong>'+hesc([r[2],r[3]].filter(Boolean).join(' · '))+'</strong><small>'+hesc(r[4])+'</small></span></'+(c?'button':'div')+'>'; }).join('')+'</div></section>'+
    '<section class="rlt-s" id="rlt-re"><header><h2>Rehearse the race</h2><button onclick="rltKind(\'race\')">View all</button></header><div class="rlt-rh">'+R.map(function(l){ var s=HF.data.sessions[hxKey(RL_ID,l[1],l[3])];
      return '<button class="rlt-try" onclick="hxtOpen('+l[1]+','+l[3]+')" style="background-image:url(\''+hxtImg(l[2].img)+'\')"><i class="'+(s?'r':'')+'">'+(s?'Done'+(s.res?' '+hesc(s.res):''):'Week '+(l[1]+1))+'</i><b class="hxt-w">'+hesc(l[2].t).replace(' ','<br>')+'</b><span>'+rltMin(l[0],l[2])+' min · '+RLT_DN[l[3]]+'</span></button>'; }).join('')+'</div></section>'+
    '<section class="rlt-s" id="rlt-in"><header><h2>Good to know</h2></header><div class="rlt-ab in">'+
      it('clock','Finish time','30 to 55 minutes, depending on level and category. This is the organiser’s estimate.')+
      it('run','Your day',rlSlot()+' The schedule is provisional and may change. Official start times are announced closer to race day.')+
      '<div>'+rlGi('race')+'<h2>Singles tickets</h2><ul class="rl-tk">'+RL_TIX.map(function(t){ return '<li'+(hxtNow()>t[2]?' class="off"':'')+'><span><b>'+t[0]+'</b>'+t[3]+'</span><em>'+t[4]+'</em></li>'; }).join('')+'</ul><p>Before tax and fees, subject to availability.</p><a href="https://redlinefitnessgames.com/kuala-lumpur/" target="_blank" rel="noopener">Tickets on the official site</a></div>'+
      it('easy','Race pack','T-shirt, tote bag, tattoo sticker, medal and finisher patch. The final designs are not announced yet.')+
      it('kb','Doubles','Men’s Doubles use the Advanced Men weights. Women’s Doubles use the Intermediate Women weights. Mixed Doubles are not fully announced yet.')+'</div></section>'+
    '<p class="rl-src">From redlinefitnessgames.com, checked on 31 December 2026. Check again before the race.'+rlLogoNote()+'</p>';
}
function rltJump(k){ var g=$('hxt').querySelector('.hxt-pg'), e=$('rlt-'+k), t=$('hxt').querySelector('.rlt-h'); if(!g||!e) return;
  g.scrollTo({top:e.offsetTop-t.offsetHeight-4,behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}); }
/* the team: the coach's word for the week and your own finishes. No chat (the user's call, 31 Dec 2026): nobody
   is on duty to answer one. RL_WA is the WhatsApp group's invite link; while it is empty there is no button. */
var RL_WA='';
/* DRAFT, for Coach Seth to read before members see them: they speak in his name */
var RL_NOTE=['This week we get to know the stations. Choose a weight you can control to the last rep. Friday is First Taste.',
  'Your body is starting to adapt. Take the full rest between sets. Friday is the first half of the race, so start slowly.',
  'Weights go up this week. If your technique starts to slip, take weight off and finish clean.',
  'Friday is the Half Race. Focus on a pace you could repeat twice, not on anyone else. Record your time.',
  'Look at your Half Race report. This week we focus on your weakest station. Sleep early and eat enough.',
  'The hardest week, with a full rehearsal on Friday. Wear the shoes and kit you will race in.',
  'The hard work is done. This week is short and sharp. Hold back if you feel like doing more.',
  'Your preparation is complete. Three light sessions, rest, then enjoy your race.'];
var RL_NOTE_END='Congratulations on finishing your race. For the next few days, move lightly and put sleep first. Once you have recovered, carry on with the Library or pick your next race.';
function rltDone(){ var o=[], S=HF.data.sessions; hxtWeeks().forEach(function(w,i){ w.days.forEach(function(d,j){ var s=S[hxKey(RL_ID,i,j)]; if(s) o.push({w:i,d:j,x:d,s:s}); }); });
  return o.sort(function(a,b){ return String(b.s.date).localeCompare(String(a.s.date)) || b.w-a.w || b.d-a.d; }); }
function rltTime(s){ return s.res||Math.round(s.mins||0)+' min'; }
function rltTeamHTML(){
  if(!rlD().race) return hxtTodayNone();
  var A=hxtAt(), W=hxtWeeks(), w=W[A.w], D=rltDone().map(function(o){ return {t:o.x.t,img:o.x.img,m:'Week '+(o.w+1),s:o.s,go:'hxtOpen('+o.w+','+o.d+')',sh:'rltShare('+o.w+','+o.d+')'}; }).concat(rlbAll().map(function(o){ var e=rlbE(o.id); return {t:e[1],img:e[5],m:'Library',s:o.s,go:"rlbGo('"+o.id+"','"+o.k+"')",sh:"rlbShare('"+o.k+"')"}; })).sort(function(a,b){ return String(b.s.date).localeCompare(String(a.s.date)); }), i, old='';
  function note(v){ return '<div class="rlt-nt"><i style="background-image:url(/img/p/ram/coach-m.jpg)"></i><div><b>'+(v<0?'After the race':'Week '+(v+1)+' · '+hesc(W[v].block))+'</b><p>'+hesc(v<0?RL_NOTE_END:RL_NOTE[v])+'</p></div></div>'; }
  for(i=A.to<0?A.w:A.w-1;i>=0;i--) old+=note(i);
  return rltHead('Team',[['Coach’s Note',"rltJump('no')",hxtIc('team')],['My Results',"rltJump('my')",hxtIc('check')],['About',"hxtGo('about')",hxtIc('today')]])+
    '<div class="rlt-ph me tc"><div class="su"><i class="rlt-pp" style="background-image:url(/img/p/ram/coach-m.jpg)"></i><div><span class="k"><b>Your team</b> · Coach Seth</span><strong class="hxt-w">REDLINE<br>Prep</strong><p>One coach. One race. Eight weeks.</p><ul><li>'+hxtIc('plan')+(A.to<0?'Race done':A.pre?'Starts '+ramNice(A.st):'Week '+(A.w+1)+' · '+hesc(w.block))+'</li><li>'+rlGi('race')+(rlG()==='W'?'Women':'Men')+' · '+rlLvN()+'</li></ul></div></div></div>'+
    (/^https:\/\/chat\.whatsapp\.com\/\w+/.test(RL_WA)?'<a class="hxt-btn rlt-wa" href="'+hesc(RL_WA)+'" target="_blank" rel="noopener">Join the WhatsApp group</a>':'')+
    '<section class="rlt-s" id="rlt-no"><header><h2>Coach’s note</h2></header>'+note(A.to<0?-1:A.w)+(old?'<details class="rlt-ol"><summary>Earlier notes</summary>'+old+'</details>':'')+'</section>'+
    '<section class="rlt-s" id="rlt-my"><header><h2>My results</h2><span>'+D.length+' done</span></header>'+(D.length?'<div class="rlt-mv rs">'+D.map(function(o){
      return '<div><button class="g" onclick="'+o.go+'"><i style="background-image:url(\''+hxtImg(o.img)+'\')"></i><span><b>'+hesc(o.t)+'</b><small>'+o.m+' · '+ramNice(String(o.s.date).slice(0,10))+' · '+hesc(rltTime(o.s))+'</small></span></button><button class="sh" aria-label="Share '+hesc(o.t)+'" onclick="'+o.sh+'">Share</button></div>'; }).join('')+'</div>':
      '<div class="rlt-em"><b class="hxt-w">No results yet</b><p>Your results will appear here after your first workout.</p><button class="hxt-btn" onclick="hxtGo(\'today\')">Go to today</button></div>')+'</section>';
}
/* sharing a finish: a tall picture is drawn first and shown, so the tap on Share can hand it straight to the phone */
var rltSh=null;
function rltShare(w,d,day){
  if(day&&day.sim) return rlsShare(day.key); if(day&&day.lib) return rlbShare(day.key);
  var s=HF.data.sessions[hxKey(RL_ID,w,d)], W=hxtWeeks()[w], x=W&&W.days[d]; if(!s||!x) return;
  rltShareUp({text:x.t+' done: '+rltTime(s)+'. REDLINE Prep, Week '+(w+1)+' on HITFAT+.',img:hxtImg(RL_SHP[x.k]),t:x.t,k:'Week '+(w+1)+' · '+W.block,r:rltTime(s),c:(rlG()==='W'?'Women':'Men')+' · '+rlLvN(),f:'week-'+(w+1),n:x.t,
    sp:s.lp?s.lp.map(function(l){ return [rlpN(l[0]),l[1]]; }):s.sp||[],avg:!s.lp,x:[['Week',(w+1)+' of 8']]});
}
/* the member's own photo can be the picture (the user's ask, 31 Dec 2026). It is opened and drawn on this phone only:
   never uploaded, never kept. o.sp = [[station, seconds], …] gives the second layout, o.x a number more beside the time */
function rltShareUp(o){
  rltShareShut(); rltSh={o:o,text:o.text,file:null,url:'',ph:'',ly:'time',n:0}; var e=document.createElement('div');
  function pick(n,ic,cap){ return '<label>'+ic+n+'<input type="file" accept="image/*"'+(cap?' capture="'+cap+'"':'')+' aria-label="'+n+'" onchange="rltSharePh(this)"></label>'; }
  e.className='hxt-ask rlt-sq'; e.setAttribute('role','dialog'); e.setAttribute('aria-label','Share your result');
  e.innerHTML='<div><header><b class="hxt-w">Share</b><button class="hxt-ic" aria-label="Close share" onclick="rltShareShut()">'+hxtIc('x')+'</button></header><div class="rlt-pv" aria-live="polite"></div>'+
    '<div class="rlt-pk">'+pick('Selfie',rltCam,'user')+pick('Camera',rltCam,'environment')+pick('Gallery',rltPic,'')+'<button hidden onclick="rltSharePh(null)">'+hxtIc('x')+'No photo</button></div>'+
    (o.sp&&o.sp.length>1?'<div class="hxt-lv two" role="group" aria-label="Layout"><button aria-pressed="true" onclick="rltShareLy(\'time\')">Big time</button><button aria-pressed="false" onclick="rltShareLy(\'st\')">All stations</button></div>':'')+
    '<div class="rlt-sb"><button class="hxt-btn" onclick="rltShareGo()">Share</button><button class="hxt-btn gh" onclick="rltShareSave()">Save</button></div></div>';
  hxtEl().appendChild(e); rltSharePaint();
}
var rltCam='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>', rltPic='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17"/><circle cx="15.5" cy="9" r="1.3"/></svg>';
function rltSharePh(i){
  var m=rltSh, f=i&&i.files&&i.files[0]; if(!m || (i&&!f)) return;
  if(f && f.type && !/^image\//.test(f.type)) return toast('Please choose a picture');
  if(m.ph) URL.revokeObjectURL(m.ph); m.ph=f?URL.createObjectURL(f):''; if(i) i.value=''; rltSharePaint();
}
function rltShareLy(k){ if(rltSh){ rltSh.ly=k; rltSharePaint(); } }
function rltSharePaint(){
  var m=rltSh, e=$('hxt').querySelector('.rlt-sq'), n, pv, B; if(!m||!e) return; n=++m.n; pv=e.querySelector('.rlt-pv'); B=e.querySelectorAll('.rlt-sb button');
  B[0].disabled=B[1].disabled=true; e.querySelector('.rlt-pk>button').hidden=!m.ph; e.querySelectorAll('.hxt-lv button').forEach(function(b,i){ b.setAttribute('aria-pressed',String((i?'st':'time')===m.ly)); });
  if(!m.url) pv.innerHTML='<span>Preparing the picture…</span>';
  rltDraw(Object.assign({},m.o,{ph:m.ph,ly:m.ly}),function(b,bad){
    if(rltSh!==m || m.n!==n) return; B[0].disabled=false;
    if(bad){ URL.revokeObjectURL(m.ph); m.ph=''; toast('That picture could not be opened. Please try another.'); return rltSharePaint(); }
    if(m.url) URL.revokeObjectURL(m.url); m.url=''; m.file=null;
    if(!b){ pv.innerHTML='<span>The picture could not be made. You can still share it in words.</span>'; return; }
    try{ m.file=new File([b],'hitfat-redline-'+m.o.f+'.jpg',{type:'image/jpeg'}); }catch(q){}
    m.url=URL.createObjectURL(b); pv.innerHTML='<img alt="'+hesc(m.text)+'" src="'+m.url+'">'; B[1].disabled=false;
  });
}
function rltShareRace(){ var r=rlD().race||RL_DAYS[rlLv()], n=ramDiff(hxtNow(),r); if(n<0) return;
  rltShareUp({text:n?n+(n===1?' day':' days')+' to REDLINE Kuala Lumpur 2027.':'Today is REDLINE Kuala Lumpur 2027.',img:hxtImg('race'),t:n?'Days to go':'Race day',k:'REDLINE Kuala Lumpur · '+rlNiceD(r),r:n?String(n):'Today',c:(rlG()==='W'?'Women':'Men')+' · '+rlLvN(),f:'countdown',lb:n?'Days to go':'Race day',n:'I’m racing REDLINE'}); }
function rltShareShut(){ var e=$('hxt')&&$('hxt').querySelector('.rlt-sq'); if(e) e.remove(); if(rltSh){ if(rltSh.url) URL.revokeObjectURL(rltSh.url); if(rltSh.ph) URL.revokeObjectURL(rltSh.ph); } rltSh=null; }
function rltShareGo(){
  var m=rltSh, n=navigator; if(!m) return; function no(){}
  if(m.file && n.canShare && n.canShare({files:[m.file]})) n.share({files:[m.file],text:m.text}).catch(no);
  else if(n.share) n.share({text:m.text}).catch(no);
  else window.open('https://wa.me/?text='+encodeURIComponent(m.text),'_blank','noopener');
}
function rltShareSave(){ if(!rltSh||!rltSh.url) return; var a=document.createElement('a'); a.href=rltSh.url; a.download='hitfat-redline.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
function rltDraw(o,cb){
  var im=new Image(), lg=new Image(), done=0, left=RL_LOGO?2:1; function end(b,bad){ if(!done){ done=1; cb(b,bad); } }
  function draw(){ try{
    var c=document.createElement('canvas'), g=c.getContext('2d'), W=1080, H=1920, q, z, y=1040, F='Archivo, Inter, sans-serif'; c.width=W; c.height=H;
    g.fillStyle='#0A0A0B'; g.fillRect(0,0,W,H);
    if(o.ph && !im.naturalWidth) return end(null,1);
    if(im.naturalWidth){ z=Math.max(W/im.naturalWidth,(o.ph?H:1440)/im.naturalHeight); g.drawImage(im,(W-im.naturalWidth*z)/2,o.ph?(H-im.naturalHeight*z)/2:0,im.naturalWidth*z,im.naturalHeight*z); }
    q=g.createLinearGradient(0,0,0,H); (!o.ph?[[0,.6],[.2,.25],[.34,.1],[.54,.92],[.7,1],[1,1]]:o.ly==='st'?[[0,.55],[.2,.2],[.32,0],[.5,.72],[.62,.88],[1,.92]]:[[0,.55],[.2,.2],[.3,0],[.53,0],[.65,.74],[.8,.86],[1,.9]]).forEach(function(s){ q.addColorStop(s[0],'rgba(10,10,11,'+s[1]+')'); }); g.fillStyle=q; g.fillRect(0,0,W,H);
    function tx(t,x,y,px,col,wt,wide,al){ g.font=(wt||900)+' '+px+'px '+(wide?F:'Inter, sans-serif'); try{ g.fontStretch=wide?'expanded':'normal'; }catch(e){} g.textAlign=al||'left'; g.fillStyle=col; g.fillText(t,x,y,W-160); }
    /* Instagram covers about 250 px at the top and 340 at the bottom of a story: words stay between them */
    tx('HITFAT+',80,320,50,'#fff',900,1); if(RL_LOGO && lg.naturalWidth){ g.drawImage(lg,W-380,252,300,300*lg.naturalHeight/lg.naturalWidth); tx('PREVIEW',W-80,374,24,'rgba(255,255,255,.8)',800,0,'right'); } else tx('REDLINE PREP',W-80,320,34,'#fff',800,0,'right');
    if(o.ly==='st'){
      var P=o.sp.slice(0,10), rows=Math.ceil(P.length/(P.length>5?2:1)), top=1535-rows*66, two=P.length>5;
      tx(o.k,80,top-262,38,o.ph?'#fff':'#FF8794',800); tx(o.t.toUpperCase(),80,top-186,68,'#fff',900,1); tx(o.r,80,top-62,112,'#fff',900,1); tx(o.avg?'Average per station':o.c,W-80,top-66,32,'rgba(255,255,255,.85)',600,0,'right');
      P.forEach(function(p,i){ var a=two&&i>=rows?570:80, b=two?a+430:W-80, v=top+38+(i%rows)*66; g.fillStyle='rgba(255,255,255,.3)'; g.fillRect(a,v-42,b-a,2); g.font='600 31px Inter, sans-serif'; g.textAlign='left'; g.fillStyle='#fff'; g.fillText(p[0],a,v+4,b-a-110); tx(hxtClk(p[1]),b,v+4,32,'#fff',800,0,'right'); });
      return c.toBlob(end,'image/jpeg',.9);
    }
    if(o.ph){
      tx(o.k,80,1216,38,'#fff',800); tx((o.n||o.t).toUpperCase(),80,1294,68,'#fff',900,1); g.fillStyle='#CE0E2D'; g.fillRect(80,1326,150,8);
      tx(o.lb||'Time',80,1392,32,'rgba(255,255,255,.85)',600); tx(o.r,80,1490,104,'#fff',900,1);
      (o.x||[]).slice(0,1).forEach(function(p){ tx(p[0],W-80,1392,32,'rgba(255,255,255,.85)',600,0,'right'); tx(p[1],W-80,1486,62,'#fff',900,1,'right'); });
      tx(o.c,80,1550,36,'rgba(255,255,255,.9)',600); return c.toBlob(end,'image/jpeg',.9);
    }
    tx(o.k,80,y-130,42,'#FF8794',800); o.t.toUpperCase().split(' ').reduce(function(a,w){ if(a.length<2) a.push(w); else a[1]+=' '+w; return a; },[]).forEach(function(l){ tx(l,80,y,116,'#fff',900,1); y+=118; });
    g.fillStyle='#CE0E2D'; g.fillRect(80,y-56,150,10); tx(o.r,80,y+130,168,'#fff',900,1); tx(o.c,80,y+214,42,'rgba(255,255,255,.85)',600);
    c.toBlob(end,'image/jpeg',.9); }catch(e){ end(null); } }
  function go(){ if(--left) return; var f=document.fonts; if(f&&f.load) Promise.race([Promise.all([f.load('900 100px Archivo'),f.load('800 42px Inter'),f.load('600 42px Inter')]),new Promise(function(r){ setTimeout(r,1500); })]).then(draw,draw); else draw(); }
  im.onload=im.onerror=go; im.src=o.ph||o.img; if(RL_LOGO){ lg.onload=lg.onerror=go; lg.src=RL_LOGO; } setTimeout(function(){ end(null); },8000);
}

/* ── REDLINE RUMBLE (31 Dec 2026; REDLINE's guideline, read 1 Jan 2027: never "simulation") ──
   The race, or half of it, or the stations you pick, on any day and as often as you like. Each one is a
   session of its own, HF.data.sessions['rlsim-<time>'], so it never touches the program's 38:
   .sim full|half|own  .cat 'L1M'  .lp [[station, seconds, machine], …]  .tr [seconds between them, …]
   The clock never stops: Station Done starts a transition, Start Next ends it. */
var RLS_ID='rlsim', RLS_N={full:'Full Race',half:'Half Race',own:'Pick Stations'}, RLS_T={full:'REDLINE RUMBLE',half:'Half RUMBLE',own:'Station Test'};
var RLS_H={run:'500 m',step:'20 reps',spull:'2 × 12 m',shut:'10 × 20 m',spp:'15 m + 15 m',bag:'2 × 10 m',farmer:'2 × 40 m',bthr:'20 reps'};
var rlsV=null, rlsC=null;   // the one in view, the two being compared
function rlsD(){ var d=rlD(); if(!d.sm||typeof d.sm!=='object') d.sm={k:'full',own:['run','ski','row']}; return d.sm; }
function rlsMoves(k,own){
  return rlRace().filter(function(r){ return k!=='own' || own.indexOf(r[0])>=0; }).map(function(r){
    var a=k!=='half'?r[2]:RLS_H[r[0]]||Math.round(parseInt(r[2],10)/2/50)*50+' m', m=rlSwapped(rlM(r[0],a,r[3],r[1]));
    if(k==='half' && m.from==='spp') m.amt='2 × 15 m'; return m; });
}
function rlsDay(){ var s=rlsD(); return {w:-1,d:0,key:RLS_ID,sim:s.k,cat:rlLv()+rlG(),t:RLS_T[s.k],type:RLS_T[s.k],txt:[Object.assign(rlR(1,0,rlsMoves(s.k,s.own)),{tr:1})],notes:'',block:'',img:'m-finish'}; }
function rlsCat(c){ return (c.slice(-1)==='W'?'Women':'Men')+' · '+(RL_LV[c.slice(0,2)]||''); }
function rlsAll(){ var S=HF.data.sessions; return Object.keys(S).filter(function(k){ return k.indexOf(RLS_ID+'-')===0 && S[k] && S[k].lp; }).map(function(k){ return {k:k,s:S[k]}; }).sort(function(a,b){ return String(b.s.date).localeCompare(String(a.s.date)) || (a.k<b.k?1:-1); }); }
/* a personal best is only against the same thing: same kind, stations, category and machines */
function rlsSame(s){ return [s.sim,s.cat,s.lp.map(function(l){ return l[0]+':'+l[2]; }).join()].join('|'); }
function rlsBest(s,not){ var q=rlsSame(s); return rlsAll().filter(function(o){ return o.k!==not && rlsSame(o.s)===q; }).sort(function(a,b){ return a.s.sec-b.s.sec || String(a.s.date).localeCompare(String(b.s.date)); })[0]||null; }
function rlsIsPB(o){ return rlsBest(o.s).k===o.k; }
function rlsSum(a){ return (a||[]).reduce(function(x,y){ return x+y; },0); }
function rlsKeep(r){
  var M=r.x.txt[0].mv, L=(r.lap||[]).filter(function(l){ return l[0]!=='_tr'; });
  return Object.assign(r.R&&r.R.gh&&r.R.gh.plan?{pl:rlsSum(r.R.gh.t)}:{},{sim:r.x.sim,cat:r.x.cat,lp:L.map(function(l,i){ return [M[i].from||M[i].s,l[1],M[i].s]; }),tr:(r.lap||[]).filter(function(l){ return l[0]==='_tr'; }).map(function(l){ return l[1]; })});
}
/* the best one's pace, step by step, for the clock */
function rlsRef(x){
  if(rlD().gh===0) return {}; if(rlD().gh===2 && x.sim==='full') return rltpRef(); var b=rlsBest({sim:x.sim,cat:x.cat,lp:x.txt[0].mv.map(function(m){ return [m.from||m.s,0,m.s]; })}), t=[]; if(!b) return {};
  b.s.lp.forEach(function(l,i){ if(i) t.push(b.s.tr[i-1]||0); t.push(l[1]); }); return {t:t,pb:1};
}
function rlsSet(k){ rlsD().k=k; HF.save(); rlsRe(); }
function rlsTog(s){ var d=rlsD(), i=d.own.indexOf(s); if(i<0) d.own.push(s); else if(d.own.length>2) d.own.splice(i,1); else return toast('Choose at least two stations'); HF.save(); rlsRe(); }
function rlsRe(){ var g=$('hxt').querySelector('.hxt-pg'), y=g?g.scrollTop:0; hxtGo('sim'); g=$('hxt').querySelector('.hxt-pg'); if(g) g.scrollTop=y; }
function rlsGo(){ hxtSel=rlsDay(); hxtSel.key=RLS_ID+'-'+Date.now().toString(36); hxtStart(); }
function rlsMin(x){ return Math.max(5,Math.round((x.txt[0].mv.reduce(function(a,m){ return a+(m.s==='spp'?RL_YARD.spp/(x.sim==='half'?2:1):rlSecs(m))+20; },0))/300)*5); }
function rlsTop(t,back){ if(back==='race' && !rlD().race) back='about'; return '<header class="rls-h"><button class="hxt-ic" aria-label="Back" onclick="hxtGo(\''+back+'\')">'+hxtIc('back')+'</button><h1>'+t+'</h1></header>'; }
function rlsHTML(){
  var d=rlsD(), x=hxtSel=rlsDay(), A=rlsAll(), b=rlsBest({sim:x.sim,cat:x.cat,lp:x.txt[0].mv.map(function(m){ return [m.from||m.s,0,m.s]; })}), h;
  h=rlsTop('REDLINE RUMBLE','race')+'<p class="rls-p">Test yourself any time. Results are kept apart from your plan.</p>'+
    '<div class="hxt-lv" role="group" aria-label="REDLINE RUMBLE">'+Object.keys(RLS_N).map(function(k){ return '<button aria-pressed="'+(k===d.k)+'" onclick="rlsSet(\''+k+'\')">'+RLS_N[k]+'</button>'; }).join('')+'</div>'+
    '<div class="rls-i"><span>'+rlGi('clock')+'About '+rlsMin(x)+' min</span><button onclick="hxtGo(\'join\')">'+rlsCat(x.cat)+hxtIc('back')+'</button></div>';
  h+=rlsVsHTML(x,b);
  if(d.k==='own') h+='<section class="rlt-s"><header><h2>Pick your stations</h2><span>'+x.txt[0].mv.length+' of 10</span></header><div class="rls-o">'+rlRace().map(function(r){ var on=d.own.indexOf(r[0])>=0; return '<button aria-pressed="'+on+'" onclick="rlsTog(\''+r[0]+'\')"><i style="background-image:url(\''+hxtImg(hxtPic(r[0]))+'\')"></i><span><b>'+hesc(r[1])+'</b><small>'+hesc([r[2],r[3]].filter(Boolean).join(' · '))+'</small></span><em>'+(on?hxtIc('check'):'')+'</em></button>'; }).join('')+'</div></section>';
  h+='<div class="rl-acc wk"><details'+(d.k==='own'?'':' open')+'><summary><b>'+(d.k==='own'?'Clips and swaps':'The stations')+'</b><span>'+x.txt[0].mv.length+'</span></summary><div class="hxt-bk">'+x.txt[0].mv.map(rlMv).join('')+'</div></details></div>';
  h+='<section class="rlt-s"><header><h2>Your RUMBLE times</h2>'+(A.length>1?'<button onclick="rlsC=null;hxtGo(\'simc\')">Compare</button>':'')+'</header>'+(A.length?'<div class="rls-l">'+A.map(function(o){
      return '<button onclick="rlsOpen(\''+o.k+'\')"><span><b>'+hesc(RLS_T[o.s.sim]||'REDLINE RUMBLE')+'</b><small>'+ramNice(String(o.s.date).slice(0,10))+' · '+rlsCat(o.s.cat)+(o.s.sim==='own'?' · '+o.s.lp.length+' stations':'')+'</small></span>'+(rlsIsPB(o)?'<i>PB</i>':'')+'<strong>'+hxtClk(o.s.sec)+'</strong></button>'; }).join('')+'</div>':'<div class="rlt-em"><b class="hxt-w">No RUMBLE times yet</b><p>Your first RUMBLE becomes the time to beat.</p></div>')+'</section>';
  return h+'<div class="hxt-ft"><button class="hxt-btn" onclick="rlsGo()">Start '+RLS_T[d.k]+'</button></div>';
}
function rlsRow(n,a,b,d,cls){ return '<tr'+(cls?' class="'+cls+'"':'')+'><th scope="row">'+n+'</th><td>'+a+'</td><td>'+b+'</td><td'+(d!==null&&d<=0?' class="g"':'')+'>'+(d===null?'–':rlpD(d))+'</td></tr>'; }
/* one simulation: every station and the moves between them, beside the best other one of its kind */
function rlsReport(s,k){
  var b=rlsBest(s,k), tr=rlsSum(s.tr), slow=s.tr.reduce(function(m,v,i){ return v>s.tr[m]?i:m; },0), h;
  h='<section class="hxt-bx rlp"><h2>Your stations</h2><p>'+(b?'Compared with your best other time, '+hxtClk(b.s.sec)+' on '+ramNice(String(b.s.date).slice(0,10))+'.':'Your first RUMBLE of this kind. This time is now your PB.')+'</p><table class="'+(b?'':'solo')+'"><thead><tr><th scope="col">Station</th><th scope="col">'+(b?'Best':'')+'</th><th scope="col">Time</th><th scope="col">'+(b?'Diff':'')+'</th></tr></thead><tbody>'+
    s.lp.map(function(l,i){ var o=b&&b.s.lp[i][1]; return rlsRow(hesc(rlpN(l[0])),b?hxtClk(o):'',hxtClk(l[1]),b?l[1]-o:null); }).join('')+rlsRow('Transitions',b?hxtClk(rlsSum(b.s.tr)):'',hxtClk(tr),b?tr-rlsSum(b.s.tr):null,'tr')+
    '</tbody><tfoot>'+rlsRow('Total',b?hxtClk(b.s.sec):'',hxtClk(s.sec),b?s.sec-b.s.sec:null)+'</tfoot></table>';
  if(s.tr.length) h+='<div class="rlp-f"><i class="hxt-k">Between stations</i><b>'+hxtClk(tr)+' · '+Math.round(tr/Math.max(1,s.sec)*100)+'% of your time</b><p>Longest: '+hesc(rlpN(s.lp[slow][0]))+' to '+hesc(rlpN(s.lp[slow+1][0]))+', '+hxtClk(s.tr[slow])+'.</p></div>';
  return h+'</section>';
}
function rlsOpen(k){ rlsV=k; rlsT='st'; hxtGo('simr'); }
function rlsOneHTML(){
  var s=HF.data.sessions[rlsV]; if(!s||!s.lp) return rlsHTML(); var pb=rlsIsPB({k:rlsV,s:s});
  return rlsTop(RLS_T[s.sim],'sim')+'<div class="rls-r"><i class="hxt-k">'+rlNiceD(String(s.date).slice(0,10))+' · '+rlsCat(s.cat)+'</i><b class="hxt-w">'+hxtClk(s.sec)+'</b>'+(pb?'<em>PB</em>':'')+(s.pl?'<span>'+(s.sec<s.pl?hxtClk(s.pl-s.sec)+' ahead of':s.sec>s.pl?hxtClk(s.sec-s.pl)+' behind':'Exactly on')+' your plan of '+hxtClk(s.pl)+'</span>':'')+'</div>'+
    '<div class="hxt-lv two" role="group" aria-label="View">'+[['st','Stations'],['sp','Splits']].map(function(q){ return '<button aria-pressed="'+(rlsT===q[0])+'" onclick="rlsT=\''+q[0]+'\';hxtGo(\'simr\')">'+q[1]+'</button>'; }).join('')+'</div>'+(rlsT==='sp'?rlsSplitHTML(s):rlsReport(s,rlsV)+rlsFind(s))+
    '<div class="hxt-ft two"><button class="hxt-btn" onclick="rlsShare(rlsV)">Share</button>'+(rlsAll().length>1?'<button class="hxt-btn gh" onclick="rlsC=null;hxtGo(\'simc\')">Compare</button>':'')+'<button class="hxt-tx" onclick="rlsAsk()">Delete</button></div>';
}
function rlsAsk(){ var d=document.createElement('div'); d.className='hxt-ask'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Delete RUMBLE time'); d.innerHTML='<div><b class="hxt-w">Delete this one?</b><p>Its time and station records will be deleted.</p><button class="hxt-btn" onclick="this.parentNode.parentNode.remove()">Keep it</button><button class="hxt-btn gh" onclick="HF.undone(rlsV);hxtGo(\'sim\')">Delete</button></div>'; $('hxt').appendChild(d); }
/* any two, side by side. A half counts double against a full; a different machine is not compared */
function rlsPair(a,b){
  var x=a.sim==='half'&&b.sim!=='half'?2:1, y=b.sim==='half'&&a.sim!=='half'?2:1, o={a:x,b:y,L:[],A:0,B:0};
  rlRace().forEach(function(r){ var p=a.lp.filter(function(l){ return l[0]===r[0]; })[0], q=b.lp.filter(function(l){ return l[0]===r[0]; })[0]; if(!p&&!q) return;
    var ok=p&&q&&p[2]===q[2], e={s:r[0],a:p?p[1]*x:null,b:q?q[1]*y:null}; e.d=ok?e.b-e.a:null; if(ok){ o.A+=e.a; o.B+=e.b; o.n=(o.n||0)+1; } o.L.push(e); });
  return o;
}
function rlsCmpHTML(){
  var A=rlsAll(), S=HF.data.sessions, a, b, p; if(A.length<2) return rlsHTML();
  if(!rlsC || !S[rlsC[0]] || !S[rlsC[1]]){ b=rlsV&&S[rlsV]?rlsV:A[0].k; a=(A.filter(function(o){ return o.k!==b && rlsSame(o.s)===rlsSame(S[b]); })[0]||A.filter(function(o){ return o.k!==b; })[0]).k; rlsC=String(S[a].date)>String(S[b].date)?[b,a]:[a,b]; }
  a=S[rlsC[0]]; b=S[rlsC[1]]; p=rlsPair(a,b);
  function sel(i){ return '<label><span>'+(i?'With':'Compare')+'</span><select aria-label="'+(i?'Second':'First')+' RUMBLE time" onchange="rlsC['+i+']=this.value;hxtGo(\'simc\')">'+A.map(function(o){ return '<option value="'+o.k+'"'+(o.k===rlsC[i]?' selected':'')+(o.k===rlsC[1-i]?' disabled':'')+'>'+ramNice(String(o.s.date).slice(0,10))+' · '+RLS_T[o.s.sim]+' · '+hxtClk(o.s.sec)+'</option>'; }).join('')+'</select></label>'; }
  var same=p.a===1&&p.b===1&&a.lp.length===b.lp.length&&p.n===a.lp.length, df=same?b.sec-a.sec:p.B-p.A, N=[]; if(p.a>1||p.b>1) N.push('The half is counted twice, so this is only an estimate.'); if(a.cat!==b.cat) N.push('The categories differ, so weights and distances are not the same.'); if(p.L.some(function(l){ return l.d===null; })) N.push('A dash (–) means the station is missing from one of them, or the machine is different. It is not counted in the total.');
  function c(v){ return v===null?'–':hxtClk(v); }
  /* the faster side is lit and carries the gap; the bar leans towards it */
  var mx=p.L.reduce(function(m,l){ return Math.max(m,Math.abs(l.d||0)); },same?Math.abs(rlsSum(b.tr)-rlsSum(a.tr)):1)||1;
  function vs(n,x,y,d,t){ var w=d===null||t?0:Math.round(Math.abs(d)/mx*50); return '<div class="'+(t?'tt ':'')+(d?d<0?'r':'l':'')+'"><span>'+c(x)+(d>0?'<em>−'+hxtClk(d)+'</em>':'')+'</span><b>'+hesc(n)+(w?'<i><u style="width:'+w+'%"></u></i>':t?'':'<i></i>')+'</b><span>'+c(y)+(d<0?'<em>−'+hxtClk(-d)+'</em>':'')+'</span></div>'; }
  return rlsTop('Compare','sim')+'<div class="rls-s">'+sel(0)+sel(1)+'</div><section class="hxt-bx rlp"><h2>'+(p.n?df<0?hxtClk(-df)+' faster':df>0?hxtClk(df)+' slower':'Same time':'Nothing in common')+'</h2>'+N.map(function(t){ return '<p>'+t+'</p>'; }).join('')+
    '<div class="rls-vs"><div class="hd"><b>'+ramNice(String(a.date).slice(0,10))+(p.a>1?' ×2':'')+'</b><b>'+ramNice(String(b.date).slice(0,10))+(p.b>1?' ×2':'')+'</b></div>'+p.L.map(function(l){ return vs(rlpN(l.s),l.a,l.b,l.d); }).join('')+
    (same?vs('Transitions',rlsSum(a.tr),rlsSum(b.tr),rlsSum(b.tr)-rlsSum(a.tr))+vs('Total',a.sec,b.sec,b.sec-a.sec,1):p.n?vs('Stations',p.A,p.B,p.B-p.A,1):'')+'</div></section>';
}
function rlsShare(k){
  var s=HF.data.sessions[k]; if(!s||!s.lp) return; var pb=rlsIsPB({k:k,s:s})&&!!rlsBest(s,k), t=RLS_T[s.sim];
  rltShareUp({text:t+' done: '+hxtClk(s.sec)+(pb?', new PB':'')+'. REDLINE Prep on HITFAT+.',img:hxtImg('race'),t:t,k:(pb?'New PB · ':'')+rlNiceD(String(s.date).slice(0,10)),r:hxtClk(s.sec),c:rlsCat(s.cat),f:'rumble',
    sp:s.lp.map(function(l){ return [rlpN(l[0]),l[1]]; }),x:s.tr.length?[['Transitions',hxtClk(rlsSum(s.tr))]]:[]});
}
/* the way in, on the Race page */
function rlsCard(){ var A=rlsAll(), f=A.filter(function(o){ return o.s.sim==='full'; }), b=f.length?rlsBest(f[0].s):null;
  return '<button class="rls-c" onclick="hxtGo(\'sim\')" style="background-image:url(\''+hxtImg('m-bthr')+'\')"><span class="hxt-k">'+(A.length?A.length+(A.length===1?' RUMBLE':' RUMBLES')+(b?' · PB '+hxtClk(b.s.sec):''):'Any day, as often as you like')+'</span><b class="hxt-w">REDLINE<br>RUMBLE</b><span>Full, Half or the stations you choose, with every station timed.</span></button>'; }

/* ── a race plan (31 Dec 2026) ──
   A target for every station, to race against. It starts from the member's own times where there are any and
   from our estimate where there are none, and says which. rlD().tp = {c:'L2M', t:{run:292,…}, tr:135} */
var RLT_TR=15;
function rltpFull(cat){ return rlsAll().filter(function(o){ return o.s.sim==='full' && o.s.cat===cat && o.s.lp.length===10; }); }
function rltpEst(m){ return Math.round((m.s==='spp'?RL_YARD.spp:rlSecs(m))/5)*5; }
/* the best time at each station over every full simulation, on the machine in use now */
function rltpSplits(cat){
  var F=rltpFull(cat), o={n:F.length,t:{},tr:0,sum:0,all:true}; if(!F.length) return null;
  rlsMoves('full').forEach(function(m){ var k=m.from||m.s, v=[]; F.forEach(function(f){ f.s.lp.forEach(function(l){ if(l[0]===k && l[2]===m.s) v.push(l[1]); }); }); if(v.length) o.t[k]=Math.min.apply(0,v); else o.all=false; });
  o.tr=Math.min.apply(0,F.map(function(f){ return rlsSum(f.s.tr); })); for(var k in o.t) o.sum+=o.t[k]; o.sum+=o.tr; return o;
}
function rltpFrom(w){
  var c=rlLv()+rlG(), M=rlsMoves('full'), B=w==='est'?null:w==='best'?rltpSplits(c):null, t={}, own=0, p;
  if(w==='pb'){ p=rltpFull(c).sort(function(a,b){ return a.s.sec-b.s.sec; })[0]; if(p){ B={t:{},tr:rlsSum(p.s.tr)}; p.s.lp.forEach(function(l){ if(M.some(function(m){ return (m.from||m.s)===l[0] && m.s===l[2]; })) B.t[l[0]]=l[1]; }); } }
  M.forEach(function(m){ var k=m.from||m.s; if(B&&B.t[k]){ t[k]=B.t[k]; own++; } else t[k]=rltpEst(m); });
  return {c:c,t:t,tr:B?B.tr:RLT_TR*9,own:own,w:B?w:'est'};
}
function rltpPlan(){ var p=rlD().tp; return p && p.t && p.c===rlLv()+rlG() && rlRace().every(function(x){ return p.t[x[0]]>0; }) ? p : rltpFrom('pb'); }
function rltpSum(p){ return rlRace().reduce(function(a,x){ return a+p.t[x[0]]; },p.tr); }
function rltpKeep(p){ rlD().tp=p; HF.save(); var g=$('hxt').querySelector('.hxt-pg'), y=g?g.scrollTop:0, a=document.activeElement&&document.activeElement.getAttribute('data-k'); hxtGo('simp'); g=$('hxt').querySelector('.hxt-pg'); if(g) g.scrollTop=y; if(a && (a=$('hxt').querySelector('[data-k="'+a+'"]'))) a.focus({preventScroll:true}); }
function rltpAdd(k,d){ var p=JSON.parse(JSON.stringify(rltpPlan())); if(k==='tr') p.tr=Math.max(0,Math.min(1800,p.tr+d)); else p.t[k]=Math.max(10,Math.min(3600,p.t[k]+d)); p.w='own'; rltpKeep(p); }
/* move the whole time: every station takes its share, and the sum comes out exact */
function rltpTotal(d){
  var p=JSON.parse(JSON.stringify(rltpPlan())), K=rlRace().map(function(x){ return x[0]; }), was=rltpSum(p), to=Math.max(900,Math.min(9000,Math.round((was+d)/30)*30)), st=was-p.tr, left=to-was, big=K[0];
  K.forEach(function(k){ var q=Math.round((to-was)*p.t[k]/st); p.t[k]+=q; left-=q; if(p.t[k]>p.t[big]) big=k; }); p.t[big]+=left; p.w='own'; rltpKeep(p);
}
function rltpRef(){ var p=rltpPlan(), t=[], K=rlRace(); K.forEach(function(x,i){ if(i) t.push(Math.floor(p.tr*i/9)-Math.floor(p.tr*(i-1)/9)); t.push(p.t[x[0]]); }); return {t:t,pb:1,plan:1}; }
function rltpGo(){ rlD().tp=rltpPlan(); rlD().gh=2; rlsD().k='full'; HF.save(); rlsGo(); }
function rltpHTML(){
  var p=rltpPlan(), c=rlLv()+rlG(), F=rltpFull(c), B=rltpSplits(c), sum=rltpSum(p), pb=F.length?Math.min.apply(0,F.map(function(f){ return f.s.sec; })):0, src=[['pb','Your PB'],['best','Best splits'],['est','Estimate']];
  function st(k,v,n,sub){ return '<li><div><b>'+n+'</b><small>'+sub+'</small></div><button data-k="'+k+'-" aria-label="'+n+', 5 seconds less" onclick="rltpAdd(\''+k+'\',-5)">−</button><strong>'+hxtClk(v)+'</strong><button data-k="'+k+'+" aria-label="'+n+', 5 seconds more" onclick="rltpAdd(\''+k+'\',5)">+</button></li>'; }
  return rlsTop('Race Plan','sim')+'<p class="rls-p">Choose your finish time, adjust any station, then race against it.</p>'+
    '<div class="rlt-tp"><i class="hxt-k">Target finish · '+rlsCat(c)+'</i><div><button data-k="all-" aria-label="30 seconds faster" onclick="rltpTotal(-30)">−</button><b class="hxt-w" aria-live="polite">'+hxtClk(sum)+'</b><button data-k="all+" aria-label="30 seconds slower" onclick="rltpTotal(30)">+</button></div>'+
    '<p>'+(pb?(sum<pb?hxtClk(pb-sum)+' faster than your PB of '+hxtClk(pb):sum>pb?hxtClk(sum-pb)+' slower than your PB of '+hxtClk(pb):'The same as your PB'):'Stations '+hxtClk(sum-p.tr)+' · Transitions '+hxtClk(p.tr))+'</p></div>'+
    (F.length?'<div class="hxt-lv" role="group" aria-label="Start from">'+src.map(function(x){ return '<button aria-pressed="'+(p.w===x[0])+'" onclick="rltpKeep(rltpFrom(\''+x[0]+'\'))">'+x[1]+'</button>'; }).join('')+'</div>':'')+
    (p.own<10&&p.w!=='own'||!F.length?'<p class="rls-n">'+(p.own&&F.length?'Stations you have not recorded on this machine use':'These times start from')+' our own estimate for your category, not other racers’ results.</p>':'')+
    '<ul class="rlt-tl">'+rlsMoves('full').map(function(m){ var k=m.from||m.s, b=B&&B.t[k]; return st(k,p.t[k],hesc(rlpN(k)),hesc([m.from?hxtSt(m.s).n+' '+m.amt:m.amt,m.load].filter(Boolean).join(' · '))+(b?' <span>· Best '+hxtClk(b)+'</span>':'')); }).join('')+st('tr',p.tr,'Transitions','All nine together'+(B?' <span>· Best '+hxtClk(B.tr)+'</span>':''))+'</ul>'+
    '<div class="hxt-ft"><button class="hxt-btn" onclick="rltpGo()">Race this plan</button></div>';
}
/* what the clock runs against. The plan is only for a full race */
function rlsVs(k){ rlD().gh=k; HF.save(); rlsRe(); }
function rlsVsHTML(x,b){
  var full=x.sim==='full', g=rlD().gh, on=g===0||(!b&&g!==2)?0:g===2&&full?2:b?1:0;
  if(!full && !b) return '';
  return '<section class="rls-v"><h2>Race against</h2><div class="hxt-lv'+(b&&full?'':' two')+'" role="group" aria-label="Race against">'+[[0,'No target']].concat(b?[[1,'Your PB']]:[],full?[[2,'Your plan']]:[]).map(function(q){ return '<button aria-pressed="'+(q[0]===on)+'" onclick="rlsVs('+q[0]+')">'+q[1]+'</button>'; }).join('')+'</div>'+
    '<p>'+(on===2?hxtClk(rltpSum(rltpPlan()))+'. You see how far ahead or behind you are at every station.':on===1?hxtClk(b.s.sec)+' on '+ramNice(String(b.s.date).slice(0,10))+'. You see how far ahead or behind you are at every station.':'The clock runs on its own.')+'</p>'+
    (full?'<button class="rls-e" onclick="hxtGo(\'simp\')">'+(rlD().tp?'Edit race plan':'Make a race plan')+hxtIc('back')+'</button>':'')+'</section>';
}
/* where the time is: this attempt against the member's own best split at each station */
function rlsFind(s){
  if(s.sim!=='full') return ''; var F=rltpFull(s.cat), T={}, G=[], tr, sum=0, mx; if(F.length<2) return '';
  s.lp.forEach(function(l){ var v=F.reduce(function(a,f){ var q=f.s.lp.filter(function(o){ return o[0]===l[0]&&o[2]===l[2]; })[0]; return q?Math.min(a,q[1]):a; },l[1]); T[l[0]]=v; sum+=v; if(l[1]>v) G.push([rlpN(l[0]),l[1]-v]); });
  tr=Math.min(rlsSum(s.tr),Math.min.apply(0,F.map(function(f){ return rlsSum(f.s.tr); }))); sum+=tr; if(rlsSum(s.tr)>tr) G.push(['Transitions',rlsSum(s.tr)-tr]);
  if(!G.length) return '<section class="hxt-bx rlp rls-w"><h2>Where to find time</h2><p>Every station was your best yet. Make a race plan to set the next target.</p></section>';
  G.sort(function(a,b){ return b[1]-a[1]; }); mx=G[0][1];
  return '<section class="hxt-bx rlp rls-w"><h2>Where to find time</h2><p>Your best split at every station adds up to <b>'+hxtClk(sum)+'</b>, '+hxtClk(s.sec-sum)+' faster than this one.</p><ul class="rls-g">'+G.slice(0,3).map(function(g){ return '<li><span>'+hesc(g[0])+'</span><i><u style="width:'+Math.max(4,Math.round(g[1]/mx*100))+'%"></u></i><em>'+hxtClk(g[1])+'</em></li>'; }).join('')+'</ul></section>';
}
/* every split in order, with the race clock beside it */
function rlsSplitHTML(s){ var c=0; return '<section class="hxt-bx rlp rls-sp"><h2>Splits</h2><ol><li class="hd" aria-hidden="true"><b></b><span>Station</span><span>Time</span><span>Clock</span></li>'+s.lp.map(function(l,i){ var t=i?s.tr[i-1]||0:0, o=i?'<li class="tr"><b></b><span>Transition</span><span>'+hxtClk(t)+'</span><span>'+hxtClk(c+=t)+'</span></li>':''; c+=l[1]; return o+'<li><b>'+(i+1)+'</b><span>'+hesc(rlpN(l[0]))+'</span><span>'+hxtClk(l[1])+'</span><span>'+hxtClk(c)+'</span></li>'; }).join('')+'</ol></section>'; }
var rlsT='st';

/* ── the Library (31 Dec 2026) ──
   Workouts to pick from on any day: before week 1, after the race, or for one weak station. They are the
   program's own sessions, chosen so no two are alike, under a name of their own. Each time is a session of its
   own, HF.data.sessions['rllib-<id>-<time>'] with .lib '<id>', so the program's 38 are never ticked by one.
   [id, name, kind, week, day, picture, coach's note]. An id is stored: never use one again for another workout. */
var RLB_ID='rllib';
var RLB=[
  ['p1','Sled Starter','power',0,0,'m-push','Light weight. Master short steps and low hips first.'],
  ['p2','Sled & Hinge','power',1,0,'m-rdl','Sled first, then hamstrings. Do not stop halfway down the lane.'],
  ['p3','Quick Sled','power',6,0,'m-step','Three sled sets only. Stop while you still feel strong.'],
  ['p4','Heavy Sled','power',5,0,'m-split','Heavier than the race, for those already used to the sled. Take weight off if the sled will not move.'],
  ['r1','400s & Shuttles','run',0,1,'m-run','Run at a pace where you can still say one short sentence. Hold the same speed to the last set.'],
  ['r2','600s & Shuttles','run',1,1,'m-shut','On the shuttles, practise the hand touch at every turn.'],
  ['r3','Kilometre Repeats','run',2,1,'m-run3','The distance that opens the race. Find a pace you can repeat.'],
  ['r4','800s & Shuttles','run',4,1,'m-run2','Hold back on the first two sets.'],
  ['r5','Run & Ski','run',5,1,'m-ski','Run straight to the Ski Erg. Learn to bring your heart rate down while you move.'],
  ['r6','1 km Test','run',3,1,'m-run3','Run 1 km as fast as you can, rest 4 minutes, then 20 shuttles. Repeat every month and compare your times.'],
  ['r7','Easy Run & Strides','run',7,1,'m-easy','Easy running. Strides are quick but smooth, not a sprint.'],
  ['g1','Pull & Carry','grip',0,2,'m-spull','Keep your back tall as you pull. Avoid swinging.'],
  ['g2','Grip Builder','grip',4,2,'m-farmer','Your grip will tire first, and that is the point. Put the weights down if you must, but pick them straight back up.'],
  ['g3','Quick Grip','grip',6,2,'m-row','A short session. Clean technique comes first.'],
  ['e1','Easy Engine','easy',0,3,'m-emach','Keep a pace where you can talk.'],
  ['e2','Long Engine','easy',5,3,'m-easy','Longer, not faster. You should still be able to talk at the end.'],
  ['m1','Five Station Mix','race',0,4,'m-bag','Five stations, three rounds. Technique before speed.'],
  ['m2','First Half','race',1,4,'m-step','The first five stations of the race, in race order, at half the amount. Two rounds.'],
  ['m3','Second Half','race',2,4,'m-pull','The last five stations, at half the amount. Practice for moving on tired legs.'],
  ['m4','Sled & Burpee Mix','race',6,4,'m-farmer','Two rounds at the same pace from start to finish.'],
  ['m5','Four Station Sprint','race',7,0,'m-push','Two short rounds. Good when time is tight.'],
  ['m6','Run & Burpee','race',7,2,'m-bthr','Three rounds. One breath, one rep.']
];
var RLB_T=[['','Any time'],['s','Up to 30 min'],['m','35–40 min'],['l','45 min +']];
var rlbF={k:'',t:'',s:''}, rlbFrom='plan';
function rlbE(id){ return RLB.filter(function(e){ return e[0]===id; })[0]; }
function rlbDay(id,key,W){
  var e=rlbE(id), d; if(!e) return null; d=(W||rlWeeks())[e[3]].days[e[4]];
  return {w:-1,d:0,lib:id,k:e[2],key:key||rlbKey(id),t:e[1],type:e[1],txt:d.B,pre:rlBoard(d.B),notes:e[6],block:'',img:e[5]};
}
function rlbKey(id){ return RLB_ID+'-'+id+'-'+Date.now().toString(36); }
/* what was done from it, newest first; of one workout with an id */
function rlbAll(id){ var S=HF.data.sessions; return Object.keys(S).filter(function(k){ return k.indexOf(RLB_ID+'-')===0 && S[k] && rlbE(k.split('-')[1]) && (!id || k.split('-')[1]===id); }).map(function(k){ return {k:k,id:k.split('-')[1],s:S[k]}; }).sort(function(a,b){ return String(b.s.date).localeCompare(String(a.s.date)) || (a.k<b.k?1:-1); }); }
/* the last timed one in the same category: the time to beat */
function rlbLast(x){ var c=rlLv()+rlG(), o=rlbAll(x.lib).filter(function(o){ return o.k!==x.key && o.s.sec && o.s.cat===c; })[0]; return o?o.s:null; }
function rlbHas(x,s){ return x.txt.some(function(b){ return b.mv.some(function(m){ var k=m.from||m.s; return k===s || (s==='spp'&&(k==='push'||k==='pull')); }); }); }
function rlbList(){
  var W=rlWeeks(); return RLB.map(function(e){ var x=rlbDay(e[0],e[0],W); x.m=rlMin(x); return x; }).filter(function(x){
    return (!rlbF.k||x.k===rlbF.k) && (!rlbF.t||(rlbF.t==='s'?x.m<=30:rlbF.t==='m'?x.m>30&&x.m<45:x.m>=45)) && (!rlbF.s||rlbHas(x,rlbF.s)); });
}
function rlbOpen(){ rlbFrom=/^(today|plan|about|team)$/.test(hxtSc)?hxtSc:'plan'; rlbF={k:'',t:'',s:''}; rltY.lib=0; hxtGo('lib'); }
function rlbSet(q,v){ rlbF[q]=v; rltY.lib=0; hxtGo('lib'); }
function rlbGo(id,key){ var x=rlbDay(id,key); if(x) hxtGo('wk',x); }
function rlbStart(){ var x=hxtSel; if(HF.data.sessions[x.key]) x.key=rlbKey(x.lib); hxtStart(); }   // again is a new one, the old result stays
function rlbRow(x){
  var D=rlbAll(x.lib), K=rlKit(x).map(function(k){ return k[1]; });
  return '<button onclick="rlbGo(\''+x.lib+'\')"><i style="background-image:url(\''+hxtImg(x.img)+'\')">'+(D.length?hxtIc('check'):'')+'</i><span><b>'+hesc(x.t)+'</b><small'+(D.length?' class="d">Last result '+hesc(rltTime(D[0].s)):'>'+hesc(K.slice(0,2).join(', '))+(K.length>2?' +'+(K.length-2):''))+'</small></span><em>'+x.m+' min</em></button>';
}
/* one row of focus, two boxes beside each other, then the list: by focus until one is picked */
function rlbHTML(){
  var L=rlbList(), any=rlbF.k||rlbF.t||rlbF.s, n=L.length;
  function sel(l,q,O){ return '<label class="'+(rlbF[q]?'on':'')+'"><span>'+l+'</span><select aria-label="'+l+'" onchange="rlbSet(\''+q+'\',this.value)">'+O.map(function(o){ return '<option value="'+o[0]+'"'+(rlbF[q]===o[0]?' selected':'')+'>'+hesc(o[1])+'</option>'; }).join('')+'</select>'+hxtIc('back')+'</label>'; }
  function sec(t,A){ return A.length?'<section class="rlt-s rlb"><header><h2>'+hesc(t)+'</h2>'+(any?'':'<span>'+A.length+(A.length===1?' workout':' workouts')+'</span>')+'</header>'+A.map(rlbRow).join('')+'</section>':''; }
  return rlsTop('Library',rlbFrom).replace('</header>','<button class="hxt-pill" aria-label="Change category: '+rlsCat(rlLv()+rlG())+'" onclick="hxtGo(\'join\')">'+rlsCat(rlLv()+rlG())+'</button></header>')+
    '<p class="rls-p">Pick a workout by focus, time or station.</p>'+
    '<div class="rlb-f"><nav aria-label="Focus">'+RL_FK.map(function(o){ return '<button aria-pressed="'+(rlbF.k===o[0])+'" onclick="rlbSet(\'k\',\''+o[0]+'\')">'+hesc(o[1])+'</button>'; }).join('')+'</nav><div>'+sel('Time','t',RLB_T)+sel('Station','s',[['','Any station']].concat(rlRace()))+'</div></div>'+
    (any?'<div class="rlb-n"><span aria-live="polite">'+n+(n===1?' workout':' workouts')+'</span><button onclick="rlbF={k:\'\',t:\'\',s:\'\'};hxtGo(\'lib\')">Clear filters</button></div>':'')+
    (n?RL_FK.slice(1).map(function(k){ return sec(k[1],L.filter(function(x){ return x.k===k[0]; })); }).join(''):'<div class="rlt-em"><b class="hxt-w">No match</b><p>No workout matches these choices. Clear the filters and try again.</p></div>')+
    (!any||rlbF.k==='race'?'<div class="rlb-s">'+rlsCard()+'</div>':'');
}
/* on the workout's own page: every time it was done */
function rlbPast(x){
  var D=rlbAll(x.lib).filter(function(o){ return o.k!==x.key; }); if(!D.length) return '';
  return '<section class="rlt-s"><header><h2>Your results</h2><span>'+D.length+'</span></header><div class="rls-l">'+D.slice(0,10).map(function(o){ return '<button onclick="rlbGo(\''+o.id+'\',\''+o.k+'\')"><span><b>'+rlNiceD(String(o.s.date).slice(0,10))+'</b><small>'+(o.s.cat?rlsCat(o.s.cat):'')+'</small></span><strong>'+hesc(rltTime(o.s))+'</strong></button>'; }).join('')+'</div></section>';
}
function rlbShare(k){
  var s=HF.data.sessions[k], e=rlbE(String(k).split('-')[1]); if(!s||!e) return;
  rltShareUp({text:e[1]+' done: '+rltTime(s)+'. REDLINE Prep on HITFAT+.',img:hxtImg(RL_SHP[e[2]]),t:e[1],k:RL_KN[e[2]]+' · '+rlNiceD(String(s.date).slice(0,10)),r:rltTime(s),c:rlsCat(s.cat||rlLv()+rlG()),f:'library',n:e[1],sp:s.sp||[],avg:1,x:[]});
}

/* ── Today, and the program's own page (31 Dec 2026) ──
   The user recorded Ladder's Workout and Teams tabs and asked for that idea in REDLINE's look: a day a card
   to swipe, a small challenge that stays in reach, the block as a grid, shelves, and a page about the program.
   Only the idea is theirs: no text, picture or logo. Nothing is made up either: no ratings, no completions. */
var rltV=null, rltC=null, rltFrom='today', rltTm=null, rltDay='', rltF='', rltO={}, rltY={}, rltWas='';   // the week and the card in view, the page to go back to
var RLT_DN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
var RLT_MUST={power:1,run:1,race:1};   // Mon, Tue, Fri: the three to keep when there is time for three
var RLT_REST=['Easy 20-minute walk','Stretch hips, calves and shoulders','Eat well, sleep early'];
function rltMin(w,d){ return rlMin({txt:d.B,block:w.block}); }
function rltStar(){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" fill="currentColor"/></svg>'; }
/* the cards of a week: what it is about, its days (rest days in a row share one), then what comes next */
function rltCards(v){
  var A=hxtAt(), w=hxtWeeks()[v], o=[{k:'theme'}], j, dt, l;
  for(j=0;j<7;j++){ dt=ramAdd(A.st,v*7+j); l=o[o.length-1];
    if(dt===A.race) o.push({k:'race',j:[j]}); else if(w.days[j] && dt<A.race) o.push({k:'wk',j:[j],d:w.days[j]}); else if(dt>A.race){ if(l.k==='rest'&&l.after) l.j.push(j); else o.push({k:'rest',j:[j],after:1}); } else if(l.k==='rest') l.j.push(j); else o.push({k:'rest',j:[j]}); }
  if(v<HXT_WEEKS-1) o.push({k:'next'});
  return o;
}
function rltFirst(C,v){ var A=hxtAt(), i; if(A.pre||v!==A.w) return 0; for(i=0;i<C.length;i++) if(C[i].j&&C[i].j.indexOf(A.d)>=0) return i; return 0; }
function rltCount(to){ return '<div class="rlt-cd" data-to="'+to+'" role="timer" aria-live="off">'+['days','hrs','mins','secs'].map(function(n){ return '<span><b>00</b>'+n+'</span>'; }).join('')+'</div>'; }
function rltCardHTML(c,v,i){
  var A=hxtAt(), W=hxtWeeks(), w=W[v], tag=c.j?c.j.length>1?RLT_DN[c.j[0]].slice(0,3)+' – '+RLT_DN[c.j[c.j.length-1]].slice(0,3):RLT_DN[c.j[0]]:'', s, x, miss;
  function box(cls,img,tags,body,go){ return '<div class="rlt-c '+cls+'" data-i="'+i+'"'+(img?' style="background-image:url(\''+hxtImg(img)+'\')"':'')+(go?' role="button" tabindex="0" onclick="'+go+'" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}"':'')+'><div class="rlt-t">'+tags+'</div>'+body+'</div>'; }
  if(c.k==='wk'){
    x=hxKey(RL_ID,v,c.j[0]); s=HF.data.sessions[x];
    return box(s?'dn':'',c.d.img,'<i>'+tag+'</i>'+(s?'<i class="r">'+hxtIc('check')+'Done'+(s.res?' '+hesc(s.res):'')+'</i>':c.d.test?'<i class="r">'+rlGi('race')+'Test</i>':RLT_MUST[c.d.k]?'<i class="p">'+rltStar()+'Priority</i>':''),
      '<div class="rlt-b"><h2 class="hxt-w">'+hesc(c.d.t).replace(' ','<br>')+'</h2><p>'+rltMin(w,c.d)+' min · '+RL_KN[c.d.k]+'</p><div>'+rlKitRow({txt:c.d.B},4)+'<span class="hxt-go">'+hxtIc(s?'check':'play')+'</span></div></div>','hxtOpen('+v+','+c.j[0]+')');
  }
  if(c.k==='theme') return box('th','m-team','<i>Weekly theme</i>','<div class="rlt-b"><h2 class="hxt-w">Week '+(v+1)+'<br>'+hesc(w.block)+'</h2><p>'+w.days.length+' sessions · '+ramNice(ramAdd(A.st,v*7))+' – '+ramNice(ramAdd(A.st,v*7+6))+'</p>'+hxtBub(hxtBl(w.block))+'</div>');
  if(c.k==='race') return box('rc','m-finish','<i>'+tag+'</i><i class="r">'+rlGi('race')+'Race day</i>','<div class="rlt-b"><h2 class="hxt-w">Go<br>Race</h2><p>'+hesc(rlNiceD(A.race))+'</p>'+(A.to>0?rltCount(A.race):'<p>Your preparation is complete. Enjoy your race.</p>')+'</div>','hxtGo(\'race\')');
  if(c.k==='next') return box('nx','','<i>Next up</i>','<div class="rlt-m"><h2 class="hxt-w">Week '+(v+2)+'<br>'+hesc(W[v+1].block)+'</h2><p>'+hesc(hxtBl(W[v+1].block))+'</p>'+(!A.pre&&v===A.w?rltCount(ramAdd(A.st,(v+1)*7)):'<p><b>'+ramNice(ramAdd(A.st,(v+1)*7))+' – '+ramNice(ramAdd(A.st,(v+1)*7+6))+'</b></p>')+'<button class="hxt-btn" onclick="rltWeek('+(v+1)+')">See week '+(v+2)+'</button></div>');
  if(c.after) return box('nx','','<i>'+tag+'</i>','<div class="rlt-m"><h2 class="hxt-w">Race<br>done</h2><p>Congratulations, you have completed the eight weeks. Take all the rest you need.</p></div>');
  miss=!A.pre&&v<=A.w?w.days.map(function(d,q){ return q; }).filter(function(q){ return (v<A.w||q<c.j[0]) && !HF.isDone(hxKey(RL_ID,v,q)); }):[];
  return box('nx','','<i>'+tag+' · Rest day</i>','<div class="rlt-m"><h2 class="hxt-w">Rest &amp;<br>Reload</h2><p>'+(v===7?'Save it all for the race.':'You get stronger at rest, not in training.')+'</p><ul>'+RLT_REST.map(function(t){ return '<li>'+hxtIc('check')+hesc(t)+'</li>'; }).join('')+'</ul>'+(miss.length&&v!==7?'<button class="hxt-btn gh" onclick="hxtOpen('+v+','+miss[0]+')">Catch up: '+hesc(w.days[miss[0]].t)+'</button>':'')+'</div>');
}
/* the small challenge: five first steps, then the week itself */
function rltFlag(k){ var d=rlD(), o=d.st||(d.st={}); if(!o[k]){ o[k]=1; HF.save(); } }
function rltChal(){
  var d=rlD(), f=d.st||{}, A=hxtAt(), n, S=[[!!d.race,'Pick your race day',"hxtGo('join')"],[!!f.about,'Read about the program',"hxtGo('about')"],[!!f.race,'See the 10 stations',"hxtGo('race')"],[!!f.clip,'Watch a station clip',"hxtGo('race')"],[hxtDoneN()>0,'Finish your first workout','hxtOpen(0,0)']], w, i;
  n=S.filter(function(s){ return s[0]; }).length;
  if(n<S.length){ i=S.filter(function(s){ return !s[0]; })[0]; return {p:n/S.length,t:'Get Race Ready',m:i[1],go:i[2]}; }
  w=hxtWeeks()[A.w]; i=w.days.map(function(x,j){ return j; }).filter(function(j){ return !HF.isDone(hxKey(RL_ID,A.w,j)); }); n=w.days.length-i.length;
  return {p:n/w.days.length,t:'Week '+(A.w+1)+': '+n+' of '+w.days.length+' done',m:i.length?'Next: '+w.days[i[0]].t:'All sessions done. Well done.',go:i.length?'hxtOpen('+A.w+','+i[0]+')':"hxtGo('plan')"};
}
function rltBar(){
  var c=rltChal(), p=Math.round(c.p*100);
  return '<button class="rlt-bar" onclick="'+c.go+'"><span class="rlt-ring" style="--p:'+p+'"><b>'+p+'%</b></span><span><b>'+hesc(c.t)+'</b><em>'+hesc(c.m)+'</em></span>'+hxtIc('back')+'</button>';
}
/* the whole block as a grid, and what it adds up to: only what was really recorded */
function rltGrid(){
  var A=hxtAt(), W=hxtWeeks(), n=0, tot=0, min=0, full=0, h='', ses=HF.data.sessions, best=function(k){ var s=ses[k]; return s&&s.res?s.res:'–'; };
  W.forEach(function(w,v){ var k=0;
    h+='<span>W'+(v+1)+'</span>'; for(var j=0;j<7;j++){ var dt=ramAdd(A.st,v*7+j), d=w.days[j], s=d&&ses[hxKey(RL_ID,v,j)]; if(d) tot++; if(s){ n++; k++; min+=s.mins||0; }
      h+='<i class="'+(dt===A.race?'rc':s?'dn':d?d.test?'ts':'wk':'')+(dt===hxtNow()?' nw':'')+'">'+(dt===A.race?rlGi('race'):s?hxtIc('check'):'')+'</i>'; }
    if(k===w.days.length) full++; });
  function st(t,v,p){ return '<div><span>'+t+'</span><b class="hxt-w">'+v+'</b>'+(p===undefined?'':'<u><i style="width:'+p+'%"></i></u>')+'</div>'; }
  return '<section class="rlt-s"><header><h2>Race Ready Series</h2><button onclick="hxtGo(\'plan\')">View plan</button></header><div class="rlt-g"><div class="rlt-gh" style="background-image:url(\''+hxtImg('m-finish')+'\')"><b class="hxt-w">8 weeks</b><span>'+ramNice(A.st)+' – '+ramNice(A.race)+'</span></div>'+
    '<div class="rlt-gp"><b>'+n+' / '+tot+'</b><u><i style="width:'+Math.round(n/tot*100)+'%"></i></u><p>'+(A.to<0?'Plan sessions you completed.':'Finish '+tot+' sessions before race day.')+'</p></div>'+
    '<div class="rlt-gg" role="img" aria-label="'+n+' of '+tot+' sessions done"><span></span>'+'Mo Tu We Th Fr Sa Su'.split(' ').map(function(d){ return '<span>'+d+'</span>'; }).join('')+h+'</div>'+
    '<details><summary>Stats</summary><div class="rlt-gs">'+st('Workouts',n,Math.round(n/tot*100))+st('Full weeks',full+' / 8',Math.round(full/8*100))+st('Minutes',Math.round(min))+st('Half Race',best(hxKey(RL_ID,3,4)))+st('Full Race',best(hxKey(RL_ID,5,4)))+'</div></details></div></section>';
}
/* shelves: the stations with their clips, then the sessions by kind */
function rltShelf(t,all,cards){ return '<section class="rlt-s"><header><h2>'+t+'</h2><button onclick="'+all+'">View all ('+cards.length+')</button></header>'+rltRow(cards)+'</section>'; }
function rltRow(cards){ return '<div class="rlt-sh">'+cards.map(function(c,i){
  return '<button class="rlt-k" onclick="'+c.go+'"><span class="rlt-ki" style="background-image:url(\''+hxtImg(c.img)+'\')"><u class="hxt-w" aria-hidden="true">'+(i+1)+'</u>'+(c.play?'<em>'+hxtIc('play')+'</em>':c.dn?'<em>'+hxtIc('check')+'</em>':'')+(c.tag?'<i>'+c.tag+'</i>':'')+'</span><b>'+hesc(c.t)+'</b><small>'+hesc(c.m)+'</small></button>'; }).join('')+'</div>'; }
function rltShelves(){
  var W=hxtWeeks(), by={};
  W.forEach(function(w,v){ w.days.forEach(function(d,j){ (by[d.k]=by[d.k]||[]).push({t:d.t,m:rltMin(w,d)+' min · Week '+(v+1),img:d.img,go:'hxtOpen('+v+','+j+')',dn:HF.isDone(hxKey(RL_ID,v,j))}); }); });
  return rltShelf('The 10 Stations','hxtGo(\'race\')',rlRace().map(function(r){ var c=rlClips(r[0]).length; return {t:r[1],m:r[2],img:hxtPic(r[0]),play:c,go:c?'rlClip(\''+r[0]+'\')':"hxtGo('race')"}; }))+
    [['race','Race Mix'],['power','Sled &amp; Power'],['run','Run'],['grip','Pull &amp; Grip'],['easy','Engine']].map(function(k){ return rltShelf(k[1],'rltKind(\''+k[0]+'\')',by[k[0]]); }).join('');
}
function rltHead(t,chips){
  var to=rlD().race?hxtAt().to:-1;
  return '<header class="rlt-h"><div>'+(t?'<h1 class="rlt-n">'+t+'</h1>':'<button class="rlt-n" onclick="hxtGo(\'about\')"><span>'+hesc(hxtK.name)+'</span>'+hxtIc('back')+'</button>')+(to>=0?'<button class="hxt-pill" aria-label="'+to+' days to race" onclick="hxtGo(\'race\')">'+rlGi('race')+(to===0?'Today':to+(to===1?' day':' days'))+'</button>':'')+'<button class="hxt-ic" aria-label="Close" onclick="hxtClose()">'+hxtIc('x')+'</button></div><nav aria-label="'+(t||'Shortcuts')+'">'+
    chips.map(function(p){ return '<button onclick="'+p[1]+'"'+(p[3]===undefined?'':' aria-pressed="'+p[3]+'"')+'>'+p[2]+hesc(p[0])+'</button>'; }).join('')+'</nav></header>';
}
function rltTodayChips(){
  var rep=[5,3].filter(function(w){ var s=HF.data.sessions[hxKey(RL_ID,w,4)]; return s&&s.lp; })[0];
  return [['Edit Plan',"hxtGo('join')",hxtIc('plan')],['Library','rlbOpen()',hxtIc('lib')],rep===undefined?0:['Race Report','hxtOpen('+rep+',4)',hxtIc('race')],['How It Works',"rlIn=0;hxtGo('intro')",hxtIc('today')],['About',"hxtGo('about')",hxtIc('team')]].filter(Boolean);
}
function rltTodayHTML(){
  if(!rlD().race) return hxtTodayNone();
  var A=hxtAt(), v, C, h; if(A.to<0) return rltOverHTML();
  if(rltDay!==hxtNow()){ rltDay=hxtNow(); rltV=rltC=null; }   // a new day opens on that day
  if(rltV===null) rltV=A.w; v=rltV; C=rltCards(v); if(rltC===null||rltC>=C.length) rltC=rltFirst(C,v);
  h=rltHead('',rltTodayChips());
  if(A.pre) h+='<div class="rlt-pre"><div><b>Week 1 starts '+ramNice(A.st)+'</b><p>Start early with a workout from the Library.</p></div><button onclick="rlbOpen()">Open Library</button></div>';
  h+='<div class="rlt-w"><button class="hxt-ic" aria-label="Previous week"'+(v?'':' disabled')+' onclick="rltWeek('+(v-1)+')">'+hxtIc('back')+'</button><div><b>Week '+(v+1)+' of 8</b><span>'+hesc(hxtWeeks()[v].block)+(v===A.w&&!A.pre?' · this week':'')+'</span></div><button class="hxt-ic f" aria-label="Next week"'+(v<7?'':' disabled')+' onclick="rltWeek('+(v+1)+')">'+hxtIc('back')+'</button></div>';
  h+='<div class="rlt-d">'+RLT_DN.map(function(n,j){ var dt=ramAdd(A.st,v*7+j), i=0; C.forEach(function(c,q){ if(c.j&&c.j.indexOf(j)>=0) i=q; });
    return '<button data-i="'+i+'" class="'+(dt===hxtNow()?'nw':'')+(HF.isDone(hxKey(RL_ID,v,j))?' dn':'')+'" aria-label="'+n+' '+ramDate(dt).getDate()+'" onclick="rltTo('+i+')"><span>'+n.slice(0,3)+'</span><b>'+ramDate(dt).getDate()+'</b></button>'; }).join('')+'</div>';
  h+='<div class="rlt-car" tabindex="0" aria-label="Week '+(v+1)+', day by day">'+C.map(function(c,i){ return rltCardHTML(c,v,i); }).join('')+'</div>';
  return h+rltBar()+rltGrid()+rltShelves();
}
/* the race is behind: what was done, and where to go from here */
function rltOverHTML(){
  var S=HF.data.sessions, n=rltDone().length, L=rlbAll().length, m=0, W=rlWeeks(); rltDone().forEach(function(o){ m+=o.s.mins||0; }); rlbAll().forEach(function(o){ m+=o.s.mins||0; });
  function st(t,v){ return '<div><b class="hxt-w">'+v+'</b><span>'+t+'</span></div>'; }
  return rltHead('',[['Library','rlbOpen()',hxtIc('lib')],['My Results',"hxtGo('team');rltJump('my')",hxtIc('check')],['RUMBLE',"hxtGo('sim')",rlGi('clock')],['About',"hxtGo('about')",hxtIc('team')]])+
    '<div class="rlt-ov" style="background-image:url(\''+hxtImg('m-finish')+'\')"><i class="hxt-k">'+hesc(rlNiceD(rlD().race))+'</i><h2 class="hxt-w">Race done</h2><p>Congratulations. Rest well, then keep your momentum going.</p><div>'+st('Sessions',n+' / '+W.reduce(function(a,w){ return a+w.days.length; },0))+st('Library',L)+st('Minutes',Math.round(m))+'</div></div>'+
    '<div class="rlt-ob"><button class="hxt-btn" onclick="rlbOpen()">Open Library</button><button class="hxt-btn gh" onclick="hxtGo(\'join\')">Pick next race</button></div>'+
    '<section class="rlt-s rlb"><header><h2>Easy ways back</h2></header>'+['e1','r7','m6'].map(function(id){ var x=rlbDay(id,id,W); x.m=rlMin(x); return rlbRow(x); }).join('')+'</section>'+rltGrid();
}
function rltWeek(v){ if(v<0||v>7) return; rltV=v; rltC=v===hxtAt().w?null:0; var g=$('hxt').querySelector('.hxt-pg'), y=g?g.scrollTop:0; hxtGo('today'); g=$('hxt').querySelector('.hxt-pg'); if(g) g.scrollTop=y; }
function rltTo(i,now){
  var c=$('hxt').querySelector('.rlt-car'), e=c&&c.querySelector('[data-i="'+i+'"]'); if(!e) return;
  var x=e.offsetLeft-(c.clientWidth-e.offsetWidth)/2, still=now||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
  if(c.scrollTo) c.scrollTo({left:x,behavior:still?'instant':'smooth'}); else c.scrollLeft=x; rltMark(i);
}
function rltMark(i){ rltC=i; [].forEach.call($('hxt').querySelectorAll('.rlt-d button'),function(b){ var on=+b.getAttribute('data-i')===i&&i>0; b.classList.toggle('on',on); if(on) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); }); }
function rltTick(){
  var E=$('hxt')?$('hxt').querySelectorAll('.rlt-cd'):[]; if(!E.length){ clearInterval(rltTm); rltTm=null; return; }
  [].forEach.call(E,function(e){ var t=ramDate(e.getAttribute('data-to')), s; t.setHours(0,0,0,0); s=Math.max(0,Math.floor((t-Date.now()-rlOff)/1000));
    [Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60].forEach(function(n,i){ e.children[i].firstChild.textContent=('0'+n).slice(-Math.max(2,String(n).length)); }); });
}
function rltAfter(sc){
  if(/^(today|plan|race|about|team|lib)$/.test(sc)) rltFrom=sc; if(sc==='race'||sc==='about') rltFlag(sc);
  if(rltSh) rltShareShut();
  if(rltTm){ clearInterval(rltTm); rltTm=null; } if($('hxt').querySelector('.rlt-cd')){ rltTick(); rltTm=setInterval(rltTick,1000); }
  var g=$('hxt').querySelector('.hxt-pg'), was=rltWas; rltWas=sc;
  if(g && g.addEventListener && /^(today|plan|race|team|lib)$/.test(sc)){ if(was==='wk' && rltY[sc]) g.scrollTop=rltY[sc]; g.addEventListener('scroll',function(){ rltY[sc]=g.scrollTop; },{passive:true}); }   // back from a session: where you left the page
  [].forEach.call($('hxt').querySelectorAll(':is(.rlt-h,.rlb-f) [aria-pressed="true"]')||[],function(b){ var n=b.parentNode; if(n && b.offsetLeft+b.offsetWidth>n.clientWidth) n.scrollLeft=b.offsetLeft-60; });
  if(g && g.addEventListener && /^(wk|about|join)$/.test(sc)){ g.setAttribute('data-t',sc==='wk'&&hxtSel?hxtSel.t:hxtK.name); g.addEventListener('scroll',function(){ g.classList.toggle('sc',g.scrollTop>(sc==='wk'?250:330)); },{passive:true}); }
  if(sc!=='today') return;
  var c=$('hxt').querySelector('.rlt-car'); if(!c || !c.querySelector) return; rltTo(rltC||0,1);
  c.addEventListener('scroll',function(){ if(c.raf) return; c.raf=requestAnimationFrame(function(){ c.raf=0; var m=c.scrollLeft+c.clientWidth/2, b=0, d=1e9; [].forEach.call(c.children,function(e,i){ var q=Math.abs(e.offsetLeft+e.offsetWidth/2-m); if(q<d){ d=q; b=i; } }); if(b!==rltC) rltMark(b); }); },{passive:true});
}
/* the program's page: what it is, for whom, the week, a session to try and the moves */
function rltAboutHTML(){
  var W=rlWeeks(), n=0, m=0, mem=!!rlD().race, d=W[0].days[4]; W.forEach(function(w){ w.days.forEach(function(x){ n++; m+=rltMin(w,x); }); }); m=Math.round(m/n/5)*5;
  function it(g,t,b){ return '<div>'+rlGi(g)+'<h2>'+t+'</h2>'+b+'</div>'; }
  return '<div class="rlt-ah" style="background-image:url(\''+hxtImg('m-team')+'\')"></div><button class="hxt-ic hxt-fl" aria-label="Close" onclick="'+(mem?"hxtGo('today')":'hxtClose()')+'">'+hxtIc('x')+'</button>'+
    '<div class="rlt-at">'+rlLogo()+'<span>HITFAT · 8 weeks</span><h1 class="hxt-w">REDLINE Prep</h1><p>Eight weeks to 10 stations and one finish line.</p></div>'+
    '<section class="rlt-ab"><div class="two">'+it('power','Skill level','<p>Beginner – Advanced</p>')+it('clock','Avg. length','<p>About '+m+' min</p>')+'</div>'+
    it('race','Workout style','<p>Sled, running, grip and engine. '+n+' sessions in all.</p>')+it('sled','Equipment','<p>Sled, Ski Erg, Row Erg, box, sandbag, kettlebells and wall ball. Missing a machine? Swap it inside the session.</p>')+
    it('run','Designed for','<p>Racers at REDLINE Kuala Lumpur, 28–30 May 2027, who want to train every station before race day.</p><p>Choose your category once. Distances and weights follow your race standard.</p>')+
    it('easy','Weekly split','<ul>'+['Sled and legs','Running','Pull and grip','Easy engine','Race mix','Rest','Rest'].map(function(t,i){ return '<li><b>'+'MTWTFSS'[i]+'</b>'+t+'</li>'; }).join('')+'</ul>')+'</section>'+
    '<section class="rlt-s"><header><h2>Try it now</h2></header>'+'<button class="rlt-try" onclick="hxtOpen(0,4)" style="background-image:url(\''+hxtImg(d.img)+'\')"><b class="hxt-w">'+hesc(d.t).replace(' ','<br>')+'</b><span>'+rltMin(W[0],d)+' min · Race mix</span></button></section>'+
    rlsCard()+'<section class="rlt-s"><header><h2>Key movements</h2></header><div class="rlt-mv">'+rlRace().map(function(r){ var c=rlClips(r[0]).length; return '<'+(c?'button onclick="rlClip(\''+r[0]+'\')"':'div')+'><i style="background-image:url(\''+hxtImg(hxtPic(r[0]))+'\')">'+(c?hxtIc('play'):'')+'</i><span><b>'+hesc(r[1])+'</b><small>'+hesc([r[2],r[3]].filter(Boolean).join(' · '))+'</small></span></'+(c?'button':'div')+'>'; }).join('')+'</div></section>'+
    '<p class="rl-src">A HITFAT training program, not an official REDLINE Fitness Games product.'+rlLogoNote()+'</p><div class="hxt-ft"><button class="hxt-btn" onclick="hxtGo(\''+(mem?'today':'join')+'\')">'+(mem?'Go to today':'Start REDLINE Prep')+'</button></div>';
}

HXT_KINDS.rl={slim:1,en:1,cue:RL_CUE,vid:RL_V,today:rltTodayHTML,pages:{about:rltAboutHTML,team:rltTeamHTML,lib:rlbHTML,sim:rlsHTML,simr:rlsOneHTML,simp:rltpHTML,simc:rlsCmpHTML},share:rltShare,after:rltAfter,id:RL_ID,cls:'rl',dir:'rl',pic:RL_PIC,name:'REDLINE Prep',short:'REDLINE',color:'#0A0A0B',live:function(){ return RL_LIVE||rlGuest(); },
  d:rlD,weeks:rlWeeks,lvN:rlLvN,race0:function(){ return RL_DAYS[rlLv()]; },sync:function(){},join:rlJoinHTML,plan:rlPlanHTML,wk:rlWkHTML,first:rlFirst,old:function(x){ return x.lib?rlbLast(x):null; },extra:function(r){ return r.x.sim?rlsKeep(r):r.x.lib?{lib:r.x.lib,cat:rlLv()+rlG()}:rlpKeep(r); },done:function(r){ return r.x.sim?rlsReport(Object.assign(rlsKeep(r),{sec:r.t}),r.x.key):rlpHTML(r.x,rlpKeep(r)); },tick:rlpTick,
  tabs:[['today','Today'],['plan','Plan'],['race','Race'],['team','Team','crew']],lead:'Five days a week. If you only have three, choose Monday, Tuesday and Friday.',
  home:'m-finish',raceCue:'The first kilometre will feel easy. Control your pace. The real race starts at the sled.',
  bl:{Base:'Build the base first. Technique before speed.',Build:'Weights go up, rest stays the same. Find your pace.',REDLINE:'The two hardest weeks. Sleep and eat enough.',Sharpen:'Less work, same speed.',Race:'Race week. Light and confident.'}};
/* ── the demo (31 Dec 2026) ──
   /redline?k=<code>&sample=1 opens a half-finished program with made-up results and no account, for someone who only
   wants to look. boot() comes here instead of signing in. Everything stays in memory: no server, nothing written to the
   phone, and a member already signed in there keeps their own data. The day is held at RL_SMP so there is a plan to see. */
var RL_SMP='2027-04-20';
function rlSmpFill(){
  var P=HF.data.prefs, S=HF.data.sessions, B=[292,262,205,171,196,301,248,214,142,231], n=0;
  P.rl={race:'2027-05-28',lv:'L2',g:'M',seen:1};
  [[0,0],[0,1],[0,2],[0,4],[1,0],[1,1],[1,3],[1,4],[2,0]].forEach(function(a){ var x=hxtDay(a[0],a[1]), t=1980+(n++*137)%700; S[x.key]={name:'REDLINE · '+x.t,date:ramAdd(hxtAt().st,a[0]*7+a[1])+'T09:00:00Z',mins:Math.round(t/60),sec:t,res:hxtClk(t),sp:rlSmpSp(x)}; });
  [['2027-02-13',1.15,{}],['2027-03-13',1.09,{ski:-34}],['2027-04-10',1,{spp:41,bag:32,step:26}]].forEach(function(q,i){
    rlsD().k='full'; var x=rlsDay(), mv=x.txt[0].mv, lp=mv.map(function(m,j){ var k=m.from||m.s; return [k,Math.round(B[j]*q[1])+(q[2][k]||0),m.s]; }), tr=mv.slice(1).map(function(m,j){ return Math.round((12+j*7%9)*q[1]); }), t=rlsSum(lp.map(function(l){ return l[1]; }))+rlsSum(tr);
    S[RLS_ID+'-demo'+i]={name:'REDLINE · '+x.t,date:q[0]+'T09:00:00Z',mins:Math.round(t/60),sec:t,res:hxtClk(t),sim:'full',cat:x.cat,lp:lp,tr:tr}; });
}
function rlSmpSp(x){ var o={}, i=0; x.txt.forEach(function(b){ b.mv.forEach(function(m){ o[rlpN(m.s)]=48+(i++*17)%40; }); }); return Object.keys(o).map(function(k){ return [k,o[k]]; }); }
function rlSample(){
  sb=null; HF.setUser(null); HF.load=function(){}; HF.save=function(){}; HF.pushCloud=function(){}; HF.pull=function(){ return Promise.resolve(); }; HF.apply(null); HF.data.onboarded=true;
  HF.markDone=function(k,m){ HF.data.sessions[k]=Object.assign({date:RL_SMP+'T12:00:00Z'},m||{}); };
  hxtKeep=hxtDrop=hxtAskBack=function(){}; hxtClose=rlSmpAsk; hxtNow=function(){ return RL_SMP; }; rlOff=ramDate(RL_SMP)-ramDate(ramToday());
  hxtAs('rl',rlSmpFill);
  var b=document.createElement('div'); b.id='rl-smp'; b.setAttribute('data-noi18n',''); _started=true; b.innerHTML='<span><b>Demo</b> Sample results</span><button onclick="rlSmpJoin()">Create account</button>';
  document.documentElement.classList.add('rl-demo'); document.body.appendChild(b); openRl('today'); if(typeof hideSplash==='function') hideSplash();
}
function rlSmpJoin(){ var q=new URLSearchParams(location.search); q.delete('sample'); location.href='/redline?'+q.toString(); }
function rlSmpAsk(){
  var d=document.createElement('div'); d.className='hxt-ask'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Leave the demo');
  d.innerHTML='<div><b class="hxt-w">Ready for your own?</b><p>This is a demo with sample results. Nothing you do here is saved. Create an account to start your own prep.</p><button class="hxt-btn" onclick="rlSmpJoin()">Create account</button><button class="hxt-btn gh" onclick="this.parentNode.parentNode.remove()">Keep looking</button></div>'; $('hxt').appendChild(d);
}
function openRl(sc){ rltV=rltC=null; rltF=''; rltO={}; rltY={}; hxtOpenAs('rl',sc); }
function rlHomeCard(){ return hxtAs('rl',function(){ return hxtHomeCard(); }); }
/* last: it needs everything above */
if(rlPath() && window.addEventListener){ if(RL_LIVE||rlGuest()) rlHead(); /* a tester is known only after sign-in: rlEnter */ window.addEventListener('beforeinstallprompt',function(e){ if(rlDoor()){ e.preventDefault(); rlAsk=e; } }); }
