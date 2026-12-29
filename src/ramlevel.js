/* ═══════════════ RAMADHAN FIT 30: THREE LEVELS ═══════════════
   23 Dec 2026, Seth: "bulan ramadhan aku akan ade ramai klien, jenis beginner,
   dah fit … nak pastikan semua klien rasa puas hati dengan apa yang dia dapat.
   jika yang dah fit mesti nak level lain … yang beginner level biasa."

     walk  Move Daily   no session, the day's steps
     beg   Beginner     First Steps 10, then the light sessions · long rests · 3 a week
     reg   Regular      After Iftar 20 and the "H" stage sessions · 4 a week
     fit   Fit          Power 26 and the "X" stage sessions · 4 a week + a challenge

   The stages open on the same dates for everyone. Before iftar every level gets
   a light session: nothing strong is ever given to someone who is fasting.
   Three questions suggest a level; the member decides. After two sessions rated
   the same way the coach offers to move, never moves anyone by itself.
   The one-minute test is the same for all: against yourself, not against others.
   Move clips checked against Vimeo's stills on 23 Dec 2026. The woman coach has
   no jumping clip, so her Fit sessions are hard by push ups, pulses and holds. ES5. */

var RL_NAME={walk:'Move Daily',beg:'Beginner',reg:'Regular',fit:'Fit'}, RL_ORDER=['walk','beg','reg','fit'];

/* [key, name, sets, work, rest, warm-up?, blocks, man's versions, woman's versions, block names, why] */
[['first','First Steps 10',2,30,30,true,[2,2],
    [['Chair Squat','Wall Push Up','Hip Thrust','Calf Raises'],['Bodyweight Squat','Bottle Bent Over Row','Bird Dog','Wall Push Up'],['Chair Squat','Incline Push Up (Chair)','Dead Bug','Bottle Shoulder Press']],
    [['Bodyweight Squat','Hip Thrust','Side Abs Stretch','Calf Raises'],['Squat Hold','Knee Push Ups','Hip Thrust','Arm Back Circle'],['Bodyweight Squat','Side Lunges','Knee Push Ups','Calf Raises']],
    ['Two to learn','Two to finish'],['Dua gerakan sahaja. Tengok saya dulu, lepas itu ikut perlahan.','Rehat sama panjang dengan kerja. Guna semua rehat itu.']],
 ['power','Power 26',4,45,15,true,[2,2,2],
    [['Push Up','Backpack Lunges','Squat Pause','Bottle Bent Over Row','Half Burpee','Mountain Climber'],
     ['Wide Push Up','Backpack Squat','Single Leg Glutes Bridge','Plank Shoulder Taps','Squat Jump','Skater Jump'],
     ['Bulgarian Split Squat','Push Up','Backpack Deadlift','Hollow Hold','Burpee','Plank Jack']],
    [['Push Up','Lunges Pulse','Squat Pulse','Single Leg Glutes Bridge','Mountain Climber','Bicycle Crunch'],
     ['Curtsy Lunges','Push Up','Squat Hold','Hollow Hold','Mountain Climber','Flutter Kick'],
     ['Lunges Pulse','Push Up','Single Leg Glutes Bridge','Side Plank','Mountain Climber','Leg Raises']],
    ['Strength','Control','Engine'],['Empat set. Kira ulangan set pertama, itu sasaran anda.','Perlahan dan kemas. Di sini orang fit pun rasa.','Blok terakhir. Rehat 15 saat sahaja, jadi jaga nafas.']],
 ['chal','Challenge 14',4,30,15,true,[4],
    [['Burpee','Backpack Squat','Push Up','Mountain Climber']],[['Squat Pulse','Push Up','Mountain Climber','Bicycle Crunch']],
    ['Four rounds'],['Empat gerakan, empat pusingan. Pusingan terakhir cuba samakan yang pertama.']],
 ['prepX','Prep 10',2,45,15,false,[5],
    [['Push Up','Backpack Squat','Mountain Climber','Backpack Deadlift','Plank']],[['Push Up','Lunges Pulse','Mountain Climber','Single Leg Glutes Bridge','Plank']],
    ['Stay sharp'],['Dua minggu ini kita kekalkan tenaga anda, bukan tambah letih.']],
 ['buildX','Build 26',4,45,15,true,[3,3],
    [['Push Up','Backpack Squat','Bottle Bent Over Row','Bulgarian Split Squat','Diamond Push Up','Backpack Deadlift']],
    [['Push Up','Lunges Pulse','Single Leg Glutes Bridge','Squat Pulse','High Plank','Hip Thrust']],
    ['Big three','Strong all over'],['Turun kira sampai tiga pada setiap ulangan. Itu yang buat gerakan sama jadi berat.','Kekalkan ulangan yang sama sampai set keempat.']],
 ['shapeX','Shape 26',4,45,15,true,[3,3],
    [['Skater Jump','Plank Shoulder Taps','Hollow Hold','Squat Jump','Push Up','Russian Twist']],
    [['Curtsy Lunges','Push Up','Mountain Climber','Hollow Hold','Side Plank','Flutter Kick']],
    ['Move and hold','Core on fire'],['Gerak laju, kemudian tahan. Tukar rentak itu yang mencabar.','Perut bekerja dalam semua gerakan. Jangan tahan nafas.']],
 ['shineX','Shine 18',4,45,15,true,[4],
    [['Burpee','Squat Jump','Push Up','Mountain Climber']],[['Squat Pulse','Push Up','Mountain Climber','Lunges Pulse']],
    ['All in'],['Empat gerakan, empat set. Pendek, sebab malam-malam ini ibadah dan tidur didahulukan.']]].forEach(function(x){
  RAM_SESS[x[0]]={n:x[1], r:x[2], w:x[3], rest:x[4], warm:x[5], min:+/(\d+)$/.exec(x[1])[1], v:x[7]};
  RC_SESS_W[x[0]]=x[8]; RC_BLOCK[x[0]]=x[6]; RC_BLOCK_N[x[0]]=x[9]; RC_BLOCK_WHY[x[0]]=x[10];
});
/* [id, session, version, shelf, when, level, stage, man's picture, woman's picture] */
[['f0','first',0,'beg','pre','beg',0,'stand','squat'],['f1','first',1,'beg','pre','beg',0,'prep-c','bridge'],['f2','first',2,'beg','pre','beg',0,'ready-a','side'],
 ['x0','power',0,'fit','post','fit',0,'after-c','kpush'],['x1','power',1,'fit','post','fit',0,'full','curtsy'],['x2','power',2,'fit','post','fit',0,'legs','lunge'],
 ['c1','chal',0,'fit','post','fit',0,'raya','climb'],['px','prepX',0,'prep','post','fit',0,'prep-b','plank'],
 ['z1','buildX',0,'raya','post','fit',1,'upper','pulse'],['z2','shapeX',0,'raya','post','fit',2,'after-b','hplank'],['z3','shineX',0,'raya','post','fit',3,'raya','hero']].forEach(function(x){
  var w={id:x[0], key:x[1], v:x[2], shelf:x[3], when:x[4], lv:x[5], focus:'Full Body', pic:x[7], w:x[8], words:x[5]==='beg'?'ringan light mula beginner baru senang easy':'fit advanced berat hard kuat peluh sweat susah cabaran'};
  if(x[6]) w.st=x[6]; RF_WK.push(w);
});
RU_SHELF.unshift(['beg','New to Training']); RU_SHELF.push(['fit','Already Fit']);

/* the moves these sessions add, taught like all the others */
(function(T){ for(var k in T) RC_TECH[k]=T[k]; })({
  'Push Up':['Tangan lebar sedikit dari bahu, badan lurus.','Turunkan dada hampir ke lantai, kemudian tolak.','Pinggang jangan jatuh.'],
  'Wide Push Up':['Tangan lebih lebar dari bahu, badan lurus.','Turun terkawal sampai dada hampir ke lantai, tolak.','Siku jangan naik ke paras telinga.'],
  'Diamond Push Up':['Tangan rapat di bawah dada.','Turun dengan siku dekat badan, kemudian tolak.','Jangan paksa kalau pergelangan tangan sakit.'],
  'Backpack Squat':['Pakai beg galas, ketatkan tali, kaki selebar bahu.','Tolak punggung ke belakang, turun, kemudian bangun.','Jangan tunduk ke depan.'],
  'Backpack Lunges':['Pakai beg galas, berdiri tegak.','Langkah, turunkan lutut belakang, bangun. Tukar kaki.','Lutut depan jangan masuk ke dalam.'],
  'Bulgarian Split Squat':['Kaki belakang atas kerusi yang rapat ke dinding.','Turun lurus ke bawah, tolak tumit depan untuk bangun.','Pastikan kerusi tak bergerak.',1],
  'Half Burpee':['Berdiri tegak, kaki selebar bahu.','Tangan ke lantai, kaki ke belakang, kembali, bangun.','Pinggang jangan jatuh.'],
  'Burpee':['Berdiri tegak, kaki selebar bahu.','Turun ke lantai, kembali, kemudian lompat kecil.','Jangan mendarat dengan lutut lurus.'],
  'Squat Jump':['Turun ke posisi squat.','Lompat, mendarat lembut, terus turun semula.','Jangan mendarat berat.'],
  'Skater Jump':['Berat di satu kaki, lutut lembut.','Lompat ke sisi, mendarat di kaki sebelah lagi.','Lutut jangan jatuh ke dalam.'],
  'Plank Shoulder Taps':['Tangan bawah bahu, kaki sedikit terbuka.','Sentuh bahu bertentangan silih ganti.','Pinggul jangan bergoyang.'],
  'Plank Jack':['Tangan bawah bahu, badan lurus.','Buka dan rapatkan kaki dengan lompatan kecil.','Punggung jangan terangkat tinggi.'],
  'Hollow Hold':['Baring, tekan pinggang ke lantai.','Angkat bahu dan kaki, tahan. Nafas pendek-pendek.','Kalau pinggang terangkat, naikkan kaki sedikit.'],
  'Russian Twist':['Duduk condong sedikit, dada tegak.','Pusingkan badan kiri dan kanan.','Jangan bongkokkan belakang.'],
  'Lunges Pulse':['Satu kaki depan, lutut belakang rendah.','Naik turun sedikit. Tukar kaki separuh masa.','Lutut depan jangan masuk ke dalam.',1],
  'Flutter Kick':['Baring, tangan di sisi, pinggang rapat ke lantai.','Kaki naik turun kecil silih ganti.','Pinggang jangan terangkat.'],
  'Leg Raises':['Baring, tangan di sisi, kaki rapat.','Angkat kaki, kemudian turun perlahan.','Berhenti turun sebelum pinggang terangkat.']});

/* the same move, lighter or harder: [lighter, harder] */
var RL_OPT={
  'Chair Squat':['Letak bantal atas kerusi supaya tak turun jauh.','Sentuh kerusi sahaja, jangan duduk.'],
  'Bodyweight Squat':['Turun separuh sahaja, atau pegang kerusi.','Turun kira sampai tiga.'],
  'Squat Pause':['Pegang kerusi, berhenti lebih tinggi.','Berhenti tiga saat di bawah.'],
  'Squat Hold':['Tahan lebih tinggi, atau bersandar di dinding.','Turun sedikit lagi setiap 15 saat.'],
  'Squat Pulse':['Kekal lebih tinggi. Bangun sekejap bila perlu.','Kekal rendah, jangan bangun sampai habis.'],
  'Wall Push Up':['Berdiri lebih dekat dengan dinding.','Undur satu langkah dari dinding.'],
  'Incline Push Up (Chair)':['Buat pada dinding.','Turun kira sampai tiga.'],
  'Knee Push Ups':['Buat sambil berdiri, tangan di dinding.','Angkat lutut, buat push up penuh.'],
  'Push Up':['Letak lutut di lantai.','Turun kira sampai tiga.'],
  'Wide Push Up':['Letak lutut di lantai.','Berhenti sekejap di bawah.'],
  'Diamond Push Up':['Jarakkan tangan sedikit.','Turun kira sampai tiga.'],
  'Hip Thrust':['Angkat separuh sahaja.','Tahan dua saat di atas.'],
  'Single Leg Glutes Bridge':['Guna dua kaki.','Tahan dua saat di atas.'],
  'Calf Raises':['Pegang dinding.','Tahan dua saat di atas.'],
  'Side Lunges':['Langkah lebih kecil.','Turun kira sampai tiga.'],
  'Reverse Lunges':['Pegang kerusi, langkah lebih kecil.','Turun kira sampai tiga.'],
  'Curtsy Lunges':['Langkah lebih kecil, pegang dinding.','Jangan berhenti di tengah.'],
  'Lunges Pulse':['Pegang dinding, kekal lebih tinggi.','Kekal rendah sampai tukar kaki.'],
  'Bulgarian Split Squat':['Dua kaki di lantai.','Turun kira sampai tiga.'],
  'Bird Dog':['Hulurkan kaki sahaja.','Tahan tiga saat setiap kali.'],
  'Dead Bug':['Gerakkan kaki sahaja.','Lebih perlahan, hembus habis nafas.'],
  'High Plank':['Letak lutut di lantai.','Angkat satu kaki, tukar separuh masa.'],
  'Plank':['Letak lutut di lantai.','Angkat satu kaki, tukar separuh masa.'],
  'Side Plank':['Letak lutut bawah di lantai.','Angkat kaki atas.'],
  'Plank Shoulder Taps':['Letak lutut di lantai.','Rapatkan kaki.'],
  'Bicycle Crunch':['Kaki lebih tinggi, lebih perlahan.','Tahan satu saat setiap sisi.'],
  'Hollow Hold':['Bengkokkan lutut.','Kaki lebih rendah, pinggang kekal rapat.'],
  'Russian Twist':['Tumit di lantai.','Angkat kedua-dua kaki.'],
  'Flutter Kick':['Kaki lebih tinggi.','Kaki lebih rendah, pinggang kekal rapat.'],
  'Leg Raises':['Satu kaki setiap kali.','Turun kira sampai empat.'],
  'Mountain Climber':['Langkah, jangan lari.','Laju, tapi pinggul kekal rendah.'],
  'Backpack Deadlift':['Kosongkan beg.','Tambah buku atau botol dalam beg.'],
  'Backpack Squat':['Buat tanpa beg.','Tambah buku atau botol dalam beg.'],
  'Backpack Lunges':['Buat tanpa beg.','Tambah buku atau botol dalam beg.'],
  'Bottle Bent Over Row':['Guna botol separuh penuh.','Tahan dua saat di atas.'],
  'Bottle Shoulder Press':['Guna botol separuh penuh, atau tanpa botol.','Turun kira sampai tiga.'],
  'Bottle Lateral Raises':['Tanpa botol.','Turun kira sampai tiga.']};
/* jumps late at night: the quiet way, for whoever lives above a neighbour */
var RL_QUIET={
  'Squat Jump':'Naik laju ke hujung kaki, tanpa lompat.','Skater Jump':'Langkah lebar ke sisi, tanpa lompat.','Burpee':'Langkahkan kaki, habis dengan berdiri tegak.',
  'Half Burpee':'Langkahkan kaki satu demi satu.','Plank Jack':'Langkah ke sisi silih ganti.'};
function rlTip(n){
  var t=ramTier(), o=RL_OPT[n];
  return t==='beg' ? (o?'Lebih ringan: '+o[0]:'') : t==='fit' ? (RL_QUIET[n]?'Tanpa bunyi: '+RL_QUIET[n]:o?'Lebih susah: '+o[1]:'') : '';
}

/* ── what the coach says inside a set, by level; null = the usual lines ── */
var RL_HOLD=/Hold$|Plank$/;
function rlLine(ex,el){
  var t=ramTier(), T=rcTech(ex.n), tip=rlTip(ex.n), last=ex.rs===ex.rn;
  if(ex.mfw==='warm' || !ex.rn || !pl.meta.rk) return null;
  if(t==='beg') return ex.rs===1 ? (el<7?T[0]:el<14?T[1]:el<20?'Jaga: '+T[2]:el<28?tip:'') : (el<8?T[1]:el<15?tip:'');
  if(t==='fit' && !rcFasting()){
    if(ex.rs===1) return el<6?T[1]:el<12?'Jaga: '+T[2]:el<20?tip:'';
    return el>=8 ? '' : RL_HOLD.test(ex.n) ? (last?'Set akhir. Tahan sampai habis.':'Tahan sekemas set tadi.') : last ? 'Set akhir. Lawan set pertama anda.' : 'Kira ulangan. Samakan set tadi.';
  }
  return null;
}

/* ── three questions ── */
var RL_Q=[
  ['How often<br>do you train?',['Hardly ever','1–2 times a week','3 or more times a week']],
  ['Push ups<br>without stopping?',['Fewer than 5','5 to 15','More than 15']],
  ['Three floors<br>of stairs?',['I need a break','A bit breathless','No problem']]];
var rlQ=0;
function rlAns(){ var a=ramData().lq; return a && a.length===RL_Q.length ? a : null; }
/* Fit only for someone who trains three times a week and has the push ups */
function rlSuggest(a){
  a=a||rlAns(); if(!a) return '';
  var s=a[0]+a[1]+a[2];
  return a[0]===2 && a[1]===2 && a[2]>=1 ? 'fit' : s<=2 || (!a[0] && s<=3) ? 'beg' : 'reg';
}
function rlPick(v){
  var r=ramData(), a=(r.lqp||[]).slice(0,rlQ); a.push(v); r.lqp=a;
  if(rlQ<RL_Q.length-1){ rlQ++; HF.save(); return renderRam(); }
  r.lq=a; delete r.lqp; rlQ=0; rlSetTier(rlSuggest(a)); rrGo(1);
}
function rlQuizHTML(){
  var q=RL_Q[rlQ], a=ramData().lqp||rlAns()||[];
  return '<div class="rr-pg rl-q"><i class="rl-of">'+(rlQ+1)+' of '+RL_Q.length+'</i><b class="lx-w">'+q[0]+'</b>'+q[1].map(function(x,i){
    return '<button class="'+(a[rlQ]===i?'on':'')+'" onclick="rlPick('+i+')"><u>'+[0,1,2].map(function(j){ return '<s class="'+(j<=i?'f':'')+'"></s>'; }).join('')+'</u>'+x+ruI('go')+'</button>'; }).join('')+
    '<div class="rr-say">'+rcFace()+'<span>'+['Jawab jujur. Tak ada jawapan salah.',rcC()==='w'?'Lutut di lantai pun kira.':'Agak-agak pun boleh.','Soalan terakhir!'][rlQ]+'</span></div></div>';
}
function rlLevelsHTML(){
  var t=ramTier(), w=rcC()==='w', s=rlSuggest();
  return '<div class="rr-pg"><b class="lx-w">Pick your<br>level</b><div class="rr-pace">'+RAM_TIERS.filter(function(x){ return x.k!=='walk'; }).map(function(x){ var q=RR_TIER[x.k], on=t===x.k;
      return '<button class="p-'+x.k+(on?' on':'')+'" aria-pressed="'+on+'" onclick="ramSetTier(\''+x.k+'\')" style="background-image:url(\'/img/p/ram/'+(w?'w-'+q[1]:'m-'+q[0])+'.jpg\');background-position:center '+q[w?4:3]+'%"><span><i>'+x.e+(s===x.k?'<mark>Best for you</mark>':'')+'</i><b>'+x.n+'</b>'+q[2]+'</span>'+(on?'<em>'+ruI('check')+'</em>':'')+'</button>'; }).join('')+'</div>'+
    '<button class="rl-walk'+(t==='walk'?' on':'')+'" aria-pressed="'+(t==='walk')+'" onclick="ramSetTier(\'walk\')"><b>Just walking</b> 6,000 steps a day'+(t==='walk'?ruI('check'):'')+'</button>'+
    '<div class="ram-note">Boleh tukar bila-bila. Ada penyakit, hamil atau makan ubat? Tanya doktor dulu. <a onclick="ramSet(\'g:selamat\')">Panduan keselamatan</a></div></div>';
}

/* ── after two sessions rated the same way, the coach asks ── */
/* rated sessions, oldest first; the easy resets and the prep say nothing about a level */
function rlRated(){
  var S=HF.data.sessions||{}, L=[], k, m;
  for(k in S) if(S[k] && S[k].feel && (m=/^ram-(.+)-(\d{4}-\d\d-\d\d)$/.exec(k))){
    var w=rfWk(m[1]), key=w?w.key:m[1]; if(!RAM_SESS[key] || /^(stretch|desk|wake|prep|prepX)$/.test(key)) continue;
    L.push({d:m[2], f:S[k].feel});
  }
  return L.sort(function(a,b){ return a.d<b.d?-1:a.d>b.d?1:0; });
}
function rlSetTier(t){ var r=ramData(); r.tier=t; if(!r.es && ramK()<0) r.es=ramToday();   /* the first day: rfEarly */
  r.ln=rlRated().length; HF.save(); }   /* only what is rated from now on counts */
/* {k:'up'|'down', to:level} or {k:'time'}: already as strong as a light hour allows */
function rlOffer(){
  var t=ramTier(), i=RL_ORDER.indexOf(t), L=rlRated().slice(ramData().ln||0), n=L.length, f=n>1&&L[n-1].f===L[n-2].f?L[n-1].f:'';
  if(i<1 || (f!=='easy' && f!=='hard')) return null;
  if(f==='hard') return {k:'down', to:RL_ORDER[i-1]};
  if(t!=='beg' && ramSlot().k==='pre' && ramPhase()==='ram') return {k:'time'};
  return t==='fit' ? null : {k:'up', to:RL_ORDER[i+1]};
}
function rlTake(){
  var o=rlOffer(); if(!o) return;
  if(o.k==='time'){ ramData().slot='terawih'; rlSetTier(ramTier()); toast('Training time: after terawih'); } else { rlSetTier(o.to); toast('You are on '+RL_NAME[o.to]+' now'); }
  renderRam();
}
function rlStay(){ rlSetTier(ramTier()); renderRam(); }
function rlOfferHTML(){
  var o=rlOffer(); if(!o) return '';
  var nm=o.to?RL_NAME[o.to]:'', say=o.k==='up'?'Dua sesi anda kata senang. Nampaknya anda dah sedia. Nak cuba '+nm+'?':
    o.k==='time'?'Dua sesi anda kata senang. Sebelum berbuka kita kekal ringan. Nak yang lebih kuat? Tukar ke lepas terawih.':
    o.to==='walk'?'Dua sesi terasa susah. Tak apa. Kita berjalan dulu, dan First Steps 10 ada bila anda nak cuba semula.':'Dua sesi terasa susah. Turun sekejap bukan kalah. Nak cuba '+nm+' minggu ini?';
  return '<div class="rl-offer">'+rcFace()+'<div><b>'+hesc(rcCoach().n)+'</b><p>'+say+'</p><button class="go" onclick="rlTake()">'+(o.k==='time'?'Train after terawih':o.k==='up'?'Move up to '+nm:'Switch to '+nm)+'</button><button onclick="rlStay()">Stay on '+RL_NAME[ramTier()]+'</button></div></div>';
}

/* ── Fit: one optional challenge at the end of a week, not in the last ten nights ── */
function rlExtraDay(k){ var i=rrAt(k); return ramTier()==='fit' && ramPhase(k)==='ram' && i<3 && k-RR[i].k===6; }
function rlExtraHTML(){
  if(!rlExtraDay(ramK()) || rcShort() || rcFeel()==='ill') return '';
  return '<button class="rl-go" onclick="ramSet(\'w:c1\')"><span class="ph" style="'+ruPic(rfWk('c1'))+'"></span><span><i>Optional today · after iftar</i><b>Challenge 14</b>Badan segar? Cuba. Letih? Reset 8 dah cukup.</span>'+ruI('go')+'</button>';
}
/* a level's own shelf comes first on Workout */
function rlShelves(L){
  var t=ramTier(), s=L[0]==='post'?'reset':L[0];
  return t==='beg' ? (s==='prep'?['prep','beg']:['beg',s]) : t==='fit' && !rcFasting() ? (s==='prep'?['prep','fit']:['fit','reset']) : L;
}
/* the stage sessions worth showing to this level */
function rlFor(w){ return ramTier()==='fit' ? !/H$/.test(w.key) : !/X$/.test(w.key); }

/* ── the one-minute test: the same squats at the start and in the last week ── */
var RL_FINAL=RR[3].k, rlBack='', rlN=null;
function rlTests(){ var r=ramData(); return r.ut||(r.ut={}); }   /* {a:{n,d}, b:{n,d}} */
function rlTestNow(){ return ramK()>=RL_FINAL && rlTests().a ? 'b' : 'a'; }
function rlTestDue(){
  var t=rlTests(), k=ramK(), ph=ramPhase(); if((ph!=='ram' && ph!=='prep') || !ramTier() || ramTier()==='walk') return '';
  return !t.a && k<RL_FINAL ? 'a' : t.a && !t.b && k>=RL_FINAL ? 'b' : '';
}
function rlTestStrip(){
  var d=rlTestDue(); if(!d) return '';
  return '<button class="rl-go" onclick="ramSet(\'uji\')"><span class="rl-1 lx-w">1<i>min</i></span><span><i>'+(d==='a'?'Test 1 of 2':'Test 2 of 2')+'</i><b>1-Minute Test</b>'+(d==='a'?'Berapa squat anda hari ini?':'Kali pertama: '+rlTests().a.n+'. Hari ini?')+'</span>'+ruI('go')+'</button>';
}
function rlScoreHTML(){
  var t=rlTests(), a=t.a, b=t.b, d=a&&b?b.n-a.n:0;
  return '<div class="rl-sc"><div class="'+(a?'on':'')+'"><b class="lx-w">'+(a?a.n:'–')+'</b><span>Start'+(a?' · '+ramNice(a.d):'')+'</span></div>'+(d>0?'<em>+'+d+'</em>':ruI('go'))+'<div class="'+(b?'on':'')+'"><b class="lx-w">'+(b?b.n:'–')+'</b><span>'+(b?'Shine · '+ramNice(b.d):'From '+ramNice(rrDay(3)))+'</span></div></div>';
}
function rlTestCard(){
  if(!ramTier() || ramTier()==='walk') return '';
  return '<button class="rl-card" onclick="ramSet(\'uji\')"><span><b>1-Minute Test</b>Squats in one minute, twice</span>'+rlScoreHTML()+'</button>';
}
function rlTestHTML(){
  var t=rlTests(), w=rlTestNow(), has=t[w], a=t.a, b=t.b, d=a&&b?b.n-a.n:0, fast=rcFasting(), go='rlTestPlay()', h;
  if(rlN===null) rlN=has?has.n:15;
  h='<div class="rl-t"><b class="lx-w">1-Minute<br>Test</b>'+rlScoreHTML()+
    rcSays(b?(d>0?'Naik '+d+'! Badan yang sama, sebulan berpuasa. Itu usaha anda.':'Anda tetap hadir sampai minggu akhir, masa berpuasa. Kekalkan pun satu pencapaian.'):w==='a'?'Satu minit, kira squat anda. Minggu Shine kita buat sekali lagi. Lawan anda cuma diri sendiri.':'Kali pertama anda dapat '+a.n+'. Cara yang sama, satu minit lagi.');
  if(fast) h+=rcSays('Tunggu lepas berbuka ya, lebih kurang 1½ jam selepas makan. Masa berpuasa kita tak kejar kiraan.')+'<button class="ram-go2" onclick="'+go+'">I am not fasting today · Start</button>';
  else h+='<button class="lx-start" onclick="'+go+'">'+(has?'Do it again':'Start the test')+'</button>';
  return h+'<div class="ram-sec">How many did you do?</div><div class="rl-num"><button aria-label="One less" onclick="rlStep(-1)">−</button><input id="rl-n" type="number" inputmode="numeric" min="1" max="150" aria-label="Squats in one minute" value="'+rlN+'" oninput="rlN=+this.value"><button aria-label="One more" onclick="rlStep(1)">+</button><button class="sv" onclick="rlTestSave()">Save</button></div>'+
    '<div class="ram-note">Warm-up satu minit, kemudian satu minit squat. Baru mula? Sentuh kerusi setiap kali pun boleh, asalkan dua-dua kali cara yang sama. Berhenti kalau pening atau sakit.</div></div>';
}
function rlStep(d){ var e=$('rl-n'); rlN=Math.max(1,Math.min(150,Math.round(+rlN||0)+d)); if(e) e.value=rlN; }
function rlTestSave(){
  var n=Math.round(+rlN||0); if(n<1 || n>150){ toast('Type a number from 1 to 150'); return; }
  rlTests()[rlTestNow()]={n:n, d:ramToday()}; HF.save(); toast('Saved: '+n+' squats'); renderRam();
}
/* no key: a one-minute test is not a day trained */
function rlTestPlay(){
  var L=[['Calf Raises',30,0],['Bodyweight Squat',30,20],['Bodyweight Squat',60,0]].map(function(x,i){ var e=ramEx(x[0],x[1],x[2]); e.rb=i===2?1:0; e.rs=1; e.rn=1; if(i<2) e.mfw='warm'; return e; });
  rlBack='uji'; startWorkout(L,{rounds:1, name:'1-Minute Test', ram:'one', uji:1});
}
