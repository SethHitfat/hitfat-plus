/* ═══════════════ RAMADHAN FIT 30: THE COACH ═══════════════
   23 Dec 2026, Seth: "aku nak betul2 dia ajar orang faham dan rasa ada coach
   jaga … jika peserta tu wanita, dia akan dapat coach wanita, jika lelaki akan
   dapat lelaki … untuk coach wanita ko guna muka coach yang dalam mak2fit saja".

   Whose coach     the member's sex decides: a woman sees MAK2FIT's coach (her
                   face and stills from those clips, and only her clips, LB30_DEMO); a man sees
                   Coach Seth, with the library's clips that show a man. Asked once when unknown.
   The rhythm      explain → do → rest (the idea from Ladder's player, in
                   HITFAT's own words, look and clips). Each block opens with a
                   short briefing: the block's moves one at a time, clip dimmed.
                   Set 1 of a move is taught in three lines and then quiet; the
                   later sets get one line. A repeated session gets a short briefing.
   Looking after   a check before the session (Bertenaga · Biasa · Letih · Tak
                   sihat), a shorter version on tired days, a note that knows the
                   week, a missed day and how the last session felt.
   Learning        every day's lesson says why, then asks one question.
   Fasting         while the fast is on, no line ever tells the member to drink.

   The voice: a woman's session is never given Marcus, the man's voice; the
   phone's own Malay voice reads the lines when it has one, else captions and
   ticks. A man's session keeps Marcus's cues, with Malay captions.
   Language: titles, labels and buttons are English like the rest of the app
   (Seth, 23 Dec 2026); the coach's own words, the lessons and the menus stay Malay.
   ES5, like ramadhan.js. */

var RC_COACH={
  w:{n:'Coach', who:'Woman coach', face:'/img/p/ram/coach-w.jpg', hero:'/img/p/ram/w-hero.jpg'},
  m:{n:'Coach Seth', who:'Man coach', face:'/img/p/ram/coach-m.jpg', hero:'/img/p/ram/m-hero.jpg'}};

/* ── who the coach is ── */
function rcSex(){
  var s=ramData().sex; if(s==='w'||s==='m') return s;
  var g=typeof homeSex==='function'?homeSex():''; if(g) return g==='male'?'m':'w';
  return '';
}
function rcC(){ return rcSex()==='w'?'w':'m'; }
function rcCoach(){ return RC_COACH[rcC()]; }
function rcSetSex(s){ ramData().sex=s; HF.save(); ramRefresh(); }
function rcFace(cls){ return '<span class="rc-face'+(cls?' '+cls:'')+'" style="background-image:url(\''+rcCoach().face+'\')"></span>'; }
/* what the coach says, wherever it stands on a page */
function rcSays(txt,k){ return '<div class="rc-says">'+rcFace()+'<div><b>'+hesc(k||rcCoach().n)+'</b>'+hesc(txt)+'</div></div>'; }

/* ── a woman's sessions: only moves her coach has filmed. No jumps; no
   equipment ── */
var RC_WARM_W=[['Arm Forward Circle','Arm Back Circle','Calf Raises','Bodyweight Squat'],
               ['Arm Back Circle','Side Abs Stretch','Calf Raises','Bodyweight Squat'],
               ['Arm Forward Circle','Side Abs Stretch','Calf Raises','Bodyweight Squat']];
var RC_SESS_W={
  prep:[['Bodyweight Squat','Knee Push Ups','Hip Thrust','Calf Raises','Side Abs Stretch'],
        ['Reverse Lunges','High Plank','Single Leg Glutes Bridge','Side Lunges','Arm Back Circle'],
        ['Squat Hold','Knee Push Ups','Hip Thrust','Calf Raises','Back Stretch']],
  ready:[['Bodyweight Squat','Knee Push Ups','Hip Thrust','Side Lunges','Calf Raises'],
         ['Reverse Lunges','High Plank','Squat Hold','Single Leg Glutes Bridge','Side Abs Stretch'],
         ['Squat Pulse','Knee Push Ups','Side Lunges','Hip Thrust','Calf Raises']],
  after:[['Bodyweight Squat','Knee Push Ups','Hip Thrust','High Plank','Alternating Lunges','Mountain Climber'],
         ['Reverse Lunges','Knee Push Ups','Single Leg Glutes Bridge','Side Plank','Squat Pulse','Bicycle Crunch'],
         ['Curtsy Lunges','Knee Push Ups','Hip Thrust','Plank','Side Lunges','Mountain Climber']],
  stretch:[['Arm Forward Circle','Side Abs Stretch','Back Stretch','Arm Back Circle','Knee to Chest','Butterfly Stretch'],
           ['Arm Back Circle','Side Abs Stretch','Butterfly Stretch','Back Stretch','Arm Forward Circle','Knee to Chest'],
           ['Side Abs Stretch','Arm Forward Circle','Knee to Chest','Back Stretch','Arm Back Circle','Butterfly Stretch']]};
/* six MAK2FIT clips show a second woman (red shirt, cap): not used, so a member keeps one coach */
var RC_NOT_HER=['Bulgarian Split Squat','Single Leg Calf Raises','Reverse Crunch','Plank Shoulder Taps','Glutes Bridge Hold','Cobra Stretch'];
/* how a session's moves fall into blocks, and what each block is for */
var RC_BLOCK={prep:[5], ready:[2,3], after:[2,2,2], stretch:[3,3]};
var RC_BLOCK_N={prep:['Learn the moves'], ready:['Legs and push','Glutes and balance'], after:['Strength','Control','Energy'], stretch:['Open up','Slow down']};
var RC_BLOCK_WHY={
  warm:'Panaskan sendi dulu supaya set pertama tak terkejut.',
  prep:['Lima gerakan asas yang kita guna sepanjang Ramadhan. Belajar sekarang, senang nanti.'],
  ready:['Dua gerakan besar masa tenaga masih ada. Perlahan dan kemas, bukan laju.','Tiga gerakan yang lebih ringan. Nafas ikut gerakan.'],
  after:['Gerakan paling penting dulu, masa badan masih segar.','Sekarang kawal badan. Turun perlahan, jangan jatuhkan badan.','Blok terakhir. Kekalkan rentak yang anda boleh pegang sampai habis.'],
  stretch:['Perlahan sahaja. Ini rehat yang bergerak, bukan ujian.','Terkawal dan tenang. Berhenti sebelum rasa sakit.']};

function rcMoves(key,v){ return rcC()==='w' ? RC_SESS_W[key][v] : RAM_SESS[key].v[v]; }
function rcWarm(v){ return rcC()==='w' ? RC_WARM_W[v] : RAM_WARM[v]; }
/* a woman's move plays her coach's clip, never the main library's */
function rcEx(n,dur,rest){
  var e;
  if(rcC()==='w' && typeof LB30_DEMO!=='undefined' && LB30_DEMO[n]){ e=lbEx(n); e.dur=dur; e.rest=rest; e.eq='Bodyweight'; return e; }
  return null;
}
/* the whole session, block by block: a block's moves take turns, set by set */
function rcBuild(key,v,short){
  var s=RAM_SESS[key], L=[], M=rcMoves(key,v), sets=Math.max(1,s.r-(short?1:0)), at=0;
  if(s.warm) rcWarm(v).forEach(function(n){ var e=ramEx(n,30,0); e.rb=0; e.rs=1; e.rn=1; e.mfw='warm'; L.push(e); });
  RC_BLOCK[key].forEach(function(c,b){
    var mv=M.slice(at,at+c), r, i, e; at+=c;
    for(r=1;r<=sets;r++) for(i=0;i<mv.length;i++){ e=ramEx(mv[i],s.w,s.rest); e.rb=b+1; e.rs=r; e.rn=sets; L.push(e); }
  });
  return L;
}

/* ── technique: [mula, buat, elak, change sides half way?] ── */
var RC_TECH={
  'Dead Bug':['Baring, tangan ke atas, lutut 90 darjah.','Hulurkan tangan dan kaki bertentangan perlahan, kembali, tukar.','Pinggang kekal rapat ke lantai.'],
  'Wall Push Up':['Tangan di dinding, badan lurus.','Rapatkan dada ke dinding perlahan, kemudian tolak.','Pinggang jangan jatuh ke depan.'],
  'Bottle Shoulder Press':['Botol di paras bahu, berdiri tegak.','Tolak ke atas kepala, turun perlahan.','Jangan melengkungkan pinggang.'],
  'Bottle Lateral Raises':['Botol di sisi badan, siku lembut.','Angkat ke sisi sampai paras bahu, turun perlahan.','Jangan hayun badan.'],
  'Bottle Shoulder Rotation':['Pegang botol, berdiri tegak, bahu rileks.','Pusingkan bahu perlahan ikut coach.','Jangan paksa kalau bahu terasa sakit.'],
  'Bodyweight Squat':['Kaki selebar bahu, dada tegak.','Tolak punggung ke belakang macam nak duduk, kemudian tolak lantai untuk bangun.','Lutut jangan jatuh ke dalam.'],
  'Chair Squat':['Berdiri depan kerusi, kaki selebar bahu.','Turun sampai punggung sentuh kerusi, terus bangun.','Jangan hempas badan ke kerusi.'],
  'Squat Pause':['Kaki selebar bahu, dada tegak.','Turun, berhenti sekejap di bawah, kemudian bangun.','Tumit jangan terangkat.'],
  'Squat Pulse':['Turun ke posisi squat yang selesa.','Naik dan turun sedikit sahaja. Peha terus bekerja.','Jangan bongkokkan belakang.'],
  'Squat Hold':['Turun ke posisi squat, berat di tumit.','Tahan. Dada tegak, nafas macam biasa.','Jangan tahan nafas.'],
  'Reverse Lunges':['Berdiri tegak, kaki selebar pinggul.','Langkah ke belakang, turunkan lutut belakang, tolak kaki depan untuk bangun.','Lutut depan jangan masuk ke dalam.'],
  'Alternating Lunges':['Berdiri tegak, pandang ke depan.','Langkah, turun terkawal, bangun, tukar kaki.','Langkah jangan terlalu pendek.'],
  'Side Lunges':['Kaki rapat, dada tegak.','Langkah ke sisi, tolak punggung ke belakang, kemudian kembali ke tengah.','Tumit kaki yang bengkok jangan terangkat.'],
  'Curtsy Lunges':['Berdiri tegak, tangan di pinggang.','Langkah satu kaki serong ke belakang, turun, kembali. Tukar kaki.','Jangan pusingkan pinggul.'],
  'Knee Push Ups':['Lutut di lantai, tangan lebar sedikit dari bahu.','Turunkan dada perlahan, kemudian tolak lantai.','Pinggang jangan jatuh.'],
  'Incline Push Up (Chair)':['Kerusi rapat ke dinding, tangan di tepi kerusi, badan lurus.','Turunkan dada ke kerusi, kemudian tolak.','Pastikan kerusi tak bergerak.'],
  'High Plank':['Tangan bawah bahu, badan lurus.','Tolak lantai, ketatkan perut dan tahan.','Pinggang jangan jatuh.'],
  'Plank':['Siku bawah bahu, badan lurus.','Ketatkan perut dan punggung. Nafas perlahan.','Jangan tahan nafas.'],
  'Side Plank':['Siku bawah bahu, kaki bertindih.','Angkat pinggul dan tahan. Mula semula di sebelah lagi.','Pinggul jangan jatuh.',1],
  'Mountain Climber':['Tangan bawah bahu, badan lurus.','Bawa lutut ke dada silih ganti. Rentak yang anda boleh kekal.','Punggung jangan terangkat tinggi.'],
  'Bird Dog':['Merangkak: tangan bawah bahu, lutut bawah pinggul.','Hulurkan tangan dan kaki bertentangan, tahan sekejap, tukar.','Pinggang jangan melengkung.'],
  'Bicycle Crunch':['Baring, tangan ringan di tepi kepala.','Bawa siku ke lutut bertentangan, silih ganti.','Jangan tarik leher.'],
  'Hip Thrust':['Bengkokkan lutut, tumit dekat punggung.','Tolak tumit, angkat pinggul, ketatkan punggung di atas.','Angkat dengan punggung, bukan pinggang.'],
  'Single Leg Glutes Bridge':['Baring, satu kaki di lantai, satu kaki diangkat.','Tolak tumit dan angkat pinggul. Tukar kaki separuh masa.','Pinggul jangan senget.',1],
  'Calf Raises':['Berdiri tegak, pegang dinding kalau perlu.','Naik ke hujung kaki, tahan sekejap, turun perlahan.','Jangan jatuhkan tumit laju-laju.'],
  'Backpack Deadlift':['Beg rapat dengan badan, kaki selebar pinggul.','Tolak punggung ke belakang, turunkan beg, kemudian berdiri.','Jangan angkat dengan pinggang.'],
  'Backpack Good Morning':['Beg dipegang kemas, lutut bengkok sedikit.','Tunduk dari pinggul dengan belakang rata, kemudian berdiri.','Jangan tunduk lebih dari yang selesa.'],
  'Bottle Bent Over Row':['Tunduk dari pinggul, belakang rata.','Tarik siku ke belakang, rapatkan tulang belikat, turun perlahan.','Jangan hayun badan.'],
  'High Knee':['Berdiri tegak, mendarat di hujung kaki.','Angkat lutut silih ganti, tangan ikut bergerak.','Jangan mendarat berat.'],
  'Butt Kick':['Berdiri tegak, lutut lembut.','Bawa tumit ke punggung silih ganti.','Jangan condong ke depan.'],
  'Fast Feet':['Lutut bengkok sedikit, badan rendah.','Langkah kecil dan cepat, mendarat lembut.','Jangan tahan nafas.'],
  'Arm Forward Circle':['Hulurkan tangan ke sisi.','Bulatan kecil ke depan, makin lama makin besar.','Bahu jauh dari telinga.'],
  'Arm Back Circle':['Hulurkan tangan ke sisi, buka dada.','Bulatan perlahan ke belakang.','Bahu jauh dari telinga.'],
  'Side Abs Stretch':['Berdiri atau duduk tegak.','Condong ke sisi dan rasa regangan di rusuk. Tukar sisi separuh masa.','Jangan condong ke depan.',1],
  'Back Stretch':['Ambil posisi yang selesa.','Hembus nafas dan panjangkan belakang.','Jangan tarik sampai sakit.'],
  'Knee to Chest':['Baring, satu lutut dibengkokkan.','Peluk lutut ke dada dan nafas. Tukar kaki separuh masa.','Jangan tarik kuat.',1],
  'Butterfly Stretch':['Duduk tegak, tapak kaki bertemu.','Biar lutut turun sendiri, nafas perlahan.','Jangan tekan lutut dengan tangan.']};
function rcTech(n){ return RC_TECH[n]||['Mula perlahan dan kemas.','Ikut coach, nafas macam biasa.','Berhenti kalau rasa sakit.']; }

/* ── the stage: one theme, one thing to work on ── */
var RC_WEEK=[
  {n:'Find your rhythm', e:'form first', f:'Bentuk dulu', d:'Minggu pertama badan baru belajar jadual baharu. Kita belajar gerakan, bukan kejar peluh.'},
  {n:'Build strength', e:'one more rep if your form holds', f:'Tambah satu ulangan kalau bentuk kekal', d:'Badan dah biasa. Tambah sedikit sahaja, dan berhenti sebelum bentuk rosak.'},
  {n:'Take control', e:'lower for a count of three', f:'Turun kira sampai tiga', d:'Gerakan yang sama, cuma turun lebih perlahan. Tak perlu tambah masa untuk rasa beza.'},
  {n:'Short but steady', e:'clean reps, not more reps', f:'Kemas, bukan banyak', d:'Malam makin panjang dengan ibadah. Pilih versi pendek bila perlu. Yang penting rentak tak putus.'},
  {n:'Carry it into Syawal', e:'clean reps, not more reps', f:'Kemas, bukan banyak', d:'Hari-hari terakhir. Kita kunci tabiat yang anda nak bawa ke Syawal.'}];
var RC_WEEK_PREP={n:'Ready before Ramadhan', e:'learn the moves', f:'Kenal gerakan', d:'Lima minit sehari. Bila Ramadhan sampai, anda dah tahu semua gerakan.'};
var RC_WEEK_EARLY={n:'Early Start', e:'a head start', f:'Mula awal', d:'Anda mula lebih awal daripada kebanyakan orang. Tiga sesi seminggu, hari lain ringan sahaja.'};
/* by stage of the road to Raya (ramroad.js): Start, Build, Shape, Shine, then the last two days */
function rcWeek(k){ return k<-RAM_PREP?RC_WEEK_EARLY:k<0?RC_WEEK_PREP:RC_WEEK[k>=28?4:rrAt(k)]; }

/* ── the fast is on right now ── */
function rcFasting(){ if(ramPhase()!=='ram') return false; var T=ramTimes(), h=ramNowH(); return h>=T.imsak && h<T.maghrib; }

/* ── the check before a session. Kept for the day ── */
var RC_FEEL=[['good','Good'],['ok','Okay'],['tired','Tired'],['ill','Unwell']];
function rcFeel(){ return ramDay().f||''; }
function rcSetFeel(f){ ramDay(null,1).f=f; HF.save(); ramRefresh(); }
function rcShort(){ return rcFeel()==='tired'; }
function rcFeelLine(){
  var f=rcFeel(), late=ramPhase()==='ram' && ramK()>=20;
  if(f==='good') return 'Bagus. Kita buat sesi penuh, tapi bentuk tetap nombor satu.';
  if(f==='ok') return 'Okey, ikut rentak anda. Berhenti sekejap bila perlu.';
  if(f==='tired') return 'Faham. Saya dah pendekkan sesi hari ini. Siap yang pendek pun dikira.';
  if(f==='ill') return 'Hari ini rehat dulu, tak perlu latihan. Kalau pening, muntah atau makin teruk, utamakan kesihatan dan jumpa doktor.';
  return late?'10 malam terakhir, tidur mungkin kurang. Macam mana badan anda hari ini?':'Macam mana badan anda hari ini?';
}
function rcFeelHTML(){
  var f=rcFeel();
  return '<div class="rc-chk">'+rcSays(rcFeelLine())+'<div class="rc-chips">'+RC_FEEL.map(function(x){
    return '<button class="'+(f===x[0]?'on':'')+'" onclick="rcSetFeel(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div></div>';
}

/* ── the coach's note of the day ── */
function rcLastSession(){
  var S=HF.data.sessions||{}, best=null, k, m;
  for(k in S) if((m=/^ram-.*(\d{4}-\d\d-\d\d)$/.exec(k)) && m[1]<ramToday() && (!best || m[1]>best.d)) best={d:m[1], feel:S[k].feel||''};
  return best;
}
function rcNote(k){
  var L=rcLastSession(), gap=L?ramDiff(L.d,ramToday()):0, w=rcWeek(k);
  if(ramTrained()) return 'Sesi hari ini dah siap. Kerja bagus. Sekarang jaga makan, air malam ini dan tidur.';
  if(k===0) return 'Hari pertama. Tak perlu laju, cuma perlu mula. Saya ada setiap hari sampai Hari 30.';
  if(k===-RAM_PREP) return 'Selamat datang. Dua minggu ini kita sediakan badan dulu, lima minit sehari.';
  if(gap>3) return 'Dah '+gap+' hari kita tak jumpa. Tak apa, tak perlu ganti. Kita sambung dari hari ini.';
  if(L && L.feel==='hard') return 'Sesi lepas anda kata susah. Hari ini perlahankan sikit dan jaga bentuk.';
  if(L && L.feel==='easy') return 'Sesi lepas anda kata senang. Hari ini cuba: '+w.f.toLowerCase()+'.';
  return w.d;
}

/* ── learn: [why, question, A, B, the right one, what the coach answers] ── */
var RC_LEARN=[
  ['Makanan yang ada protein dan serat biasanya buat kita kenyang lebih lama daripada makanan manis sahaja.','Mana sahur yang lebih tahan?','Roti dengan telur dan timun','Biskut manis dengan teh',0,'Telur dan sayur beri protein dan serat.'],
  ['Kalau minum terlalu banyak sekali gus, perut kembung dan banyak keluar semula. Sedikit tapi kerap lebih selesa.','Cara minum yang lebih baik?','Seliter terus masa azan','Segelas demi segelas sampai sahur',1,'Bahagikan ikut enam titik air.'],
  ['Rasa kenyang datang lewat sedikit. Rehat selepas buka kecil beri masa untuk badan sedar.','Lepas kurma dan air, apa dulu?','Solat Maghrib, baru makan utama','Terus tambah nasi',0,'Jeda pendek itu bantu anda makan secukupnya.'],
  ['Bila garam dalam badan naik, badan minta air untuk seimbangkan semula. Itu rasa haus yang datang dari pagi.','Sahur mana yang kurang buat haus?','Nasi dengan ikan masin','Nasi dengan ikan bakar',1,'Yang masin, simpan sedikit untuk selepas berbuka.'],
  ['Masa berpuasa kita tak boleh ganti air yang keluar sebagai peluh. Sebab itu latihan berat tunggu lepas berbuka.','Sesi 20 minit yang berat sesuai bila?','Pukul 3 petang','Selepas berbuka',1,'Sebelum berbuka, pilih yang ringan sahaja.'],
  ['Tidur yang kurang boleh buat kita lebih lapar dan lebih cepat letih.','Malam ini pendek. Apa yang membantu?','Lelap sekejap waktu tengah hari','Tambah latihan berat',0,'Lelap 15 hingga 20 minit pun membantu.'],
  ['Pergerakan kecil sepanjang hari juga guna tenaga, walaupun bukan senaman.','Mana yang dikira sebagai bergerak?','Senaman sahaja','Jalan ke surau dan kemas rumah juga',1,'Semua langkah dikira.'],
  ['Badan simpan air bersama garam dan tenaga daripada makanan. Bila jadual makan berubah, air itu keluar dulu.','Turun dua kilo dalam lima hari. Apa maknanya?','Kebanyakannya air','Semuanya lemak',0,'Lemak turun perlahan. Jangan kejar nombor.'],
  ['Air manis mudah diminum banyak tetapi tak mengenyangkan.','Bila sesuai minum air manis?','Dulu, sebelum air kosong','Selepas air kosong, segelas kecil',1,'Hilangkan dahaga dengan air kosong dulu.'],
  ['Masa lapar, semua nampak sedap. Rancangan yang dibuat awal lebih mudah diikut.','Sebelum ke bazar?','Tentukan apa nak beli','Tengok dulu, beli semua yang menarik',0,'Peraturan Satu: 1 kuih, 1 lauk, 1 air.'],
  ['Makanan yang digoreng menyerap minyak, jadi tenaganya lebih tinggi untuk saiz yang sama.','Lauk mana lebih ringan?','Ayam goreng tepung','Ayam panggang',1,'Goreng sekali-sekala tak apa. Selang-selikan.'],
  ['Pinggan suku-suku beri sayur, tenaga dan protein tanpa perlu kira apa-apa.','Separuh pinggan untuk apa?','Nasi','Sayur atau ulam',1,'Suku nasi, suku lauk, separuh sayur.'],
  ['Moreh mudah terlupa sebab dimakan sambil berbual.','Cara terbaik untuk moreh?','Ambil satu dalam piring','Makan terus dari dulang',0,'Bila dalam piring, anda nampak jumlahnya.'],
  ['Satu hari yang pendek tak rosakkan kemajuan. Yang susah ialah mula semula selepas lama berhenti.','Badan letih hari ini?','Pilih versi pendek','Paksa sesi penuh',0,'Tekan Tired dan saya pendekkan sesi.'],
  ['Kemajuan bukan berat sahaja: lebih mudah bangun, tangga terasa ringan, tidur lebih baik.','Mana tanda kemajuan?','Nombor penimbang sahaja','Squat terasa lebih senang',1,'Perasan perubahan kecil itu.'],
  ['Berdiri lama masa terawih terasa lebih ringan bila kaki dan punggung kuat.','Gerakan mana bantu berdiri lama?','Squat dan angkat tumit','Pusing pergelangan tangan',0,'Sebab itu kita ulang gerakan kaki.'],
  ['Buah dan sayur juga membekalkan air, selain daripada yang kita minum.','Mana yang banyak air?','Keropok','Tembikai dan timun',1,'Tambah satu masa berbuka atau sahur.'],
  ['Kafein pada waktu malam boleh ganggu tidur, dan tidur dah memang pendek.','Kopi lewat malam boleh ganggu apa?','Tidur','Kekuatan kaki',0,'Kalau nak kopi, awalkan sedikit.'],
  ['Bila berbual, kita mudah tambah tanpa sedar. Satu pinggan jadi had yang mudah.','Di majlis berbuka?','Kelilingi meja dulu, kemudian pilih','Ambil semua supaya tak rugi',0,'Tengok dulu, pilih yang paling anda nak.'],
  ['Tabiat terbentuk dengan ulangan, bukan dengan hari yang sempurna.','Terlepas dua hari. Apa buat?','Ganti semua sekali gus','Sambung hari ini seperti biasa',1,'Tak perlu ganti. Sambung sahaja.'],
  ['Satu tabiat yang jelas lebih mudah dikekalkan daripada lima sekali gus.','Mana lebih mudah dikekalkan?','Satu tabiat setiap hari','Lima tabiat baharu esok',0,'Pilih satu, kunci dulu.'],
  ['10 malam terakhir, rehat dan ibadah lebih utama. Sesi pendek cukup untuk kekalkan rentak.','Tidur tiga jam semalam?','Sesi 20 minit penuh','Versi pendek atau rehat',1,'Badan perlu pulih juga.'],
  ['Membawa beg dan berjalan juga kerja otot. Angkat dengan kaki, bukan pinggang.','Cara angkat barang berat?','Bongkok dan tarik','Bengkokkan lutut, rapatkan barang',1,'Sama macam deadlift yang kita belajar.'],
  ['Bila makan dari balang, kita tak nampak berapa yang dah habis.','Cara makan kuih Raya?','Letak dalam piring dulu','Terus dari balang',0,'Nampak jumlah, senang berhenti.'],
  ['Hari akhir ramai yang tinggal sahur sebab letih. Yang ringkas pun lebih baik daripada tiada.','Lambat bangun sahur?','Air dan kurma pun jadi','Tinggal terus',0,'Ambil apa yang sempat.'],
  ['Rancangan yang ringkas lebih mudah diikut masa sibuk beraya.','Rumah terbuka tiga tempat sehari?','Satu pinggan kecil setiap rumah','Makan penuh setiap rumah',0,'Anda masih boleh rasa semuanya.'],
  ['Susunan yang sama menjadikan puasa enam lebih mudah: sahur, air, berbuka dua langkah.','Latihan masa puasa enam?','Sama: ringan sebelum berbuka','Bebas, buat yang berat',0,'Peraturan puasa tetap sama.'],
  ['Tabiat lebih mudah kekal bila dilekatkan pada benda yang memang anda buat setiap hari.','Contoh yang baik?','Jalan 10 minit selepas makan malam','Senaman bila ada masa',0,'Ada waktu yang jelas.'],
  ['Kongsi usaha dengan orang lain beri kita sebab untuk teruskan.','Apa yang patut anda banggakan?','Hari yang sempurna sahaja','Setiap hari yang anda hadir',1,'Hadir itulah kerja yang sebenar.'],
  ['Selepas sebulan makan ikut jadual, mula Raya perlahan-lahan. Perut pun perlu masa.','Pagi Raya?','Satu pinggan, makan perlahan','Balas dendam sebulan',0,'Selamat Hari Raya. Saya bangga dengan anda.']];
var RC_LEARN_PREP=[
  ['Badan perlu masa untuk biasa dengan gerakan baharu. Sengal ringan pada awal ialah perkara biasa.','Apa tujuan Prep?','Kenal gerakan','Turun berat cepat',0,'Bila puasa bermula, anda dah tahu semuanya.'],
  ['Waktu yang tetap lebih mudah jadi tabiat.','Waktu latihan terbaik?','Waktu yang anda boleh kekal','Waktu yang orang lain pilih',0,'Kalau tak sesuai, tukar sahaja.'],
  ['Lidah boleh biasa dengan rasa yang kurang manis bila dikurangkan sedikit demi sedikit.','Cara kurangkan manis?','Berhenti mengejut','Sedikit demi sedikit',1,'Mula dengan kurang manis.'],
  ['Benda yang ada depan mata lebih mudah dibuat, lebih-lebih lagi masa mata separuh buka.','Nak ingat minum masa sahur?','Harap ingat sendiri','Botol di tepi katil',1,'Bangun, capai, minum.'],
  ['Masa sahur kita mengantuk dan tergesa-gesa. Kerja yang dah siap malam tadi memudahkan pilihan yang baik.','Sahur paling cepat siap?','Telur yang dah direbus semalam','Mula masak dari kosong',0,'Lima minit pun sempat.'],
  ['Tidur awal menjadikan bangun sahur lebih mudah.','Nak bangun sahur dengan segar?','Tidur lebih awal','Jaga sampai sahur',0,'Mula 30 minit lebih awal.'],
  ['Mencuba sekarang lebih selamat, sebab anda masih boleh berhenti, minum dan makan bila-bila masa.','Rasa pening masa mencuba?','Habiskan juga','Berhenti, minum dan makan',1,'Berhenti itu keputusan yang betul.']];
/* one for each of RF_EARLY (ramadhan.js), in the same order */
var RC_LEARN_EARLY=[
  ['Tabiat yang kecil lebih mudah diulang, dan yang diulang itulah yang mengubah badan.','Mana lebih baik untuk mula?','Lima minit setiap hari','Dua jam sekali sebulan',0,'Yang kerap menang.'],
  ['Air tiada kalori dan bantu isi perut sebelum makan.','Air mana dulu?','Air kosong','Teh ais',0,'Air manis boleh tunggu.'],
  ['Genggam anda ikut saiz badan anda, jadi tak perlu penimbang dapur.','Satu genggam nasi itu ukuran apa?','Saiz penumbuk sendiri','Satu mangkuk besar',0,'Penumbuk sentiasa ada dengan anda.'],
  ['Otot yang bergerak guna gula daripada makanan tadi sebagai tenaga.','Lepas makan malam, apa yang membantu?','Terus baring','Jalan perlahan 10 minit',1,'Perlahan pun dikira.'],
  ['Protein lambat dihadam, dan otot perlukannya untuk pulih.','Mana ada lebih protein?','Dua biji telur','Dua keping biskut',0,'Telur antara yang paling mudah.'],
  ['Cahaya skrin dan video yang tak habis-habis buat otak terus berjaga.','Nak tidur lebih awal?','Bawa telefon ke katil','Letak telefon jauh sikit',1,'Bila jauh, tangan pun lupa.'],
  ['Sayur ada serat dan air, jadi kita kenyang dengan tenaga yang lebih sedikit.','Apa yang masuk pinggan dulu?','Sayur','Gorengan',0,'Yang dulu masuk, itulah yang paling banyak.'],
  ['Janji dengan orang lain lebih susah nak dibatalkan daripada janji dengan diri sendiri.','Hari yang malas, apa membantu?','Tunggu semangat datang','Ada kawan yang menunggu',1,'Semangat datang lepas mula.'],
  ['Duduk lama buat badan kaku. Bangun sekejap pun dah membantu.','Berapa kerap bangun masa kerja?','Setiap jam','Masa balik sahaja',0,'Satu minit pun jadi.'],
  ['Minyak ada paling banyak tenaga untuk setiap sudu.','Mana lebih ringan?','Ikan goreng tepung','Ikan bakar',1,'Rasa masih sedap, minyak kurang.'],
  ['Perut ambil lebih kurang 20 minit untuk beritahu otak yang ia dah penuh.','Nak tambah nasi?','Terus ambil','Tunggu sekejap dulu',1,'Selalunya rasa nak tambah itu hilang.'],
  ['Berat boleh berubah sehari dua sebab air dan garam, bukan sebab lemak.','Mana lebih jelas tunjuk perubahan?','Baju yang sama','Penimbang setiap pagi',0,'Baju tak berubah, badan yang berubah.'],
  ['Masa puasa ganti pun badan kurang air, sama macam Ramadhan.','Hari puasa ganti, pilih sesi apa?','Yang ringan','Yang paling berat',0,'Simpan yang kuat untuk hari lain.'],
  ['Yang rosakkan kemajuan bukan satu hari yang tertinggal, tapi berhenti terus.','Semalam terlepas. Hari ini?','Buat dua kali ganda','Sambung macam biasa',1,'Tak perlu ganti, cuma sambung.']];
function rcLearnOf(k){ return k<-RAM_PREP?RC_LEARN_EARLY[((k%14)+14)%14]:k<0?RC_LEARN_PREP[((k%7)+7)%7]:RC_LEARN[Math.min(k,RAM_DAYS-1)]; }
function rcAnswers(){ var r=ramData(); return r.q||(r.q={}); }
function rcAnswer(k,i){ rcAnswers()[k]=i; HF.save(); renderRam(); }
/* ── which one are you: four people of HITFAT's own, and what the coach tells each.
   [key, icon, name, in their words, the coach's answer, three steps [title, text, page], a line a day] ── */
var RC_WHO=[
  ['lapar','🍽️','Kak Ina','Pukul 11 pagi dah lapar. Sampai Maghrib, semua nak dimakan.','Lapar masa puasa itu biasa. Tapi sahur yang manis atau tertinggal buat ia datang lebih awal. Kita betulkan sahur dulu.',
    [['Sahur ada protein','Telur, ayam, ikan atau tempe, tambah sayur.','g:sahur'],['Kurangkan masin','Lauk masin masa sahur buat haus datang awal.','g:garam'],['Berbuka dua langkah','Buka kecil, Maghrib, baru makan utama.','buka']],
    ['Sahur esok, letak telur atau ikan dulu, baru nasi.','Rasa lapar datang dan pergi. Bangun, jalan sekejap, ia reda.','Berbuka nanti, mula kecil. Makanan tak lari.']],
  ['ngantuk','😴','Abang Man','Berbuka sampai penuh. Masa terawih, mata pun berat.','Perut yang terlalu penuh buat badan rasa berat. Anda tak perlu makan kurang sangat, cuma pecahkan kepada dua dan perlahankan.',
    [['Berhenti di satu pinggan','Tunggu 20 minit sebelum tambah.','g:kawal'],['Rehat antara dua langkah','Solat Maghrib dulu, baru makan utama.','buka'],['Lelap sekejap siang','15–20 minit selepas Zohor.','g:tidur']],
    ['Malam ini: satu pinggan, berhenti, tengok jam 20 minit.','Kalau boleh lelap 15 minit lepas Zohor, ambil peluang itu.','Kurangkan gorengan malam ini, terawih rasa lebih ringan.']],
  ['kuat','💪','Haziq','Puasa ke tidak, saya tetap nak lawan rekod.','Saya suka semangat itu. Tapi bulan ini kita kekalkan kekuatan, bukan pecah rekod. Yang berat simpan untuk selepas berbuka.',
    [['Pilih waktu yang betul','Sesi berat selepas berbuka sahaja.','latih'],['Ujian bercakap','Tak habis sebut satu ayat? Perlahankan.','g:selamat'],['Rehat pun latihan','Terawih Reset 8 pada hari antara sesi.','wk']],
    ['Hari ini kemas dulu, bukan berat. Turun kira sampai tiga.','Sebelum berbuka, anda patut boleh berbual masa bergerak.','Tidur kurang semalam? Versi pendek pun kira menang.']],
  ['henti','🌱','Mira','Minggu pertama semangat. Minggu ketiga, hilang.','Ramai macam anda, dan itu bukan sebab malas. Selalunya sasaran terlalu besar. Kita kecilkan sampai anda boleh buat walaupun letih.',
    [['Ada versi pendek','Tekan Tired, saya pendekkan sesi.','dm'],['Pangkah kalendar','Satu kotak sehari, tampal di peti ais.','cetak'],['Satu tabiat dulu','Enam titik air pun dah cukup baik.','air']],
    ['Tak ada masa? Jalan 10 minit pun dikira.','Terlepas semalam? Jangan ganti. Buat yang hari ini sahaja.','Pangkah satu kotak hari ini. Itu sahaja kerja anda.']]];
function rcWho(){ var w=ramData().who, i; for(i=0;i<RC_WHO.length;i++) if(RC_WHO[i][0]===w) return RC_WHO[i]; return null; }
function rcSetWho(w){ ramData().who=w; HF.save(); renderRam(); }
function rcWhoTip(k){ var w=rcWho(); return w?w[6][((k%3)+3)%3]:''; }
function rcWhoHTML(){
  var w=rcWho(), h='<div class="ram-h">Which one are you?</div>'+rcSays('Kenal empat orang ini? Pilih yang paling macam anda, dan saya ikut dari situ.')+'<div class="rc-who">';
  h+=RC_WHO.map(function(x){ var on=w===x; return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="rcSetWho(\''+x[0]+'\')"><i>'+x[1]+'</i><span><b>'+x[2]+'</b>“'+hesc(x[3])+'”</span></button>'+
    (on?rcSays(x[4])+'<div class="ram-card">'+x[5].map(function(s,i){ return '<div class="ram-step" onclick="ramSet(\''+s[2]+'\')"><span class="ram-no">'+(i+1)+'</span><div class="ram-li-b"><b>'+hesc(s[0])+'</b><span>'+hesc(s[1])+'</span></div></div>'; }).join('')+'</div>':''); }).join('');
  return h+'</div><div class="ram-note">You can change this any time.</div>';
}
/* ── asked once, when the app doesn't know ── */
/* two plain line icons, no photographs (Seth, 23 Dec 2026: "gambar tu tak perlu … macam icon") */
var RC_ICON={
  w:'<path d="M32 8c-11 0-17 8-17 19 0 8 2 12 0 18M32 8c11 0 17 8 17 19 0 8-2 12 0 18"/><path d="M32 15c-6.5 0-10 4.5-10 11s4 13 10 13 10-6.5 10-13-3.5-11-10-11z"/><path d="M15 45c5 4 11 5 17 5s12-1 17-5"/><path d="M8 58c1-6 3-10 7-13M56 58c-1-6-3-10-7-13"/>',
  m:'<path d="M21 23c0-9 4-14 11-14s11 5 11 14v4c0 7-5 13-11 13s-11-6-11-13z"/><path d="M21 23c5 0 10-1 13-5 2 3 5 5 9 5"/><path d="M27 39v5c-9 2-17 5-19 14M37 39v5c9 2 17 5 19 14"/><path d="M27 44c2 3 8 3 10 0"/>'};
function rcGateHTML(){
  return '<div class="rc-gate"><div class="rc-gate-t">Who is training?</div><div class="ram-p">We match your coach and videos to you.</div><div class="rc-gate-g">'+
    [['w','I’m a woman'],['m','I’m a man']].map(function(x){
      return '<button onclick="rcSetSex(\''+x[0]+'\')"><svg viewBox="0 0 64 64" aria-hidden="true">'+RC_ICON[x[0]]+'</svg><b>'+x[1]+'</b><em>'+RC_COACH[x[0]].who+'</em></button>'; }).join('')+
    '</div><div class="ram-note">You can switch any time at the bottom of Edit Plan.</div></div>';
}
function rcCoachSetting(){
  var s=rcSex(); return '<div class="ram-sec">Your coach</div><div class="ram-demo">'+['w','m'].map(function(x){
    return '<button class="'+(s===x?'on':'')+'" onclick="rcSetSex(\''+x+'\')">'+RC_COACH[x].who+'</button>'; }).join('')+'</div>';
}

/* a session laid out in its blocks */
function rcBlocksHTML(key,v,short){
  var s=RAM_SESS[key], M=rcMoves(key,v), at=0, sets=Math.max(1,s.r-(short?1:0)), h='';
  function blk(t,sub,why,L,plain){ return '<div class="rc-blk"><div class="rc-blk-h"><b>'+t+'</b><span>'+sub+'</span></div><p>'+hesc(why)+'</p>'+L.map(function(n){ return rfMoveRow(n,plain); }).join('')+'</div>'; }
  if(s.warm) h+=blk('Warm-up','30 s each',RC_BLOCK_WHY.warm,rcWarm(v),true);
  RC_BLOCK[key].forEach(function(c,b){ h+=blk('Block '+(b+1)+' · '+RC_BLOCK_N[key][b],sets+(sets>1?' sets · ':' set · ')+s.w+' s',RC_BLOCK_WHY[key][b],M.slice(at,at+c)); at+=c; });
  return h;
}

/* ═══ THE PLAYER ═══ */
var rc={t:null, i:0, L:[], left:0, cb:null, say:''};
function rcOn(){ return !!(typeof pl!=='undefined' && pl && pl.meta && pl.meta.ram); }
function rcSeen(k,mk){ var r=ramData(), o=r.seen||(r.seen={}); if(mk){ o[k]=(o[k]||0)+1; HF.save(); } return o[k]||0; }

/* the voice: see the top of the file */
function rcVoice(){
  try{ if(!coPrefs().voice || rcC()!=='w' || !window.speechSynthesis || typeof SpeechSynthesisUtterance==='undefined') return null;
    var V=speechSynthesis.getVoices()||[], i; for(i=0;i<V.length;i++) if(/^ms\b|^ms[-_]/i.test(V[i].lang)) return V[i]; }catch(e){}
  return null;
}
function rcSpeak(t,cut){
  var v=rcVoice(), u; if(!v || !t) return false;
  try{ if(cut) speechSynthesis.cancel(); u=new SpeechSynthesisUtterance(t); u.voice=v; u.lang=v.lang; u.rate=1;
    u.onend=u.onerror=function(){ if(rc.u===u){ rc.u=null; co.speaking=false; coDuck(false); } };
    rc.u=u; co.speaking=true; coDuck(true); speechSynthesis.speak(u); return true; }catch(e){ return false; }
}
var RC_SAY={ready:'Sedia',c5:'lima',c4:'empat',c3:'tiga',c2:'dua',c1:'satu',go:'Mula',rest:'Rehat',rest1:'Rehat',next:'Seterusnya',first:'Mula dengan',
  half1:'Separuh jalan',half2:'Separuh lagi',half3:'Separuh jalan',ten1:'Sepuluh saat lagi',ten2:'Sikit lagi',last:'Gerakan terakhir',done:'Siap. Kerja bagus'};
/* coach.js asks here first: true = a woman's Ramadhan session, so Marcus stays out of it */
function rcSay(keys,cut){
  if(!rcOn() || rcC()!=='w') return false;
  var t=keys.filter(Boolean).map(function(k){ return typeof k==='string'?(RC_SAY[k]||''):k.n; }).filter(Boolean).join(', ');
  if(!rcSpeak(t,cut) && /^(tiga|dua|satu|Mula)/.test(t) && typeof plBeep==='function') plBeep(/^Mula/.test(t));
  return true;
}
function rcHushed(){ return rcOn() && rcC()==='w'; }

/* what the coach says in the rest: praise, then something light. Nothing about drinking while the fast is on */
var RC_REST=['Bagus. Bentuk tadi kemas.','Tarik nafas, hembus perlahan.','Anda hadir, itu yang paling susah.','Goyangkan tangan dan kaki.','Kemas. Set seterusnya sama juga.'];
var RC_TALK='Cuba sebut satu ayat penuh. Tercungap? Perlahankan.';
var RC_REST_FAST=['Cuba berbual dengan saya. Kalau tercungap, kita perlahankan.','Bau sambal jiran itu ujian, bukan jemputan.','Sikit lagi. Kurma tu tak lari ke mana.','Perlahankan nafas. Tak perlu laju masa puasa.'];
var RC_REST_EAT=['Minum seteguk air kalau perlu.','Kuih tadi dah jadi tenaga. Kita guna sekarang.','Seteguk air, bukan sebotol.'];
function rcRestLine(){
  var A=RC_REST, B=ramPhase()!=='ram'?RC_REST:rcFasting()?RC_REST_FAST:RC_REST_EAT, n=pl.done||0;
  return n%2?A[(n>>1)%A.length]:B[(n>>1)%B.length];
}
function rcBub(t,k){ return '<div class="rc-bub">'+rcFace('s')+'<div><b>'+hesc(k||rcCoach().n)+'</b>'+hesc(t)+'</div></div>'; }

/* the caption on a set: taught in three lines on set 1, one line after, then quiet */
function rcLineAt(ex,el){
  var T=rcTech(ex.n), half=Math.floor((pl.len||ex.dur)/2);
  if(T[3] && el>=half && el<half+5) return 'Tukar sisi sekarang.';
  /* the talk test, once a block, only while the fast is on */
  if(ex.rs===2 && el>=12 && el<20 && rcFasting() && pl.exs[pl.i-1] && pl.exs[pl.i-1].rs===1) return RC_TALK;
  var lv=rlLine(ex,el); if(lv!==null) return lv;   /* by level: ramlevel.js */
  if(ex.rs>1) return el<8?rcWeek(ramK()).f+'.':'';
  if(ex.dur<40) return el<9?T[0]:el<18?T[1]:'';
  return el<7?T[0]:el<16?T[1]:el<23?'Jaga: '+T[2]:'';
}
function rcPaintLine(){
  var ex=pl.exs[pl.i], t=rcLineAt(ex,Math.max(0,(pl.len||0)-pl.left)), el=$('pl-learn');
  if(!el || t===rc.say) return;
  rc.say=t; el.innerHTML=t?rcBub(t):'';
  if(t && pl.running && pl.left>8) rcSpeak(t,false);
}
/* called from the player at each of its moments */
function rcPl(stage,arg){
  if(!rcOn()) return;
  var ex=pl.exs[pl.i], nx, a, set=function(id,t){ var e=$(id); if(e) e.textContent=t; };
  if(stage==='work'){
    set('pl-ph',ex.mfw==='warm'?'Warm-up':pl.meta.uji?'Count':ex.rb?'Block '+ex.rb:'');
    set('pl-mv',ex.mfw==='warm'||pl.meta.uji||!ex.rb?'':'Set '+ex.rs+' / '+ex.rn);
    a=plNextIndex(); if($('pl-next')) $('pl-next').innerHTML=a?'Next: <b>'+hesc(pl.exs[a.i].n)+'</b>':'Last move!';
    if($('pl-segs')) $('pl-segs').innerHTML=rcSegs();
    rc.say=null; rcPaintLine();
  } else if(stage==='tick') rcPaintLine();
  else if(stage==='rest'){
    nx=pl.exs[arg.i];
    set('pl-restmeta',(nx.mfw==='warm'?'Warm-up':pl.meta.uji?'Count your squats':'Block '+nx.rb+' · set '+nx.rs+' / '+nx.rn)+' · '+nx.dur+' s');
    if($('pl-resttip')) $('pl-resttip').innerHTML=rcBub(rcRestLine());
    a=document.querySelector('#pl-rest .rph'); if(a) a.textContent='Rest';
    a=document.querySelector('#pl-rest .rnk'); if(a) a.textContent='Up next';
    a=document.querySelector('#pl-rest .rs'); if(a) a.textContent='Skip';
  } else if(stage==='count'){ if($('pl-cdx')) $('pl-cdx').innerHTML='<span>Starting with</span><b>'+hesc(ex.n)+'</b>'; a=document.querySelector('#pl-cd .cdk'); if(a) a.textContent='Get ready!'; }
  else if(stage==='ready'){
    tvReady();
    a=document.querySelector('#pl-ready .rdk'); if(a) a.textContent=pl.meta.uji?'Count every squat':pl.meta.ram==='one'?'Watch the move':'With '+rcCoach().n;
    nx=Math.max(1,Math.round(pl.exs.reduce(function(s,e){ return s+e.dur+plRestOf(e); },0)/60));
    set('pl-rdm',pl.meta.ram==='one'?'':(rcShort()?'Short version · ':'')+'about '+nx+' min');
    if($('pl-rds')) $('pl-rds').innerHTML='';
    set('pl-rdgo','Start');
    if($('pl-rdf')) $('pl-rdf').innerHTML=pl.meta.ram==='one'?'':rcBub(rcFasting()?'Anda sedang berpuasa. Ikut rentak yang anda masih boleh berbual, dan berhenti kalau pening.':tvLive()?'Tengok saya di TV. Kita mula perlahan.':'Letak telefon supaya anda nampak saya. Kita mula perlahan.');
  } else if(stage==='done') rcDone();
}
/* one bar for each block, as long as the block */
function rcSegs(){
  var B=[], cur=pl.exs[pl.i], i, e, h='';
  for(i=0;i<pl.exs.length;i++){ e=pl.exs[i]; if(!B.length||B[B.length-1].b!==e.rb) B.push({b:e.rb,n:0,d:0}); B[B.length-1].n++; if(i<pl.i) B[B.length-1].d++; }
  for(i=0;i<B.length;i++) h+='<i class="'+(B[i].d===B[i].n?'done':B[i].b===cur.rb?'rcn':'')+'" style="flex:'+B[i].n+';--b:'+Math.round(B[i].d/B[i].n*100)+'%"></i>';
  return h;
}

/* ── the briefing ── */
function rcBriefLines(i){
  var ex=pl.exs[i], key=pl.meta.rk, b=ex.rb, M=[], j, L=[], s=RAM_SESS[key], warm=ex.mfw==='warm', seen=rcSeen(pl.meta.rk+pl.meta.rv+rcC())>1;
  for(j=i;j<pl.exs.length && pl.exs[j].rb===b && pl.exs[j].rs===1;j++) M.push(pl.exs[j]);
  L.push({t:warm?RC_BLOCK_WHY.warm:RC_BLOCK_WHY[key][b-1], s:5, m:-1});
  if(!seen && !warm) M.forEach(function(e,n){ L.push({t:rcTech(e.n)[1], s:6, m:n, ex:e}); });
  L.push({t:warm?'Ikut rentak saya. Jom.':ex.rn+' set, '+s.w+' saat setiap gerakan. Jom.', s:4, m:-1});
  return {title:warm?'Warm-up':'Block '+b+' · '+RC_BLOCK_N[key][b-1], moves:M, lines:L};
}
function rcBrief(i,cb){
  var host=$('play'), B=rcBriefLines(i), o=$('rc-brief');
  if(!host) return cb();
  if(!o){ o=document.createElement('div'); o.id='rc-brief'; o.onclick=function(e){ if(e&&e.stopPropagation) e.stopPropagation(); }; host.appendChild(o); }
  rc.B=B; rc.i=-1; rc.cb=cb; rc.left=0; o.className='on'; host.classList.add('briefing');
  rcBriefNext();
  if(rc.t) clearInterval(rc.t);
  rc.t=setInterval(function(){
    var why=$('pl-why');
    if(document.hidden || (why && why.classList.contains('on'))) return;
    if(--rc.left<=0) rcBriefNext(); else rcBriefClock();
  },1000);
}
function rcBriefLeft(){ var s=rc.left, j; for(j=rc.i+1;j<rc.B.lines.length;j++) s+=rc.B.lines[j].s; return s; }
function rcBriefClock(){ var e=$('rc-bt'); if(e) e.textContent=fmtT(rcBriefLeft()); }
function rcBriefNext(){
  rc.i++; var x=rc.B.lines[rc.i], o=$('rc-brief');
  if(!x || !pl) return rcBriefEnd();
  rc.left=x.s; if(x.ex) setClip(x.ex);
  o.innerHTML='<div class="rcb-top"><span>Briefing</span><em id="rc-bt"></em></div><div class="rcb-t">'+hesc(rc.B.title)+'</div>'+
    '<div class="rcb-l">'+rc.B.moves.map(function(e,n){ return '<div class="'+(n===x.m?'on':'')+'"><i>'+(n+1)+'</i><b>'+hesc(e.n)+'</b><span>'+(e.rn>1?e.rn+' × ':'')+e.dur+' s</span></div>'; }).join('')+'</div>'+
    '<div class="rcb-c">'+rcFace('l')+'<p>'+hesc(x.t)+'</p></div><button onclick="event.stopPropagation();rcBriefEnd()">Skip briefing</button>';
  rcBriefClock(); rcSpeak(x.t,rc.i===0);
}
function rcBriefEnd(){
  if(rc.t){ clearInterval(rc.t); rc.t=null; }
  var o=$('rc-brief'), cb=rc.cb; rc.cb=null;
  if(o){ o.className=''; o.innerHTML=''; } if($('play')) $('play').classList.remove('briefing');
  if(rcVoice() && rc.u){ try{ speechSynthesis.cancel(); }catch(e){} rc.u=null; co.speaking=false; coDuck(false); }
  if(cb && pl) cb();
}
/* Start: the first briefing, then the count-in. True = the coach has it */
function rcStart(go){
  if(!rcOn() || !pl.meta.rk) return false;
  rcSeen(pl.meta.rk+pl.meta.rv+rcC(),1);
  rcBrief(0,function(){ setClip(pl.exs[0]); go(); });
  return true;
}
/* a new block: its briefing stands in for the rest */
function rcBlock(n){
  if(!rcOn() || !pl.meta.rk || pl.exs[n.i].rb===pl.exs[pl.i].rb) return false;
  coSay(['rest'],true);
  rcBrief(n.i,function(){ plGo(n,'rest'); });
  return true;
}
function rcExit(){ rc.cb=null; rcBriefEnd(); rc.say=''; }

/* the end: the coach's word, and tomorrow */
function rcDone(){
  var j=$('rc-dn'), at=$('pl-dn-date'), k=ramK(), a, m={easy:'Too easy',right:'Just right',hard:'Too hard'}, tk=ramSessKey(k+1);
  if(!j && at && at.insertAdjacentHTML){ at.insertAdjacentHTML('afterend','<div id="rc-dn"></div>'); j=$('rc-dn'); }
  if(!j) return;
  if(at) at.textContent=ramDate(ramToday()).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  j.innerHTML=pl.meta.ram==='one'?'':rcBub((rcFasting()?'Siap. Duduk sekejap dan sejukkan badan. Air tunggu azan, ya.':'Siap. Minum sedikit demi sedikit dan rehat.')+
    (tk?' Esok: '+RAM_SESS[tk].n+'.':'')+' Beritahu saya macam mana rasanya tadi.');
  a=document.querySelector('#pl-done .dk'); if(a) a.textContent='Session done!';
  if(pl.meta.uji && $('pl-dn-feel')) $('pl-dn-feel').innerHTML='';   /* a test is counted, not rated */
  a=document.querySelector('#pl-dn-feel .fk'); if(a) a.textContent='How was it?';
  Array.prototype.forEach.call(document.querySelectorAll('#pl-dn-feel button')||[],function(b){ var w=m[b.getAttribute('data-f')]; if(w) b.textContent=w; });
}
/* a finished session opens the team's cheers; a test, or no team yet, goes back where it came from */
function rcAfter(){ var to=rlBack||(rkCan()&&ramTrained()?'cheer':'hari'); rlBack=''; openRam(to); }
