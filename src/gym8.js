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
const css=`:host{position:fixed;inset:0;z-index:9990;display:block;background:#000;color-scheme:dark;--bg:#0d0d0f;--card:#1c1c1f;--s2:#2a2a2e;--txt:#fff;--dim:#b4b4ba;--red:#ff5a5f;--hot:#E30613;--yel:#FFC21A}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
#app,.lay{color:var(--txt);font:16px/1.45 Inter,system-ui,sans-serif;letter-spacing:0;text-align:left}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0}
button:focus-visible,summary:focus-visible{outline:3px solid var(--yel);outline-offset:2px}
h1,h2,h3,p,ul,ol{margin:0;padding:0}ol,ul{list-style:none}[hidden]{display:none!important}
#app{max-width:430px;margin:auto;background:var(--bg);height:100%;overflow-y:auto;overscroll-behavior:contain;position:relative;padding-bottom:calc(40px + env(safe-area-inset-bottom))}
.top{display:flex;justify-content:space-between;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 18px 12px;font-weight:800;font-size:19px;letter-spacing:-.03em}.top i{color:var(--red);font-style:normal}
.tag{font-size:13px;font-weight:600;letter-spacing:0;background:var(--s2);color:#fff;border-radius:99px;padding:5px 11px}
.hero{position:relative;height:min(58dvh,470px);margin:0 18px;border-radius:26px;overflow:hidden;border:1px solid #ffffff24}.hero .wall:before{top:9%;height:56%}#det .wall:before{top:10%;height:60%}.hero .wall:after{top:70%}.hero:after{content:"";position:absolute;inset:45% 0 0;background:linear-gradient(#0000,#000d 75%)}.hero .tg1{position:absolute;z-index:2;left:14px;top:14px;background:#000a;border-radius:8px;padding:5px 11px;font-size:14px;font-weight:600}
.slot canvas{width:100%;height:100%;display:block}
.hero .slot{position:absolute;inset:34px 0 96px;pointer-events:none}.slot{-webkit-mask:linear-gradient(#000 82%,#0000);mask:linear-gradient(#000 82%,#0000)}
.hero .ht{position:absolute;z-index:2;left:18px;right:18px;bottom:18px}.ht h1{font:900 34px/1.05 Archivo,Inter,sans-serif;letter-spacing:-.02em;text-transform:uppercase}.ht p{color:#dcdce0;margin-top:4px}
.pad{padding:0 18px}.big{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;border-radius:99px;background:var(--hot);color:#fff;font-weight:700;font-size:17px}.big:active{transform:scale(.98)}
.big svg{width:18px;height:18px}
.wk{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:10px}.wk button{height:44px;border-radius:12px;background:var(--s2);font-weight:600}.wk button[aria-pressed=true]{background:#fff;color:#000}
h2{font-size:22px;letter-spacing:-.03em;font-weight:800;margin-top:28px}.sub{color:var(--dim);font-size:15px;margin-top:2px}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}.chips span{font-size:14px;font-weight:600;padding:5px 11px;border-radius:8px;background:var(--s2)}
.row{display:grid;grid-template-columns:64px 1fr 22px;gap:13px;align-items:center;width:100%;text-align:left;background:var(--card);border-radius:16px;padding:9px 12px 9px 9px;margin-top:8px}
.row img{width:64px;height:64px;object-fit:contain;background:#ececf0;border-radius:11px;display:block}.row b{display:block;font-weight:650;line-height:1.25}.row small{color:var(--dim);font-size:14px}.row svg{width:16px;color:var(--red);justify-self:end}
.note{background:var(--card);border-radius:16px;padding:15px 16px;margin-top:10px;font-size:15px}.note li{padding:3px 0 3px 17px;position:relative}.note li:before{content:"";position:absolute;left:0;top:12px;width:7px;height:7px;border-radius:9px;background:var(--red)}
details{margin-top:18px;color:var(--dim);font-size:14px}summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}details pre{white-space:pre-wrap;font:13px/1.45 Inter,system-ui,sans-serif;margin:0}
#toast{border:1px solid #fff3;font:16px/1.45 Inter,system-ui,sans-serif;position:absolute;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);background:#000;color:#fff;border-radius:99px;padding:10px 18px;font-size:15px;font-weight:600;z-index:40;opacity:0;transition:opacity .2s;pointer-events:none;width:max-content;max-width:92vw;text-align:center}#toast.on{opacity:1}
.dy{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.dy button{background:var(--card);border-radius:16px;padding:12px;text-align:left;min-height:84px}.dy b{display:block;font-size:18px;letter-spacing:-.02em}.dy small{font-size:14px;color:var(--dim);display:block}.dy button[aria-pressed=true]{background:#fff;color:#000}.dy button[aria-pressed=true] small{color:#444}
.eq{background:var(--card);border-radius:16px;padding:6px 16px;color:var(--txt);font-size:16px}.eq summary span{flex:1}.eq summary b{display:block}.eq summary small{color:var(--dim);font-weight:400;font-size:14px}.eq summary::after{content:"+";font-size:26px;color:var(--red);font-weight:500}.eq[open] summary::after{content:"−"}.eq summary::-webkit-details-marker{display:none}.eq summary{min-height:56px}
.ec{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 14px}.ec button{min-height:44px;padding:0 14px;border-radius:99px;background:var(--s2);font-size:15px;font-weight:600;color:var(--dim);text-decoration:line-through}.ec button[aria-pressed=true]{background:#fff;color:#000;text-decoration:none}
/* butiran */
.lay{position:absolute;inset:0;margin:auto;max-width:430px;z-index:20}
#det{background:var(--bg);overflow-y:auto}#det .stage{height:min(46dvh,400px);position:relative;overflow:hidden}#det .slot{position:absolute;inset:0}
.x{position:absolute;left:14px;top:calc(14px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;background:#0009;color:#fff;display:grid;place-items:center;z-index:3}.x svg{width:20px}
.vw{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:6px;z-index:3}.vw button{min-height:40px;padding:0 13px;border-radius:99px;background:#000a;color:#fff;font-size:14px;font-weight:600}.vw button[aria-pressed=true]{background:#fff;color:#000}
#det .bd{padding:18px 18px 40px}#det h2{margin:0;font-size:27px;line-height:1.12}
.ms{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.ms button{min-height:40px;padding:0 14px;border-radius:99px;background:#e3061355;color:#fff;font-weight:600;font-size:14px}.ms button.h{background:var(--s2);color:#fff}.ms button[aria-pressed=true]{background:#fff;color:#000}
.st li{padding:9px 0 9px 36px;position:relative;border-top:1px solid #fff2}.st li:first-child{border:0}.st b{position:absolute;left:0;top:8px;width:25px;height:25px;border-radius:50%;background:var(--s2);display:grid;place-items:center;font-size:13px}
.no{color:#ff7a7e;font-weight:600;margin-top:8px}
/* pemain: dinding gelap, garis merah, jam besar (28 Dis 2026) */
#play{background:#141416;color:#fff;overflow:hidden;--num:Oswald,"HelveticaNeue-CondensedBold","Avenir Next Condensed","Arial Narrow",sans-serif;user-select:none;-webkit-user-select:none}
.wall{position:absolute;inset:0;background:linear-gradient(90deg,#0000 27.8%,#0006 28% 28.4%,#0000 28.6% 72.4%,#0006 72.6% 73%,#0000 73.2%),radial-gradient(ellipse 85% 48% at 50% 34%,#54555b,#2a2b2f 62%,#1d1e21)}
.wall:before{content:"";position:absolute;left:0;right:0;top:15%;height:37%;background:url(/img/brand/hfplus-mark.png) center/contain no-repeat;filter:brightness(.13) drop-shadow(0 0 1.5px #ff2a33) drop-shadow(0 0 16px #e30613)}
.wall:after{content:"";position:absolute;left:0;right:0;top:61%;bottom:0;background:linear-gradient(#e30613 0 7px,#5a0d10 8px,#232427 46px,#131315 60%)}
#play .slot{position:absolute;inset:calc(104px + env(safe-area-inset-top)) 0 calc(212px + env(safe-area-inset-bottom));background-position:center;-webkit-mask:linear-gradient(#000 88%,#0000);mask:linear-gradient(#000 88%,#0000);transition:opacity .3s}
.shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#000b,#0000 20% 66%,#0d0d0fe8 80%)}
#play.b .shade{background:linear-gradient(100deg,#0b0b0ddd 18%,#0b0b0d66 62%,#0b0b0d33),linear-gradient(#0000 62%,#0d0d0fe8 80%)}#play.b .slot{opacity:.62;left:18%}
.hd{position:absolute;z-index:3;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top)) 18px 0}
.hd .a{display:flex;justify-content:space-between;align-items:center;font:600 25px/1 var(--num);font-variant-numeric:tabular-nums}
.ci{width:46px;height:46px;border-radius:50%;background:#2a2a2dcc;border:1px solid #ffffff1f;display:grid;place-items:center;color:#fff}.ci svg{width:21px}
.sg{display:flex;gap:7px;margin-top:12px}.sg i{height:3px;border-radius:4px;background:#ffffff38;position:relative}.sg i:before{content:"";position:absolute;inset:0;width:var(--p,0%);background:#fff;border-radius:4px}.sg i.on:before{background:var(--hot)}.sg i.on:after{content:"";position:absolute;left:var(--p,0%);top:50%;width:11px;height:11px;border-radius:50%;background:#ff2a33;transform:translate(-50%,-50%)}
.bo{position:absolute;z-index:2;left:0;right:0;top:calc(100px + env(safe-area-inset-top));pointer-events:none}.bo .ci{pointer-events:auto;position:absolute;right:18px;top:0}
.bo h2{margin:0 78px 0 18px;font:900 27px/1.08 Archivo,Inter,sans-serif;letter-spacing:-.02em;text-transform:uppercase}
.bo .eqt{display:inline-block;margin:9px 0 10px 18px;background:#2a2a2dd9;border-radius:7px;padding:4px 9px;font-size:14px;font-weight:500}
.bo li{padding:9px 18px 10px;border-left:6px solid #0000;text-shadow:0 1px 6px #000a}.bo li b{display:block;font-weight:650;font-size:17px;line-height:1.3}.bo li b i{font-style:normal;color:#ff6468}.bo li small{font-size:14.5px;color:#d0d0d5}
.bo li.on{border-color:#ff2a33;background:linear-gradient(90deg,#e3061399,#e3061340 55%,#e3061300)}.bo li.on b i{color:#fff}
.bo .sn{color:#ff6468;font-weight:650;font-size:17px;margin:0 18px 3px}.bo .prp{font-size:26px;text-transform:none}
.nx{display:flex;gap:12px;align-items:center;margin:0 18px;background:#1c1c1ee0;border:1px solid #ffffff38;border-radius:14px;padding:8px}.nx img{width:52px;height:52px;object-fit:contain;background:#e9e9ec;border-radius:9px}.nx b{display:block;font-weight:650}.nx small{color:#ff7a7e;font-size:14px;font-weight:600}
.cue2{position:absolute;z-index:2;right:92px;left:18px;bottom:calc(232px + env(safe-area-inset-bottom));display:flex;justify-content:flex-end;pointer-events:none;opacity:0;transition:opacity .3s}.cue2.on{opacity:1}.cue2 span{background:#fff;color:#000;border-radius:16px 16px 4px 16px;padding:9px 13px;font-size:15px;line-height:1.3;font-weight:500;max-width:240px}
.co{position:absolute;z-index:3;right:18px;bottom:calc(224px + env(safe-area-inset-bottom));width:66px;height:66px;display:grid;place-items:center}.co:before{content:"";position:absolute;inset:0;background:var(--hot);clip-path:polygon(50% 0,60% 7%,72% 4%,78% 14%,90% 16%,91% 28%,100% 36%,95% 48%,100% 60%,91% 68%,91% 81%,79% 84%,73% 95%,61% 92%,50% 100%,39% 92%,27% 95%,21% 84%,9% 81%,9% 68%,0 60%,5% 48%,0 36%,9% 28%,10% 16%,22% 14%,28% 4%,40% 7%);animation:sp 14s linear infinite}.co img{position:relative;width:56px;height:56px;border-radius:50%;background:#7a0a0a;object-fit:cover}
@keyframes sp{to{transform:rotate(1turn)}}
#play.b .co{bottom:calc(112px + env(safe-area-inset-bottom))}#play.b .cue2{display:none}
.ft{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:0 18px calc(16px + env(safe-area-inset-bottom))}
.clk{font:700 72px/1 var(--num);letter-spacing:-.01em;font-variant-numeric:tabular-nums}.ck{display:flex;align-items:flex-end;gap:14px;height:92px;padding-bottom:12px}
.gh{min-height:44px;border-radius:99px;background:#2a2a2dcc;border:1px solid #ffffff1f;padding:0 16px;font-weight:600;font-size:15px}.ck .gh{margin-bottom:6px}
.gg{display:grid;grid-template-columns:78px 1fr 78px;align-items:end;height:128px;padding-bottom:8px}.gg .g{position:relative;width:174px;height:104px;margin:auto auto 0}.gg svg.t{width:174px;display:block}.gg .g b{position:absolute;left:0;right:0;bottom:0;text-align:center;font:700 46px/1 var(--num);font-variant-numeric:tabular-nums}
.gg .hint{position:absolute;left:-10px;right:-10px;bottom:50px;text-align:center;font-size:13px;font-weight:600;color:#fff}
.wh{text-align:center}.wh div{height:102px;overflow-y:scroll;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;-webkit-mask:linear-gradient(#0002,#000 34% 66%,#0002);mask:linear-gradient(#0002,#000 34% 66%,#0002);padding:34px 0;border-radius:12px}.wh div::-webkit-scrollbar{display:none}.wh div:focus-visible{outline:3px solid var(--yel)}.wh i{display:block;height:34px;scroll-snap-align:center;font:600 28px/34px var(--num)}.wh small{font-size:14px;color:#d0d0d5;display:block;margin-top:-2px}
.jb{display:flex;align-items:center;gap:12px;width:100%;height:66px;border-radius:24px;background:#1f1f22e6;border:1px solid #ffffff26;padding:0 8px 0 18px}.jb>button{min-height:64px}.jb .nm{flex:1;display:flex;justify-content:space-between;gap:10px;align-items:center;text-align:left;padding-right:12px}.jb .nm b{font-weight:650;line-height:1.2}.jb .nm span{color:#ff7a7e;font-weight:500;white-space:nowrap}
.tk{width:44px;margin-left:-8px;display:grid;place-items:center;flex:none}.tk:before{content:"✓";width:34px;height:34px;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;font-size:17px;font-weight:700}.tk.on:before{background:var(--hot);border-color:var(--hot)}
#pz{position:absolute;inset:0;z-index:5;background:#0b0b0dc9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;touch-action:none}#pz h2{margin:0;font:900 31px/1 Archivo,Inter,sans-serif}#pz .r{display:grid;grid-template-columns:1fr 92px 1fr;align-items:center;width:100%;padding:0 18px}#pz .r button{font-weight:700;min-height:64px;text-align:left}#pz .r button small{display:block;color:#ff7a7e;font-weight:500;font-size:14px}#pz .r button:last-child{text-align:right}#pz .pl{width:92px;height:92px;border-radius:50%;background:#2e2e31;display:grid;place-items:center}#pz .pl svg{width:40px}#pz .r2{display:flex;gap:10px;margin-top:26px}
/* journal */
#jn,#sh{position:absolute;inset:0;z-index:7;color:#fff}
#jn{background:#111113;border-radius:26px 26px 0 0;top:calc(46px + env(safe-area-inset-top));display:flex;flex-direction:column;border-top:1px solid #ffffff24;user-select:text;-webkit-user-select:text}#jn>header{display:flex;justify-content:space-between;align-items:center;padding:8px 8px 8px 20px;font-weight:700;font-size:18px}#jn>header small{color:#ff7a7e;font-weight:500;font-size:15px}
#jl{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:0 14px 20px}#jl h3{display:flex;justify-content:space-between;align-items:center;font:900 20px/1.1 Archivo,Inter,sans-serif;border-bottom:1px solid #ffffff26;margin:20px 4px 12px;min-height:48px}#jl h3 .ci{border:0;background:none}
.jc{background:#1c1c1f;border-radius:18px;padding:12px;margin-bottom:10px}.jc .h:not(.jr){display:flex;gap:12px;align-items:center}.jc img{width:58px;height:58px;border-radius:11px;background:#e9e9ec;object-fit:contain}.jc b{font-weight:650}.jc .h small{display:block;color:#b9b9bf;font-size:14px}
.jc .cs{display:flex;gap:7px;margin:11px 0 4px;flex-wrap:wrap}.jc .cs button{min-height:40px;border-radius:99px;background:#303034;padding:0 14px;font-size:14px;font-weight:600}
.jr{display:grid;grid-template-columns:46px 1fr 1fr 1fr;gap:7px;align-items:center;padding:4px 6px;margin:0 -6px;border-left:4px solid #0000}.jr.h{font-size:13px;color:#b9b9bf;text-align:center;padding-bottom:0}.jr.on{background:#e306132e;border-color:#ff2a33}.jr .n{width:44px;height:44px;display:grid;place-items:center}.jr .n:before{content:attr(data-n);width:30px;height:30px;border-radius:50%;border:1.5px solid #fff;display:grid;place-items:center;font-size:14px;font-weight:600}.jr .n.on:before{content:"✓";background:var(--hot);border-color:var(--hot)}
.jr input,.jr select{width:100%;height:44px;border-radius:11px;border:1px solid #ffffff33;background:#141416;color:#fff;text-align:center;text-align-last:center;font:600 16px Inter,system-ui,sans-serif;-webkit-appearance:none;appearance:none;padding:0}.jr input::placeholder{color:#8e8e94}.jr input:focus,.jr select:focus{outline:2px solid #ff2a33}
#jn>footer{display:flex;justify-content:space-between;align-items:center;padding:10px 18px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #ffffff1c}#jn>footer .ci{background:var(--hot);border:0}#jn>footer small{display:block;color:#b9b9bf;font-size:14px}
#sh{background:#000a;display:flex;align-items:flex-end}#sh>div{background:#1c1c1e;border-radius:26px 26px 0 0;width:100%;max-height:82%;overflow-y:auto;padding:22px 18px calc(22px + env(safe-area-inset-bottom))}#sh h2{margin:0 0 12px}#sh p{color:#c4c4ca;margin:0 0 16px}#sh .li{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:54px;border-top:1px solid #ffffff1c;font-weight:600;text-align:left;color:#fff;text-decoration:none;gap:12px}#sh .li span{color:#b9b9bf;font-weight:400;font-size:15px}#sh textarea{width:100%;height:130px;border-radius:16px;border:1px solid #ffffff33;background:#111113;color:#fff;font:16px/1.45 Inter,system-ui,sans-serif;padding:13px;margin-bottom:12px;resize:none}
.two{display:grid;grid-template-columns:1fr 1.25fr;gap:9px}.dk{background:#2c2c2e}
#mz{position:absolute;inset:0;z-index:8;background:linear-gradient(160deg,#2b2c30,#0b0b0d 55%);padding:calc(18px + env(safe-area-inset-top)) 18px calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column}#mz h2{margin:26px 0 18px;font-size:26px;line-height:1.15}#mz a{display:flex;justify-content:space-between;align-items:center;min-height:68px;border:1px solid #ffffff33;border-radius:16px;padding:0 18px;margin-bottom:12px;color:#fff;text-decoration:none;font-weight:750;font-size:20px}#mz a span{color:#b9b9bf}#mz .big{margin-top:auto}
@media(prefers-reduced-motion:reduce){.co:before{animation:none}}
@media(max-height:700px){.bo li{padding-top:6px;padding-bottom:6px}#play .slot{top:calc(92px + env(safe-area-inset-top))}}
#fin{background:radial-gradient(circle at 50% 0,#4a0a0a,#000 52%);color:#fff;overflow-y:auto;padding:calc(38px + env(safe-area-inset-top)) 18px 30px;text-align:center}#fin img{height:120px}#fin .ok{color:#ff6b6f;font-weight:700;margin-top:10px}#fin h1{font-size:32px;letter-spacing:-.03em;margin:2px 0 18px}
.sts{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.sts div,.bx{background:#1c1c1e;border-radius:16px;padding:13px;text-align:left}.sts b{display:block;font-size:27px;line-height:1.2;font-variant-numeric:tabular-nums}.sts small{color:#b9b9bf;font-size:14px}.bx{margin-top:9px}.bx .fl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.fl button{min-height:44px;border-radius:99px;background:#2c2c2e;font-weight:600;font-size:15px}.fl button[aria-pressed=true]{background:#fff;color:#000}.bx p{margin-top:11px;color:#dcdce0}.bx li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #fff2}.bx li span{color:#b9b9bf;text-align:right}
#fin .big{margin-top:16px}
.top .bk{width:44px;height:44px;border-radius:50%;background:var(--s2);display:grid;place-items:center;margin-left:-4px}.top .bk svg{width:20px}
.slot{background:center 60%/auto 62% no-repeat}`;
const html=()=>`<style>${css}</style><div id="app"><header class="top"><button class="bk" id="cl" aria-label="Tutup"></button><span class="tag">Ujian</span></header>
<section class="hero"><div class="wall"></div><span class="tg1" id="hd1"></span><div class="slot" id="s0"></div><div class="ht"><p>${GYM_NAME}</p><h1 id="hh"></h1><p id="hs"></p></div></section>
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
<section class="lay" id="det" hidden role="dialog" aria-label="Butiran senaman"><div class="stage"><div class="wall"></div><button class="x" id="dx" aria-label="Tutup"></button><div class="slot" id="s1"></div><div class="vw"></div></div><div class="bd" id="db"></div></section>
<section class="lay" id="play" hidden role="dialog" aria-label="Latihan"><div class="wall"></div><div class="slot" id="s2"></div><div class="shade"></div>
<div class="hd"><div class="a"><span id="el"></span><button class="ci" id="mo" aria-label="Menu latihan"></button></div><div class="sg" id="sg"></div></div>
<div class="bo" id="bo"></div><div class="cue2" id="cu"><span></span></div><button class="co" id="co" aria-label="Tip daripada Coach Seth"><img alt="Coach Seth" src="${GYM_DIR}seth.webp"></button>
<div class="ft"><div id="ct"></div><div class="jb" id="jb"></div></div>
<div id="pz" hidden></div><div id="jn" hidden role="dialog" aria-label="Journal"><header><span>Journal</span><button class="ci" id="jx" aria-label="Tutup journal"></button></header><div id="jl"></div><footer><span><b id="jp"></b><small id="jq"></small></span><button class="ci" id="jy" aria-label="Balik ke latihan"></button></footer></div>
<div id="mz" hidden></div><div id="sh" hidden></div></section>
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
$('hs').textContent=`Minggu ${wk} · ${m.length} senaman · ± ${mins()} minit`;$('wf').textContent=w[2];$('hh').textContent='Hari '+day;$('hd1').textContent=DAY[day][0];
$('dy').innerHTML=Object.keys(DAY).map(d=>`<button data-d="${d}" aria-pressed="${d===day}"><small>${DAY[d][0]}</small><b>Hari ${d}</b><small>${done[wk+d]?'✓ Siap':(wk<5?5:6)+' senaman'}</small></button>`).join('');
$('wk').innerHTML=W.map((_,i)=>`<button data-w="${i+1}" aria-pressed="${wk===i+1}" aria-label="Minggu ${i+1}">${i+1}</button>`).join('');
$('ch').innerHTML=`<span>${w[0]} set × ${w[1]}</span><span>Rehat 75 saat</span><span>${m.length} senaman</span>`;
const no=Object.keys(EQ).filter(k=>off[k]);$('en').textContent=no.length?no.length+' alat tiada':'Semua ada';$('eq').innerHTML=Object.keys(EQ).map(k=>`<button data-k="${k}" aria-pressed="${!off[k]}">${off[k]?'':'✓ '}${EQ[k]}</button>`).join('');
['warm','main','cardio','cool'].forEach((k,i)=>$('l'+i).innerHTML=L.filter(x=>x.k===k).map(row).join(''));}
$('go').innerHTML=IC.play+'Mula latihan';$('dx').innerHTML=IC.x;$('cl').innerHTML=sv('M15 5l-7 7 7 7');$('cl').onclick=()=>gyClose();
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
$('db').innerHTML=`<h2>${d[0]}</h2><div class="ms">${[...x.main.map(m=>[m,'']),...(x.help||[]).map(m=>[m,'h'])].map(([m,c])=>`<button class="${c}" data-m="${m}" aria-pressed="false">${M[m]||m}</button>`).join('')}</div><p class="sub" style="margin-top:8px">Merah otot utama, merah pudar otot bantu. Tekan untuk tengok.</p><ol class="st" style="margin-top:14px">${d[1].map((s,i)=>`<li><b>${i+1}</b>${s}</li>`).join('')}</ol><p class="no">Elak ${d[2]}</p>${alt?`<div class="note" style="margin:18px 0 0"><b>${gone?nm(base)+' tiada di gym anda':id!==base?'Anda guna senaman ganti':'Mesin penuh atau tiada?'}</b><button class="row" id="sw" style="padding:0;margin-top:10px"><img alt="" src="${th(alt)}"><span><b>${alt===base?'Balik ke ':'Tukar ke '}${nm(alt)}</b><small>Untuk Hari ${day} anda</small></span>${IC.play}</button></div>`:''}`;
$('db').querySelector('.ms').onclick=e=>{const b=e.target.closest('button');if(!b||!P)return;const was=b.getAttribute('aria-pressed')==='true';$('db').querySelectorAll('.ms button').forEach(q=>q.setAttribute('aria-pressed',false));b.setAttribute('aria-pressed',!was);P.focus(was?undefined:b.dataset.m)};
if(alt)$('sw').onclick=()=>{if(alt===base)delete swap[base];else swap[base]=alt;put('swap',swap);draw();toast('Ditukar ke '+nm(alt));detail(alt,base)};}
$('dx').onclick=()=>{$('det').hidden=true;home()};
/* bunyi */
const beep=(f,d=.13)=>{if(mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)};
/* latihan: papan blok dengan jam besar, kemudian set dengan jam separuh bulatan, dan Journal */
const wake=async()=>{try{lock=await navigator.wakeLock.request('screen');if(dead)lock.release()}catch{}};
const PC=$('play'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MN=['First Lift 💪','Build It 🧱','Keep Moving ⚡','Dig Deep 🎯','Hold On 🔒','Last Push 🔥'],BN={warm:'Wake Up 🔥',cardio:'Steady Pace 🏃',cool:'Cool Down 🧘'};
const per=x=>/sisi|kaki/.test(x.t)?2:1,sec=x=>x.secs||(x.k==='main'?Math.ceil(x.reps*per(x)*3.4/5)*5:30),kk=(i,s)=>i+'.'+s,cur1=()=>S.L[S.i];
function blocks(L){const B=[];L.forEach((x,i)=>{const b=B[B.length-1];if(x.k!=='main'&&b&&b.k===x.k)b.m.push(i);else B.push({k:x.k,m:[i],n:x.k==='main'?MN[B.filter(q=>q.k==='main').length%MN.length]:BN[x.k]})});return B}
const blk=(i=S.i)=>S.B.find(b=>b.m.includes(i)),total=()=>S.L.reduce((a,x)=>a+x.sets,0),logged=()=>Object.values(S.sets).filter(q=>q.done).length,pct=()=>Math.round(logged()/total()*100);
const elap=()=>Math.max(0,Math.floor(((S.p0||Date.now())-S.t0-S.off)/1000));
function begin(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}wake();const L=plan();S={L,B:blocks(L),i:0,s:0,t0:Date.now(),off:0,sets:{},tm:null,p0:0};PC.hidden=false;$('pz').hidden=$('jn').hidden=$('sh').hidden=true;S.T=setInterval(beat,200);if(get('mz')){$('mz').hidden=true;board()}else music(board)}
$('go').onclick=begin;
const stop=()=>{if(S){clearInterval(S.T);S.tm=null}};
/* satu degup untuk semua: dikira dari jam sebenar, jadi tetap tepat bila phone terkunci */
function beat(){if(!S||S.p0)return;$('el').textContent=mmss(elap())+' • '+pct()+'%';const t=S.tm;if(!t)return;const l=Math.max(0,Math.ceil((t.end-Date.now())/1000));if(l===t.l)return;t.l=l;t.on(l);if(l<=3&&l>0)beep(660);if(!l){beep(990,.4);S.tm=null;t.fin()}}
function run(n,on,fin){S.tm={end:Date.now()+n*1000,tot:n,on,fin,l:-1};beat()}
function pause(on){if(!S||!!S.p0===on)return;const t=S.tm;if(on){S.p0=Date.now();if(t)t.left=t.end-S.p0;if(P)P.playing=false;$('pz').hidden=false}else{if(t)t.end=Date.now()+t.left;S.off+=Date.now()-S.p0;S.p0=0;if(P)P.playing=true;$('pz').hidden=true;beat()}}
function bars(){const b=blk();$('sg').innerHTML=S.B.map(q=>{const n=q.m.reduce((a,i)=>a+S.L[i].sets,0),d=q===b?q.m.filter(i=>i<S.i).reduce((a,i)=>a+S.L[i].sets,0)+S.s:q.m[0]<S.i?n:0;return`<i class="${q===b?'on':''}" style="flex:${n};--p:${d/n*100}%"></i>`}).join('')}
const jbar=()=>{$('jb').innerHTML=`<button class="nm" data-j="1"><b>Journal</b><span>Catat hasil ︿</span></button>`};
function phase(p){S.ph=p;PC.classList.toggle('b',p!=='work');$('cu').classList.remove('on');bars();if(!$('jn').hidden)journal()}
const need=x=>(NEED[x.id]||'').split(' ').filter(Boolean).map(k=>EQ[k]).join(' + ')||'Berat badan';
/* papan: senarai gerakan blok ini; masa rehat, baris Rest yang menyala */
function board(rst,n){const b=blk(),x=cur1(),first=S.i===0&&S.s===0,o=log[x.id];let h=0;n=n||(first?20:x.k==='main'?(rst||75):12);
const li=b.m.map(i=>{const y=S.L[i];return`<li data-i="${i}"><b><i>${y.sets}x</i> ${nm(y.id)}</b><small>${y.t}${y.k==='main'&&!y.body&&!y.secs?' · '+(o?`kali lepas ${o.kg} kg`:'mula ringan'):''}</small></li>`});
if(x.k==='main')li.push(`<li data-r="1"><b><i>${x.sets-1}x</i> Rest</b><small>${x.rest} saat</small></li>`);
$('bo').innerHTML=`<h2>${b.n}</h2><button class="ci" id="sk" aria-label="Langkau ke set"></button><span class="eqt">${need(x)}</span><ul>${li.join('')}</ul>`;$('sk').innerHTML=sv('M6 6l8 6-8 6zM18 6v12',1);$('sk').onclick=prep;
$('ct').innerHTML=`<div class="ck"><span class="clk" id="ck"></span><button class="gh" id="pl">+20 saat</button></div>`;$('pl').onclick=()=>{if(S.tm){S.tm.end+=20000;S.tm.l=-1;beat()}};jbar();phase('board');
const lis=[...$('bo').querySelectorAll('li')],lit=q=>{lis.forEach(e=>e.classList.toggle('on',e===q));if(q.dataset.i)show('s2',S.L[+q.dataset.i].id)};
show('s2',x.id);const isR=rst&&S.s>0;lit(isR?lis[lis.length-1]:lis[b.m.indexOf(S.i)]);const T0=n;
run(n,l=>{$('ck').textContent=mmss(l);if(!isR&&b.m.length>1){const j=l<5?b.m.indexOf(S.i):Math.floor((T0-l)/4)%b.m.length;if(j!==h&&lis[j]){h=j;lit(lis[j])}}},prep)}
function prep(){if(!S)return;const x=cur1();show('s2',x.id);
$('bo').innerHTML=`<p class="sn">Set ${S.s+1} of ${x.sets}</p><h2 class="prp">${nm(x.id)}</h2>`;$('ct').innerHTML=`<div class="ck" style="justify-content:center"><button class="gh" id="pl">+ Tambah masa sedia</button></div>`;$('pl').onclick=()=>{if(S.tm){S.tm.end+=15000;S.tm.l=-1;toast('Tambah 15 saat')}};
bar();phase('prep');run(4,()=>{},work)}
function bar(){const x=cur1(),q=S.sets[kk(S.i,S.s)];$('jb').innerHTML=`<button class="tk ${q&&q.done?'on':''}" id="tk" aria-label="Siap set ${S.s+1}"></button><button class="nm" data-j="1"><b>${nm(x.id)}</b><span>${S.s+1} of ${x.sets}</span></button>`;$('tk').onclick=()=>complete()}
$('jb').onclick=e=>{if(e.target.closest('[data-j]'))openJ()};
/* roda nombor: leret atas atau bawah */
function wheel(el,v,val,lab,on){el.innerHTML=v.map(q=>`<i>${q||'–'}</i>`).join('');el.tabIndex=0;el.setAttribute('role','spinbutton');el.setAttribute('aria-label',lab);const set=i=>{el.setAttribute('aria-valuenow',v[i]);on(v[i])};let t,i=Math.max(0,v.indexOf(val));el.scrollTop=i*34;el.setAttribute('aria-valuenow',v[i]);
el.onscroll=()=>{clearTimeout(t);t=setTimeout(()=>{const j=Math.min(v.length-1,Math.round(el.scrollTop/34));if(j!==i){i=j;set(i)}},60)};el.onkeydown=e=>{const d={ArrowUp:-1,ArrowDown:1}[e.key];if(d){e.preventDefault();i=Math.max(0,Math.min(v.length-1,i+d));el.scrollTop=i*34;set(i)}}}
const KG=[...Array(41)].map((_,i)=>i*2.5).concat([...Array(40)].map((_,i)=>105+i*5)),RP=[...Array(41)].map((_,i)=>i);
const near=(v,q)=>v.reduce((a,b)=>Math.abs(b-q)<Math.abs(a-q)?b:a);
function start(i,s){const x=S.L[i],k=kk(i,s),pr=S.sets[k]||{},b4=S.sets[kk(i,s-1)],o=log[x.id];return S.sets[k]={kg:x.body||x.secs||x.k!=='main'?0:b4&&b4.kg||(o?o.kg:0),reps:x.k==='main'&&!x.secs?x.reps:0,...pr}}
const tick=[...Array(31)].map((_,i)=>{const a=Math.PI*(1-i/30),c=Math.cos(a),s=Math.sin(a);return`<line x1="${(87+68*c).toFixed(1)}" y1="${(90-68*s).toFixed(1)}" x2="${(87+82*c).toFixed(1)}" y2="${(90-82*s).toFixed(1)}"/>`}).join('');
function work(){const x=cur1(),n=sec(x),q=start(S.i,S.s),reps=x.k==='main'&&!x.secs,nxt=peek();show('s2',x.id);$('bo').innerHTML='';
$('ct').innerHTML=`<div class="gg"><div class="wh">${reps?'<div id="wr"></div><small>reps ↕</small>':''}</div><div class="g"><svg class="t" viewBox="0 0 174 94" stroke="#ffffff40" stroke-width="4.6" aria-hidden="true">${tick}</svg><b id="ck"></b></div><div class="wh">${reps&&!x.body?'<div id="wg"></div><small>kg ↕</small>':''}</div></div>`;
if(reps){wheel($('wr'),RP,q.reps,'Ulangan',v=>q.reps=v);if(!x.body)wheel($('wg'),KG,near(KG,q.kg),'Berat, kg',v=>q.kg=v)}
bar();phase('work');cue(0);const ln=[...$('ct').querySelectorAll('line')];
run(n,l=>{$('ck').textContent=mmss(l);const f=Math.round((n-l)/n*31);ln.forEach((e,i)=>e.setAttribute('stroke',i<f?'#ff2a33':'#ffffff40'));if(l<=10&&n>10&&nxt&&!$('bo').innerHTML)$('bo').innerHTML=`<div class="nx"><img alt="" src="${th(nxt.x.id)}"><span><small>Seterusnya · Set ${nxt.s+1} of ${nxt.x.sets}</small><b>${nm(nxt.x.id)}</b></span></div>`},
()=>{if(x.secs||x.k!=='main')complete();else say('Masa cukup. Tekan ✓ bila siap set ini.',9e3)})}
const peek=()=>{const x=cur1();return S.s+1<x.sets?{x,s:S.s+1}:S.L[S.i+1]?{x:S.L[S.i+1],s:0}:null};
let cT,cN=0;function say(t,ms=5e3){$('cu').firstChild.textContent=t;$('cu').classList.add('on');clearTimeout(cT);cT=setTimeout(()=>$('cu').classList.remove('on'),ms)}
function cue(n){const d=E[cur1().id],a=[...d[1].slice(1),'Elak '+d[2],d[1][0]];cN=n%a.length;say(a[cN])}
$('co').onclick=()=>{if(S.ph==='work')cue(cN+1);else toast(E[cur1().id][1][0])};
function complete(){const x=cur1(),q=start(S.i,S.s);q.done=1;if(x.secs)q.secs=S.ph==='work'&&S.tm?Math.max(1,x.secs-S.tm.l):x.secs;if(q.kg){log[x.id]={kg:q.kg,reps:q.reps};put('log',log)}beep(880,.2);next(1)}
function next(d){S.tm=null;const x=cur1(),b=blk();if(S.s+1<x.sets){S.s++;return d?board(x.rest):prep()}if(S.i+1>=S.L.length)return finish(1);S.i++;S.s=0;if(blk()!==b)board(d&&x.rest);else prep()}
function prev(){S.tm=null;if(S.s>0)S.s--;else if(S.i>0){S.i--;S.s=S.L[S.i].sets-1}prep()}
function jump(i){S.tm=null;S.i=i;S.s=0;board()}
/* tekan skrin: jeda. Dalam jeda, leret kiri atau kanan; tekan dua kali untuk ulang set */
let dn;$('s2').addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY,Date.now()]);$('s2').addEventListener('pointerup',e=>{if(dn&&Date.now()-dn[2]<350&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<9){pause(true);S.pt=Date.now()}dn=null});
$('pz').innerHTML=`<h2>Paused</h2><div class="r"><button data-z="p">PREVIOUS<small>Leret ›››</small></button><button class="pl" data-z="g" aria-label="Sambung">${IC.play}</button><button data-z="n">NEXT<small>‹‹‹ Leret</small></button></div><div class="r2"><button class="gh" data-z="r">↺ Ulang set</button><button class="gh" data-z="e">Tamatkan</button></div>`;
const act=z=>{if(z==='e')return ask();pause(false);if(z==='p')prev();if(z==='n')next();if(z==='r')(S.ph==='work'?work:prep)()};
let zd;$('pz').addEventListener('pointerdown',e=>zd=[e.clientX,e.clientY]);$('pz').addEventListener('pointerup',e=>{const d=zd?e.clientX-zd[0]:0;zd=null;if(Math.abs(d)>50){S.sw=Date.now();act(d>0?'p':'n')}else if(S.pt&&Date.now()-S.pt<380&&!e.target.closest('button'))act('r')});
$('pz').onclick=e=>{const b=e.target.closest('button');if(b&&Date.now()-(S.sw||0)>300)act(b.dataset.z)};
/* helaian kecil: menu, rekod, nota, tamat */
const sheet=(h,f)=>{$('sh').innerHTML='<div>'+h+'</div>';$('sh').hidden=false;$('sh').onclick=e=>{if(e.target===$('sh')){$('sh').hidden=true;return}const b=e.target.closest('[data-c]');if(b)f(b.dataset.c,b)}},shut=()=>$('sh').hidden=true;
const ask=()=>sheet(`<h2>Tamat awal?</h2><p>Set yang dah siap tetap dicatat, tapi hari ini belum ditanda siap.</p><div class="two"><button class="big dk" data-c="q">Tamatkan</button><button class="big" data-c="c">Sambung</button></div>`,c=>{shut();if(c==='q')finish();else pause(false)});
$('mo').innerHTML=sv('M5 12h.01M12 12h.01M19 12h.01').replace('stroke-width="2"','stroke-width="3.4"');$('jx').innerHTML=$('jy').innerHTML=IC.x;
$('mo').onclick=()=>sheet(`<h2>Latihan</h2>${[['v','Pusing patung','depan, sisi, belakang'],['l','Gerakan perlahan',P&&P.speed!==1?'hidup':'mati'],['m','Bunyi pemasa',mute?'mati':'hidup'],['u','Lagu','Spotify dan lain-lain'],['p','Jeda',''],['q','Tamatkan latihan','']].map(a=>`<button class="li" data-c="${a[0]}">${a[1]}<span>${a[2]}</span></button>`).join('')}`,c=>{shut();
if(c==='v'&&P){S.vw=((S.vw||0)+1)%3;P.look([12,90,165][S.vw])}if(c==='l'&&P)P.speed=P.speed===1?.45:1;if(c==='m'){mute=!mute;put('mute',mute);toast(mute?'Bunyi mati':'Bunyi hidup')}if(c==='p')pause(true);if(c==='q')ask();if(c==='u'){pause(true);music(()=>pause(false))}});
function music(go){$('mz').hidden=false;$('mz').innerHTML=`<h2>Pilih lagu dulu, baru panas.</h2>${[['Spotify','https://open.spotify.com/'],['Apple Music','https://music.apple.com/'],['YouTube Music','https://music.youtube.com/']].map(a=>`<a href="${a[1]}" target="_blank" rel="noopener">${a[0]}<span>↗</span></a>`).join('')}<button class="big">Mula tanpa lagu</button>`;const b=$('mz').querySelector('.big');$('mz').querySelectorAll('a').forEach(a=>a.onclick=()=>{b.textContent='Lagu dah jalan, mula'});b.onclick=()=>{put('mz',1);$('mz').hidden=true;S.t0+=S.ph?0:Date.now()-S.t0;go()}}
/* journal */
const openJ=()=>{$('jn').hidden=false;journal(1);const c=$('jl').querySelector('.jr.on');if(c)c.scrollIntoView({block:'center'})};$('jx').onclick=$('jy').onclick=()=>$('jn').hidden=true;
const altOf=(b,id)=>{const L=S.L.filter(q=>q.k==='main');return id!==b&&ok(b)?b:chain(b).find(i=>i!==id&&i!==b&&ok(i)&&!L.some(q=>q.id===i||q.base===i))};
const hist=id=>(get('hist')||{})[id]||[],best=id=>Math.max(0,(log[id]||{}).kg||0,...hist(id).flatMap(h=>h[1].map(r=>r[0]||0)));
function journal(f){const a=root.activeElement;if(!f&&a&&$('jl').contains(a)&&/INPUT|SELECT/.test(a.tagName))return;const nt=get('note')||{};
$('jl').innerHTML=S.B.map(b=>`<h3>${b.n}<button class="ci" data-g="${b.m[0]}" aria-label="Pergi ke ${b.n}">${sv('M6 6l8 6-8 6zM18 6v12',1)}</button></h3>`+b.m.map(i=>{const x=S.L[i],main=x.k==='main',rp=main&&!x.secs,mx=best(x.id),al=main&&!S.L[i].lk&&altOf(x.base,x.id),any=[...Array(x.sets)].some((_,s)=>(S.sets[kk(i,s)]||{}).done);
return`<div class="jc"><div class="h"><img alt="" src="${th(x.id)}"><span><b>${nm(x.id)}</b><small>${mx?'Paling berat: '+mx+' kg':x.t}</small>${nt[x.id]?`<small>📝 ${esc(nt[x.id])}</small>`:''}</span></div>${main?`<div class="cs">${al&&!any?`<button data-w="${i}">⇄ Swap</button>`:''}<button data-h="${x.id}">History</button><button data-n="${x.id}">Nota</button></div>`:''}
<div class="jr h"><span>Log</span>${rp?`<span>Usaha</span><span>Reps</span><span>${x.body?'':'Kg'}</span>`:`<span>Masa</span><span></span><span></span>`}</div>${[...Array(x.sets)].map((_,s)=>{const k=kk(i,s),q=S.sets[k]||{},c=i===S.i&&s===S.s;return`<div class="jr ${c?'on':''}" data-k="${k}"><button class="n ${q.done?'on':''}" data-n="${s+1}" data-t="${k}" aria-label="Set ${s+1}" aria-pressed="${!!q.done}"></button>${rp?`<select data-f="eff" aria-label="Usaha">${['',60,70,80,90,100].map(e=>`<option value="${e}" ${+q.eff===e?'selected':''}>${e?e+'%':'–'}</option>`).join('')}</select><input data-f="reps" inputmode="numeric" aria-label="Ulangan" placeholder="${x.reps}" value="${q.done||q.er?q.reps:''}">${x.body?'<span></span>':`<input data-f="kg" inputmode="decimal" aria-label="Kg" placeholder="${(log[x.id]||{}).kg||'–'}" value="${q.kg&&(q.done||q.ek)?q.kg:''}">`}`:`<input disabled value="${mmss(q.secs||sec(x))}" aria-label="Masa"><span></span><span></span>`}</div>`}).join('')}</div>`}).join('')).join('');foot()}
const kgs=()=>Object.values(S.sets).filter(q=>q.done).reduce((a,q)=>a+(q.kg||0)*(q.reps||0),0),foot=()=>{const g=kgs();$('jp').textContent=pct()+'% siap';$('jq').textContent=logged()+' daripada '+total()+' set'+(g?' · '+g.toLocaleString('en-MY')+' kg':'')};
$('jl').onchange=e=>{const f=e.target.dataset.f,r=e.target.closest('.jr');if(!f||!r)return;const[i,s]=r.dataset.k.split('.').map(Number),q=start(i,s);let v=parseFloat(String(e.target.value).replace(',','.'));v=v>0?Math.min(v,f==='kg'?500:f==='reps'?200:100):0;q[f]=f==='reps'?Math.round(v):v;if(f==='reps')q.er=1;if(f==='kg')q.ek=1;e.target.value=v||'';if(q.done&&q.kg){log[S.L[i].id]={kg:q.kg,reps:q.reps};put('log',log)}if(i===S.i&&s===S.s&&S.ph==='work'){if(f==='kg'&&$('wg'))wheel($('wg'),[...new Set([...KG,q.kg])].sort((a,b)=>a-b),q.kg,'Berat, kg',v=>q.kg=v);if(f==='reps'&&$('wr'))wheel($('wr'),[...new Set([...RP,q.reps])],q.reps,'Ulangan',v=>q.reps=v)}foot()};
$('jl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
if(D.t){const[i,s]=D.t.split('.').map(Number);if(i===S.i&&s===S.s&&!(S.sets[D.t]||{}).done){complete();if(S&&!PC.hidden)journal(1);return}const q=start(i,s);q.done=q.done?0:1;if(S.L[i].secs)q.secs=S.L[i].secs;if(q.done&&q.kg){log[S.L[i].id]={kg:q.kg,reps:q.reps};put('log',log)}journal(1)}
else if(D.g){$('jn').hidden=true;jump(+D.g)}
else if(D.w){const i=+D.w,x=S.L[i],al=altOf(x.base,x.id);if(!al)return;if(al===x.base)delete swap[x.base];else swap[x.base]=al;put('swap',swap);const y=plan().find(q=>q.base===x.base);if(y){S.L[i]={...y};for(let s=0;s<x.sets;s++)delete S.sets[kk(i,s)];if(i===S.i){S.s=0;S.tm=null;board()}}draw();journal(1);toast('Ditukar ke '+nm(S.L[i].id))}
else if(D.h){const h=hist(D.h);sheet(`<h2>${nm(D.h)}</h2>${h.length?h.slice().reverse().map(r=>`<div class="li">${new Date(r[0]).toLocaleDateString('ms-MY',{day:'numeric',month:'short'})}<span>${r[1].map(q=>(q[0]?q[0]+' kg × ':'')+q[1]).join(', ')}</span></div>`).join(''):'<p>Belum ada rekod. Set yang anda siapkan hari ini akan keluar di sini lain kali.</p>'}<button class="big dk" data-c="x" style="margin-top:14px">Tutup</button>`,shut)}
else if(D.n&&!D.t){sheet(`<h2>Nota: ${nm(D.n)}</h2><textarea maxlength="300" aria-label="Nota" placeholder="Contoh: kerusi nombor 4, pemegang bawah"></textarea><button class="big" data-c="s">Simpan</button>`,()=>{const nt=get('note')||{},v=$('sh').querySelector('textarea').value.trim();if(v)nt[D.n]=v;else delete nt[D.n];put('note',nt);shut();journal(1)});$('sh').querySelector('textarea').value=(get('note')||{})[D.n]||''}};
function finish(end){const mt=S.L.reduce((a,x)=>a+(x.k==='main'?x.sets:0),0),m=[];S.L.forEach((x,i)=>{if(x.k==='main')for(let s=0;s<x.sets;s++){const q=S.sets[kk(i,s)];if(q&&q.done)m.push({id:x.id,...q})}});stop();pause(false);PC.hidden=true;$('jn').hidden=$('sh').hidden=$('pz').hidden=true;try{lock&&lock.release()}catch{}
if(!logged()){S=null;home();return}
const min=Math.max(1,Math.round(elap()/60)),kg=kgs(),all=!!end&&m.length>=mt/2,by={},ks=Object.keys(DAY);m.forEach(x=>(by[x.id]=by[x.id]||[]).push(x));
const H=get('hist')||{},now=new Date().toISOString();for(const i in by){const r=by[i].filter(q=>!q.secs).map(q=>[q.kg||0,q.reps||0]);if(r.length)H[i]=[...(H[i]||[]),[now,r]].slice(-12)}put('hist',H);
if(all){done[wk+day]=now;put('done',done);HF.markDone(GYM_ID+'-w'+wk+day,{name:GYM_NAME+' · Hari '+day,mins:min});draw()}const nx=ks.find(d=>!done[wk+d]);$('fin').hidden=false;$('fin').scrollTop=0;
$('fin').innerHTML=`<img alt="Bara, maskot HITFAT+" src="${GYM_DIR}bara.png"><p class="ok">${all?'Latihan siap!':'Set anda dicatat'}</p><h1>Hari ${day}, Minggu ${wk}</h1>${end&&!all?'<p style="margin:-10px 0 16px;color:#d0d0d5">Hari ini belum ditanda siap. Buat sekurang-kurangnya separuh set latihan utama.</p>':''}<div class="sts"><div><small>Masa</small><b>${min}</b><small>minit</small></div><div><small>Set siap</small><b>${m.length}</b><small>daripada ${mt}</small></div><div><small>Diangkat</small><b>${kg?kg.toLocaleString('en-MY'):'–'}</b><small>kg</small></div></div>${m.length?`<div class="bx"><b>Catatan anda</b><ul style="margin-top:8px">${Object.entries(by).map(([i,v])=>`<li>${nm(i)}<span>${v.map(q=>q.secs?q.secs+' s':(q.kg?q.kg+' kg × ':'')+q.reps).join(', ')}</span></li>`).join('')}</ul></div>`:''}<div class="bx"><b>Macam mana tadi?</b><div class="fl">${['Senang','Ngam','Susah'].map(t=>`<button aria-pressed="false">${t}</button>`).join('')}</div><p id="ad" hidden></p></div>${all?`<div class="bx"><b>${nx?`Seterusnya: Hari ${nx}`:`Minggu ${wk} siap!`}</b><p style="margin-top:4px">${nx?`${DAY[nx][0]}. Rehat sehari dulu, atau jalan santai.`:wk<8?`Sedia untuk minggu ${wk+1}. ${W[wk][2]}`:'Anda dah habiskan 8 minggu.'}</p></div>`:''}<button class="big" id="fd">Selesai</button>`;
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
