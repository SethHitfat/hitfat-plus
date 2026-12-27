/* ═══════════════ BARU MASUK GYM (gym8): 8 weeks, 3 days a week, for someone new to the gym ═══════════════
   27 Dec 2026, Seth: "aku nk fokus program yang di gym plak", "orang baru masuk gym dulu", then the sample
   (HITFAT_Senaman_AI/Contoh_App_Seminggu.html) and "Masuk app, tersorok": testers only (GYM_LIVE=false).

     The moves     a 3D mannequin that turns under the finger, drawn live: open-exercises-3d (azaroual, MIT) on
                   three.js (MIT). Its files sit in /gym3d/ and are fetched only when this page is opened
                   (about 3.7 MB); /gym3d/LICENSE.txt has to stay with them.
     The plan      Hari A, B, C; DAY = base moves (weeks 1–4, then 5–8), W = sets and reps per week. Equipment
                   the gym lacks is switched off under "Alat di gym" and each move falls to the next in chain().
     Saved         HF.data.gym8 {wk, day, swap, off, log, done, mute}; a finished day is HF.data.sessions
                   'gym8-w<week><day>', so it counts for the streak like any other workout.

   The screens live in a shadow root (#gyv): their short class names cannot meet the app's CSS, either way.
   Light only, white behind the mannequin (Seth, 27 Dec: "Putih … di semua skrin 3D").

   Not here yet: a coach has not checked the technique (HITFAT_Senaman_AI/Semakan_Coach.html), the final name,
   price or access, Home's "Sambung" card, clothes on the mannequin. */
const GYM_ID='gym8', GYM_NAME='Baru Masuk Gym', GYM_LIVE=false;   /* testers: the same accounts as RAMADHAN FIT 30 (RAM_TESTERS) */
const GYM_DIR='/gym3d/', GYM_V='1';
function gyTester(){ return typeof ramTester==='function' && ramTester(); }
function gyLive(){ return GYM_LIVE || gyTester(); }
function gyData(){ return HF.data.gym8||(HF.data.gym8={}); }
function gyHomeTile(){
  if(!gyLive() || typeof hpoTile!=='function') return '';
  const d=gyData(), n=Object.keys(d.done||{}).length;
  return hpoTile({t:GYM_NAME, kick:n?'Minggu '+(d.wk||1)+' · Hari '+(d.day||'A'):'Ujian · 8 minggu', lv:'3 hari seminggu · di gym', pal:'red', glyph:'gym', go:'gyOpen()'});
}
let _gyE=null, _gyU=null;   /* the 3D engine (a promise), the open page */
function gyEngine(){ return _gyE||(_gyE=import(GYM_DIR+'player.js?v='+GYM_V).catch(e=>{ _gyE=null; throw e; })); }
function gyOpen(){
  if(!gyLive()) return;
  gyClose();
  const o=document.createElement('div'); o.id='gyv'; document.body.appendChild(o);
  const root=o.attachShadow({mode:'open'}); root.innerHTML=GYM.html();
  _gyU=GYM.ui(root);
}
function gyClose(){
  const o=$('gyv'), was=!!_gyU; if(_gyU){ _gyU.close(); _gyU=null; }
  if(o&&o.parentNode) o.parentNode.removeChild(o);
  if(was && typeof renderHome==='function') renderHome();
}
const GYM=(()=>{
// nama, langkah, elak, ganti
const E={
'leg-press':['Leg Press',['Rapatkan belakang dan punggung pada kerusi. Kaki selebar bahu di atas papan.','Bengkokkan lutut perlahan selagi punggung kekal pada kerusi.','Tolak dengan seluruh tapak kaki sampai kaki hampir lurus.'],'mengunci lutut atau angkat tumit.','dumbbell-goblet-squat'],
'machine-chest-press':['Machine Chest Press',['Laraskan kerusi supaya pemegang separas dada.','Tolak pemegang ke depan tanpa mengunci siku.','Balik perlahan, bahu kekal pada kerusi.'],'dagu ke depan atau belakang terangkat.','dumbbell-bench-press'],
'dumbbell-bench-press':['Dumbbell Bench Press',['Baring, tapak kaki rata di lantai. Dumbbell di sisi dada.','Tolak ke atas sampai tangan hampir lurus.','Turun perlahan sampai siku separas bench.'],'siku terbuka terlalu luas.','machine-chest-press'],
'cable-lat-pulldown':['Lat Pulldown',['Kunci paha bawah pad. Pegang bar lebih lebar dari bahu.','Tarik siku ke arah rusuk sampai bar dekat dada atas.','Luruskan tangan perlahan, jangan lepas terus.'],'menghayun badan atau tarik bar ke belakang leher.','machine-pulldown'],
'seated-leg-curl':['Seated Leg Curl',['Letak pad di atas sedikit dari tumit.','Tarik tumit ke bawah punggung, tahan 1 saat.','Balik perlahan sambil kawal berat.'],'punggung terangkat dari kerusi.','lying-leg-curl'],
'plank':['Plank',['Lengan di lantai, siku bawah bahu.','Ketatkan perut dan punggung. Badan lurus.','Tahan dan bernafas macam biasa.'],'pinggul jatuh atau terlalu tinggi.','dead-bug'],
'dumbbell-curl':['Dumbbell Curl',['Berdiri tegak, siku rapat badan.','Angkat dumbbell ke arah bahu.','Turun perlahan sampai tangan lurus.'],'menghayun badan.','cable-curl'],
'dumbbell-goblet-squat':['Goblet Squat',['Pegang dumbbell rapat dada, kaki selebar bahu.','Duduk ke bawah, lutut ikut arah kaki.','Tolak lantai dan berdiri semula.'],'tumit terangkat atau belakang membongkok.','chair-squat'],
'machine-pulldown':['Machine Pulldown',['Laraskan pad paha supaya badan tak terangkat.','Tarik siku ke bawah, dada terbuka.','Balik ke atas perlahan.'],'mengangkat bahu ke telinga.'],
'lying-leg-curl':['Lying Leg Curl',['Baring meniarap, pad di atas sedikit dari tumit.','Tarik tumit ke arah punggung.','Turun perlahan sambil kawal berat.'],'pinggul terangkat dari bench.'],
'cable-curl':['Cable Curl',['Berdiri menghadap cable, siku rapat badan.','Tarik pemegang ke arah bahu.','Turun perlahan.'],'siku bergerak ke depan.'],
'dead-bug':['Dead Bug',['Baring, tangan ke atas, lutut 90 darjah.','Turunkan tangan dan kaki bertentangan perlahan.','Balik ke tengah, tukar sisi.'],'pinggang terangkat dari lantai.','plank'],
'machine-shoulder-press':['Machine Shoulder Press',['Rapatkan belakang pada kerusi, tapak kaki rata di lantai.','Tolak ke atas, pergelangan tangan lurus.','Turun perlahan, siku ke depan sedikit.'],'melentikkan pinggang.','dumbbell-shoulder-press'],
'cable-seated-row':['Seated Cable Row',['Duduk tegak, tangan lurus, perut ketat.','Tarik siku ke belakang dan rapatkan tulang belikat.','Luruskan tangan perlahan.'],'membongkok atau mengangkat bahu.','machine-narrow-row'],
'glute-bridge':['Glute Bridge',['Baring, bengkokkan lutut, tumit dekat dengan punggung.','Tolak tapak kaki dan ketatkan punggung sampai pinggul naik.','Turun perlahan.'],'melentikkan pinggang di atas.','hip-thrust'],
'bird-dog':['Bird Dog',['Mula dengan tangan dan lutut di lantai.','Hulur satu tangan dan kaki yang bertentangan.','Balik ke tengah, tukar sisi.'],'memusingkan pinggul.','dead-bug'],
'hip-thrust':['Hip Thrust',['Sandarkan belakang atas pada bench yang stabil, tapak kaki rata.','Tolak tapak kaki dan ketatkan punggung sampai badan rata.','Turun perlahan.'],'melentikkan pinggang di atas.','glute-bridge'],
'rope-pushdown':['Rope Pushdown',['Berdiri menghadap cable, siku rapat badan.','Luruskan tangan ke bawah, buka tali di hujung.','Balik perlahan sampai siku 90 darjah.'],'siku bergerak ke depan dan belakang.','cable-triceps-pushdown'],
'pallof-press':['Pallof Press',['Berdiri mengiring pada cable, dua tangan pada pemegang di dada.','Tolak ke depan sambil lawan tarikan cable.','Balik perlahan. Habis ulangan, tukar sisi.'],'badan ikut berpusing.','band-pallof-press'],
'leg-extension':['Leg Extension',['Duduk rapat ke belakang, pad di atas sedikit dari kaki.','Luruskan lutut dan tahan 1 saat.','Turun perlahan.'],'menghayun berat atau mengangkat pinggul.','step-up'],
'machine-incline-chest-press':['Machine Incline Chest Press',['Laraskan kerusi supaya pemegang separas dada.','Tolak ke depan dan atas tanpa mengunci siku.','Balik perlahan, bahu kekal pada kerusi.'],'dagu ke depan.','box-incline-push-up'],
'machine-narrow-row':['Machine Row',['Duduk tegak, tangan lurus, dada terbuka.','Tarik siku ke belakang dan rapatkan tulang belikat.','Luruskan tangan perlahan.'],'membongkok atau mengangkat bahu.','cable-seated-row'],
'dumbbell-romanian-deadlift':['Dumbbell Romanian Deadlift',['Berdiri, dumbbell rapat paha, lutut bengkok sedikit.','Tolak punggung ke belakang, belakang lurus, sampai paha belakang rasa regang.','Ketatkan punggung dan berdiri semula.'],'membongkok untuk turun lebih rendah.','bodyweight-good-morning'],
'step-up':['Step-up',['Letak seluruh tapak satu kaki atas box yang stabil.','Naik guna kaki di atas box.','Turun perlahan. Habis ulangan, tukar kaki.'],'melonjak guna kaki belakang.','leg-extension'],
'dumbbell-lateral-raise':['Dumbbell Lateral Raise',['Dumbbell di sisi badan, siku bengkok sedikit.','Angkat ke sisi sampai paras bahu.','Turun perlahan.'],'mengangkat bahu atau menghayun badan.','cable-lateral-raise'],
'chair-squat':['Chair Squat',['Berdiri depan bench, kaki selebar bahu.','Turun sampai punggung sentuh bench sedikit.','Tolak seluruh tapak kaki dan berdiri.'],'tumit terangkat atau belakang membongkok.'],
'dumbbell-shoulder-press':['Dumbbell Shoulder Press',['Duduk bersandar, dumbbell separas telinga.','Tolak ke atas sampai tangan hampir lurus.','Turun semula separas telinga.'],'melentikkan pinggang.'],
'cable-triceps-pushdown':['Triceps Pushdown',['Menghadap cable, condong sedikit, siku rapat rusuk.','Luruskan tangan ke bawah, siku tak bergerak.','Balik perlahan.'],'menghayun belakang.'],
'band-pallof-press':['Band Pallof Press',['Berdiri mengiring pada band yang diikat kemas.','Tolak dua tangan ke depan sambil lawan tarikan band.','Balik ke dada. Habis ulangan, tukar sisi.'],'badan ikut berpusing.'],
'box-incline-push-up':['Incline Push-up',['Tangan atas box yang stabil, badan lurus, perut ketat.','Turunkan dada ke arah box.','Tolak naik, pinggul kekal sebaris.'],'pinggang jatuh.'],
'cable-lateral-raise':['Cable Lateral Raise',['Berdiri stabil, siku bengkok sedikit.','Angkat ke sisi, ke depan sedikit dari badan.','Turun perlahan.'],'menghayun berat.'],
'stationary-bike':['Stationary Bike',['Laraskan tempat duduk supaya lutut bengkok sedikit di bawah.','Kayuh dengan lancar, pinggul kekal rata.'],'tempat duduk terlalu rendah.'],
'elliptical':['Elliptical',['Berdiri atas dua pedal, pegang ringan.','Hayun dengan lancar, tangan tolak bergilir.'],'bersandar pada pemegang.'],
'bodyweight-squat':['Squat',['Kaki selebar bahu, hujung kaki keluar sedikit.','Duduk ke belakang dan ke bawah, lutut ikut arah kaki.','Tolak seluruh tapak kaki dan berdiri.'],'tumit terangkat atau belakang membongkok.'],
'knee-push-up':['Knee Push-up',['Lutut di lantai, tangan bawah bahu, pinggul sebaris bahu.','Turunkan dada ke arah lantai.','Tolak naik, perut ketat.'],'duduk ke arah tumit.'],
'kneeling-close-grip-push-up':['Close-grip Knee Push-up',['Lutut di lantai, tangan rapat bawah dada.','Turunkan dada, siku rapat badan.','Tolak naik, perut ketat.'],'duduk ke arah tumit.'],
'superman':['Superman',['Baring meniarap, leher selari dengan badan.','Angkat dada perlahan dan ketatkan punggung.','Turun dengan kawalan.'],'memaksa angkat terlalu tinggi.'],
'dumbbell-bent-over-row':['Dumbbell Row',['Tunduk dari pinggul, lutut bengkok sedikit, belakang lurus.','Tarik siku ke belakang dan rapatkan tulang belikat.','Luruskan tangan perlahan.'],'membongkok atau mengangkat bahu.'],
'dumbbell-kickback':['Dumbbell Kickback',['Tunduk dengan belakang lurus, lengan atas selari lantai.','Luruskan tangan ke belakang, siku tak bergerak.','Bengkok semula perlahan.'],'menghayun badan.'],
'band-seated-row':['Band Row',['Ikat band kemas di depan. Duduk tegak, tangan lurus.','Tarik siku ke belakang dan rapatkan tulang belikat.','Luruskan tangan perlahan.'],'membongkok atau mengangkat bahu.'],
'band-shoulder-press':['Band Shoulder Press',['Pijak band, ketatkan punggung.','Tolak ke atas, pergelangan tangan lurus.','Turun perlahan, siku ke depan sedikit.'],'melentikkan pinggang.'],
'band-curl':['Band Curl',['Pijak band, berdiri tegak, siku rapat badan.','Bengkokkan siku ke arah bahu.','Turun perlahan sampai tangan hampir lurus.'],'menghayun badan.'],
'band-pushdown':['Band Pushdown',['Ikat band kemas di atas. Siku rapat rusuk.','Luruskan tangan ke bawah, siku tak bergerak.','Balik perlahan.'],'menghayun belakang.'],
'band-lateral-raise':['Band Lateral Raise',['Pijak band, siku bengkok sedikit.','Angkat ke sisi, ke depan sedikit dari badan.','Turun perlahan.'],'menghayun badan.'],
'march-in-place':['March in Place',['Berdiri tegak.','Angkat lutut bergilir, tangan ikut hayun.'],'membongkok.'],
'arm-circles':['Arm Circles',['Buka tangan ke sisi.','Pusing perlahan, kemudian tukar arah.'],'mengangkat bahu.'],
'bodyweight-good-morning':['Good Morning',['Lutut bengkok sedikit.','Tolak punggung ke belakang, belakang lurus, kemudian berdiri semula.'],'membulatkan belakang.'],
'treadmill-walk':['Treadmill Walk',['Berdiri tegak, pandang ke depan.','Jalan di tengah tali, tangan ikut hayun.'],'bergantung pada pemegang.'],
'quad-stretch':['Quad Stretch',['Berdiri, pegang buku lali di belakang.','Rapatkan lutut dan tahan. Tukar kaki separuh masa.'],'menarik sampai sakit.'],
'seated-hamstring':['Hamstring Stretch',['Duduk dengan kaki lurus.','Condong ke depan dari pinggul dan tahan.'],'menghentak ke depan.'],
'wall-chest-stretch':['Chest Stretch',['Letak lengan pada dinding.','Pusing badan perlahan ke arah bertentangan dan tahan. Tukar sisi separuh masa.'],'menolak bahu terlalu kuat.']};
const M={quads:'Paha depan',glutes:'Punggung',hamstrings:'Paha belakang',adductors:'Paha dalam',abductors:'Pinggul sisi',calves:'Betis',shins:'Tulang kering',chest:'Dada','front-delts':'Bahu depan','side-delts':'Bahu sisi','rear-delts':'Bahu belakang',triceps:'Triceps',biceps:'Biceps',forearms:'Lengan bawah',lats:'Sayap belakang','upper-back':'Belakang atas','lower-back':'Pinggang',traps:'Trapezius',abs:'Perut',obliques:'Perut sisi'};
const W=[[2,12,'Belajar mesin dan gerakan. Guna berat ringan.'],[2,12,'Berat sama. Kemaskan teknik.'],[3,12,'Tambah satu set.'],[3,12,'Naik berat sedikit kalau minggu 3 rasa senang.'],[3,10,'Senaman baru masuk. Mula ringan untuk yang baru.'],[3,10,'Naik berat sedikit.'],[3,12,'Berat sama, tambah ulangan.'],[3,10,'Minggu paling mencabar.']];
const DAY={A:['Isnin','treadmill-walk',['leg-press','machine-chest-press','cable-lat-pulldown','seated-leg-curl','plank'],['leg-press','dumbbell-bench-press','cable-lat-pulldown','seated-leg-curl','dumbbell-curl','plank']],
B:['Rabu','stationary-bike',['dumbbell-goblet-squat','machine-shoulder-press','cable-seated-row','glute-bridge','bird-dog'],['dumbbell-goblet-squat','machine-shoulder-press','cable-seated-row','hip-thrust','rope-pushdown','pallof-press']],
C:['Jumaat','elliptical',['leg-extension','machine-incline-chest-press','machine-narrow-row','dumbbell-romanian-deadlift','dead-bug'],['step-up','machine-incline-chest-press','machine-narrow-row','dumbbell-romanian-deadlift','dumbbell-lateral-raise','dead-bug']]};
// kiraan khas; body:1 = tiada catatan berat
const SP={plank:{secs:30,t:'30 saat'},'dead-bug':{reps:8,body:1,t:'8 setiap sisi'},'bird-dog':{reps:8,body:1,t:'8 setiap sisi'},'pallof-press':{reps:10,t:'10 setiap sisi'},'band-pallof-press':{reps:10,body:1,t:'10 setiap sisi'},'step-up':{reps:8,body:1,t:'8 setiap kaki'},'dumbbell-curl':{reps:10,t:'10 setiap tangan'},'cable-curl':{reps:10,t:'10 ulangan'},'dumbbell-lateral-raise':{reps:12,t:'12 ulangan'},'cable-lateral-raise':{reps:12,t:'12 ulangan'},'glute-bridge':{body:1},'hip-thrust':{body:1},'chair-squat':{body:1},'box-incline-push-up':{body:1},'bodyweight-good-morning':{body:1}};
for(const i of['bodyweight-squat','knee-push-up','kneeling-close-grip-push-up','superman','band-seated-row','band-shoulder-press','band-curl','band-pushdown','band-lateral-raise'])SP[i]={body:1};
/* alat di gym: tutup yang tiada, pelan pilih senaman pertama dalam rantai yang boleh dibuat */
const EQ={legpress:'Leg press',chest:'Mesin chest press',incline:'Mesin incline press',shoulder:'Mesin shoulder press',lat:'Lat pulldown',mlat:'Mesin pulldown',crow:'Seated cable row',mrow:'Mesin row',sleg:'Seated leg curl',lleg:'Lying leg curl',legext:'Leg extension',cable:'Cable',db:'Dumbbell',bench:'Bench',box:'Box atau step',band:'Resistance band',tread:'Treadmill',bike:'Basikal',ellip:'Elliptical'};
const NEED={'leg-press':'legpress','machine-chest-press':'chest','machine-incline-chest-press':'incline','machine-shoulder-press':'shoulder','cable-lat-pulldown':'lat','machine-pulldown':'mlat','cable-seated-row':'crow','machine-narrow-row':'mrow','seated-leg-curl':'sleg','lying-leg-curl':'lleg','leg-extension':'legext','rope-pushdown':'cable','cable-triceps-pushdown':'cable','pallof-press':'cable','cable-curl':'cable','cable-lateral-raise':'cable','dumbbell-goblet-squat':'db','dumbbell-bench-press':'db bench','dumbbell-shoulder-press':'db bench','dumbbell-curl':'db','dumbbell-romanian-deadlift':'db','dumbbell-lateral-raise':'db','dumbbell-bent-over-row':'db','dumbbell-kickback':'db','hip-thrust':'bench','chair-squat':'box','step-up':'box','box-incline-push-up':'box','band-pallof-press':'band','band-seated-row':'band','band-shoulder-press':'band','band-curl':'band','band-pushdown':'band','band-lateral-raise':'band','treadmill-walk':'tread','stationary-bike':'bike',elliptical:'ellip'};
const MORE={'leg-press':['chair-squat','bodyweight-squat'],'machine-chest-press':['box-incline-push-up','knee-push-up'],'dumbbell-bench-press':['box-incline-push-up','knee-push-up'],'machine-incline-chest-press':['knee-push-up'],'cable-lat-pulldown':['cable-seated-row','machine-narrow-row','dumbbell-bent-over-row','band-seated-row','superman'],'seated-leg-curl':['dumbbell-romanian-deadlift','glute-bridge'],'dumbbell-goblet-squat':['bodyweight-squat'],'machine-shoulder-press':['band-shoulder-press','knee-push-up'],'cable-seated-row':['dumbbell-bent-over-row','band-seated-row','superman'],'machine-narrow-row':['dumbbell-bent-over-row','band-seated-row','superman'],'dumbbell-curl':['band-curl'],'rope-pushdown':['dumbbell-kickback','band-pushdown','kneeling-close-grip-push-up'],'pallof-press':['plank'],'leg-extension':['bodyweight-squat'],'step-up':['bodyweight-squat'],'dumbbell-lateral-raise':['band-lateral-raise']};
/* muscles for the chips: [main, helping] */
const MU={"leg-press":[["quads","glutes"],["adductors"]],"machine-chest-press":[["chest"],["front-delts","triceps"]],"dumbbell-bench-press":[["chest"],["front-delts","triceps"]],"cable-lat-pulldown":[["lats"],["biceps","upper-back"]],"seated-leg-curl":[["hamstrings"],[]],"plank":[["abs"],["obliques","glutes","front-delts"]],"dumbbell-curl":[["biceps"],["forearms"]],"dumbbell-goblet-squat":[["quads","glutes"],["adductors","lower-back"]],"machine-pulldown":[["lats"],["biceps","upper-back"]],"lying-leg-curl":[["hamstrings"],[]],"cable-curl":[["biceps"],["forearms"]],"dead-bug":[["abs"],["obliques"]],"machine-shoulder-press":[["front-delts","side-delts"],["triceps","traps"]],"cable-seated-row":[["upper-back","lats"],["rear-delts","biceps"]],"glute-bridge":[["glutes"],["hamstrings","abs"]],"bird-dog":[["abs"],["obliques"]],"hip-thrust":[["glutes"],["hamstrings","abs"]],"rope-pushdown":[["triceps"],["forearms"]],"pallof-press":[["obliques"],["abs","front-delts"]],"leg-extension":[["quads"],[]],"machine-incline-chest-press":[["chest"],["front-delts","triceps"]],"machine-narrow-row":[["upper-back","lats"],["rear-delts","biceps"]],"dumbbell-romanian-deadlift":[["hamstrings","glutes"],["lower-back"]],"step-up":[["glutes","quads"],["abductors"]],"dumbbell-lateral-raise":[["side-delts"],["front-delts","traps"]],"chair-squat":[["quads","glutes"],["adductors","lower-back"]],"dumbbell-shoulder-press":[["front-delts","side-delts"],["triceps","traps"]],"cable-triceps-pushdown":[["triceps"],["forearms"]],"band-pallof-press":[["obliques"],["abs"]],"box-incline-push-up":[["chest"],["triceps","front-delts","abs"]],"cable-lateral-raise":[["side-delts"],["front-delts","traps"]],"stationary-bike":[["quads","glutes"],["calves","hamstrings"]],"elliptical":[["quads","glutes"],["calves","hamstrings"]],"bodyweight-squat":[["quads","glutes"],["adductors","lower-back"]],"knee-push-up":[["chest"],["triceps","front-delts","abs"]],"kneeling-close-grip-push-up":[["triceps","chest"],["front-delts","abs"]],"superman":[["lower-back","glutes"],["hamstrings"]],"dumbbell-bent-over-row":[["lats","upper-back"],["biceps","rear-delts","lower-back"]],"dumbbell-kickback":[["triceps"],["rear-delts"]],"band-seated-row":[["upper-back","lats"],["rear-delts","biceps"]],"band-shoulder-press":[["front-delts","side-delts"],["triceps","traps"]],"band-curl":[["biceps"],["forearms"]],"band-pushdown":[["triceps"],["forearms"]],"band-lateral-raise":[["side-delts"],["front-delts","traps"]],"march-in-place":[["quads"],[]],"arm-circles":[["front-delts","side-delts"],[]],"bodyweight-good-morning":[["hamstrings"],[]],"treadmill-walk":[["quads","glutes"],["calves","hamstrings"]],"quad-stretch":[["quads"],[]],"seated-hamstring":[["hamstrings"],[]],"wall-chest-stretch":[["chest","front-delts"],[]]};
const mus=i=>({main:MU[i][0],help:MU[i][1]}), th=i=>GYM_DIR+'t/'+i+'.webp?v='+GYM_V, nm=i=>E[i][0];
/* the day's list from the member's choices; no DOM, so the tests can call it */
function planner(st){
const {wk,day,swap,off}=st;
const ok=i=>!(NEED[i]||'').split(' ').some(k=>off[k]);
const chain=b=>[b,E[b][3],...(MORE[b]||[])];
function pick(bases){const used=new Set();return bases.map(b=>{const c=chain(b),w=swap[b]?[swap[b],...c]:c,id=w.find(i=>ok(i)&&!used.has(i)&&(i===b||i===swap[b]||!bases.includes(i)))||w.find(i=>ok(i)&&!used.has(i));if(id)used.add(id);return id&&[b,id]}).filter(Boolean)}
function plan(d=day){const[s,r]=W[wk-1],D=DAY[d],mk=([i,id])=>{return{k:'main',base:i,id,sets:s,rest:75,reps:r,t:r+' ulangan',...SP[id]}};
return[{k:'warm',id:'march-in-place',secs:60,t:'1 minit'},{k:'warm',id:'arm-circles',t:'10 setiap arah'},{k:'warm',id:'bodyweight-good-morning',t:'10 kali'},
...pick(D[wk<5?2:3]).map(mk),
{k:'cardio',id:[D[1],'treadmill-walk','stationary-bike','elliptical','march-in-place'].find(ok),secs:480,t:'8 minit'},{k:'cool',id:'quad-stretch',secs:60,t:'30 saat setiap kaki'},{k:'cool',id:'seated-hamstring',secs:30,t:'30 saat'},{k:'cool',id:'wall-chest-stretch',secs:60,t:'30 saat setiap sisi'}].map(x=>({sets:1,...x}))}
return{ok,chain,plan}}
const css=`:host{position:fixed;inset:0;z-index:9990;display:block;background:#dcdce2;color-scheme:light;--bg:#F2F2F7;--card:#fff;--s2:#E9E9EE;--txt:#000;--dim:#55555B;--red:#C21A14;--hot:#E30613;--yel:#FFC21A}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
#app,.lay{color:var(--txt);font:16px/1.45 Inter,system-ui,sans-serif;letter-spacing:0;text-align:left}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0}
button:focus-visible,summary:focus-visible{outline:3px solid var(--yel);outline-offset:2px}
h1,h2,h3,p,ul,ol{margin:0;padding:0}ol,ul{list-style:none}[hidden]{display:none!important}
#app{max-width:430px;margin:auto;background:var(--bg);height:100%;overflow-y:auto;overscroll-behavior:contain;position:relative;padding-bottom:calc(40px + env(safe-area-inset-bottom))}
.top{display:flex;justify-content:space-between;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 18px 12px;font-weight:800;font-size:19px;letter-spacing:-.03em}.top i{color:var(--red);font-style:normal}
.tag{font-size:13px;font-weight:600;letter-spacing:0;background:#000;color:#fff;border-radius:99px;padding:5px 11px}
.hero{position:relative;height:430px;background:linear-gradient(#fff,#fff 60%,var(--bg))}
.slot canvas{width:100%;height:100%;display:block}
.hero .slot{position:absolute;inset:0 0 88px;pointer-events:none}.slot{-webkit-mask:linear-gradient(#000 82%,#0000);mask:linear-gradient(#000 82%,#0000)}
.hero .ht{position:absolute;left:18px;right:18px;bottom:0}.ht h1{font-size:32px;line-height:1.1;letter-spacing:-.035em;font-weight:800}.ht p{color:#3d3d42;margin-top:4px}
.pad{padding:0 18px}.big{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;border-radius:99px;background:var(--hot);color:#fff;font-weight:700;font-size:17px}.big:active{transform:scale(.98)}
.big svg{width:18px;height:18px}
.wk{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:10px}.wk button{height:44px;border-radius:12px;background:var(--s2);font-weight:600}.wk button[aria-pressed=true]{background:#000;color:#fff}
h2{font-size:22px;letter-spacing:-.03em;font-weight:800;margin-top:28px}.sub{color:var(--dim);font-size:15px;margin-top:2px}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}.chips span{font-size:13px;font-weight:700;padding:5px 11px;border-radius:99px;background:#f7d3d5;color:#a3100b}.chips span+span{background:#f8e8b9;color:#6b4c00}.chips span+span+span{background:var(--s2);color:#000}
.row{display:grid;grid-template-columns:64px 1fr 22px;gap:13px;align-items:center;width:100%;text-align:left;background:var(--card);border-radius:16px;padding:9px 12px 9px 9px;margin-top:8px}
.row img{width:64px;height:64px;object-fit:contain;background:#ececf0;border-radius:11px;display:block}.row b{display:block;font-weight:650;line-height:1.25}.row small{color:var(--dim);font-size:14px}.row svg{width:16px;color:var(--red);justify-self:end}
.note{background:var(--card);border-radius:16px;padding:15px 16px;margin-top:10px;font-size:15px}.note li{padding:3px 0 3px 17px;position:relative}.note li:before{content:"";position:absolute;left:0;top:12px;width:7px;height:7px;border-radius:9px;background:var(--red)}
details{margin-top:18px;color:var(--dim);font-size:14px}summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}details pre{white-space:pre-wrap;font:13px/1.45 Inter,system-ui,sans-serif;margin:0}
#toast{font:16px/1.45 Inter,system-ui,sans-serif;position:absolute;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);background:#000;color:#fff;border-radius:99px;padding:10px 18px;font-size:15px;font-weight:600;z-index:40;opacity:0;transition:opacity .2s;pointer-events:none;width:max-content;max-width:92vw;text-align:center}#toast.on{opacity:1}
.dy{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.dy button{background:var(--card);border-radius:16px;padding:12px;text-align:left;min-height:84px}.dy b{display:block;font-size:18px;letter-spacing:-.02em}.dy small{font-size:14px;color:var(--dim);display:block}.dy button[aria-pressed=true]{background:#000;color:#fff}.dy button[aria-pressed=true] small{color:#d2d2d8}
.eq{background:var(--card);border-radius:16px;padding:6px 16px;color:var(--txt);font-size:16px}.eq summary span{flex:1}.eq summary b{display:block}.eq summary small{color:var(--dim);font-weight:400;font-size:14px}.eq summary::after{content:"+";font-size:26px;color:var(--red);font-weight:500}.eq[open] summary::after{content:"−"}.eq summary::-webkit-details-marker{display:none}.eq summary{min-height:56px}
.ec{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 14px}.ec button{min-height:44px;padding:0 14px;border-radius:99px;background:var(--s2);font-size:15px;font-weight:600;color:var(--dim);text-decoration:line-through}.ec button[aria-pressed=true]{background:#000;color:#fff;text-decoration:none}
/* butiran */
.lay{position:absolute;inset:0;margin:auto;max-width:430px;z-index:20}
#det{background:var(--bg);overflow-y:auto}#det .stage{height:min(46dvh,400px);position:relative;background:radial-gradient(ellipse at 50% 45%,#fff,#ececf0)}#det .slot{position:absolute;inset:0}
.x{position:absolute;left:14px;top:calc(14px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;background:#0009;color:#fff;display:grid;place-items:center;z-index:3}.x svg{width:20px}
.vw{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:6px;z-index:3}.vw button{min-height:40px;padding:0 13px;border-radius:99px;background:#000a;color:#fff;font-size:14px;font-weight:600}.vw button[aria-pressed=true]{background:#fff;color:#000}
#det .bd{padding:18px 18px 40px}#det h2{margin:0;font-size:27px;line-height:1.12}
.ms{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.ms button{min-height:40px;padding:0 14px;border-radius:99px;background:#f7d3d5;color:#a3100b;font-weight:600;font-size:14px}.ms button.h{background:var(--s2);color:#000}.ms button[aria-pressed=true]{background:#000;color:#fff}
.st li{padding:9px 0 9px 36px;position:relative;border-top:1px solid #0001}.st li:first-child{border:0}.st b{position:absolute;left:0;top:8px;width:25px;height:25px;border-radius:50%;background:var(--s2);display:grid;place-items:center;font-size:13px}
.no{color:#a3100b;font-weight:600;margin-top:8px}
/* pemain */
#play{background:#000;color:#fff;display:flex;flex-direction:column}
#play .stage{flex:1;min-height:150px;position:relative;background:radial-gradient(ellipse at 50% 45%,#fff,#ececf0)}#play .slot{position:absolute;inset:98px 0 40px}
.hd{position:absolute;z-index:2;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top)) 16px 0;pointer-events:none}.hd button{pointer-events:auto}
.hd .a{display:flex;justify-content:space-between;align-items:center}.hd .a button{width:44px;height:44px;border-radius:50%;background:#000a;display:grid;place-items:center}.hd svg{width:19px}
.pill{background:#000a;border-radius:99px;padding:7px 14px;font-weight:700;font-size:14px}.pill em{font-style:normal;color:#ff6b6f}
.sg{display:flex;gap:4px;margin-top:10px}.sg i{flex:1;height:4px;border-radius:4px;background:#0003;overflow:hidden}.sg i:after{content:"";display:block;height:100%;width:var(--p,0%);background:var(--hot)}
.pn{padding:14px 18px calc(16px + env(safe-area-inset-bottom));background:#000}.pn h2{margin:0;font-size:24px;line-height:1.15}.pn .cue{color:#b9b9bf;font-size:15px;margin-top:5px}
.tg{display:flex;justify-content:space-between;gap:12px;align-items:baseline}.tg span{color:#ffc93c;font-weight:700;white-space:nowrap}
.lg{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:13px 0}.lg div{background:#1c1c1e;border-radius:16px;padding:7px;display:grid;grid-template-columns:44px 1fr 44px;align-items:center;text-align:center}.lg button{height:44px;border-radius:12px;background:#2c2c2e;font-size:22px;font-weight:600}.lg b{display:block;font-size:22px;line-height:1.1;font-variant-numeric:tabular-nums}.lg small{color:#a1a1a6;font-size:13px}
.tm{display:flex;align-items:center;gap:16px;margin:12px 0}.ring{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;font-size:25px;font-weight:800;font-variant-numeric:tabular-nums;background:radial-gradient(closest-side,#000 84%,#0000 86%),conic-gradient(var(--c,var(--hot)) var(--p,100%),#333 0)}
.two{display:grid;grid-template-columns:1fr 1.25fr;gap:9px}.dk{background:#2c2c2e}
#rest{position:absolute;inset:0;z-index:4;background:#000a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}#rest .ring{width:150px;height:150px;font-size:50px;--c:var(--yel)}#rest .pill{background:var(--yel);color:#000}
#ask{position:absolute;inset:0;background:#000b;z-index:9;display:flex;align-items:flex-end}#ask>div{background:#1c1c1e;border-radius:26px 26px 0 0;width:100%;padding:24px 18px calc(22px + env(safe-area-inset-bottom))}#ask h2{margin:0}#ask p{color:#b9b9bf;margin:6px 0 18px}
#fin{background:radial-gradient(circle at 50% 0,#4a0a0a,#000 52%);color:#fff;overflow-y:auto;padding:calc(38px + env(safe-area-inset-top)) 18px 30px;text-align:center}#fin img{height:120px}#fin .ok{color:#ff6b6f;font-weight:700;margin-top:10px}#fin h1{font-size:32px;letter-spacing:-.03em;margin:2px 0 18px}
.sts{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.sts div,.bx{background:#1c1c1e;border-radius:16px;padding:13px;text-align:left}.sts b{display:block;font-size:27px;line-height:1.2;font-variant-numeric:tabular-nums}.sts small{color:#b9b9bf;font-size:14px}.bx{margin-top:9px}.bx .fl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.fl button{min-height:44px;border-radius:99px;background:#2c2c2e;font-weight:600;font-size:15px}.fl button[aria-pressed=true]{background:#fff;color:#000}.bx p{margin-top:11px;color:#dcdce0}.bx li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #fff2}.bx li span{color:#b9b9bf;text-align:right}
#fin .big{margin-top:16px}
@media(max-height:700px){#play .slot{inset:62px 0 18px}#play .stage{min-height:200px}}
.top .bk{width:44px;height:44px;border-radius:50%;background:var(--s2);display:grid;place-items:center;margin-left:-4px}.top .bk svg{width:20px}
.slot{background:center 60%/auto 62% no-repeat}`;
const html=()=>`<style>${css}</style><div id="app"><header class="top"><button class="bk" id="cl" aria-label="Tutup"></button><span class="tag">Ujian</span></header>
<section class="hero"><div class="slot" id="s0"></div><div class="ht"><p>${GYM_NAME}</p><h1 id="hh"></h1><p id="hs"></p></div></section>
<div class="pad" style="padding-top:16px"><button class="big" id="go"></button>
<h2>Jadual minggu ini</h2><p class="sub">Hari boleh ditukar, asalkan ada sehari rehat antara sesi.</p><div class="dy" id="dy"></div>
<h2>Minggu</h2><p class="sub" id="wf"></p><div class="wk" id="wk"></div>
<details class="eq"><summary><span><b>Alat di gym</b><small id="en"></small></span></summary><p class="sub">Tutup alat yang tiada. Senaman bertukar sendiri.</p><div class="ec" id="eq"></div></details>
<h2>Panaskan badan</h2><p class="sub">3 gerakan, lebih kurang 3 minit</p><div id="l0"></div>
<h2>Latihan utama</h2><div class="chips" id="ch"></div><div id="l1"></div>
<h2>Cardio ringan</h2><p class="sub">Laju yang masih boleh bercakap</p><div id="l2"></div>
<h2>Regangan</h2><p class="sub">3 regangan, lebih kurang 3 minit</p><div id="l3"></div>
<h2>Cara pilih berat</h2><div class="note"><ul><li>Bila habis set, anda patut rasa masih boleh buat 2 atau 3 lagi.</li><li>Cukup semua ulangan dengan teknik kemas? Naik satu tahap paling kecil sesi depan.</li><li>Berhenti kalau rasa sakit tajam, pening atau sesak nafas.</li></ul></div>
<div class="note">Hamil, baru bersalin, ada sakit jantung, darah tinggi atau kecederaan? Tanya doktor dulu sebelum mula.</div>
<details><summary>Lesen gerakan 3D</summary><p>Gerakan dan patung 3D: open-exercises-3d, © 2026 azaroual dan penyumbang. Enjin 3D: three.js, © 2010-2026 three.js authors. Kedua-duanya lesen MIT.</p><p><a href="/gym3d/LICENSE.txt" target="_blank" rel="noopener">Baca lesen penuh</a></p></details></div></div>
<section class="lay" id="det" hidden role="dialog" aria-label="Butiran senaman"><div class="stage"><button class="x" id="dx" aria-label="Tutup"></button><div class="slot" id="s1"></div><div class="vw"></div></div><div class="bd" id="db"></div></section>
<section class="lay" id="play" hidden role="dialog" aria-label="Latihan"><div class="stage"><div class="hd"><div class="a"><button id="px" aria-label="Keluar"></button><span class="pill" id="pp"></span><button id="ps" aria-label="Senyapkan bunyi"></button></div><div class="sg" id="sg"></div></div><div class="slot" id="s2"></div><div class="vw"></div><div id="rest" hidden><span class="pill">Rehat</span><div class="ring" id="rr"></div></div></div><div class="pn" id="pn"></div>
<div id="ask" hidden><div><h2>Tamat awal?</h2><p>Set yang dah siap tetap dicatat, tapi hari ini belum ditanda siap.</p><div class="two"><button class="big dk" id="aq">Tamatkan</button><button class="big" id="ac">Sambung</button></div></div></div></section>
<section class="lay" id="fin" hidden role="dialog" aria-label="Latihan siap"></section>
<div id="toast" role="status"></div>`;
function ui(root){
const $=i=>root.getElementById(i);let OE;gyEngine().then(m=>OE=m,()=>{});
const sv=(p,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
const IC={play:sv('M8 5.5v13l10.5-6.5z',1),x:sv('M6 6l12 12M18 6L6 18'),snd:sv('M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11'),mute:sv('M4 10v4h3l5 4V6L7 10zM16 10l5 5M21 10l-5 5')};
const get=k=>gyData()[k],put=(k,v)=>{gyData()[k]=v;HF.save()};
let wk=get('wk')||1,day=DAY[get('day')]?get('day'):'A',swap=get('swap')||{},off=get('off')||{},done=get('done')||{},log=get('log')||{},mute=!!get('mute'),P,S=null,ac,lock,dead=false;
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const pl=()=>planner({wk,day,swap,off}),ok=i=>pl().ok(i),chain=b=>pl().chain(b),plan=d=>pl().plan(d);
const mins=()=>Math.round((14+plan().filter(x=>x.k==='main').reduce((a,x)=>a+x.sets,0)*115/60)/5)*5;
const row=x=>`<button class="row" data-id="${x.id}" data-b="${x.base||''}"><img alt="" src="${th(x.id)}"><span><b>${nm(x.id)}</b><small>${x.k==='main'?x.sets+' set × '+x.t:x.t}</small></span>${IC.play}</button>`;
function draw(){const L=plan(),m=L.filter(x=>x.k==='main'),w=W[wk-1];
$('hs').textContent=`Minggu ${wk} · ${m.length} senaman · ± ${mins()} minit`;$('wf').textContent=w[2];$('hh').textContent='Hari '+day;
$('dy').innerHTML=Object.keys(DAY).map(d=>`<button data-d="${d}" aria-pressed="${d===day}"><small>${DAY[d][0]}</small><b>Hari ${d}</b><small>${done[wk+d]?'✓ Siap':(wk<5?5:6)+' senaman'}</small></button>`).join('');
$('wk').innerHTML=W.map((_,i)=>`<button data-w="${i+1}" aria-pressed="${wk===i+1}" aria-label="Minggu ${i+1}">${i+1}</button>`).join('');
$('ch').innerHTML=`<span>${w[0]} set × ${w[1]}</span><span>Rehat 75 saat</span><span>${m.length} senaman</span>`;
const no=Object.keys(EQ).filter(k=>off[k]);$('en').textContent=no.length?no.length+' alat tiada':'Semua ada';$('eq').innerHTML=Object.keys(EQ).map(k=>`<button data-k="${k}" aria-pressed="${!off[k]}">${off[k]?'':'✓ '}${EQ[k]}</button>`).join('');
['warm','main','cardio','cool'].forEach((k,i)=>$('l'+i).innerHTML=L.filter(x=>x.k===k).map(row).join(''));}
$('go').innerHTML=IC.play+'Mula latihan';$('dx').innerHTML=IC.x;$('px').innerHTML=IC.x;$('cl').innerHTML=sv('M15 5l-7 7 7 7');$('cl').onclick=()=>gyClose();
let tT;const toast=t=>{$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tT);tT=setTimeout(()=>$('toast').classList.remove('on'),2200)};
$('wk').onclick=e=>{const w=+e.target.dataset.w;if(w){wk=w;put('wk',w);draw();home()}};
$('eq').onclick=e=>{const k=e.target.dataset.k;if(!k)return;const a=plan().map(x=>x.id);if(off[k])delete off[k];else off[k]=1;put('off',off);draw();const n=plan().filter(x=>!a.includes(x.id));toast(n.length?'Hari '+day+': '+n.map(x=>nm(x.id)).join(', '):'Hari '+day+' tak berubah')};
$('dy').onclick=e=>{const b=e.target.closest('button');if(b){day=b.dataset.d;put('day',day);draw();home();$('app').scrollTo({top:0,behavior:'smooth'})}};
for(const l of['l0','l1','l2','l3'])$(l).onclick=e=>{const r=e.target.closest('.row');if(r)detail(r.dataset.id,r.dataset.b)};
/* satu kanvas 3D, dipindah antara skrin */
const cv=document.createElement('canvas');let at,cur,want;
function show(slot,id){want=id;if(at!==slot){$(slot).append(cv);at=slot}if(!P)$(slot).style.backgroundImage=`url(${th(id)})`;if(P&&cur!==id){P.load(OE.byId(id));P.stage.w*=1.1;cur=id}if(P){P.speed=1;P.playing=true;P.stage.size();if(slot==='s0')P.stage.body.paint([],[]);else P.focus()}cv.style.touchAction=slot==='s0'?'auto':'none';vw()}
function vw(){root.querySelectorAll('.vw').forEach(v=>v.innerHTML=['Depan','Sisi','Belakang','Perlahan'].map((n,i)=>`<button data-v="${i}" aria-pressed="false">${n}</button>`).join(''))}
root.querySelectorAll('.vw').forEach(v=>v.onclick=e=>{const b=e.target.closest('button');if(!b||!P)return;const i=+b.dataset.v;if(i===3){P.speed=P.speed===1?.45:1;b.setAttribute('aria-pressed',P.speed!==1)}else{P.look([12,90,165][i]);v.querySelectorAll('button').forEach((q,j)=>j<3&&q.setAttribute('aria-pressed',j===i))}});
const home=()=>{show('s0',plan()[3].id)};
function detail(id,base){const x=mus(id),d=E[id],L=plan().filter(q=>q.k==='main'),alt=base&&(id!==base&&ok(base)?base:chain(base).find(i=>i!==id&&i!==base&&ok(i)&&!L.some(q=>q.id===i||q.base===i))),gone=base&&!ok(base);$('det').hidden=false;$('det').scrollTop=0;show('s1',id);
$('db').innerHTML=`<h2>${d[0]}</h2><div class="ms">${[...x.main.map(m=>[m,'']),...(x.help||[]).map(m=>[m,'h'])].map(([m,c])=>`<button class="${c}" data-m="${m}" aria-pressed="false">${M[m]||m}</button>`).join('')}</div><p class="sub" style="margin-top:8px">Merah otot utama, kelabu otot bantu. Tekan untuk tengok.</p><ol class="st" style="margin-top:14px">${d[1].map((s,i)=>`<li><b>${i+1}</b>${s}</li>`).join('')}</ol><p class="no">Elak ${d[2]}</p>${alt?`<div class="note" style="margin:18px 0 0"><b>${gone?nm(base)+' tiada di gym anda':id!==base?'Anda guna senaman ganti':'Mesin penuh atau tiada?'}</b><button class="row" id="sw" style="padding:0;margin-top:10px"><img alt="" src="${th(alt)}"><span><b>${alt===base?'Balik ke ':'Tukar ke '}${nm(alt)}</b><small>Untuk Hari ${day} anda</small></span>${IC.play}</button></div>`:''}`;
$('db').querySelector('.ms').onclick=e=>{const b=e.target.closest('button');if(!b||!P)return;const was=b.getAttribute('aria-pressed')==='true';$('db').querySelectorAll('.ms button').forEach(q=>q.setAttribute('aria-pressed',false));b.setAttribute('aria-pressed',!was);P.focus(was?undefined:b.dataset.m)};
if(alt)$('sw').onclick=()=>{if(alt===base)delete swap[base];else swap[base]=alt;put('swap',swap);draw();toast('Ditukar ke '+nm(alt));detail(alt,base)};}
$('dx').onclick=()=>{$('det').hidden=true;home()};
/* bunyi */
const beep=(f,d=.13)=>{if(mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)};
const sndI=()=>{$('ps').innerHTML=mute?IC.mute:IC.snd;$('ps').setAttribute('aria-label',mute?'Hidupkan bunyi':'Senyapkan bunyi')};sndI();$('ps').onclick=()=>{mute=!mute;put('mute',mute);sndI()};
/* latihan */
const wake=async()=>{try{lock=await navigator.wakeLock.request('screen');if(dead)lock.release()}catch{}};
$('go').onclick=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}wake();S={L:plan(),i:0,s:0,t0:Date.now(),done:[],T:null};$('play').hidden=false;step()};
const stop=()=>{if(S&&S.T){clearInterval(S.T);S.T=null}};
// masa dikira dari jam sebenar, jadi tetap tepat bila phone terkunci
function count(sec,on,end){stop();S.run={end:Date.now()+sec*1000,left:sec};let last=-1;const f=()=>{const l=Math.max(0,Math.ceil((S.run.end-Date.now())/1000));if(l===last)return;last=l;S.run.left=l;on(l);if(l<=3&&l>0)beep(660);if(!l){beep(990,.4);stop();end()}};S.T=setInterval(f,200);f()}
function bars(){const x=S.L[S.i];$('sg').innerHTML=S.L.map((q,i)=>`<i style="--p:${i<S.i?100:i===S.i?S.s/x.sets*100:0}%"></i>`).join('');const lab={warm:'Panaskan badan',cardio:'Cardio',cool:'Regangan'}[x.k];$('pp').innerHTML=lab||`Set <em>${S.s+1}/${x.sets}</em>`}
function step(){stop();$('rest').hidden=true;const x=S.L[S.i],d=E[x.id];show('s2',x.id);bars();
const head=`<div class="tg"><h2>${d[0]}</h2><span>${x.t}</span></div><p class="cue">${d[1][1]}</p>`;
if(x.secs){$('pn').innerHTML=head+`<div class="tm"><div class="ring" id="cr">${mmss(x.secs)}</div><div style="flex:1;display:grid;gap:9px"><button class="big" id="b1">${IC.play}Mula</button><button class="big dk" id="b2">Langkau</button></div></div>`;
let on=0,left=x.secs;$('b1').onclick=()=>{if(on){on=0;stop();left=S.run.left;$('b1').textContent='Sambung';if(P)P.playing=false}else{on=1;if(P)P.playing=true;$('b1').textContent='Jeda';count(left,l=>{$('cr').textContent=mmss(l);$('cr').style.setProperty('--p',l/x.secs*100+'%')},()=>fin1({secs:x.secs}))}};$('b2').onclick=()=>next(true)}
else if(x.k==='main'){const o=log[x.id],pr=S.done.filter(q=>q.id===x.id).pop();let kg=pr?pr.kg:o?o.kg:0,rp=x.reps;
$('pn').innerHTML=head+`${x.body?'':`<p class="cue" style="color:#ffc93c">${o?`Kali lepas: ${o.kg} kg × ${o.reps}`:'Kali pertama: pilih berat yang ringan dulu.'}</p>`}<div class="lg" ${x.body?'style="grid-template-columns:1fr"':''}>${x.body?'':'<div><button data-a="k-" aria-label="Kurang berat">−</button><span><b id="vk"></b><small>kg</small></span><button data-a="k+" aria-label="Tambah berat">+</button></div>'}<div><button data-a="r-" aria-label="Kurang ulangan">−</button><span><b id="vr"></b><small>ulangan</small></span><button data-a="r+" aria-label="Tambah ulangan">+</button></div></div><button class="big" id="b1">Siap set ${S.s+1}</button>`;
const up=()=>{if(!x.body)$('vk').textContent=kg||'–';$('vr').textContent=rp};up();
$('pn').querySelector('.lg').onclick=e=>{const a=e.target.dataset.a;if(!a)return;if(a[0]==='k')kg=Math.max(0,kg+(a[1]==='+'?2.5:-2.5));else rp=Math.max(1,rp+(a[1]==='+'?1:-1));up()};
$('b1').onclick=()=>{if(!x.body&&kg){log[x.id]={kg,reps:rp};put('log',log)}fin1({kg:x.body?0:kg,reps:rp})}}
else{$('pn').innerHTML=head+`<div class="two" style="margin-top:16px"><button class="big dk" id="b2">Langkau</button><button class="big" id="b1">Siap</button></div>`;$('b1').onclick=()=>fin1({});$('b2').onclick=()=>next(true)}}
function fin1(r){const x=S.L[S.i];S.done.push({id:x.id,k:x.k,...r});next()}
function next(skip){stop();const x=S.L[S.i];S.s++;if(skip&&x.k!=='main'||S.s>=x.sets){S.i++;S.s=0}if(S.i>=S.L.length)return finish();const y=S.L[S.i];if(x.rest&&!skip&&y.k!=='cool')rest(x.rest,y);else step()}
function rest(sec,y){let tot=sec;$('rest').hidden=false;show('s2',y.id);bars();
$('pn').innerHTML=`<p class="cue" style="color:#ffc93c;font-weight:700;margin:0">${S.s?'Set seterusnya':'Selepas ini'}</p><div class="tg"><h2>${nm(y.id)}</h2><span>${S.s?`Set ${S.s+1}/${y.sets}`:y.t}</span></div><p class="cue">${E[y.id][1][0]}</p><div class="two" style="margin-top:16px"><button class="big dk" id="b2">+20 saat</button><button class="big" id="b1">Langkau rehat</button></div>`;
const on=l=>{$('rr').textContent=l;$('rr').style.setProperty('--p',l/tot*100+'%')};count(sec,on,step);$('b1').onclick=step;$('b2').onclick=()=>{S.run.end+=20000;tot=Math.max(tot,S.run.left+20)}}
$('px').onclick=()=>$('ask').hidden=false;$('ac').onclick=()=>$('ask').hidden=true;$('aq').onclick=()=>{$('ask').hidden=true;stop();if(S.done.length)finish();else{$('play').hidden=true;S=null;home()}};
function finish(){stop();try{lock&&lock.release()}catch{}const m=S.done.filter(x=>x.k==='main'),kg=m.reduce((a,x)=>a+(x.kg||0)*(x.reps||0),0),all=S.i>=S.L.length,by={},ks=Object.keys(DAY);if(all){done[wk+day]=new Date().toISOString();put('done',done);HF.markDone(GYM_ID+'-w'+wk+day,{name:GYM_NAME+' · Hari '+day,mins:Math.max(1,Math.round((Date.now()-S.t0)/60000))});draw()}const nx=ks.find(d=>!done[wk+d]);m.forEach(x=>(by[x.id]=by[x.id]||[]).push(x));$('play').hidden=true;$('fin').hidden=false;$('fin').scrollTop=0;
$('fin').innerHTML=`<img alt="Bara, maskot HITFAT+" src="${GYM_DIR}bara.png"><p class="ok">${all?'Latihan siap!':'Set anda dicatat'}</p><h1>Hari ${day}, Minggu ${wk}</h1><div class="sts"><div><small>Masa</small><b>${Math.max(1,Math.round((Date.now()-S.t0)/60000))}</b><small>minit</small></div><div><small>Set siap</small><b>${m.length}</b><small>daripada ${S.L.filter(x=>x.k==='main').reduce((a,x)=>a+x.sets,0)}</small></div><div><small>Diangkat</small><b>${kg?kg.toLocaleString('en-MY'):'–'}</b><small>kg</small></div></div>${m.length?`<div class="bx"><b>Catatan anda</b><ul style="margin-top:8px">${Object.entries(by).map(([i,v])=>`<li>${nm(i)}<span>${v.map(q=>q.secs?q.secs+' s':(q.kg?q.kg+' kg × ':'')+q.reps).join(', ')}</span></li>`).join('')}</ul></div>`:''}<div class="bx"><b>Macam mana tadi?</b><div class="fl">${['Senang','Ngam','Susah'].map(t=>`<button aria-pressed="false">${t}</button>`).join('')}</div><p id="ad" hidden></p></div>${all?`<div class="bx"><b>${nx?`Seterusnya: Hari ${nx}`:`Minggu ${wk} siap!`}</b><p style="margin-top:4px">${nx?`${DAY[nx][0]}. Rehat sehari dulu, atau jalan santai.`:wk<8?`Sedia untuk minggu ${wk+1}. ${W[wk][2]}`:'Anda dah habiskan 8 minggu.'}</p></div>`:''}<button class="big" id="fd">Selesai</button>`;
$('fin').querySelector('.fl').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('fin').querySelectorAll('.fl button').forEach(q=>q.setAttribute('aria-pressed',q===b));$('ad').hidden=false;$('ad').textContent={Senang:'Sesi depan, naik satu tahap paling kecil untuk senaman yang cukup semua ulangan.',Ngam:'Kekal berat yang sama sesi depan.',Susah:'Turun satu tahap sesi depan dan kemaskan teknik dulu.'}[b.textContent]};
$('fd').onclick=()=>{if(all){if(nx)day=nx;else if(wk<8){wk++;day=ks.find(d=>!done[wk+d])||'A'}put('wk',wk);put('day',day)}$('fin').hidden=true;S=null;draw();home();$('app').scrollTop=0}}
draw();vw();$('s0').append(cv);at='s0';
/* 3D: enjin dan badan patung dimuat turun sekali sahaja, bila halaman ini dibuka */
(async()=>{try{const p=await gyEngine().then(m=>m.createPlayer(cv,m.byId(want||'leg-press'),{base:GYM_DIR,version:GYM_V,floor:0x77777d,look:{skin:0xdedbd5,shoe:0x1b1c1f,sole:0xf4f3ef,main:0xe30613,help:0xe58a86,shorts:0x202226,rough:.6}}));
if(dead){p.destroy();return}P=p;P.stage.w*=1.1;cur=want;root.querySelectorAll('.slot').forEach(s=>s.style.backgroundImage='');show(at,want)}catch(e){console.warn('gym 3D',e);if(!dead)toast('3D tak dapat dibuka. Gambar digunakan.')}})();
home();
return{close(){dead=true;stop();try{lock&&lock.release()}catch{}try{ac&&ac.close()}catch{}if(P)P.destroy();P=null},plan,get state(){return{wk,day,swap,off,done,S,P}}}
}
return{E,M,W,DAY,EQ,NEED,MU,planner,html,ui}})();
