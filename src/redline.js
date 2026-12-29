/* ═══════════════ REDLINE PREP (30 Dec 2026) ═══════════════
   Eight weeks to REDLINE Fitness Games Kuala Lumpur, 28-30 May 2027. The user
   asked for it in Ladder's style with Redline's colours and facts, and not
   public yet: RL_LIVE=false, only the tester accounts see it. "Redline Prep"
   is a working name. It runs on the Race Team's own screens and player
   (hxteam.js, HXT_KINDS.rl); what is here is Redline's race and the sessions.

   Every race number is from redlinefitnessgames.com/kuala-lumpur/raceworkout/,
   read on 30 Dec 2026 (ten stations; 2026 had twelve). The sessions are ours.
   No Redline logo, photo or font is used.

   HF.data.prefs.rl = {race, lv:'L1'|'L2'|'L3', g:'W'|'M', msg}
   HF.data.sessions['rl8-w1-d1'] like any other session */
var RL_LIVE=false, RL_ID='rl8';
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
[['step','Box Step-Up','box',['Pijak penuh, tolak guna tumit.','Tukar kaki ikut rentak, jangan melompat turun.']],
 ['spull','Seated Sled Pull','pull',['Duduk tegak, tumit tekan lantai.','Tarik panjang, tangan bergilir. Jaga genggaman.']],
 ['shut','Shuttle Run','turf',['Dua kaki dan satu tangan sentuh lantai lepas garisan.','Rendahkan badan awal sebelum pusing.']],
 ['spp','Sled Push & Pull','sled',['Tolak dengan langkah pendek, pinggul rendah.','Masa tarik, hadap sled dan undur.']],
 ['bthr','Burpee Thruster','ball',['Dada sentuh lantai, terus angkat bola ke atas kepala.','Satu nafas satu rep. Jangan pecut di awal.']]
].forEach(function(x){ HXT_X[x[0]]={k:x[0],n:x[1],img:x[2],v:'',cue:x[3]}; });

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
    ['run','Run','1 km','','Mula ikut rentak sendiri. Sembilan stesen lagi menunggu.'],
    ['ski','Ski Erg',m,'','Tarik guna berat badan, bukan tangan sahaja.'],
    ['step','Box Step-Up','40 reps',ball,'Berdiri tegak di atas kotak setiap rep.'],
    ['spull','Seated Sled Pull','4 × 12 m',c.pull+' kg','Duduk dan tarik. Genggaman paling cepat penat.'],
    ['shut','Shuttle Run','20 × 20 m','','Dua kaki dan satu tangan mesti sentuh lantai lepas garisan.'],
    ['spp','Sled Push & Pull','2 × (15 m + 15 m)',c.sled+' kg','60 m semuanya. Tolak 15 m, tarik 15 m, ulang.'],
    ['row','Row Erg',m,'','Kaki dulu, akhir sekali tangan.'],
    ['bag','Sandbag Lunges','4 × 10 m',c.bag?c.bag+' kg':'Bodyweight','Beg di atas bahu, lutut belakang sentuh lantai.'],
    ['farmer','Farmer’s Carry','4 × 40 m','2 × '+c.farm+' kg','Bahu ke bawah, langkah kecil dan laju.'],
    ['bthr','Burpee Thruster','40 reps',c.ball+' kg','Dada ke lantai, bola ke atas kepala.']
  ];
}

/* ── the eight weeks ──
   Mon legs and sled, Tue running, Wed pull and grip, Thu easy, Fri race mix.
   The blocks have the shape hxtParse gives, so the player runs them as they are. */
var RL_BLOCK=['Base','Base','Build','Build','Redline','Redline','Sharpen','Race'];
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
      ],[ 'Berat ringan minggu ni memang sengaja. Cari langkah pendek dan pinggul rendah dulu.',
          'Sama macam minggu lepas, berat naik sikit. Jangan berhenti di tengah lorong.',
          'Rehat penuh 2 minit. Setiap set mesti sama laju dengan set pertama.',
          'Minggu ringan sikit. Simpan tenaga untuk Half Race hari Jumaat.',
          'Hari ni berat race sebenar. Rasa macam mana 15 meter dengan berat tu.',
          'Lebih berat dari race, supaya hari race rasa ringan. Kalau sled tak bergerak, turunkan berat.',
          'Tajam, bukan penat. Berhenti masa masih rasa kuat.'][w]);
    } else day('Openers',[rlR(2,120,[run('400 m'),ski(.25),push(15),bt(6)])],'Buka badan sahaja. Kalau rasa nak buat lebih, itu tanda awak dah sedia.');

    /* Tue · running */
    if(w<7) day(['Run Intervals','Run Intervals','Race Kilometre','Kilometre Test','Run Intervals','Run & Ski','Race Pace'][w],[
        [rlR(v(4,5,6),90,[run('400 m')]), rlR(4,60,[shut(5)])],
        [rlR(v(3,4,5),120,[run('600 m')]), rlR(4,60,[shut(6)])],
        [rlR(v(2,3,4),150,[run('1 km')]), rlR(3,75,[shut(8)])],
        [rlR(1,0,[run('1 km','Run Test')],{gap:240}), rlR(1,0,[shut(20)])],
        [rlR(v(3,4,5),120,[run('800 m')]), rlR(3,75,[shut(10)])],
        [rlR(v(2,3,3),180,[run('1 km'),ski(.5)]), rlR(2,90,[shut(10)])],
        [rlR(v(3,4,4),90,[run('400 m')]), rlR(2,90,[shut(6)])]
      ][w],['Lari pada rentak yang awak boleh sebut satu ayat pendek. Set akhir sama laju dengan set pertama.',
        'Lebih jauh, rentak sama. Masa shuttle, latih sentuhan tangan setiap kali pusing.',
        'Ini jarak pembuka race. Cari rentak yang masih tinggalkan tenaga untuk Ski Erg.',
        'Ujian. Lari 1 km sekuat boleh, rehat 4 minit, lepas tu 20 shuttle macam race. Simpan masa ni.',
        'Rentak 1 km race awak, cuma dipecahkan. Jangan lebih laju di dua set pertama.',
        'Lari terus ke Ski Erg, macam race. Belajar turunkan nadi sambil bergerak.',
        'Rentak race, badan segar. Habis awal pun tak apa.'][w]);
    else day('Easy Run',[rlR(1,0,[run('15 min','Easy Run')]), rlR(4,40,[run('20 sec','Strides')])],'Lari santai. Strides laju tapi lembut, bukan pecut.');

    /* Wed · pull and grip */
    if(w<7) day('Pull & Grip',[
        rlR([4,4,5,3,5,6,3][w],90,[seat(1),farm(w<2?1:2,p)]),
        rlR(3,60,[rlM('trx','10 reps'),rlM('pushup',v('8','12','15')+' reps')]),
        rlR([4,4,3,3,4,4,3][w],75,[(w%2?ski:row)([.25,.25,.5,.25,.5,.5,.25][w])])
      ],['Tarik sambil duduk ni baru untuk ramai orang. Belakang tegak, jangan hayun.',
        'Genggaman akan penat dulu. Itu memang tujuannya.',
        'Carry dua pusingan sekarang. Letak bila perlu, tapi angkat balik cepat.',
        'Minggu ringan. Fokus pada tarikan panjang.',
        'Berat race hari ni. Kira berapa tarikan untuk 12 meter, dan ingat nombor tu.',
        'Lebih berat dari race. Guna kapur kalau ada.',
        'Pendek dan kemas.'][w]);
    else day('Primer',[rlR(3,90,[run('200 m'),bt(4)])],'Sepuluh minit sahaja. Lepas ni rehat, makan elok, tidur awal.');

    /* Thu · easy */
    if(w<7){ var t=[30,35,40,30,45,45,30][w]-v(5,0,0), a=Math.round(t*.6/5)*5;
      day('Easy Engine',[rlR(1,0,[run(a+' min',v('Easy Run / Walk','Easy Run','Easy Run')),rlM('mach',(t-a)+' min','','Easy Machine'),rlM('dbug','10 reps each side')])],'Perlahan sampai boleh berbual. Hari ni bina enjin dan pulihkan kaki, bukan tambah penat.'); }

    /* Fri · race mix */
    if(w===0) day('First Taste',[rlR(3,120,[run('400 m'),ski(.5),step(12),bag(1),bt(8)])],'Rasa dulu lima daripada sepuluh stesen. Kemas, bukan laju.');
    if(w===1) day('First Half',[rlR(2,180,[run('500 m'),ski(.5),step(20),seat(2,q),shut(10)])],'Lima stesen pertama race, ikut turutan sebenar, separuh jumlah. Dua pusingan.');
    if(w===2) day('Second Half',[rlR(2,180,[push(15,q),pull(15,q),row(.5),bag(2),farm(2),bt(20)])],'Lima stesen terakhir, separuh jumlah. Di sinilah race dimenangi, masa kaki dah berat.');
    if(w===3) day('Half Race',[rlR(1,0,[run('500 m'),ski(.5),step(20),seat(2,1),shut(10),push(15,1),pull(15,1),row(.5),bag(2),farm(2),bt(20)].map(rlFull))],'Sepuluh stesen, separuh jumlah, berat race. Jangan berhenti jam antara stesen. Ini penanda awak.',{test:1});
    if(w===4) day('Split Race',[
        rlR(1,0,[run('1 km'),ski(1),step(40),seat(4,1),shut(20)],{gap:300,h:'Part 1'}),
        rlR(1,0,[push(15,1),pull(15,1),push(15,1),pull(15,1),row(1),bag(4),farm(4),bt(40)],{h:'Part 2'})],'Race penuh, dipecah dua dengan rehat 5 minit. Latih minum dan tarik nafas dalam rehat tu.');
    if(w===5) day('Full Race',[rlR(1,0,rlRace().map(function(r){ return rlM(r[0],r[2],r[3],r[1]); }))],'Raptai penuh, dua minggu sebelum race. Pakai kasut dan baju race, makan macam hari race. Rentak terkawal sampai sled, lepas tu habiskan.',{test:1});
    if(w===6) day('Last Mix',[rlR(2,150,[run('400 m'),push(15,q),pull(15,q),bag(1),farm(1),bt(10)])],'Mix terakhir. Kerja berat dah selesai. Dari sini, rehat pun latihan.');

    out.push({label:'Week '+(w+1),block:block,days:days});
  });
  return out;
  /* in the Half Race the loads are the race's own, not the week's */
  function rlFull(m){ var k={step:'box',bag:'bag',farmer:'farm',bthr:'ball'}[m.s]; if(k) m.load=rlTx(k,c[k]); return m; }
}
/* the same session as words, for the whiteboard */
function rlBoard(B){
  return B.map(function(b){ return [b.h||'',b.n>1?b.n+' rounds':b.h?'':'For time'].filter(Boolean).join('\n')+'\n'+b.mv.map(function(m){ return '• '+m.amt+' '+m.name+(m.load?' ('+m.load+')':''); }).join('\n')+(b.rest&&b.n>1?'\nRest '+hxtClk(b.rest)+' between rounds':'')+(b.gap?'\nRest '+hxtClk(b.gap):''); }).join('\n\n');
}
var RL_WARM='5 min easy row or jog, 10 air squats, 10 lunges, 10 push ups, then one easy set of the first station.';

/* ── the screens that are Redline's own ── */
function rlNiceD(s){ return ramDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); }
function rlSet(k,x){
  var d=rlD(), def=RL_DAYS[rlLv()], r=hxtTmp?hxtTmp.race:d.race;
  if(k==='lv'?!RL_LV[x]:!/^[WM]$/.test(x)) return;
  d[k]=x; if(hxtTmp && r===def) hxtTmp.race=RL_DAYS[rlLv()];   /* the day follows the level until they pick their own */
  HF.save(); hxtGo('join');
}
function rlJoinHTML(){
  var r=hxtTmp.race, mem=!!rlD().race;
  return '<div class="hxt-hero" style="background-image:url(\''+hxtImg('hero')+'\')"></div><button class="hxt-ic hxt-fl" aria-label="Close" onclick="'+(mem?"hxtGo('today')":'hxtClose()')+'">'+hxtIc('x')+'</button>'+
    '<div class="hxt-jn"><i class="hxt-k">8 weeks · 10 stations</i><h1 class="hxt-w">Redline<br>Prep</h1><p>Daripada larian 1 km sampai burpee terakhir. Awak akan dah buat semuanya sebelum hari race.</p>'+
    '<div class="hxt-lv two" role="group" aria-label="Category">'+[['W','Women'],['M','Men']].map(function(g){ return '<button aria-pressed="'+(g[0]===rlG())+'" onclick="rlSet(\'g\',\''+g[0]+'\')">'+g[1]+'</button>'; }).join('')+'</div>'+
    '<div class="hxt-lv" role="group" aria-label="Level">'+Object.keys(RL_LV).map(function(l){ return '<button aria-pressed="'+(l===rlLv())+'" onclick="rlSet(\'lv\',\''+l+'\')">'+RL_LV[l]+'</button>'; }).join('')+'</div>'+
    '<label class="hxt-rd"><span>Race date</span><b>'+rlNiceD(r)+'</b><input type="date" aria-label="Race date" min="'+hxtNow()+'" value="'+r+'" onchange="hxtRace(this.value)"></label>'+
    '<button class="hxt-btn" onclick="hxtJoinGo()">'+(mem?'Save':'Start Prep')+'</button><small>Program latihan HITFAT, bukan program rasmi REDLINE Fitness Games. Perlu gym yang ada sled dan erg. Ada kecederaan? Tanya doktor dulu.</small></div>';
}
function rlRaceHTML(){
  return hxtTop('The Race','<button class="hxt-pill" onclick="hxtGo(\'join\')">Edit</button>')+
    '<section class="rl-hd"><i class="hxt-k">Kuala Lumpur · 28–30 May 2027</i><h1 class="hxt-w">10 stations.<br>1 finish line.</h1><p>'+(rlG()==='W'?'Women':'Men')+' · '+rlLvN()+'</p></section>'+
    '<ol class="rl-st">'+rlRace().map(function(r,i){ return '<li style="background-image:url(\''+hxtImg(hxtSt(r[0]).img)+'\')"><u class="hxt-w">'+(i+1)+'</u><div><b>'+hesc(r[1])+'</b><strong>'+hesc([r[2],r[3]].filter(Boolean).join(' · '))+'</strong><span>'+hesc(r[4])+'</span></div></li>'; }).join('')+'</ol>'+
    '<section class="hxt-bx"><h2>Good to know</h2>'+[
      ['Masa siap','30 hingga 55 minit, ikut tahap dan kategori. Itu anggaran penganjur.'],
      ['Hari awak','Singles Beginner: Sabtu 29 Mei. Intermediate dan Advanced: Jumaat 28 Mei. Jadual sementara, boleh berubah.'],
      ['Tiket','Jualan umum 25–27 Januari 2027, RM329 untuk Singles sebelum cukai dan caj. Priority Access untuk yang daftar di laman web, 18–20 Januari, RM299.'],
      ['Doubles','Berat Men’s Doubles sama dengan Advanced Men. Women’s Doubles sama dengan Intermediate Women. Mixed Doubles belum diumumkan penuh.']
    ].map(function(x){ return '<p class="rl-gk"><b>'+x[0]+'</b>'+x[1]+'</p>'; }).join('')+
    '<p class="rl-src">Dari redlinefitnessgames.com, disemak 30 Disember 2026. Semak semula sebelum race.</p></section>';
}
HXT_KINDS.rl={id:RL_ID,cls:'rl',dir:'rl',name:'Redline Prep',short:'REDLINE',color:'#0A0A0B',live:function(){ return RL_LIVE; },
  d:rlD,weeks:rlWeeks,lvN:rlLvN,race0:function(){ return RL_DAYS[rlLv()]; },sync:function(){},join:rlJoinHTML,
  tabs:[['today','Today'],['plan','Plan'],['race','Race'],['team','Team']],warm:RL_WARM,lead:'Lima hari seminggu. Sempat tiga sahaja? Buat Monday, Tuesday dan Friday.',
  home:'race',raceCue:'Kilometer pertama akan rasa mudah. Tahan diri. Race sebenar bermula di sled.',
  bl:{Base:'Bina asas dulu. Kemas, bukan laju.',Build:'Berat naik, rehat kekal. Cari rentak awak.',Redline:'Dua minggu paling kuat. Tidur dan makan cukup.',Sharpen:'Kurang kerja, kekal laju.',Race:'Minggu race. Ringan dan percaya diri.'},
  ex:[{u:'Aina',c:'#5B5B63',m:'Coach, seated sled pull tu tangan saya habis dulu. Normal ke?'},{co:1,m:'Normal. Tarik panjang, bukan laju. Minggu depan genggaman awak dah lain.'},{u:'Hafiz',c:'#5B5B63',card:1,t:'First Half',r:'31:20',i:'sled'}]};
function openRl(sc){ hxtOpenAs('rl',sc); }
function rlHomeCard(){ return hxtAs('rl',function(){ return hxtHomeCard(); }); }
