/* ═══════════════ RAMADHAN FIT 30: THE ROAD TO RAYA ═══════════════
   23 Dec 2026, Seth: "start here nampak mcm tak menarik mcm kene baca je …
   calendar pun tak menarik … dalam 30 hari ramadhan tu aku nak ada yang biar
   orang x sabar nak badan raya … 30 hari ramadhan, 21 hari push, 14 hari sprint,
   7 hari final … rasa ko fikir balik nama tu … 21,14,7 ni ade tarikh dia sebelum
   unlock".

     Start   30 days to Raya   the program's own sessions
     Build   21 days           opens on its date: Build 12 and Build 20
     Shape   14 days           opens on its date: Shape 12 and Shape 20
     Shine    7 days           opens on its date: Shine 10 and Shine 17

   A stage's own session is the day's workout on the day it opens and again five
   days later; until its date it can be looked at, never played. "L" is the light
   one, for any time; "H" is for after iftar only, like every hard session here.
   Not "Sprint" or "Final": the last ten nights fall in those days, so the last
   stage is the shortest. Nothing here promises a weight or a size.
   Start Here (four screens to tap through) and the Calendar are here too. ES5. */

var RR=[
  {k:0,  d:30, n:'Start', m:'full',    w:'squat', e:'Find your rhythm',     t:'Hari ini kita mula kemas, bukan laju. Kenal gerakan, jaga sahur dan air.'},
  {k:9,  d:21, n:'Build', m:'upper',   w:'pulse', e:'Get stronger',         t:'Badan dah biasa dengan puasa. Sekarang kita bina kekuatan: kaki, punggung dan dada.'},
  {k:16, d:14, n:'Shape', m:'after-b', w:'climb', e:'Core and posture',     t:'Dua minggu lagi. Kita kuatkan perut dan postur, supaya awak berdiri lebih tegak.'},
  {k:23, d:7,  n:'Shine', m:'raya',    w:'hero',  e:'Short and full of energy', t:'Seminggu lagi! Sesi paling pendek dan bertenaga. Malam-malam ini, ibadah dan tidur didahulukan.'}];
/* the seven days of a stage: 2 = the stage's own session, 1 = the level's, 0 = Terawih Reset 8.
   Still 3 a week for Beginner and 4 for Regular and Fit */
var RR_WEEK={beg:[2,0,1,0,0,2,0], reg:[2,0,1,1,0,2,0], fit:[2,0,1,1,0,2,0]};

/* the six sessions. [key, name, sets, work, rest, blocks, man's moves, woman's moves, block names, why] */
[['buildL','Build 12',2,40,20,[2,3],['Squat Pause','Incline Push Up (Chair)','Hip Thrust','Bottle Bent Over Row','Bird Dog'],['Squat Pulse','Knee Push Ups','Single Leg Glutes Bridge','Side Lunges','High Plank'],
    ['Legs and push','Glutes and back'],['Turun perlahan, berhenti sekejap di bawah. Di situ kekuatan dibina.','Sekarang belakang badan. Rapatkan, tahan sekejap, lepas perlahan.']],
 ['buildH','Build 20',3,40,20,[3,3],['Squat Pause','Knee Push Ups','Backpack Deadlift','Bottle Bent Over Row','Reverse Lunges','Bottle Shoulder Press'],['Squat Pulse','Knee Push Ups','Single Leg Glutes Bridge','Curtsy Lunges','High Plank','Hip Thrust'],
    ['Big three','Strong all over'],['Tiga gerakan paling besar dulu. Kemas, dan turun kira sampai tiga.','Badan dah panas. Kekalkan bentuk yang sama sampai set terakhir.']],
 ['shapeL','Shape 12',2,40,20,[3,2],['Dead Bug','Bird Dog','Side Plank','Bodyweight Squat','Bottle Lateral Raises'],['Plank','Side Plank','Bicycle Crunch','Bodyweight Squat','Curtsy Lunges'],
    ['Core','Stand tall'],['Perut dan pinggang. Perlahan lebih susah dari laju.','Berdiri tegak, bahu ke belakang. Macam nak bergambar Raya.']],
 ['shapeH','Shape 20',3,45,15,[3,3],['Side Lunges','Knee Push Ups','High Knee','Bottle Bent Over Row','Plank','Butt Kick'],['Side Lunges','Knee Push Ups','Mountain Climber','Curtsy Lunges','Bicycle Crunch','Squat Pulse'],
    ['Move','Hold and go'],['Dua gerakan kuat, satu gerakan laju. Ambil rentak yang awak boleh pegang.','Tahan dulu, lepas itu bergerak. Rehat pendek sahaja, jadi jaga nafas.']],
 ['shineL','Shine 10',2,40,20,[4],['Bodyweight Squat','Wall Push Up','Hip Thrust','Calf Raises'],['Bodyweight Squat','High Plank','Hip Thrust','Calf Raises'],
    ['Whole body'],['Empat gerakan yang awak dah pandai. Buat paling kemas.']],
 ['shineH','Shine 17',3,40,20,[3,2],['Bodyweight Squat','Knee Push Ups','High Knee','Backpack Deadlift','Fast Feet'],['Bodyweight Squat','Knee Push Ups','Mountain Climber','Reverse Lunges','Hip Thrust'],
    ['Light it up','Finish proud'],['Semua yang awak belajar, dalam satu blok. Kekalkan senyum.','Dua gerakan terakhir. Habis dengan kemas, bukan habis tenaga.']]].forEach(function(x){
  RAM_SESS[x[0]]={n:x[1], r:x[2], w:x[3], rest:x[4], warm:true, min:+/(\d+)$/.exec(x[1])[1], v:[x[6]]};
  RC_SESS_W[x[0]]=[x[7]]; RC_BLOCK[x[0]]=x[5]; RC_BLOCK_N[x[0]]=x[8]; RC_BLOCK_WHY[x[0]]=x[9];
});
/* [id, session, stage, when, man's picture, woman's picture] */
[['y1','buildL',1,'pre','ready-b','rlunge'],['y2','buildH',1,'post','upper','pulse'],['y3','shapeL',2,'pre','core','splank'],
 ['y4','shapeH',2,'post','after-b','climb'],['y5','shineL',3,'pre','stand','side'],['y6','shineH',3,'post','raya','hero']].forEach(function(x){
  RF_WK.push({id:x[0], key:x[1], v:0, shelf:'raya', st:x[2], when:x[3], focus:'Full Body', pic:x[4], w:x[5], words:'countdown '+(x[3]==='post'?'berat hard peluh sweat kuat':'ringan light')});
});
RU_SHELF.push(['raya','Raya Countdown']);

/* ── where we are on the road ── */
function rrAt(k){ var i=RR.length-1; while(i>0 && k<RR[i].k) i--; return i; }
function rrEnd(i){ return i<RR.length-1 ? RR[i+1].k-1 : RAM_DAYS-1; }
function rrRaya(){ return ramAdd(ramBase(),RAM_DAYS); }
function rrLeft(){ return RAM_DAYS-ramK(); }
function rrDay(i){ return ramAdd(ramBase(),RR[i].k); }
function rrShut(i){ return ramK()<RR[i].k; }
function rrPic(i){ return 'background-image:url(\'/img/p/ram/'+(rcC()==='w'?'w-'+RR[i].w:'m-'+RR[i].m)+'.jpg\')'; }
function rrN(n,w){ return n+' '+w+(n===1?'':'s'); }
/* the session of a day of Ramadhan: a stage's own on the day it opens, and five days later */
function rrSess(k,t,light){
  var i=rrAt(k), W=i ? RR_WEEK[t][k-RR[i].k] : k===RR[1].k-1 ? 0 : RF_WEEK[t][k%7];   /* an easy day before Build opens */
  if(!W) return 'stretch';
  if(W===2) return RR[i].n.toLowerCase()+(light||t==='beg'?'L':t==='fit'?'X':'H');
  return t==='beg' ? (i?'ready':'first') : light ? 'ready' : t==='fit' ? 'power' : 'after';   /* a beginner goes from 10 minutes to 12 when Build opens */
}
/* a workout whose date has not come */
function rrSealed(w){ return !!(w && w.st && rrShut(w.st)); }
function rrOpens(i){ var n=RR[i].k-ramK(); return n===1?'Opens tomorrow':n>21?'Opens '+ramNice(rrDay(i)):'Opens in '+n+' days'; }

/* ── on Workout: how far to Raya, and what opens next ── */
function rrStrip(){
  var ph=ramPhase(), k=ramK(), n=rrLeft(), nx=-1, i; if(ph==='syawal' || ph==='after') return '';
  for(i=0;i<RR.length;i++) if(rrShut(i)){ nx=i; break; }
  return '<button class="rr-strip" onclick="ramSet(\'kal\')"><span class="rr-n"><b class="lx-w">'+n+'</b><i>'+(n===1?'day':'days')+' to Raya</i></span><span class="rr-r"><span class="rr-line">'+
    RR.map(function(s,i){ return '<u class="'+(rrShut(i)?'':'on ')+(k>=0&&rrAt(k)===i?'now':'')+'"><i>'+(rrShut(i)?ruI('lock'):s.d)+'</i>'+s.n+'</u>'; }).join('')+'</span>'+
    '<em>'+(nx<0?'Everything is open. Finish proud.':'<b>'+RR[nx].n+'</b> '+rrOpens(nx).replace('O','o'))+ruI('go')+'</em></span></button>';
}

/* ── the day a stage opens: once, over the whole screen ── */
function rrNew(){ var r=ramData(), k=ramK(); if(ramPhase(k)!=='ram' || ramSeg!=='hari') return -1; var i=rrAt(k); return i>(typeof r.st==='number'?r.st:-1) ? i : -1; }
function rrSeen(go){
  var w=ruOfDay(ramK()); ramData().st=rrAt(ramK()); HF.save();
  if(go && w) ramSet('w:'+w.id); else renderRam();
}
function rrNewHTML(i){
  var s=RR[i], L=RF_WK.filter(function(w){ return w.st===i && rlFor(w) && (ramTier()!=='beg' || w.when==='pre'); });
  return '<div class="rr-new" role="dialog" aria-label="'+s.n+' is open" style="'+rrPic(i)+'"><button class="lx-ic" aria-label="Close" onclick="rrSeen()">'+ruI('x')+'</button><div><em>'+(i?'Now open':'Day 1')+'</em>'+
    '<p class="rr-big"><b class="lx-w">'+rrLeft()+'</b><span>'+(rrLeft()===1?'day':'days')+'<br>to Raya</span></p><b class="lx-w rr-name">'+s.n+'</b>'+
    (L.length?'<div class="rr-got">'+L.map(function(w){ return '<span>'+ruI('check')+hesc(rfWkName(w))+' · '+(w.when==='post'?'after iftar':'any time')+'</span>'; }).join('')+'</div>':'')+
    '<div class="rr-say">'+rcFace()+'<span>'+hesc(s.t)+'</span></div><button class="lx-start" onclick="rrSeen(1)">Show me today</button></div></div>';
}

/* ── a workout that is still locked ── */
function rrSealedHTML(w){
  var n=RR[w.st].k-ramK(), S=RAM_SESS[w.key];
  return '<div class="lx-hero rr-sealed" style="'+ruPic(w)+'"><div><em>'+ruI('lock')+RR[w.st].n+' · '+RR[w.st].d+' days to Raya</em><b class="lx-w">'+hesc(rfWkName(w))+'</b><i>'+ramMinutes(w.key,w.v)+' min · '+ruEquip(w)+'</i></div></div>'+
    '<div class="rr-wait"><b class="lx-w">'+n+'</b><span>'+(n===1?'day':'days')+' until it opens<br><i>'+ramNice(rrDay(w.st))+' · estimated</i></span></div>'+
    '<button class="lx-start" onclick="ramSet(\'hari\')">Today’s workout first</button>'+rcSays('Sabar ya. Yang ini saya simpan untuk '+ramNice(rrDay(w.st))+'. Setiap sesi sebelum itu sediakan badan awak untuk yang ini.')+
    '<div class="ram-sec">Inside</div><div class="rr-in">'+rcMoves(w.key,w.v).map(function(m,i){ return '<span>'+(i<2?hesc(m):ruI('lock'))+'</span>'; }).join('')+'</div>';
}

/* ── the baju Raya: the same one, tried on four times. No scale, no number ── */
var RR_BAJU=[['snug','Snug'],['right','Just right'],['loose','Loose']];
function rrBaju(){ var r=ramData(); return r.baju||(r.baju={}); }
function rrSetBaju(i,v){ var b=rrBaju(), s=$('screen'), y=s?s.scrollTop:0; if(b[i]===v) delete b[i]; else b[i]=v; HF.save(); renderRam(); if(s) s.scrollTop=y; }
function rrBajuHTML(){
  var i=Math.max(0,rrAt(ramK())), b=rrBaju(), v=b[i], say=v==='snug'?(i===3?'Ketat sikit? Tak apa, tukang jahit boleh tolong. Usaha awak tetap dikira.':'Okey, itu titik mula kita. Sahur tetap penuh, jangan kurangkan makan. Ikut sesi dan jaga air manis.'):
    v==='right'?'Ngam! Sekarang kita jaga.':v==='loose'?'Selesa. Makan dengan cukup ya, jangan kurangkan lagi.':'';
  return '<div class="rr-baju"><div class="rr-bh"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 6 7 13l3 10 5-2v21h18V21l5 2 3-10-11-7c-1 4-3 5-6 5s-5-1-6-5zM24 11v12M24 15h.01"/></svg><div><b>Baju Raya check</b><span>Same baju, tried on '+RR.length+' times. No scale.</span></div></div>'+
    '<div class="rr-fit">'+RR.map(function(s,j){ var x=RR_BAJU.filter(function(o){ return o[0]===b[j]; })[0]; return '<span class="'+(x?'on ':'')+(j===i?'now':'')+'"><b>'+(x?x[1]:rrShut(j)&&j?ruI('lock'):'–')+'</b>'+s.n+'</span>'; }).join('')+'</div>'+
    '<div class="rc-chips" role="group" aria-label="How does it fit today?">'+RR_BAJU.map(function(o){ return '<button class="'+(v===o[0]?'on':'')+'" aria-pressed="'+(v===o[0])+'" onclick="rrSetBaju('+i+',\''+o[0]+'\')">'+o[1]+'</button>'; }).join('')+'</div>'+(say?rcSays(say):'')+'</div>';
}

/* ── Calendar ── */
function rrDayName(i){ return i<-RAM_PREP?'Early Start, '+rrN(-i,'day')+' to Ramadhan':i<0?'Prep day '+(RAM_PREP+i+1):'Day '+(i+1); }
function rrCell(i){
  var d=ramAdd(ramBase(),i), dt=ramDate(d), key=ramSessKey(i), tr=ruDone(i), o=(HF.data.daily||{})[d], fa=!!(o&&o.ram), c=!key?'walk':/^(build|shape|shine)[HX]$|^(after|power)$/.test(key)?'hard':key==='stretch'?'rest':'light';
  return '<button class="ram-d '+(tr?'dn ':'')+(i===ramK()?'now ':'')+(d<ramToday()?'past ':'')+(/^(build|shape|shine)/.test(key)?'new':'')+'" aria-label="'+rrDayName(i)+', '+ramNice(d)+(tr?', trained':'')+(fa?', fasted':'')+'" onclick="rfOpenDay('+i+')">'+
    '<i>'+['S','M','T','W','T','F','S'][dt.getDay()]+'</i><b>'+(tr?ruI('check'):dt.getDate())+'</b><u class="t-'+c+'"></u>'+(fa?'<s>'+ruI('moon')+'</s>':'')+'</button>';
}
function rrStage(i){
  var s=RR[i], k=ramK(), shut=rrShut(i), end=rrEnd(i), past=k>end, now=!shut&&!past, L=[], n=0, j;
  for(j=s.k;j<=end;j++){ L.push(rrCell(j)); if(ruDone(j)) n++; }
  return '<details class="rr-st'+(shut?' shut':'')+(now?' now':'')+'"'+(now||(k<0&&!i)?' open':'')+'><summary style="'+rrPic(i)+'"><span class="rr-d"><b class="lx-w">'+s.d+'</b>days</span><span class="rr-t"><b class="lx-w">'+s.n+'</b>'+s.e+'<i>'+ramNice(rrDay(i))+' – '+ramNice(ramAdd(ramBase(),end))+'</i></span>'+
    '<em>'+(shut?ruI('lock')+rrOpens(i):past?ruI('check')+n+' trained':'Now')+'</em></summary><div class="rr-days">'+L.join('')+'</div>'+
    (i?'<div class="rr-wks">'+RF_WK.filter(function(w){ return w.st===i && rlFor(w); }).map(function(w){ return '<button onclick="ramSet(\'w:'+w.id+'\')"><span class="ph" style="'+ruPic(w)+'">'+(shut?ruI('lock'):'')+'</span><b>'+hesc(rfWkName(w))+'</b><i>'+(w.when==='post'?'After iftar':'Any time')+'</i></button>'; }).join('')+'</div>':'')+'</details>';
}
function rrPrep(){
  var k=ramK(), L=[], n=0, j; for(j=-RAM_PREP;j<0;j++){ L.push(rrCell(j)); if(ruDone(j)) n++; }
  return '<details class="rr-st rr-prep"'+(k<0?' open':'')+'><summary style="background-image:url(\'/img/p/ram/'+(rcC()==='w'?'w-kpush':'m-prep-a')+'.jpg\')"><span class="rr-d"><b class="lx-w">'+RAM_PREP+'</b>days</span><span class="rr-t"><b class="lx-w">Prep</b>Bonus, 5 min a day<i>'+ramNice(ramAdd(ramBase(),-RAM_PREP))+' – '+ramNice(ramAdd(ramBase(),-1))+'</i></span>'+
    '<em>'+(k<-RAM_PREP?ruI('lock')+'Starts '+ramNice(ramAdd(ramBase(),-RAM_PREP)):k<0?'Now':ruI('check')+n+' trained')+'</em></summary><div class="rr-days">'+L.join('')+'</div></details>';
}
/* Early Start: from the first week they trained (or this week) to the day before Prep. Gone once Ramadhan is here */
function rrEarly(){
  var k=ramK(), a=Math.min(k,-RAM_PREP-7), L=[], n=0, j, on=k<-RAM_PREP;
  for(j=-RAM_EARLY;j<a;j++) if(ruDone(j)){ a=j; break; }
  a=-RAM_PREP+Math.floor((a+RAM_PREP)/7)*7;
  for(j=a;j<-RAM_PREP;j++){ L.push(rrCell(j)); if(ruDone(j)) n++; }
  if(!on && !n) return '';
  return '<details class="rr-st rr-prep"'+(on?' open':'')+'><summary style="background-image:url(\'/img/p/ram/'+(rcC()==='w'?'w-stand':'m-stand')+'.jpg\')"><span class="rr-d"><b class="lx-w">'+(on?-RAM_PREP-k:n)+'</b>'+((on?-RAM_PREP-k:n)===1?'day':'days')+'</span><span class="rr-t"><b class="lx-w">Early Start</b>5 to 10 min a day<i>Until '+ramNice(ramAdd(ramBase(),-RAM_PREP-1))+'</i></span>'+
    '<em>'+(on?'Now':ruI('check')+n+' trained')+'</em></summary><div class="rr-days">'+L.join('')+'</div></details>';
}
function ramCalHTML(){
  var k=ramK(), ph=ramPhase(), n=rrLeft(), r=ramData(), six='', i, p=Math.max(0,Math.min(100,k/RAM_DAYS*100)), raya=ph==='syawal'||ph==='after', tr=ruActive(), done;
  for(i=0;i<6;i++) six+='<div class="ram-d '+(i<r.six.length?'rx':'r')+'">'+(i<r.six.length?'✓':(i+1))+'</div>';
  done='<div class="rr-end"><b class="lx-w">'+(raya?'Raya Mode':'Raya')+'</b><span>'+ramNice(rrRaya())+' · estimated</span><div class="ram-p"><b>Puasa enam</b> · mark each day you fast</div><div class="ram-dots ram-six">'+six+'</div>'+
    (ph==='syawal'?'<button class="ram-go2" onclick="ramSixTap()">'+(r.six.indexOf(ramToday())>=0?'Unmark today':'I am fasting today')+'</button>':'')+'<div class="ram-p">Rumah terbuka? Peraturan Satu: 1 pinggan, 1 kuih.</div></div>';
  return '<div class="rr-hero"><div>'+(raya?'<b class="lx-w rr-hn sm">Raya!</b><span>Selamat Hari Raya</span>':'<b class="lx-w rr-hn">'+n+'</b><span>'+(n===1?'day':'days')+' to Raya</span>')+'<i>'+ramDate(rrRaya()).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+' · estimated</i></div>'+ruMoon(ph==='ram'?k+1:1)+
      '<div class="rr-bar" aria-hidden="true"><u style="width:'+p.toFixed(1)+'%"></u>'+RR.map(function(s,j){ return '<i class="'+(rrShut(j)?'':'on')+'" style="left:'+(s.k/RAM_DAYS*100).toFixed(1)+'%"></i>'; }).join('')+'</div></div>'+
    '<div class="rr-tot"><div><b>'+tr+' / '+RU_GOAL+'</b><span>trained</span></div><div><b>'+ramFasted()+' / '+RAM_DAYS+'</b><span>fasted</span></div><div><b>'+(raya?r.six.length+' / 6':rrAtOpen()+' / '+RR.length)+'</b><span>'+(raya?'puasa enam':'stages open')+'</span></div></div>'+
    (raya?done:'')+(k<0?rrEarly()+rrPrep():'')+RR.map(function(_,j){ return rrStage(j); }).join('')+(k<0?'':rrPrep())+
    '<div class="rr-key"><span><u class="t-light"></u>Light</span><span><u class="t-hard"></u>Strong</span><span><u class="t-rest"></u>Reset</span><span>'+ruI('moon')+'Fasted</span></div>'+
    rlTestCard()+rrBajuHTML()+(raya?'':done)+'<button class="ram-go2 ram-noprint" onclick="ramSet(\'cetak\')">Printable calendar</button>';
}
function rrAtOpen(){ return RR.filter(function(_,i){ return !rrShut(i); }).length; }

/* ── Start Here: hello, three questions, the level, the time, the road ── */
var rrStep=0;
function rrSteps(){ return ramTier()==='walk' ? [0,1,2,4] : [0,1,2,3,4]; }
function rrGo(d){
  var L=rrSteps(), i=L.indexOf(rrStep)+d;
  if(rfVidOn){ rfVidOn=false; if(d<0) return renderRam(); }
  if(rrStep===1 && d<0 && rlQ){ rlQ--; return renderRam(); }
  rlQ=0;
  if(i<0 || i>=L.length) return ramSet('hari');
  rrStep=L[i]; renderRam(); try{ $('screen').scrollTop=0; }catch(e){}
}
function rrHead(){
  var L=rrSteps(), at=L.indexOf(rrStep);
  return '<div class="rr-h ram-noprint"><div class="rr-seg" role="img" aria-label="Step '+(at+1)+' of '+L.length+'">'+L.map(function(_,i){ return '<i class="'+(i<=at?'on':'')+'"></i>'; }).join('')+'</div>'+
    '<div><button class="lx-ic rf-back" aria-label="Back" onclick="rrGo(-1)">'+ruI('back')+'</button><button class="rr-skip" onclick="ramSet(\'hari\')">Skip</button></div></div>';
}
/* the one button at the bottom */
function rrNext(){
  var ph=ramPhase(), w=ruOfDay(ramK());
  if(rrStep===1) return '<button class="lx-start off" onclick="rrGo(1)">I know my level</button>';
  if(rrStep===2 && !ramTier()) return '<button class="lx-start off" onclick="toast(\'Pick one first\')">Pick one to go on</button>';
  if(rrStep<4) return '<button class="lx-start" onclick="rrGo(1)">'+(rrStep?'Next':'Let’s go')+'</button>';
  return ph==='before' ? (ramTier()==='fit' ? '<button class="lx-start" onclick="rfPlayWk(\'px\')">Try Prep 10 now · 10 min</button>' : '<button class="lx-start" onclick="rfPlayWk(\'p0\')">Try Prep 5 now · 5 min</button>') : '<button class="lx-start" onclick="ramSet(\''+(w?'w:'+w.id:'hari')+'\')">See today’s workout</button>';
}
/* [man's picture, woman's picture, line, how far down the face is in each, %] */
var RR_TIER={beg:['ready-a','squat','10–12 min · 3× a week',24,24],reg:['after-a','side','20 min · 4× a week',54,17],fit:['raya','hero','26 min · 4× a week + challenge',17,20]};
function rfStartHTML(){
  var t=ramTier(), T, w=rcC()==='w', pic=function(a,b){ return 'background-image:url(\'/img/p/ram/'+(w?'w-'+b:'m-'+a)+'.jpg\')'; }, h='';
  if(rrStep===3 && t==='walk') rrStep=2;
  if(rfVidOn) return '<div class="rr-pg"><div class="rf-vid"><iframe title="'+RF_VIDEO.t+'" src="'+(typeof acVimeo==='function'?acVimeo(RF_VIDEO.v):'https://player.vimeo.com/video/'+RF_VIDEO.v)+'&autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div></div>';
  if(!rrStep) return '<div class="rr-pg rr-p0" style="'+pic('raya','hero')+'"><div><b class="lx-w">Ready<br>for Raya?</b><div class="rr-tags"><span>30 days</span><span>3 levels</span><span>At home</span></div>'+
    '<div class="rr-say">'+rcFace()+'<span>Saya bimbing awak setiap hari sampai Raya. Beberapa soalan cepat, lepas tu kita mula.</span></div>'+
    '<button class="rr-watch" onclick="rfVid()">'+glyph('play')+'Watch first · 3 min</button></div></div>';
  if(rrStep===1) return rlQuizHTML();
  if(rrStep===2) return rlLevelsHTML();
  if(rrStep===3){
    T=ramTimes(ramPlanDay());
    h='<div class="rr-pg"><b class="lx-w">When will<br>you train?</b><div class="rr-when">'+['sahur','pre','','iftar2h','terawih'].map(function(k){
      if(!k) return '<div class="rr-azan">'+ruI('moon')+'<span>Maghrib <b>'+ramClock(T.maghrib)+'</b> · eat, solat, rest</span></div>';   /* the azan, so the times read as start times */
      var x=RAM_SLOTS.filter(function(s){ return s.k===k; })[0], on=ramSlot().k===k, c=ramClock(ramSlotAt(x)).split(' ');
      return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="ramSetSlot(\''+k+'\')"><b>'+c[0]+'<i>'+c[1]+'</i></b><span>'+x.w+'<em>'+x.y+'</em></span>'+(on?ruI('check'):k===ramSlotBest()?'<u>Best for you</u>':'')+'</button>'; }).join('')+'</div>';
    return h+'<div class="rr-neg"><label>'+(ramPhase()==='ram'?'Today':'Ramadhan Day 1')+'<select aria-label="Your state" onchange="ramSetNeg(this.value)">'+RAM_NEGERI.map(function(n){ return '<option value="'+n[0]+'"'+(n[0]===ramNeg()[0]?' selected':'')+'>'+n[1]+'</option>'; }).join('')+'</select></label></div>'+
      '<div class="ram-note">'+(t!=='beg'&&ramSlot().k==='pre'?'Sebelum berbuka, sesi awak jadi versi ringan. Yang kuat hanya lepas berbuka.':'Waktu mula latihan (anggaran).')+'</div></div>';
  }
  return '<div class="rr-pg"><b class="lx-w">Your road<br>to Raya</b><div class="rr-road">'+RR.map(function(s,i){ return '<div class="'+(rrShut(i)?'shut':'')+'" style="'+rrPic(i)+'"><em>'+(rrShut(i)?ruI('lock')+ramNice(rrDay(i)):'Open')+'</em><span><b class="lx-w">'+s.d+'</b>days</span><b class="lx-w">'+s.n+'</b></div>'; }).join('')+'</div>'+
    '<div class="rr-say">'+rcFace()+'<span>Setiap peringkat dibuka ikut tarikh, dengan workout baru. Kita sampai ke '+ramNice(rrRaya())+' sama-sama.</span></div></div>';
}
