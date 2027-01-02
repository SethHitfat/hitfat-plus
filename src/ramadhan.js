/* ═══════════════ RAMADHAN FIT 30 (Ramadhan 2027) ═══════════════
   27 Nov 2026, Seth: "ni buat progrm baru bukan features". A program of its
   own: sold on its own only (a HITFAT+ membership does not open it: only
   the purchase prog_ramfit does), RM79 at launch, 30 days of
   Ramadhan with 14 days of Prep as a bonus, each day a lesson and a mission.
   Built 26 Nov as features (Seth: "aku nak buat features untuk ramadhan
   nanti", the lakaran in HITFAT-Buddy-teaser/_projek/ramadhan/lakaran, then
   "Ok, teruskan"). Ideas taken from studying the Ramadan Reset guidebook, made
   for Malaysia: a shorter, hotter fast (13–14 hours), bazar Ramadhan, moreh
   after terawih, Raya open houses and puasa enam. Nothing from the book's
   text, recipes or numbers is copied.

     Home          the red band: day of Ramadhan, time to berbuka or imsak
     Today's Plan  water 6 points, Iftar in 2 Steps, the session at the
                   member's own time, fasting today (the old Mod Ramadan row)
     Training      pick a level (Beginner · Regular · Fit, or Move Daily)
                   and a time (five, none in the morning after sahur)
     Water         six points from sahur to bed, each one a glass for the
                   HITFAT Score; today's sweet drinks in teaspoons (drinks.js)
     Iftar         buka kecil → Maghrib → makan utama, the quarter plate,
                   the scan, Peraturan Satu at the bazar, moreh
     My Ramadhan   14 days of Prep, 30 days of Ramadhan, then Syawal with
                   puasa enam

   Prayer times are worked out on the phone from the member's state (JAKIM's
   angles: Subuh 18° since the muzakarah of November 2019, Isyak 18°, 2 minutes ihtiyati, imsak 10 minutes before
   Subuh), within a minute or two of the e-Solat timetable, and the app says
   "anggaran". Ramadhan's dates are the estimate in score2.js (SC_RAMADAN).

   Not here yet: Bara's push reminders (plus-push), the share
   card, a 30-day menu, its own videos and photos. Sold on
   app.hitfat.io/ramadhan since 29 Dec 2026. Inside the app it is hidden again
   (RAM_LIVE=false, 31 Dec 2026, Seth): whoever paid has it, the listed accounts
   have it as if bought, with the demo buttons, and nobody else sees it. ES5. */

var RAM_LIVE=false, RAM_TESTERS=['sethnasser1991@gmail.com','hitfat91@gmail.com'];
var RAM_FIRST='2027-02-08', RAM_PREP=14, RAM_EARLY=49, RAM_DAYS=30, RAM_SYAWAL=30, RAM_STEPS=6000;
/* bought once, kept for good (Seth, 30 Dec 2026: "bayar sekali je, lifetime"): the program runs again every
   Ramadhan, from its Early Start. The dates are SC_RAMADAN's: add the next years there before 2029 is over */
function rfDay1(d){
  var L=typeof SC_RAMADAN!=='undefined'?SC_RAMADAN:[[RAM_FIRST]], i=0;
  while(L[i+1] && d>=ramAdd(L[i+1][0],-RAM_EARLY)) i++;
  return L[i][0];
}
var RAM_DAY1=rfDay1(ramToday());
/* what belongs to one Ramadhan; level, coach, favourites and food choices stay */
var RF_YEARLY=['q','ku','st','baju','ut','six','es','bz','sw','buy'];
function rfNewYear(r){
  var y=r.y||RAM_FIRST, o={}; r.y=RAM_DAY1; if(y===RAM_DAY1) return;
  RF_YEARLY.forEach(function(k){ if(r[k]!==undefined){ o[k]=r[k]; delete r[k]; } });
  if(Object.keys(o).length) (r.past||(r.past={}))[y]=o;
}
/* the program. RM79 now, RM99 after the launch (Seth, 24 Dec); 0 = not on sale. ramshop.js sells it */
var RF_ID='ramfit', RF_NAME='RAMADHAN FIT 30', RF_SUB='30 hari kekal aktif dan sihat masa puasa', RF_SKU='prog_'+RF_ID, RF_PRICE=79, RF_WAS=99;
/* the launch price ends when Prep starts (Seth, 25 Dec): RM99 from RF_RISE, Malaysia time. The page, landing-pay and pay-create hold the same date */
var RF_RISE='2027-01-25';
function rfPrice(){ return RF_PRICE && Date.now()>=Date.parse(RF_RISE+'T00:00:00+08:00') ? RF_WAS : RF_PRICE; }

/* one lesson and one mission a day: [title, lesson, mission]. Plain advice, no health claims */
var RF_LESSON=[
  ['Sahur itu bekalan','Sahur ialah makan terakhir sebelum 13–14 jam puasa. Pilih yang kenyang lama: nasi atau roti dengan telur, ayam atau ikan, dan sayur.','Bangun sahur, minum segelas air dulu.'],
  ['Air sedikit-sedikit','Air tak boleh dikejar sekali gus masa berbuka. Bahagikan dari berbuka sampai sahur: 6 titik dalam Water.','Siapkan 4 daripada 6 titik air.'],
  ['Berbuka 2 langkah','Buka kecil dulu: kurma, air, sup atau buah. Solat Maghrib, baru makan utama. Perut lebih selesa untuk terawih.','Cuba Iftar in 2 Steps malam ini.'],
  ['Masin buat cepat haus','Ikan masin, telur masin, mi segera, kicap dan keropok masa sahur buat anda dahaga lebih awal. Simpan yang masin untuk selepas berbuka, dan sedikit sahaja.','Sahur esok tanpa lauk masin.'],
  ['Pilih waktu latihan','Waktu terbaik ialah waktu yang anda boleh kekal 30 hari. Masa berpuasa, ringan sahaja.','Pilih tahap dan waktu dalam Edit Plan.'],
  ['Tidur yang cukup','Sahur dan terawih memendekkan tidur malam. Tidur awal lepas terawih, dan lelap sekejap siang jika boleh.','Tidur sebelum 11:30 malam.'],
  ['Langkah dikira','Jalan ke surau, jalan lepas terawih, kemas rumah: semua dikira. Tak perlu gym untuk kekal aktif.','Capai 6,000 langkah hari ini.'],
  ['Berat turun, itu air','Minggu pertama penimbang selalunya turun cepat. Sebahagian besarnya air, bukan lemak. Jadi jangan kurangkan makan lagi, dan jangan kecewa bila nombor naik semula masa Raya.','Timbang sekali seminggu sahaja, pada waktu yang sama.'],
  ['Air manis masa berbuka','Sirap, air tebu dan teh tarik biasanya gula paling banyak hari itu. Pilih kurang manis atau segelas sahaja.','Rekod minuman berbuka dalam Water.'],
  ['Bazar Ramadhan','Bazar penuh godaan. Peraturan Satu: 1 kuih, 1 lauk, 1 air. Pilih yang paling anda nak.','Ke bazar dengan Peraturan Satu.'],
  ['Gorengan','Gorengan sekali-sekala tak apa. Kalau hari ini ada karipap, esok pilih lauk bakar, rebus atau masak sup.','Satu hidangan tanpa gorengan hari ini.'],
  ['Pinggan suku-suku','Separuh pinggan sayur atau ulam, suku nasi, suku lauk. Cara mudah tanpa kira kalori.','Makan utama ikut pinggan suku-suku.'],
  ['Moreh lepas terawih','Moreh ialah makan ketiga yang ramai tak kira. Ambil satu, dan scan supaya Bara tahu.','Jika ada moreh, ambil satu sahaja.'],
  ['Hari letih','Ada hari badan tak larat. Pada hari itu, buat Move Daily: jalan 10 minit pun cukup. Rutin tak putus.','Bergerak 10 minit walau letih.'],
  ['Separuh jalan','Dah 15 hari! Lihat kalendar anda: tanda ✓ ialah hari anda berjaya.','Semak kalendar dan sambung rentak.'],
  ['Terawih pun bergerak','Berdiri, rukuk dan sujud dalam terawih ialah pergerakan juga. Bawa botol air ke masjid.','Bawa botol air ke terawih.'],
  ['Sayur dan buah','Tembikai, oren, timun dan tomato banyak air. Tambah satu dalam berbuka atau sahur.','Tambah satu buah atau sayur berair.'],
  ['Kopi dan teh','Kopi atau teh tetap boleh, tapi jangan jadikan ia pengganti air kosong. Minum lepas makan, bukan masa buka kecil.','Ganti satu minuman manis dengan air kosong.'],
  ['Majlis berbuka','Buka puasa di pejabat atau rumah kawan: satu pinggan, mula dengan sayur dan lauk.','Satu pinggan di majlis berbuka.'],
  ['Kekal konsisten','Tak perlu sempurna. Sasaran: kebanyakan hari, bukan setiap hari.','Siapkan sesi atau langkah hari ini.'],
  ['Minggu ketiga','Ramai mula perlahan minggu ini. Kekalkan satu tabiat paling mudah: air atau langkah.','Pilih satu tabiat dan kunci.'],
  ['10 malam terakhir','Masa untuk ibadah lebih. Kalau tidur kurang, pilih Move Daily atau sesi pendek. Tak apa.','Tukar ke sesi pendek jika perlu.'],
  ['Persiapan Raya','Kemas rumah dan membeli-belah pun pergerakan. Jalan kaki di pasar juga dikira.','Jalan kaki semasa membeli-belah.'],
  ['Kuih Raya','Kuih Raya sedap, tapi kecil-kecil itu cepat bertambah. Letak beberapa biji dalam piring, bukan makan dari balang.','Rasa kuih dalam piring, bukan dari balang.'],
  ['Sahur akhir yang baik','Hari-hari terakhir pun sahur tetap penting. Jangan tinggal walau seteguk air.','Sahur hari ini, walau ringkas.'],
  ['Rancang Syawal','Raya sebulan: rumah terbuka hampir setiap minggu. Rancang dari sekarang: satu pinggan setiap rumah.','Fikir satu peraturan untuk rumah terbuka.'],
  ['Puasa enam','Puasa enam boleh disambung dengan tabiat yang sama: sahur, air, berbuka 2 langkah.','Tanda tarikh puasa enam pertama.'],
  ['Selepas Ramadhan','Pilih dua tabiat Ramadhan untuk dibawa: contohnya air 6 titik dan jalan lepas makan malam.','Pilih dua tabiat untuk diteruskan.'],
  ['Hampir sampai','Esok mungkin hari terakhir. Lihat semula kalendar 30 hari anda dan banggalah dengan usaha anda.','Kongsi kemajuan anda dengan seseorang.'],
  ['Hari terakhir','Tahniah, anda dah sampai! Teruskan Raya dengan Raya Mode dan puasa enam dalam Calendar.','Buka Raya Mode dalam Calendar.']];
/* Prep (bonus): seven, so each comes once a week for the two weeks. k=-14 is the first */
var RF_PREP=[
  ['Sedia badan','Bergerak setiap hari selama 2 minggu supaya badan dah biasa sebelum puasa. Hari sibuk, 5 minit pun jadi.','Siapkan sesi hari ini.'],
  ['Pilih waktu','Fikir waktu latihan anda masa Ramadhan nanti, dan pilih tahap dalam Training.','Pilih tahap dan waktu latihan.'],
  ['Kurangkan manis','Mula kurangkan teh tarik atau kopi manis sedikit demi sedikit dari sekarang: kurang manis dulu, kemudian kosong.','Tukar satu minuman ke kurang manis.'],
  ['Botol tepi katil','Letak sebotol air di tepi katil malam ini. Bila Ramadhan nanti, anda minum sebaik sahaja bangun sahur, sebelum ke dapur.','Isi botol dan letak di tepi katil.'],
  ['Masak sekali, makan dua kali','Rebus beberapa biji telur sekali gus dan simpan dalam peti ais. Lauk malam ini, asingkan sebekas untuk esok. Sahur nanti tinggal panaskan.','Rebus telur untuk dua hari.'],
  ['Cuba sahur awal','Cuba bangun awal sekali dua sebelum Ramadhan supaya badan biasa dengan jadual sahur.','Tidur 30 minit lebih awal malam ini.'],
  ['Cuba sebelum sarapan','Minum segelas air, buat Prep 5 perlahan-lahan sebelum sarapan, kemudian makan macam biasa. Anda akan kenal rasa bergerak dengan perut kosong. Pening? Berhenti dan makan. Ada kencing manis atau makan ubat? Tanya doktor dulu.','Satu Prep 5 sebelum sarapan.']];

/* Early Start (25 Dec 2026): whoever buys in January has something to do the same day, not from 25 January.
   Fourteen small habits, before the fast: [title, why, the one thing to do today] */
var RF_EARLY=[
  ['Mula kecil','Tak perlu tunggu Isnin, tak perlu tunggu puasa. Lima minit hari ini lebih baik daripada sejam yang tak jadi.','Siapkan sesi hari ini.'],
  ['Air dulu','Kadang-kadang rasa lapar itu sebenarnya dahaga. Biasakan minum sebelum makan.','Minum segelas air sebelum makan tengah hari dan makan malam.'],
  ['Nasi ikut genggam','Anda tak perlu buang nasi. Cuma tahu berapa banyak: satu genggam penumbuk anda.','Ukur nasi malam ini guna genggam.'],
  ['Jalan lepas makan','Sepuluh minit berjalan selepas makan buat badan rasa lebih ringan, dan langkah pun bertambah.','Jalan 10 minit selepas makan malam.'],
  ['Lauk yang mengenyangkan','Telur, ikan, ayam, tauhu dan tempe bantu anda kenyang lebih lama.','Pastikan ada satu lauk protein setiap kali makan.'],
  ['Tutup skrin awal','Bila kurang tidur, esoknya mudah rasa lapar dan malas bergerak.','Letak telefon 30 minit sebelum tidur.'],
  ['Separuh pinggan sayur','Letak sayur dulu, baru nasi dan lauk. Pinggan nampak penuh, perut pun kenyang.','Satu waktu makan dengan separuh pinggan sayur.'],
  ['Ajak seorang','Lebih mudah kekal bila ada kawan. Pasangan, anak atau kawan pejabat pun boleh.','Ajak seorang buat sesi hari ini dengan anda.'],
  ['Curi langkah','Naik tangga satu tingkat, parkir jauh sikit, bangun setiap jam. Semuanya dikira.','Pilih tangga sekali hari ini.'],
  ['Goreng ke bakar','Lauk yang sama, cara masak lain. Bakar, kukus atau sup guna kurang minyak.','Tukar satu lauk goreng hari ini.'],
  ['Makan perlahan','Rasa kenyang datang lewat sedikit. Kalau laju, kita dah terlebih sebelum sempat rasa.','Letak sudu setiap beberapa suap.'],
  ['Cuba baju raya','Penimbang naik turun setiap hari. Baju lebih jujur. Cuba satu yang sama, sekarang dan nanti.','Cuba sepasang baju raya dan tanda rasanya dalam Calendar.'],
  ['Masih ada puasa ganti?','Lebih tenang masuk Ramadhan bila hutang puasa dah habis. Hari ganti nanti, buat sesi yang ringan sahaja.','Kira baki puasa ganti dan pilih harinya.'],
  ['Terlepas sehari? Tak apa','Satu hari yang tertinggal tak rosakkan apa-apa. Sambung sahaja, tak perlu ganti dua kali.','Buat sesi hari ini, walaupun yang pendek.']];

/* the state capitals, for the prayer times: [key, name, lat, lng] */
var RAM_NEGERI=[
  ['kl','Kuala Lumpur',3.139,101.687],['pj','Putrajaya',2.926,101.696],['sel','Selangor (Shah Alam)',3.073,101.518],
  ['ns','Negeri Sembilan (Seremban)',2.726,101.938],['mel','Melaka',2.189,102.250],['jhr','Johor (Johor Bahru)',1.492,103.741],
  ['phg','Pahang (Kuantan)',3.807,103.326],['trg','Terengganu (Kuala Terengganu)',5.329,103.137],['kel','Kelantan (Kota Bharu)',6.125,102.238],
  ['prk','Perak (Ipoh)',4.597,101.090],['png','Pulau Pinang',5.414,100.329],['kdh','Kedah (Alor Setar)',6.121,100.367],
  ['pls','Perlis (Kangar)',6.441,100.198],['sbh','Sabah (Kota Kinabalu)',5.980,116.073],['swk','Sarawak (Kuching)',1.553,110.359],
  ['lbn','Labuan',5.280,115.241]];

/* the five times to train. "at" turns today's prayer times into the hour of the session */
/* `at` is when the workout starts. Seth, 23 Dec 2026: "biasa lepas magrib orang mkn dlu, jadi mcm x sesuai je
   workout". So nothing is offered right after Maghrib: before iftar, or once the food has settled */
var RAM_SLOTS=[
  {k:'pre',     t:'Before iftar',         s:'Dalam rumah, ringan sahaja. Lepas habis, terus berbuka dan makan dengan tenang.', tag:'Light', w:'Before iftar', y:'Light, then eat', c:'am', at:function(T){ return T.maghrib-0.75; }},
  {k:'iftar2h', t:'2 hours after iftar',  s:'Makan dulu, biar perut turun, baru latih. Sesuai kalau tak ke terawih malam itu.', tag:'No terawih', w:'2 hours after iftar', y:'Food has settled, no terawih', c:'gr', at:function(T){ return T.maghrib+2; }},
  {k:'terawih', t:'After terawih',               s:'Sesi pendek sebelum tidur. Jangan potong tidur terlalu banyak.', tag:'Popular', w:'After terawih', y:'Train, then sleep', c:'ok', at:function(T){ return T.isyak+1.5; }},
  {k:'sahur',   t:'Before sahur',                s:'Untuk yang memang biasa bangun awal. Sahur jadi makan lepas latihan.', tag:'Early', w:'Before sahur', y:'Train, then eat', c:'gr', at:function(T){ return T.imsak-1.25; }}];
/* the times to plan with: until Ramadhan comes, those of its first day (Maghrib is about 15 minutes later in
   February than in December) */
function ramPlanDay(){ var p=ramPhase(); return p==='before'||p==='prep' ? ramBase() : ramToday(); }
function ramSlotAt(x){ return Math.round(x.at(ramTimes(ramPlanDay()))*12)/12; }   /* to five minutes */

/* the levels, for the kind of person each one is (ramlevel.js). Move Daily has no
   session: the day's steps are its training */
var RAM_TIERS=[
  {k:'beg',  e:'New to this',       n:'Beginner',   d:'Gerakan mudah, rehat panjang, coach ajar satu-satu. Tiada lompat.', m:['10–12 min','Long rests','3× a week'], c:'g'},
  {k:'reg',  e:'I train sometimes', n:'Regular',    d:'Kekuatan dan kardio, lepas berbuka atau lepas terawih.', m:['20 min','After iftar','4× a week'], c:'o'},
  {k:'fit',  e:'Already fit',       n:'Fit',        d:'Push up penuh, empat set, rehat 15 saat. Ada cabaran pilihan setiap minggu.', m:['26 min','After iftar','4× a week','Challenge'], c:'r'},
  {k:'walk', e:'Just walking',      n:'Move Daily', d:'Tiada sesi. Sasaran 6,000 langkah: jalan ke surau, jalan lepas terawih, kemas rumah.', m:['6,000 steps','All ages'], c:'g'}];

/* the sessions, three versions each that turn by day; moves from the filmed library.
   [name, warm-up, main moves, rounds, work s, rest s] */
/* these are a man's sessions; a woman's, from her coach's own clips, are in ramcoach.js */
var RAM_WARM=[['Bottle Shoulder Rotation','Bird Dog','Calf Raises','Chair Squat'],
              ['Bird Dog','Dead Bug','Calf Raises','Bodyweight Squat'],
              ['Bottle Shoulder Rotation','Dead Bug','Calf Raises','Chair Squat']];
/* checked against Vimeo's stills on 23 Dec 2026: in the library, Bodyweight and
   Bottle clips show a man; every Chair and Towel clip shows a woman, so none of
   those is here. No man has been filmed stretching: his easy days are slow,
   controlled moves instead */
var RAM_SESS={
  prep:{n:'Ramadhan Prep 5', r:1, w:45, rest:15, warm:false, min:5, v:[
    ['Chair Squat','Incline Push Up (Chair)','Backpack Deadlift','Calf Raises','Bird Dog'],
    ['Reverse Lunges','Wall Push Up','Hip Thrust','Bottle Shoulder Press','Dead Bug'],
    ['Bodyweight Squat','Knee Push Ups','Bottle Bent Over Row','Side Lunges','Plank']]},
  ready:{n:'Iftar Ready 12', r:2, w:40, rest:20, warm:true, min:12, v:[
    ['Chair Squat','Incline Push Up (Chair)','Backpack Deadlift','Bottle Shoulder Press','Calf Raises'],
    ['Reverse Lunges','Wall Push Up','Hip Thrust','Bottle Bent Over Row','Bird Dog'],
    ['Bodyweight Squat','Knee Push Ups','Side Lunges','Bottle Lateral Raises','Dead Bug']]},
  after:{n:'After Iftar 20', r:3, w:40, rest:20, warm:true, min:20, v:[
    ['Bodyweight Squat','Knee Push Ups','Backpack Deadlift','Bottle Bent Over Row','High Knee','Plank'],
    ['Squat Pause','Incline Push Up (Chair)','Hip Thrust','Bottle Shoulder Press','Butt Kick','Side Plank'],
    ['Reverse Lunges','Knee Push Ups','Backpack Good Morning','Bottle Bent Over Row','Fast Feet','Bird Dog']]},
  /* the easy days in the week, and a bonus after terawih: slow, seated or standing */
  stretch:{n:'Terawih Reset 8', r:2, w:35, rest:5, warm:false, min:8, v:[
    ['Bottle Shoulder Rotation','Bird Dog','Hip Thrust','Dead Bug','Calf Raises','Squat Hold'],
    ['Bird Dog','Calf Raises','Dead Bug','Bottle Shoulder Rotation','Hip Thrust','Side Plank'],
    ['Dead Bug','Hip Thrust','Bird Dog','Squat Hold','Bottle Shoulder Rotation','Calf Raises']]}};
/* the same session has no iftar to wait for until the fast is here */
Object.defineProperty(RAM_SESS.after,'n',{enumerable:true,get:function(){ return ramPhase()==='before'||ramPhase()==='prep'?'Full Body 20':'After Iftar 20'; }});
/* the week (Beachbody-style calendar): 1 = the level's session, 0 = Terawih Reset 8.
   Beginner 3 sessions a week, Regular and Fit 4, as the levels say */
var RF_WEEK={beg:[1,0,1,0,1,0,0], reg:[1,1,0,1,1,0,0], fit:[1,1,0,1,1,0,0]};

/* the six water points: [name, when, glasses] */
var RAM_WATER=[['When you wake','imsak',1],['After sahur','imsak',1],['At iftar','maghrib',1],['With dinner','maghrib',1],['Bottle to terawih','isyak',1],['Before bed','tidur',1]];

/* ── who sees it ── */
function ramLive(){ return RAM_LIVE || rfOwned(); }   /* whoever paid is let in, on sale or not */
function ramTester(){ return RAM_TESTERS.indexOf(String(HF.email||'').toLowerCase())>=0; }
/* sold on its own: only the purchase opens it, never HITFAT+; a tester has it as if bought */
function rfOwned(){ return ramTester() || (typeof owns==='function' && owns('prog_'+RF_ID)); }
function rfPriceLabel(){ return rfPrice() ? 'RM'+rfPrice() : 'Harga akan diumumkan'; }
function ramData(){ var r=HF.data.ram||(HF.data.ram={}); if(r.y!==RAM_DAY1) rfNewYear(r); if(!r.days) r.days={}; if(!r.six) r.six=[]; return r; }

/* ── dates: "k" is the day since the 1st of Ramadhan (Prep below 0, Syawal from 30) ── */
function ramISO(dt){ return dt.getFullYear()+'-'+('0'+(dt.getMonth()+1)).slice(-2)+'-'+('0'+dt.getDate()).slice(-2); }
function ramDate(s){ var p=String(s).split('-'); return new Date(+p[0],+p[1]-1,+p[2]); }
function ramAdd(s,n){ var d=ramDate(s); d.setDate(d.getDate()+n); return ramISO(d); }
function ramDiff(a,b){ return Math.round((ramDate(b)-ramDate(a))/864e5); }
function ramToday(){ return ramISO(new Date()); }
/* a tester's demo moves day 1 so that today is the day they picked */
function ramBase(){ var r=ramData(); return (ramTester() && typeof r.demo==='number') ? ramAdd(ramToday(),-r.demo) : RAM_DAY1; }
function ramK(d){ return ramDiff(ramBase(), d||ramToday()); }
function ramPhase(k){ if(k==null) k=ramK(); return k<-RAM_PREP?'before' : k<0?'prep' : k<RAM_DAYS?'ram' : k<RAM_DAYS+RAM_SYAWAL?'syawal' : 'after'; }
function ramOn(){ return ramLive() && ramPhase()==='ram'; }
function ramDay(d,mk){ var r=ramData(); d=d||ramToday(); if(mk && !r.days[d]) r.days[d]={}; return r.days[d]||{}; }
function ramSetDemo(k){ var r=ramData(); if(k===null) delete r.demo; else r.demo=k; HF.save(); ramRefresh(); }

/* ── prayer times (anggaran) ── */
function ramNeg(){ var k=ramData().neg||'kl'; for(var i=0;i<RAM_NEGERI.length;i++) if(RAM_NEGERI[i][0]===k) return RAM_NEGERI[i]; return RAM_NEGERI[0]; }
function ramTimes(d){
  var n=ramNeg(), lat=n[2], lng=n[3], p=String(d||ramToday()).split('-'), y=+p[0], m=+p[1], dd=+p[2], R=Math.PI/180;
  function f360(a){ return a-360*Math.floor(a/360); }
  function f24(h){ return h-24*Math.floor(h/24); }
  if(m<=2){ y-=1; m+=12; }
  var A=Math.floor(y/100), B=2-A+Math.floor(A/4);
  var jd=Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+dd+B-1524.5-lng/360;
  function sun(t){ var D=jd+t-2451545, g=f360(357.529+0.98560028*D), q=f360(280.459+0.98564736*D),
      L=f360(q+1.915*Math.sin(g*R)+0.020*Math.sin(2*g*R)), e=23.439-0.00000036*D,
      ra=f24(Math.atan2(Math.cos(e*R)*Math.sin(L*R),Math.cos(L*R))/R/15);
    return {d:Math.asin(Math.sin(e*R)*Math.sin(L*R))/R, eq:q/15-ra}; }
  function noon(t){ return f24(12-sun(t).eq); }
  function ang(a,t,ccw){ var s=sun(t), T=Math.acos((-Math.sin(a*R)-Math.sin(s.d*R)*Math.sin(lat*R))/(Math.cos(s.d*R)*Math.cos(lat*R)))/R/15; return noon(t)+(ccw?-T:T); }
  var adj=8-lng/15, ih=2/60, subuh=ang(18,5/24,1)+adj+ih;
  return {imsak:subuh-10/60, subuh:subuh, zohor:noon(.5)+adj+ih, maghrib:ang(0.833,.75,0)+adj+ih, isyak:ang(18,.75,0)+adj+ih};
}
function ramClock(h){ var m=Math.round(h*60), H=Math.floor(m/60)%24, M=m%60, ap=H<12?'am':'pm', h12=H%12||12; return h12+':'+('0'+M).slice(-2)+' '+ap; }
function ramNowH(){ var n=new Date(); return n.getHours()+n.getMinutes()/60+n.getSeconds()/3600; }
function ramLeft(h){ var m=Math.max(0,Math.round(h*60)), H=Math.floor(m/60), M=m%60; return H?(H+'h '+M+'m'):(M+' min'); }

/* ── training ── */
/* the names before 23 Dec 2026 may still be saved */
var RAM_TIER_OLD={easy:'walk',medium:'beg',hard:'reg'};
function ramTier(){ var t=ramData().tier||''; return RAM_TIER_OLD[t]||t; }
/* what we would pick for them: the light one before iftar, the strong one after terawih */
function ramSlotBest(){ return ramTier()==='beg'?'pre':'terawih'; }
function ramSlot(){
  var f=function(k){ return RAM_SLOTS.filter(function(s){ return s.k===k; })[0]; };
  return f(ramData().slot) || f(ramSlotBest());   /* 'maghrib' may still be saved from before */
}
/* before the fast (29 Dec 2026): the level's own session on three days a week, counted from the day the
   member picked a level, so the first day is always a whole one; Prep 5 on the others and on the eve.
   It was 5 or 10 minutes for everyone, while the sales page had just shown Regular 20 and Fit 26 */
var RF_OWN={beg:'first',reg:'after',fit:'power'};
function rfEarly(k){
  var t=ramTier(), s=ramData().es, d; if(!RF_OWN[t]) return 'prep';
  d=s?k-ramDiff(ramBase(),s):k;
  if(s && d===0) return RF_OWN[t];
  return RF_WEEK.beg[((d%7)+7)%7] && k<-1 ? RF_OWN[t] : 'prep';
}
/* nothing strong is done fasting: before berbuka every level gets a light one */
function ramSessKey(k){
  if(k==null) k=ramK();
  var ph=ramPhase(k);
  if(ph==='before' || ph==='prep') return rfEarly(k);
  if(ph!=='ram') return '';
  var t=ramTier(); if(!RF_WEEK[t]) return '';
  return rrSess(k,t,ramSlot().k==='pre');
}
function ramEx(n,dur,rest){
  var w=typeof rcEx==='function' && rcEx(n,dur,rest); if(w) return w;
  if(typeof mfEx==='function') return mfEx(n,dur,rest,'');
  var e=DB.filter(function(x){ return x.n===n && x.v; })[0]||{};
  return {n:n, v:e.v||'', m:e.m||'Full Body', t:e.t||'full', dur:dur, rest:rest, eq:'Bodyweight'};
}
function ramV(k){ return ((k%3)+3)%3; }
function ramExercises(key,k,short){ return RAM_SESS[key] ? rcBuild(key,ramV(k)%RAM_SESS[key].v.length,short) : []; }
function ramMinutes(key,k,short){ return Math.round(ramExercises(key,k,short).reduce(function(a,e){ return a+e.dur+(e.rest||0); },0)/60); }
function ramPlay(){
  var k=ramK(), key=ramSessKey(k);
  if(!key){ openRam('latih'); return; }
  startWorkout(ramExercises(key,k,rcShort()),{rounds:1, name:RAM_SESS[key].n, key:'ram-'+key+'-'+ramToday(), ram:1, rk:key, rv:ramV(k)});
}
function ramTrained(d){ return typeof scWorkouts==='function' && scWorkouts(d||ramToday())>0; }
function ramSetTier(t){ rlSetTier(t); toast(t==='walk'?'Move Daily: 6,000 langkah sehari 🚶':'Tahap disimpan: '+RL_NAME[t]); ramRefresh(); }
function ramSetSlot(s){ ramData().slot=s; HF.save(); toast('Training time: about '+ramClock(ramSlotAt(ramSlot()))); ramRefresh(); }
function ramSetNeg(v){ ramData().neg=v; HF.save(); ramRefresh(); }

/* ── water: each point is one glass in the HITFAT Score ── */
function ramWaterN(d){ var w=ramDay(d).w||0, n=0, i; for(i=0;i<RAM_WATER.length;i++) if(w&(1<<i)) n++; return n; }
function ramWaterTap(i){
  var o=ramDay(null,1), all=HF.data.daily||(HF.data.daily={}), d=ramToday(), dy=all[d]||(all[d]={water:0,steps:0}), bit=1<<i;
  if((o.w||0)&bit){ o.w&=~bit; dy.water=Math.max(0,(dy.water||0)-RAM_WATER[i][2]); }
  else { o.w=(o.w||0)|bit; dy.water=(dy.water||0)+RAM_WATER[i][2]; if(ramWaterN()===RAM_WATER.length && typeof scBanner==='function') scBanner('6 / 6 titik air 💧','Bara bangga dengan anda. Esok kita buat lagi!'); }
  HF.save(); ramRefresh();
}
function ramSugarTsp(){ if(typeof drToday!=='function') return 0; var g=drToday().reduce(function(a,x){ return a+(x.sugar||0); },0); return Math.round(g/4); }

/* ── Iftar in 2 Steps ── */
function ramIftarTap(i){
  var o=ramDay(null,1), bit=1<<i;
  if((o.i||0)&bit) o.i&=~bit; else { o.i=(o.i||0)|bit; if(i===0) o.it=Date.now(); }
  HF.save(); ramRefresh();
}
function ramPrayLeft(){ var o=ramDay(); if(!o.it || ((o.i||0)&2)) return 0; return Math.max(0,15*60-Math.round((Date.now()-o.it)/1000)); }

/* ── Syawal: puasa enam ── */
function ramSixTap(){
  var r=ramData(), d=ramToday(), i=r.six.indexOf(d);
  if(i>=0) r.six.splice(i,1); else if(r.six.length<6){ r.six.push(d); if(r.six.length===6 && typeof scBanner==='function') scBanner('Puasa enam: lengkap 🌙','Tahniah! Enam hari dah siap.'); }
  HF.save(); ramRefresh();
}

function ramImg(p){ return '/img/mascot/anim/'+p+'.png'; }

/* ── Home: the card ── */
function ramBandData(){
  var ph=ramPhase(), k=ramK(), T=ramTimes(), h=ramNowH(), kick='', big='', sub='', at='';
  if(ph==='before'){ kick='Early Start'; big='Ramadhan in '+rrN(-k,'day'); sub='Start today · Prep from '+ramNice(ramAdd(ramBase(),-RAM_PREP)); at='Early Start is open'; }
  else if(ph==='prep'){ kick='Prep · Day '+(RAM_PREP+k+1)+' / '+RAM_PREP; big='Ramadhan in '+rrN(-k,'day'); sub=RAM_SESS[ramSessKey()].min+'-minute session today · '+ramNice(ramBase())+' (estimated)'; at='About '+ramNice(ramBase()); }
  else if(ph==='ram'){
    kick='Ramadhan · Day '+(k+1)+' / '+RAM_DAYS;
    if(h<T.imsak){ big='Imsak in <span id="ram-cd">'+ramLeft(T.imsak-h)+'</span>'; sub='Imsak '+ramClock(T.imsak)+' · Subuh '+ramClock(T.subuh); at='Imsak '+ramClock(T.imsak); }
    else if(h<T.maghrib){ big='Iftar in <span id="ram-cd">'+ramLeft(T.maghrib-h)+'</span>'; at='Maghrib '+ramClock(T.maghrib); sub=at+' · Imsak tomorrow '+ramClock(ramTimes(ramAdd(ramToday(),1)).imsak); }
    else { big='Selamat berbuka 🌙'; at='Isyak '+ramClock(T.isyak); sub=at+' · Imsak tomorrow '+ramClock(ramTimes(ramAdd(ramToday(),1)).imsak); }
  }
  else if(ph==='syawal'){ kick=k===RAM_DAYS?'1 Syawal (estimated)':'Syawal · Day '+(k-RAM_DAYS+1); big=k===RAM_DAYS?'Selamat Hari Raya!':'Puasa enam '+ramData().six.length+' / 6'; sub='Maaf zahir batin dari HITFAT 🤍'; at='Maaf zahir batin 🤍'; }
  /* (25 Dec 2026) after Syawal the program still opens: this was null, and the page stayed black */
  else { kick='Program complete'; big='See you next Ramadhan'; sub='Your workouts and recipes stay here'; }
  return {kick:kick,big:big,sub:sub,at:at};
}
/* (24 Dec 2026) one card in the program's own look, in place of the red band
   and Bara's box under it. Seth: "card di homepage … Ramadan tu dia tak kemas".
   The day, the one time that matters now, and today's workout with one button. */
function ramBand(){
  var x=ramBandData(); if(!x) return '';
  var ph=ramPhase(), k=ramK(), T=ramTimes(), w=ruOfDay(k), lock=ruLock(w), ill=rcFeel()==='ill', p=ph==='ram'?(k+1)/RAM_DAYS*100:0, t='', m='', go='openRam()', b='Open';
  if(ph==='before' && !ramTier()){ t='Start today'; m='Pick your level first'; go="openRam('mula')"; b='Start'; }
  else if(ph==='syawal'){ t='Puasa enam '+ramData().six.length+' / 6'; m='Raya Mode is open'; go="openRam('kal')"; }
  else if(ramTrained()){ t='Today’s workout'; m='Completed'; b=''; }
  else if(ill){ t='Rest today'; m='The plan waits for you'; }
  else if(w){ t=RAM_SESS[w.key].n; m=ramMinutes(w.key,w.v,rcShort())+' min · '+(ph==='ram'&&lock?'after iftar':ph==='ram'&&ramSlotAt(ramSlot())>ramNowH()?'about '+ramClock(ramSlotAt(ramSlot())):'at home'); go=lock?"openRam('w:"+w.id+"')":'ramPlay()'; b=lock?'View':'Start'; }
  else if(ramTier()){ t='Move Daily'; m=RAM_STEPS.toLocaleString('en-US')+' steps today'; }
  else { t='Pick your level'; m='Beginner, Regular or Fit'; go="openRam('latih')"; b='Pick'; }
  return '<div class="ramb is-'+rcC()+'" onclick="openRam()"><div class="ramb-ph" style="background-image:url(\''+rcCoach().hero+'\')"></div>'+
    '<div class="ramb-t"><span class="ramb-n">'+RF_NAME+'</span><b class="ramb-big">'+x.big.replace(' 🌙','')+'</b><span class="ramb-sub">'+hesc(x.at||x.sub)+'</span></div>'+
    (p?'<div class="ramb-d"><i><u style="width:'+p.toFixed(1)+'%"></u></i><span>Day '+(k+1)+' / '+RAM_DAYS+'</span><span>Raya in '+rrN(RAM_DAYS-k,'day')+'</span></div>':'')+
    '<div class="ramb-go"><div><b>'+hesc(t)+'</b><span>'+hesc(m)+'</span></div>'+(b?'<button onclick="event.stopPropagation();'+go+'">'+b+'</button>':'<em aria-hidden="true">✓</em>')+'</div></div>';
}
function ramNice(s){ return ramDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'short'}); }
function ramFasted(){ var all=HF.data.daily||{}, b=ramBase(), n=0, i; for(i=0;i<RAM_DAYS;i++){ var o=all[ramAdd(b,i)]; if(o&&o.ram) n++; } return n; }
function ramHomeCard(){
  if(!ramLive() || !rfOwned()) return '';
  /* (25 Dec 2026) whoever has paid sees it from that day: it used to stay away until 11 Jan */
  if(ramPhase()==='after') return '';
  try{ (new Image()).src='/img/brand/hfplus-duo.png'; }catch(e){} /* the first second of the program shows it */
  return '<div class="ramh">'+ramBand()+'</div>';
}

/* the Program row on Home: for someone who has not bought it, while it is sold;
   after Syawal for whoever has, as the card on top is gone by then */
function rfHomeTile(){
  var ph=ramPhase(), own=rfOwned(); if(!ramLive() || (own ? ph!=='after' : !rfSelling())) return '';
  return typeof hpoTile==='function' ? hpoTile({t:RF_NAME, kick:own?'Yours':rfPrice()?'RM'+rfPrice():'Coming soon', lv:'30 days · men & women', pal:'red', glyph:'moon', go:'openRam()'}) : '';
}

/* ── Today's Plan rows (score2.js scPlanHTML) ── */
function ramPlanRows(){
  if(!ramLive() || !rfOwned()) return [];
  var ph=ramPhase(), rows=[], k=ramK(), key=ramSessKey(k), dy=(typeof scDaily==='function')?scDaily():{};
  /* (24 Dec 2026) today's workout is on the card right above, with its own button: not twice */
  if(ph!=='ram') { if(ph==='syawal') rows.push({ic:'moon', t:'Puasa enam '+ramData().six.length+' / 6', s:'Mark the days you fast', done:ramData().six.indexOf(ramToday())>=0, go:'ramSixTap()', b:'Mark'}); return rows; }
  var wn=ramWaterN();
  rows.push({ic:'water', t:'Water '+wn+' / 6', s:wn<6?'Next: '+RAM_WATER[ramNextWater()][0].toLowerCase():'All six done', done:wn>=6, go:"openRam('air')", b:'Open'});
  rows.push({ic:'food', t:'Iftar in 2 Steps', s:'Small bite → Maghrib → main meal', done:((ramDay().i||0)&3)===3, go:"openRam('buka')", b:'Open'});
  if(!key) rows.push({ic:'steps', t:'Steps '+(dy.steps||0).toLocaleString('en-US')+' / '+RAM_STEPS.toLocaleString('en-US'), s:'Walking to the surau counts', done:(dy.steps||0)>=RAM_STEPS, go:"openRam('hari')", b:''});
  rows.push({ic:'moon', t:dy.ram?'Fasting today ✓':'Fasting today', s:'Mark it once you have broken your fast', done:!!dy.ram, go:'scRamToggle()', b:dy.ram?'':'Mark'});
  return rows;
}
function ramNextWater(){ var w=ramDay().w||0, i; for(i=0;i<RAM_WATER.length;i++) if(!(w&(1<<i))) return i; return RAM_WATER.length-1; }

/* ── the Ramadhan page ── */
var ramSeg='hari', ramPick=null, _ramTick=null;
function openRam(seg){
  if(!ramLive()) return;
  if(RF_OWN[ramTier()] && !ramData().es && ramK()<0){ ramData().es=ramToday(); HF.save(); }   /* a level picked before 29 Dec 2026 */
  hidePanels(); hcOn=false; rkUse('a'); rfPeek=false; $('ramp').style.display='block';
  ramSeg=seg||(ramTier()?'hari':'mula'); ramPick=null; rrStep=0; rlQ=0; rfVidOn=false;
  renderRam(); $('screen').scrollTop=0;
}
function ramBack(){ switchTab(curTab||'home'); }
/* (31 Dec 2026, Seth) whoever has the program: the app opens on it, from the day they paid to the last day of the fast,
   then on Home again (2 Jan 2027, Seth: the test accounts open on Home). Once a launch, and not when something else is about to open (a tapped reminder, a class link,
   a payment, Redline's own door). The mark at the top left goes to Home */
var ramIn=0, ramInNew=false;
function ramEnter(){
  if(ramIn || !HF.data.onboarded || !rfOwned() || ramTester() || ['before','prep','ram'].indexOf(ramPhase())<0) return false;
  ramIn=1; curTab='home';
  try{ if(typeof rlDoor==='function' && rlDoor()) return false;
    if(['hf_buy','hf_push_go','hf_kelas_go','hf_plus_pending'].some(function(k){ return localStorage.getItem(k); })) return false; }catch(e){}
  _ruSpl=true;   /* the app's own splash has just been there */
  ramInNew=!ramTier(); openRam(); return true;
}
/* the account's data has arrived from the server: the page that opened by itself shows it */
function ramFresh(){
  var p=$('ramp'); if(!p || p.style.display!=='block' || !ramLive()) return;
  if(ramInNew && ramSeg==='mula' && !rrStep && ramTier()) ramSeg='hari';
  ramInNew=false; if(ramSeg==='hari') renderRam();
}
function ramSet(x){ ruSh=''; if(x!==ramSeg && x==='hari' && ramSeg.indexOf('w:')!==0) ramPick=null; if(x==='mula' && ramSeg!=='mula' && ramSeg!=='g:selamat') rrStep=0; if(x!=='mula') rfVidOn=false; ramSeg=x; renderRam(); try{ $('screen').scrollTop=0; }catch(e){} }
function ramRefresh(){
  if($('ramp') && $('ramp').style.display==='block') renderRam();
  if(typeof renderHome==='function' && $('home') && $('home').style.display!=='none') renderHome();
}
function renderRam(){
  var el=$('ramp-body'); if(!el) return;
  _ruOn=true; ruPaintTheme(true);
  if(hcOn){ hcRender(el); return; }
  $('ramp').className='pad'+(rfShopOn()?' lx-in is-jual':rcSex()?' lx-in is-'+(ramSeg.indexOf(':')>0?ramSeg.split(':')[0]:ramSeg):'');
  if(rfShopOn()){ el.innerHTML=rfSalesHTML(); rfShopNav(); return; }
  if(!rcSex()){ el.innerHTML=rcGateHTML(); ruNav(''); return; }
  var h=ruHead(ramSeg);
  var sg=ramSeg;
  h+= sg==='mula' ? rfStartHTML() : sg==='hari' ? rfTodayHTML() : sg==='coach' ? rkHubHTML() : sg==='chat' || sg.indexOf('t:')===0 ? rkRoomHTML() : sg==='cheer' ? rkCheerHTML() : sg==='kata' ? rkKataHTML() : sg==='dm' ? rkDmHTML() : sg==='wk' ? rfWorkoutsHTML() : sg.indexOf('w:')===0 ? rfWkHTML(sg.slice(2)) :
      sg==='kal' ? ramCalHTML() : sg==='makan' ? rnTodayHTML() : sg==='menu' ? rnMenuHTML() : sg==='beli' ? rnBuyHTML() : sg==='panduan' ? rnGuidesHTML() : sg==='bazar' ? bzHTML() : sg.indexOf('d:')===0 ? rnDishHTML(sg.slice(2)) : sg.indexOf('sw:')===0 ? rnSwapHTML(sg.slice(3)) : sg==='bahan' ? rfMatHTML() : sg==='siapa' ? rcWhoHTML() : sg==='uji' ? rlTestHTML() : sg==='cetak' ? rfPrintHTML() :
      sg.indexOf('g:')===0 ? rfGuideHTML(sg.slice(2)) : sg==='air' ? ramWaterHTML() : sg==='buka' ? ramIftarHTML() : ramTrainHTML();
  if(sg==='latih') h+=ramSettingsHTML();
  el.innerHTML=h; ruNav(sg); if(sg==='hari') ruCentre(); rkShown(sg);
  ramTickStart();
}
function ramTickStart(){
  if(_ramTick) return;
  _ramTick=setInterval(function(){
    var cd=$('ram-cd'), pr=$('ram-pray'), pc=$('ru-cd'), ub=$('ru-bar');
    if(!cd && !pr && !pc){ clearInterval(_ramTick); _ramTick=null; return; }
    var T=ramTimes(), h=ramNowH();
    if(ub) ub.style.width=ruBarP(T,h).toFixed(1)+'%';
    if(pc) pc.textContent=ramLeft(T.maghrib-h);
    if(cd) cd.textContent=ramLeft((h<T.imsak?T.imsak:T.maghrib)-h);
    if(pr){ var s=ramPrayLeft(); pr.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2); }
  },1000);
}

function ramTrainHTML(){
  var t=ramTier(), s=ramSlot(), k=ramK(), key=ramSessKey(k), h='';
  h+='<div class="ram-h">Ramadhan Training</div><div class="ram-p">30 days · pick your level. <a onclick="openRam(\'mula\');rrGo(1)">Not sure? 3 quick questions</a></div>';
  h+=RAM_TIERS.map(function(x){
    return '<div class="ram-lvl ram-'+x.c+(t===x.k?' on':'')+'" onclick="ramSetTier(\''+x.k+'\')"><div class="ram-lvl-e">'+x.e+(t===x.k?' · YOUR LEVEL':'')+'</div>'+
      '<div class="ram-lvl-n">'+x.n+'</div><div class="ram-lvl-d">'+hesc(x.d)+'</div><div class="ram-lvl-m">'+x.m.map(function(m){ return '<span>'+m+'</span>'; }).join('')+'</div></div>';
  }).join('');
  if(t && t!=='walk'){
    h+='<div class="ram-h" id="ru-time" style="margin-top:20px">When will you train?</div><div class="ram-p">Pick one. You can change it any time.</div>';
    h+=RAM_SLOTS.map(function(x){
      var dis=(t!=='beg' && x.k==='pre');
      return '<div class="ram-opt'+(s.k===x.k?' on':'')+'" onclick="ramSetSlot(\''+x.k+'\')"><span class="ram-radio"></span><div class="ram-opt-b"><b>'+hesc(x.t)+'</b>'+
        '<span>'+hesc(dis?'Sesi kuat tak dibuat masa berpuasa. Waktu ni anda dapat sesi ringan 12 minit.':x.s)+'</span><em>'+'Start about '+ramClock(ramSlotAt(x))+'</em></div><span class="ram-tag ram-t-'+x.c+'">'+x.tag+'</span></div>';
    }).join('');
  }
  h+='<div class="ram-warn">☀️ Cuaca Malaysia panas. Masa berpuasa, jangan latihan berat dan jangan latih di luar. Kalau tak boleh sebut satu ayat penuh, perlahankan. Rasa pening, loya atau berdebar: berhenti, duduk, dan berbuka jika perlu. Ada sakit atau ubat? Tanya doktor dulu.</div>';
  if(key) h+='<button class="ram-go" onclick="ramPlay()">'+glyph('play')+'Start '+RAM_SESS[key].n+' · '+ramMinutes(key,k)+' min</button>';
  h+=ramBaraHTML('walk', t==='walk'?'Tak sempat latih pun takpe. Jalan ke surau pun dah kira langkah anda!':'Pilih waktu yang anda boleh kekal 30 hari. Konsisten lebih penting dari berat.');
  return h;
}

function ramWaterHTML(){
  var o=ramDay(), w=o.w||0, n=ramWaterN(), T=ramTimes(), nx=ramNextWater(), C=2*Math.PI*52, tsp=ramSugarTsp(), h='';
  var when={imsak:'before imsak '+ramClock(T.imsak), maghrib:'Maghrib '+ramClock(T.maghrib), isyak:'Isyak '+ramClock(T.isyak), tidur:'before bed'};
  h+='<div class="ram-h">Water · Ramadhan</div><div class="ram-p">Six points from sahur to bedtime, one glass each.</div>';
  h+='<div class="ram-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="ram-ring-bg"/><path d="M60 8a52 52 0 1 1 0 104a52 52 0 1 1 0-104" class="ram-ring-fg" stroke-dasharray="'+(C*n/6).toFixed(1)+' '+C.toFixed(1)+'"/></svg><div><b>'+n+'/6</b><span>glasses</span></div></div>';
  h+='<div class="ram-card">'+RAM_WATER.map(function(x,i){ var on=!!(w&(1<<i));
    return '<div class="ram-li" onclick="ramWaterTap('+i+')"><span class="ram-chk'+(on?' on':'')+'"></span><div class="ram-li-b"><b>'+x[0]+'</b><span>'+x[2]+' glass · '+when[x[1]]+'</span></div>'+(!on&&i===nx&&n<6?'<span class="ram-tag ram-t-red">Next</span>':'')+'</div>'; }).join('')+'</div>';
  if(tsp>0) h+='<div class="ram-warn ram-warn-r" onclick="drOpen(\'sirap\')">🌸 Air manis hari ini ≈ '+tsp+' sudu teh gula (anggaran). Esok cuba "kurang manis" atau air kosong?</div>';
  else h+='<div class="ram-note">Minum sirap, air tebu atau teh tarik masa berbuka? <a onclick="drOpen(\'sirap\')">Rekod di sini</a> dan Bara kira gulanya.</div>';
  h+=ramBaraHTML('water', n>=6?'6 / 6! Bara bangga dengan anda.':'Anda dah '+n+'/6. '+(nx===4?'Jangan lupa bawa botol ke terawih ya.':'Sikit-sikit, lama-lama penuh.'));
  return h;
}

function ramIftarHTML(){
  var o=ramDay(), i=o.i||0, left=ramPrayLeft(), h='';
  h+='<div class="ram-h">Iftar in 2 Steps</div><div class="ram-p">Selamat berbuka 🌙</div><div class="ram-card">';
  h+='<div class="ram-step" onclick="ramIftarTap(0)"><span class="ram-no">1</span><div class="ram-li-b"><b>Small bite</b><span>1–3 dates · 1–2 glasses of water · soup or fruit</span></div><span class="ram-chk'+(i&1?' on':'')+'"></span></div>';
  h+='<div class="ram-step"><span class="ram-no ram-no-g">'+glyph('clock')+'</span><div class="ram-li-b"><b>Maghrib first</b><span>Give your stomach a short rest</span></div>'+
     ((i&1)&&!(i&2)?'<span class="ram-timer" id="ram-pray">'+Math.floor(left/60)+':'+('0'+left%60).slice(-2)+'</span>':'')+'</div>';
  h+='<div class="ram-step" onclick="ramIftarTap(1)"><span class="ram-no">2</span><div class="ram-li-b"><b>Main meal</b><span>One plate, split as below</span></div><span class="ram-chk'+(i&2?' on':'')+'"></span></div>';
  h+='<div class="ram-plate-row"><div class="ram-plate"></div><div class="ram-legend"><div><i class="g"></i>Half vegetables / ulam</div><div><i class="y"></i>A quarter rice</div><div><i class="r"></i>A quarter protein (chicken, fish, egg)</div></div></div>';
  h+='<button class="ram-go" onclick="openScan(\'meal\')">'+glyph('photo')+'Scan my plate</button>'+(i&2?'<div class="ram-note">Nak tambah? Tunggu 20 minit dulu, rasa kenyang datang lewat. <a onclick="ramSet(\'g:kawal\')">Makan secukupnya</a></div>':'')+'</div>';
  h+='<div class="ram-card">'+
    '<div class="ram-li" onclick="bzOpen()"><span class="ram-ico">🛍️</span><div class="ram-li-b"><b>Bazar Mode: Peraturan Satu</b><span>1 lauk, 1 kuih, 1 air. Pilih di sini sebelum pergi.</span></div></div>'+
    '<div class="ram-li"><span class="ram-ico">🍵</span><div class="ram-li-b"><b>Moreh lepas terawih</b><span>Ambil satu sahaja · scan supaya dikira</span></div></div>'+
    '<div class="ram-li"><span class="ram-ico">🍳</span><div class="ram-li-b"><b>Sahur kilat (10 minit)</b><span>Telur rebus + roti, oat + kurma, atau nasi semalam + lauk. Air segelas dulu.</span></div></div></div>';
  h+=ramBaraHTML('meal', (i&3)===3?'Berbuka cara HITFAT: siap! Perut selesa untuk terawih.':'Pelan-pelan makan. Bara tunggu anda habis solat dulu.');
  return h;
}

/* the session's short name on a calendar day */
function rfShort(key){ return /[LHX]$/.test(key)?RAM_SESS[key].n:key==='first'?'10 min':key==='power'?'26 min':key==='ready'?'12 min':key==='after'?'20 min':key==='stretch'?'Reset 8':key==='prep'?'Prep 5':ramTier()==='walk'?'Walk':''; }

function ramBaraHTML(pose,txt){ return '<div class="ram-bara"><img src="'+ramImg(pose)+'" alt=""><div><b>Bara</b>'+hesc(txt)+'</div></div>'; }
/* the program's own light or dark; the rest of the app keeps its Appearance */
function ramTheme(t){ var s=$('screen'), y=s?s.scrollTop:0; ramData().th=t; HF.save(); renderRam(); if(s) s.scrollTop=y; }
function ramSettingsHTML(){
  var neg=ramNeg()[0], h='<div class="ram-set"><div class="ram-sec">Prayer times</div>'+
    '<select class="inp" onchange="ramSetNeg(this.value)">'+RAM_NEGERI.map(function(n){ return '<option value="'+n[0]+'"'+(n[0]===neg?' selected':'')+'>'+n[1]+'</option>'; }).join('')+'</select>'+
    '<div class="ram-p" style="margin-top:6px">Waktu dikira di telefon (anggaran, beza 1–2 minit). Ikut azan masjid atau JAKIM untuk waktu tepat. Tarikh Ramadhan juga anggaran sehingga pengumuman rasmi.</div>';
  h+=rcCoachSetting()+'<div class="ram-sec">Appearance</div><div class="ram-demo">'+[['dark','Dark'],['light','Light']].map(function(x){
    return '<button class="'+(ruTheme()===x[0]?'on':'')+'" onclick="ramTheme(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>';
  if(ramTester()){
    var dm=ramData().demo;
    h+='<div class="ram-sec">Demo (testers only)</div><div class="ram-demo">'+[['Off',null],['Prep D5',-10],['Day 1',0],['Build',9],['Day 12',11],['Shape',16],['Shine',23],['Day 30',29],['Raya',30],['Syawal D8',37]].map(function(x){
      return '<button class="'+(dm===x[1]||(x[1]===null&&typeof dm!=='number')?'on':'')+'" onclick="delete ramData().st;ramSetDemo('+(x[1]===null?'null':x[1])+')">'+x[0]+'</button>'; }).join('')+'<button onclick="rfPeekGo()">Sales page</button></div>';
  }
  return h+'</div>';
}


/* ── RAMADHAN FIT 30: the day ── */
function rfLessonOf(k){ return k<-RAM_PREP ? RF_EARLY[((k%14)+14)%14] : k<0 ? RF_PREP[((k%RF_PREP.length)+RF_PREP.length)%RF_PREP.length] : RF_LESSON[Math.min(k,RAM_DAYS-1)]; }
function rfOpenDay(k){ ramPick=k; ramSeg='hari'; renderRam(); try{ $('screen').scrollTop=0; }catch(e){} }
/* ══ The program laid out like a streaming program page (Seth, 27 Nov 2026:
   "konsep penyusunan semua kita tiru macam Beachbody on demand"): Start Here,
   Today, Workouts, Calendar, Nutrition, Materials. Only the way it is laid
   out is borrowed; the names, look and words are HITFAT's. Every move plays
   the filmed HITFAT+ library clip (Seth: "kan ada video database yang
   hitfat+ sebelum ni"). ══ */
var RF_TABS=[['mula','Start Here'],['hari','Workout'],['coach','Chat'],['wk','All Workouts'],['kal','Calendar'],['makan','Nutrition'],['bahan','Materials'],['menu','30-day menu']];
var RF_NUTRI_G=['sahur','porsi','kawal','garam','bazar','manis','timbang','tidur'];
function rfParent(sg){
  if(sg==='latih' || sg==='mula' || sg==='bahan') return 'hari';
  if(sg.indexOf('w:')===0) return ruFrom;
  if(sg==='wk') return 'hari';
  if(sg.indexOf('d:')===0 || sg.indexOf('sw:')===0) return rnFrom;
  if(sg==='air' || sg==='buka' || sg==='menu' || sg==='beli' || sg==='panduan' || sg==='bazar') return 'makan';
  if(sg==='cetak' || sg==='uji') return 'kal';
  if(sg==='siapa' || sg==='g:faq' || sg==='chat' || sg==='kata' || sg==='dm' || sg==='cheer') return 'coach';
  if(sg.indexOf('t:')===0) return 'chat';
  if(sg.indexOf('g:')===0) return RF_NUTRI_G.indexOf(sg.slice(2))>=0 ? 'makan' : 'bahan';
  return sg;
}
function rfTabName(k){ for(var i=0;i<RF_TABS.length;i++) if(RF_TABS[i][0]===k) return RF_TABS[i][1]; return 'Back'; }

/* ── Start Here: its four screens are in ramroad.js; this is the video on the first ── */
var RF_VIDEO={v:'1235197860', t:'Puasa & pemakanan', s:'Nutrition Academy · 3 minit', pic:'/img/academy/m5.jpg'}, rfVidOn=false;
function rfVid(){ rfVidOn=true; renderRam(); }
/* ── Workouts: the list, the pages and the search are in ramui.js ── */
var RF_WK=[];
function rfWk(id){ for(var i=0;i<RF_WK.length;i++) if(RF_WK[i].id===id) return RF_WK[i]; return null; }
function rfWkName(w){ var S=RAM_SESS[w.key]; return S.n+(S.v.length>1?' '+'ABC'.charAt(w.v):''); }
/* a woman sees, on every tile, the coach who is in her videos: stills from the
   MAK2FIT clips, not the poster's model (Seth, 23 Dec 2026: "guna wanita dalam video") */
function rfWkPic(w){ return rcC()==='w' ? '/img/p/ram/w-'+w.w+'.jpg' : '/img/p/ram/m-'+w.pic+'.jpg'; }
/* plain===true: a warm-up move, without its lighter or harder way */
function rfMoveRow(n,plain){
  var e=ramEx(n,30,0);
  return '<div class="ram-li" onclick="rfPreview(\''+String(n).replace(/'/g,"\\'")+'\')"><span class="rf-mv">'+glyph('play')+'</span><div class="ram-li-b"><b>'+hesc(n)+'</b><span>'+hesc((e.m||'')+(e.eq&&e.eq!=='Bodyweight'?' · '+e.eq:''))+'</span>'+(plain!==true&&rlTip(n)?'<em class="rl-tip">'+hesc(rlTip(n))+'</em>':'')+'</div></div>';
}
/* one move on its own: part of the program, so no HITFAT+ needed */
function rfPreview(n){ var e=ramEx(n,30,0); if(!e.v){ toast('Video coming soon'); return; } startWorkout([e],{rounds:1, name:n, key:'ramx-'+n+'-'+ramToday(), ram:'one'}); }
function rfPlayWk(id){ var w=rfWk(id); if(!w || rrSealed(w)) return; startWorkout(ramExercises(w.key,w.v),{rounds:1, name:rfWkName(w), key:'ram-'+w.id+'-'+ramToday(), ram:1, rk:w.key, rv:w.v}); }

/* ── Nutrition: ramnutri.js ── */
/* ── guides: Nutrition and Materials. HITFAT's own words, no health claims ── */
var RF_GUIDE={
  mula:{ic:'📘',t:'Quick Start Guide',p:'Semua yang anda perlu tahu dalam 1 minit.',L:[
    ['Pilih tahap','Beginner (3× seminggu), Regular atau Fit (4× seminggu). Tiga soalan pendek bantu anda pilih. Nak berjalan sahaja? Move Daily. Boleh tukar bila-bila.'],
    ['Pilih waktu','Empat pilihan. Masa berpuasa, ringan sahaja. Sesi kuat hanya lepas berbuka.'],
    ['Setiap hari','Buka Workout untuk sesi dan air. Buka Chat untuk pelajaran, misi, berbuka 2 langkah dan puasa.'],
    ['Hari rehat','Hari tanpa sesi: Terawih Reset 8 atau jalan kaki.'],
    ['Terlepas sehari?','Tak apa. Sambung esok. Kalendar kekal.'],
    ['Alat','Ruang kecil, tuala, kerusi, botol air dan beg galas.']]},
  selamat:{ic:'🛟',t:'Panduan keselamatan',p:'Puasa di cuaca panas. Selamat dulu, baru laju.',L:[
    ['Berhenti terus','Jika pening, loya, berdebar, sesak nafas atau rasa nak pitam: berhenti, duduk, dan berbuka jika perlu.'],
    ['Ujian bercakap','Cuba sebut satu ayat penuh masa bergerak. Kalau tercungap sebelum habis ayat, perlahankan. Sebelum berbuka, anda patut boleh berbual.'],
    ['Tanya doktor dulu','Kencing manis, darah tinggi, sakit jantung atau buah pinggang, hamil, menyusu, atau makan ubat.'],
    ['Masa berpuasa','Ringan dan dalam rumah sahaja. Tiada sesi berat sebelum berbuka.'],
    ['Lepas berbuka','Makan dulu dan tunggu 1½ hingga 2 jam. Minum air sepanjang sesi.'],
    ['Wanita yang uzur','Boleh teruskan sesi ringan, dan minum air semasa latihan.'],
    ['Waktu solat','Waktu dalam app ialah anggaran. Ikut azan masjid atau JAKIM.']]},
  sahur:{ic:'🍳',t:'Sahur Kilat',p:'Bangun lambat? Lima pilihan siap dalam 10 minit. Minum segelas air dulu.',L:[
    ['Telur rebus + roti mil','Rebus telur malam sebelumnya. Tambah pisang.'],
    ['Oat + kurma','Oat dengan susu atau air panas, 2 biji kurma, sedikit kacang.'],
    ['Nasi semalam + lauk','Panaskan nasi 1 genggam dengan lauk berbuka semalam dan sayur.'],
    ['Sandwic tuna','Tuna tin dalam air yang dah ditoskan, roti mil, timun atau salad.'],
    ['Yogurt + buah','Yogurt asli dengan pisang atau betik, kalau tak lalu makan berat.'],
    ['Sedia malam sebelumnya','Telur rebus dalam peti ais, lauk berbuka diasingkan sebekas, botol air di tepi katil.'],
    ['Elak yang masin','Ikan masin, telur masin, kicap dan mi segera buat cepat haus.'],
    ['Jangan tinggal sahur','Kalau sangat lambat, sekurang-kurangnya air dan kurma.']]},
  porsi:{ic:'✋',t:'Porsi 3 cara',p:'Pilih cara yang paling senang untuk anda.',L:[
    ['Cara 1: tangan','Lauk 1 tapak tangan · nasi 1 genggam · sayur 2 genggam · minyak atau santan 1 ibu jari.'],
    ['Cara 2: pinggan','Separuh pinggan sayur atau ulam, suku nasi, suku lauk.'],
    ['Cara 3: sukat','Nasi 1 cawan · lauk sebesar dek kad · sayur 2 cawan · kuah 1 senduk.'],
    ['Air manis','Segelas sahaja, pilih kurang manis.'],
    ['Kuih','Satu atau dua ketul kecil, dalam piring.']]},
  bazar:{ic:'🛍️',t:'Bazar & moreh',p:'Bazar Ramadhan dan moreh lepas terawih: nikmati, tapi ada had.',L:[
    ['Peraturan Satu','1 kuih, 1 lauk, 1 air. Pilih yang paling anda nak.'],
    ['Pergi dengan rancangan','Fikir dulu apa nak beli sebelum sampai bazar. Elak beli sebab lapar.'],
    ['Pilih cara masak','Bakar, panggang, rebus atau sup lebih kerap. Gorengan sekali-sekala.'],
    ['Air','Pilih kurang manis, air kelapa atau air kosong.'],
    ['Moreh','Ambil satu. Scan supaya Bara tahu.'],
    ['Majlis berbuka','Satu pinggan. Mula dengan sayur dan lauk.']]},
  manis:{ic:'🧋',t:'Kurangkan manis: pelan 2 minggu',p:'Mula semasa Prep, supaya Ramadhan lebih senang. Sedikit demi sedikit.',L:[
    ['Hari 1–4','Tukar teh tarik atau kopi ke "kurang manis".'],
    ['Hari 5–9','Satu daripada minuman manis sehari ditukar ke air kosong.'],
    ['Hari 10–14','Teh O atau kopi O kurang manis, atau tanpa gula.'],
    ['Kopi','Kurangkan perlahan-lahan. Ada orang rasa tak selesa bila berhenti mengejut.'],
    ['Masa Ramadhan','Segelas air manis masa berbuka cukup. Rekod dalam tab Water.']]},
  tidur:{ic:'😴',t:'Tidur & rehat',p:'Sahur dan terawih memendekkan tidur malam.',L:[
    ['Tidur awal','Lepas terawih, kurangkan skrin dan tidur lebih awal.'],
    ['Lelap sekejap','Kalau boleh, lelap 15–20 minit selepas Zohor.'],
    ['Hari letih','Pilih Terawih Reset 8 atau jalan sahaja. Itu pun dikira.'],
    ['10 malam terakhir','Tidur kurang? Pilih sesi pendek. Tak apa.']]},
  garam:{ic:'🧂',t:'Masin & haus',p:'Kenapa ada hari anda dahaga dari pagi lagi.',L:[
    ['Kenapa masin buat haus?','Bila garam dalam badan naik, badan minta air untuk seimbangkan semula. Masa puasa, kita tak boleh minum.'],
    ['Kurangkan masa sahur','Ikan masin, telur masin, mi segera, kicap, sos, keropok dan sup kiub.'],
    ['Tukar begini','Telur masin ke telur rebus. Ikan masin ke ikan bakar atau kukus. Mi segera ke bubur ayam.'],
    ['Masih teringin?','Ambil sedikit masa berbuka. Malam masih panjang untuk minum.'],
    ['Sedap tanpa garam','Halia, bawang, serai, limau dan lada pun beri rasa.'],
    ['Ada darah tinggi atau sakit buah pinggang?','Ikut had garam dan air yang doktor beri.']]},
  timbang:{ic:'⚖️',t:'Berat & air',p:'Kenapa nombor turun cepat, kemudian naik semula.',L:[
    ['Minggu pertama turun cepat','Sebahagian besarnya air dan isi perut yang berkurang. Lemak turun jauh lebih perlahan.'],
    ['Lepas itu perlahan','Turun sedikit atau tak bergerak pun biasa. Jangan kurangkan makan semata-mata sebab nombor.'],
    ['Naik masa Raya','Rendang, kuih dan lauk masin buat badan simpan lebih air. Nombor boleh naik dalam sehari dua, dan itu bukan lemak semuanya.'],
    ['Cara timbang','Sekali seminggu, waktu yang sama. Contohnya selepas bangun, sebelum sahur.'],
    ['Tengok tanda lain','Tangga terasa ringan, squat lebih senang, tidur lebih baik, baju lebih selesa.'],
    ['Jangan buat','Jangan tahan air, berjemur atau sengaja berpeluh untuk turunkan nombor. Itu bahaya, dan yang hilang cuma air.']]},
  kawal:{ic:'⏱️',t:'Makan secukupnya',p:'Lapar seharian buat mata lebih besar daripada perut.',L:[
    ['Tunggu 20 minit','Habis satu pinggan, berhenti dulu. Rasa kenyang datang lewat. Masih lapar? Tambah sayur dan lauk.'],
    ['Bufet: tengok dulu','Pusing sekali tanpa pinggan. Pilih yang paling anda nak, baru ambil.'],
    ['Nak rasa semua? Separuh','Ambil separuh, atau kongsi satu kuih berdua.'],
    ['Perlahankan','Letak sudu sekejap antara suapan. Berbual, jangan berlumba.'],
    ['Minum ikut giliran','Air kosong dulu, air manis kemudian. Selalunya segelas kecil dah cukup.'],
    ['Terlebih makan?','Satu malam tak rosakkan sebulan. Sahur macam biasa dan sambung esok.']]},
  faq:{ic:'❓',t:'Soal jawab',p:'Soalan yang selalu ditanya. Tekan untuk jawapan.',gr:[['Latihan',9],['Makan dan minum',5],['Berat dan badan',3],['Program',3]],L:[
    ['Boleh latihan masa puasa?','Ringan sahaja, dalam rumah, 30–45 minit sebelum berbuka. Sesi berat lepas berbuka.'],
    ['Boleh latih lepas sahur?','Kurang sesuai. Air yang keluar sebagai peluh tak boleh diganti sampai Maghrib. Kalau suka waktu awal, latih sebelum sahur.'],
    ['Berapa lama lepas makan baru boleh latih?','Tunggu 1½ hingga 2 jam. Kalau baru ambil kurma dan air sahaja, anda boleh mula lepas solat Maghrib, kemudian baru makan.'],
    ['Macam mana nak tahu saya latih terlalu kuat?','Guna ujian bercakap. Kalau tak habis sebut satu ayat penuh, perlahankan. Sebelum berbuka, anda patut boleh berbual.'],
    ['Otot saya akan hilang?','Latih kekuatan beberapa kali seminggu, makan protein masa sahur dan berbuka, dan jaga tidur. Itu bantu kekalkan otot. Bulan ini sasaran kita kekalkan, bukan pecah rekod.'],
    ['Terawih kira senaman?','Niatnya ibadah, bukan senaman. Tapi badan anda memang bergerak, dan langkah ke masjid tetap dikira.'],
    ['Badminton, futsal atau gim bila?','Selepas berbuka. Tunggu makanan turun, bawa air, dan jangan tambah sesi lain malam yang sama kalau badan letih.'],
    ['Lutut saya tak boleh lompat.','Pilih tahap Beginner, tiada lompat langsung. Kalau lutut sakit, tanya doktor atau ahli fisio dulu.'],
    ['Perlu alat?','Tuala, kerusi, botol air dan beg galas sahaja.'],
    ['Kenapa saya cepat haus?','Tengok sahur anda dulu. Ikan masin, kicap, mi segera dan keropok buat haus datang awal. Baca juga Masin & haus.'],
    ['Berapa banyak air masa sahur?','Segelas bila bangun, segelas lagi selepas makan. Selebihnya dibahagi dari berbuka sampai tidur: enam titik semuanya.'],
    ['Boleh minum kopi?','Boleh, secukupnya. Jangan jadikan minuman pertama masa berbuka, dan jangan terlalu lewat supaya tidur tak terganggu.'],
    ['Terlepas sahur, macam mana?','Hari itu pilih jalan ringan atau versi pendek. Berbuka dua langkah macam biasa, tak perlu makan dua kali ganda.'],
    ['Saya terbabas masa berbuka.','Satu malam tak rosakkan sebulan. Jangan tinggal sahur untuk ganti balik. Sambung esok macam biasa.'],
    ['Kenapa berat turun cepat, kemudian naik masa Raya?','Turun cepat pada awal itu kebanyakannya air. Bila makan masin dan manis semula, air kembali. Baca Berat & air.'],
    ['Sama tak dengan intermittent fasting?','Tak sama. Masa puasa Ramadhan kita tak minum langsung pada siang hari, jadi air dan waktu latihan kena dirancang lain.'],
    ['Sakit kepala atau pening masa puasa?','Berhenti dan rehat. Kurang tidur, kurang air atau berhenti kopi mengejut boleh jadi puncanya. Rasa nak pitam, keliru atau makin teruk? Berbuka dan dapatkan rawatan.'],
    ['Saya terlepas beberapa hari.','Sambung dari hari ini. Program ikut tarikh Ramadhan, bukan "hari ke-" anda.'],
    ['Ahli HITFAT+ dapat program ini?','Tidak. RAMADHAN FIT 30 dijual berasingan.'],
    ['Waktu solat tepat?','Anggaran (beza 1–2 minit). Ikut azan masjid atau JAKIM.']]}};
/* What a woman may not want to ask Seth in the room (24 Dec 2026: he has no
   woman to answer). First on her page, and not on a man's. General guidance in
   our own words after NHS, CDC and breastfeeding associations' public advice.
   Seth still has to read it, and a doctor the lines on birth and nursing. */
var RF_FAQ_W=[
  ['Datang haid. Boleh latihan?','Boleh, kalau badan rasa okay. Anda tak berpuasa, jadi makan dan minum macam biasa, dan latih pada waktu yang anda selesa. Senggugut atau letih? Pilih sesi ringan atau rehat, dan sambung bila dah selesa.'],
  ['Berat naik masa haid?','Biasa. Ramai wanita simpan lebih air sebelum dan pada awal haid. Bandingkan dengan minggu yang sama bulan lepas, bukan dengan semalam.'],
  ['Bila haid perlu tengok doktor?','Kalau perlu tukar tuala wanita hampir setiap jam, haid lebih 7 hari, atau sakit teruk. Pening, pucat atau rasa nak pitam? Jangan latihan, dapatkan rawatan.'],
  ['Baru bersalin. Bila boleh mula?','Selepas pemeriksaan doktor, biasanya sekitar 6 minggu. Czer atau ada komplikasi mungkin lebih lama. Mula dengan Beginner. Jangan lompat atau lari sekurang-kurangnya 3 bulan.'],
  ['Saya menyusu. Boleh ikut?','Tanya doktor dulu tentang puasa dan latihan, terutama kalau bayi bawah 6 bulan dan menyusu badan sepenuhnya. Jangan kurangkan makan. Lampin bayi kurang basah, atau anda pening dan kencing pekat? Berhenti dan dapatkan nasihat segera.'],
  ['Terkencing sikit masa lompat?','Ramai wanita alaminya, lebih-lebih lagi selepas bersalin. Pilih Beginner, tiada lompat. Fisio kesihatan pelvis boleh bantu, jadi tak perlu tahan sendiri.'],
  ['Saya hamil.','Program ini tidak dibina untuk ibu hamil. Tanya doktor anda dulu tentang puasa dan senaman yang sesuai.']];
/* the questions fold up under their headings; every other guide is a plain list */
function rfFaqHTML(g){
  var at=0, one=function(q){ return '<details><summary>'+hesc(q[0])+'</summary><p>'+hesc(q[1])+'</p></details>'; };
  return (rcC()==='w'?'<div class="ram-sec">Untuk wanita</div><div class="ram-card rf-faq">'+RF_FAQ_W.map(one).join('')+'</div><div class="ram-note">Panduan umum, bukan nasihat doktor.</div>':'')+g.gr.map(function(x){ var L=g.L.slice(at,at+x[1]); at+=x[1];
    return '<div class="ram-sec">'+x[0]+'</div><div class="ram-card rf-faq">'+L.map(one).join('')+'</div>'; }).join('')+
    '<button class="rk-ask rk-priv" onclick="rkPriv()">'+rkI('talk')+'Not here? Ask Privately'+ruI('go')+'</button>';
}
function rfGuideHTML(id){
  var g=RF_GUIDE[id]; if(!g) return rfMatHTML();
  return '<div class="rf-gh"><span>'+g.ic+'</span><div><div class="ram-h">'+g.t+'</div>'+(g.p?'<div class="ram-p">'+hesc(g.p)+'</div>':'')+'</div></div>'+
    (g.gr?rfFaqHTML(g):'<div class="ram-card">'+g.L.map(function(x){ return '<div class="ram-li rf-gl"><div class="ram-li-b"><b>'+hesc(x[0])+'</b><span>'+hesc(x[1])+'</span></div></div>'; }).join('')+'</div>'+(id==='bazar'?'<button class="ram-go" onclick="bzOpen()">Open Bazar Mode</button>':''));
}

/* ── Materials ── */
var RF_MATS=[['g:mula','📘','Quick Start Guide','Cara guna dalam 1 minit'],['cetak','🗓️','Kalendar cetak','Tampal di peti ais'],['beli','🛒','Shopping list','Ikut menu dan porsi anda'],
  ['g:selamat','🛟','Panduan keselamatan','Bila perlu berhenti'],['menu','🍽️','30-day menu','Sahur, berbuka, malam'],['g:faq','❓','Soal jawab','Jawapan ringkas']];
function rfMatTile(x){ return '<div class="rf-mat" onclick="ramSet(\''+x[0]+'\')"><span>'+x[1]+'</span><b>'+x[2]+'</b><em>'+x[3]+'</em></div>'; }
function rfMatHTML(){
  return '<div class="ram-h">Program Materials</div><div class="ram-p">Panduan program. Semua boleh dibaca dalam app.</div><div class="rf-mats">'+RF_MATS.map(rfMatTile).join('')+'</div>'+
    ramBaraHTML('walk','Kalendar cetak tu tampal di peti ais. Pangkah setiap hari!');
}
/* the calendar to print: ramprint.js */

/* the page for someone who has not bought it: ramshop.js */
