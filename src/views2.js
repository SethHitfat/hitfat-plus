/* ═══════════════ VIEWS · Home v4 layout, ported from HITFAT HYBRID ═══════════════
   Same components, same rhythm, same hierarchy: ONE hero (Today), everything else
   compact and scannable, no metric shown twice. Only the content and accent differ. */

/* ── ARTWORK ──────────────────────────────────────────────────────────
   Real photography instead of flat gradients is most of why Hybrid looks
   finished and the first HITFAT+ draft did not.

   PLACEHOLDERS. These are Seth's own shots, but they were taken for HYROX.
   Every sled and ski-erg image is deliberately UNUSED here — a sled photo
   tells someone who wants to lose weight at home that this app is not for
   them. What is left are the eight that read as general fitness.

   TO REPLACE: shoot/generate the eight below, name them the same way (after
   what the photo SHOWS, not where it sits), drop them in beside this file at
   900px wide JPEG q80 (~100–150KB), and change nothing else. This map is the
   only place any filename appears.
     home   → someone training in a living room, bodyweight
     hiit   → sweaty interval work, indoor or outdoor
     core   → floor / core work on a mat
     kb     → kettlebell at home
     db     → dumbbells at home
     minimal→ improvised kit: bottles, a towel
     lowimp → gentle chair or standing work, older or beginner
     legs   → squat pattern, bodyweight
     run    → everyday running, not racing
   ── */
/* Photos, 640px wide. (24 Dec 2026) Files in img/lib again, fetched only when
   shown. They were embedded while the site was deployed by drag and drop, which
   lost folders; it is deployed from git now, and embedded they were a third of
   what every phone had to download before the app could start. */
const IMG={
  home:   '/img/lib/home.jpg',       // → living-room bodyweight
  hiit:   '/img/lib/hiit.jpg',    // → interval / sweat
  core:   '/img/lib/core.jpg',      // → floor core
  kb:     '/img/lib/kb.jpg',        // → kettlebell at home
  db:     '/img/lib/db.jpg',  // → dumbbells at home
  minimal:'/img/lib/minimal.jpg',       // → bottles / towel
  lowimp: '/img/lib/lowimp.jpg',  // → chair / low impact
  legs:   '/img/lib/legs.jpg',       // → bodyweight squat
  run:    '/img/lib/run.jpg'       // → everyday running
};
const IMG_LIST=Object.values(IMG);
/* Order matters: the most specific test wins, so no single photo swallows half
   the catalogue the way one shared "equipment" bucket did. */
/* A program's own picture, shot for it, beats any shared photo. These are
   files beside the page (/img/p/<id>.jpg, 900px) rather than data URIs:
   the site now deploys from the repo, so the folder cannot go missing, and
   each picture loads only when its card is on screen instead of every one
   riding along in index.html. Add an id here when its picture is in. */
const PHOTO=new Set([
  'am21','bws8','c1','c2','c3','ch1','ch2','core14','db1','db2','db3','f40','fl30','hiit4','kb1',
  'kb2','kb3','lad4','m1','m2','m3','m4','mch','mdb','men6','min3','mkb','p1','p10','p11','p12','p13',
  'p14','p15','p16','p17','p18','p19','p2','p20','p21','p22','p23','p24','p25','p26','p27','p28',
  'p29','p30','p31','p32','p33','p4','p5','p6','p7','p9','reset12','rh1','rh2','rh3','rh4','rh5',
  'rh6','sig1','sig2','sig3','sig4','tw1','tw2','bt1','bt2','p34','wl30','ay30','hx12','hx8','hxft','mula']);
function hasPhoto(p){ return !!(p && PHOTO.has(p.id)); }
/* Where the person is in each picture: x is the middle of the body, y the
   face (or the middle of the body when it lies flat), both in %, then the
   picture's width/height. A picture is cropped differently in every frame
   — a wide card shows a third of a tall picture, a tall poster nearly all
   of it — so the position is worked out per frame: the face sits a third
   of the way down, the body across the middle, never past an edge. A
   fourth number caps the zoom (1 = none): a body lying flat fills a wide
   frame already, and zooming in on it only cuts off a head or the feet. */
const FOCAL={
  am21:[55,17,1], bws8:[55,48,1], c1:[80,25,1.344], c2:[72,57,1.38,1], c3:[78,50,1.344,1],
  ch1:[45,20,1.806,1], ch2:[57,16,0.667], core14:[55,32,1], db1:[45,30,0.593], db2:[50,18,0.593],
  db3:[47,12,0.593], f40:[45,12,1], fl30:[50,12,1], hiit4:[50,22,1], kb1:[50,15,0.593], hx8:[50,15,0.593], hx12:[50,19,0.593], hxft:[50,10,0.593],
  kb2:[45,10,0.593], kb3:[50,7,0.593], lad4:[52,15,1], m1:[52,12,1], m2:[40,14,1],
  m3:[55,25,1], m4:[17,55,1.806,1], mch:[57,15,1], mdb:[50,28,1], men6:[50,13,1],
  min3:[48,15,1], mkb:[50,10,1], p1:[72,31,1.881,1], p10:[50,10,0.593], p11:[50,19,0.593],
  p12:[50,18,0.593], p13:[45,24,0.593], p14:[70,28,1.806], p15:[78,40,1.806,1], p16:[55,18,0.593],
  p17:[22,57,1.38,1], p18:[47,12,0.593], p19:[50,12,0.593], p2:[65,37,1.898,1], p20:[76,30,1.798,1],
  p21:[80,52,1.38,1], p22:[45,12,0.593], p23:[55,22,0.593], p24:[50,22,0.593], p25:[50,8,0.593],
  p26:[40,22,0.593], p27:[75,15,1.806], p28:[60,12,1.798], p29:[50,10,0.593], p30:[70,15,1.798],
  p31:[45,12,0.593], p32:[65,16,1.881], p33:[65,15,1.806], p4:[75,20,1.344], p5:[75,10,1.344],
  p6:[50,22,0.593], p7:[40,46,1.859,1], p9:[55,36,0.593], reset12:[48,13,1], rh1:[65,25,1.34],
  rh2:[70,15,1.34], rh3:[63,32,1.898,1], rh4:[55,35,1.798], rh5:[65,10,1.34], rh6:[60,35,1.34],
  sig1:[47,13,1], sig2:[48,20,1], sig3:[47,15,1], sig4:[48,10,1], tw1:[55,15,0.593],
  tw2:[60,44,0.634], bt1:[50,20,1.19], bt2:[60,35,1.196,1], p34:[50,50,1.192,1], wl30:[50,22,1], ay30:[50,22,1], mula:[34,30,1]
};
const FA={wide:1.77, row:1.65, poster:1.5, hero:0.87, card:0.75, tall:0.67, join:0.6};
/* Many studio pictures stand their person right of centre. A frame no
   wider than the picture can slide to them; a wider one cannot, so it
   zooms in a little — up to 1.6× — until the person is near the middle.
   Positions are in frame units: the picture is W frames wide, H high. */
const IMG_ZOOM_MAX=1.6;
/* poster (24 Dec 2026): the words sit bottom left, so the face goes a little
   higher, and in a wide one the person a little right of the middle; a tall
   picture keeps its middle, or the zoom would be all face */
function imgPos(p,frame,poster){
  const f=hasPhoto(p)&&FOCAL[p.id]; if(!f) return '';
  const tx=poster&&frame>1.2&&f[2]>=.9?.64:.5, ty=poster?.27:.33;
  const fx=f[0]/100, fy=f[1]/100, ar=f[2], fa=frame||FA.row, zmax=f[3]||IMG_ZOOM_MAX;
  const W0=Math.max(1,ar/fa), H0=Math.max(1,fa/ar);
  const clamp=(x,lo,hi)=>Math.min(Math.max(x,lo),hi);
  const off=z=>{ const W=W0*z; return Math.abs(fx*W-clamp(fx*W-tx,0,W-1)-tx); };
  let z=1; while(z<zmax-1e-9 && off(z)>0.06) z=Math.round((z+0.05)*100)/100;
  /* A fifth number keeps the frame above that fraction of the picture: a
     poster with its own title along the bottom shows only the athlete in a
     card, not the top half of the letters. */
  const keep=f[4]||1, topAt=z=>clamp(fy*H0*z-ty,0,H0*z-1);
  while(keep<1 && z<zmax-1e-9 && (topAt(z)+1)/(H0*z)>keep) z=Math.round((z+0.05)*100)/100;
  const W=W0*z, H=H0*z;
  const left=clamp(fx*W-tx,0,W-1), top=topAt(z);   // the face a third of the way down
  const px=(W-1)>0.001 ? left/(W-1)*100 : 50, py=(H-1)>0.001 ? top/(H-1)*100 : 50;
  return (z>1?'background-size:'+(W*100).toFixed(1)+'% auto;':'')+
    'background-position:'+px.toFixed(1)+'% '+py.toFixed(1)+'%;';
}
/* a picture replaced under the same name gets a version, so phones fetch it again */
const IMG_V={wl30:2};
function progImg(p){
  if(hasPhoto(p)) return '/img/p/'+p.id+'.jpg'+(IMG_V[p.id]?'?v='+IMG_V[p.id]:'');
  const n=(p&&p.name)||'', g=(p&&p.goal)||'';
  /* Recovery and BAR before anything else — a knee prehab program showing a
     man carrying kettlebells in a dark gym reads as the wrong product. These
     are still HYROX placeholders, just the least wrong ones; both sections
     want their own shoot. */
  if(g==='Recovery' || (p&&p.rehab))                   return IMG.lowimp;
  if(p&&p.bar)                                         return IMG.db;
  if(/Chair|Lazy|Low Impact/i.test(n))                 return IMG.lowimp;
  if(/Kettlebell|KB /i.test(n))                        return IMG.kb;
  if(/Dumbbell/i.test(n))                              return IMG.db;
  if(/Bottle|Towel/i.test(n))                          return IMG.minimal;
  if(/Core|Ab |Six Pack|Oblique|Plank/i.test(n))       return IMG.core;
  if(/Leg|Glute|Squat|Lower/i.test(n))                 return IMG.legs;
  if(/Run|Endurance|Cardio|Engine/i.test(n))           return IMG.run;
  if(/HIIT|Sweat|Burn|Shred|Inferno|Blast|Plyo|Express|Quick|Kickstart/i.test(n)) return IMG.hiit;
  if(/Home|Beginner|Foundation|Start|Hero|Total/i.test(n)) return IMG.home;
  if(/Arms|Shoulder|Push|Pull|Strength|Power|Athlete|Warrior|Loaded|Calisthenic/i.test(n)) return IMG.db;
  if(g==='Core')     return IMG.core;
  if(g==='Fat Loss') return IMG.hiit;
  if(g==='Strength') return IMG.legs;
  let h=0; for(let i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))>>>0;
  return IMG_LIST[h%IMG_LIST.length];
}

/* Shared list row — Home, Train and Progress all use it, so it lives here and
   not inside any one screen (it was lost once by living inside Train). */
function frow(p,badge){
  const done=progDone(p.id), tot=progDays(p), pct=tot?Math.round(done/tot*100):0;
  return '<div class="frow" onclick="openProgram(\''+p.id+'\')">'+
    '<div class="th">'+hpoArt(p,{ar:FA.row})+   /* the cover's look (18 Oct) */
    (badge?'<span class="fnew">'+badge+'</span>':'')+lockTag(p)+'</div>'+
    '<div class="tx"><div class="t">'+p.name+'</div>'+
    '<div class="m">'+(p.weeks?(p.oneTime?p.sub:wks(p.weeks.length)+' · '+tot+' days'):(p.level+' · '+p.dur+' min'))+'</div>'+
    (done>0?'<div class="m" style="color:var(--hyrox);">'+pct+'% done</div>'
           :'<div class="m">'+(p.goal||'')+'</div>')+
    '</div><div class="chev">›</div></div>';
}

/* The library has fewer photographs than programs, so rows that share one
   are framed differently — a different part of the same frame — instead of
   repeating the identical thumbnail five times in a column. */
function thumbCrop(name,p){
  /* a picture made for this program is framed as it was shot */
  if(hasPhoto(p)) return 'background-size:cover;'+imgPos(p,FA.row);
  let h=0; const n=String(name||'');
  for(let i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))>>>0;
  const x=[50,28,72,40,62][h%5], y=[40,55,30][(h>>3)%3], z=[100,135,150][(h>>5)%3];
  return 'background-size:'+(z===100?'cover':z+'%')+';background-position:'+x+'% '+y+'%;';
}
/* Profile photo (17 Oct). Seth: the member uploads one, and an account
   signed in with Google has Google's picture until they do. It shows in the
   top bar and on Me, and for a class member on the leaderboard, posts and
   comments (HITFAT OS keeps its address: plus-class 'photo').
   prefs.photo is the uploaded picture's address; false means no photo,
   not even Google's; unset means Google's when there is one. The initial
   sits under it, so a picture that fails to load leaves the letter. */
function hfPhoto(){
  const p=(HF.data&&HF.data.prefs)||{};
  if(p.photo===false) return '';
  return (typeof p.photo==='string' && /^https:\/\//.test(p.photo) ? p.photo : '') || HF.gphoto || '';
}
function avImg(src){ return src?'<img src="'+hesc(src)+'" alt="" referrerpolicy="no-referrer" onerror="this.remove()">':''; }
/* no name and no photo yet: a person, not a dot. The top bar's is the way into Me (24 Dec 2026) */
const AV_NONE='<svg class="av-none" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.3" r="4.5"/><path d="M12 13.6c-4.900 0-8.400 2.700-8.400 5.900 0 .9.700 1.500 1.600 1.500h13.600c.9 0 1.600-.6 1.600-1.500 0-3.200-3.500-5.900-8.400-5.900z"/></svg>';
function updateAvatar(){
  const a=$('topav'); if(!a) return;
  const p=HF.data.prefs||{}, n=(p.name||'').trim();
  a.innerHTML = (n?hesc(n[0].toUpperCase()):AV_NONE)+avImg(hfPhoto());
  /* the ring and the tag say what the account is (25 Dec 2026, Seth: the profile was too small to notice) */
  const b=$('tab-me'), t=$('toptag'), tier=typeof memberTier==='function'?memberTier():null;
  if(b) b.classList.toggle('plus',!!tier);
  if(t) t.textContent=tier==='coach'?'COACH':tier?'PLUS':'';
}
function avatarHTML(size){
  const n=((HF.data.prefs&&HF.data.prefs.name)||'').trim();
  return '<div class="av2" style="width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.41)+'px;">'+
    (n?hesc(n[0].toUpperCase()):AV_NONE)+avImg(hfPhoto())+'</div>';
}
/* Me: tap the photo to change it. The picture is cut square from the
   middle, 512 px, and kept in the public 'avatars' bucket under a random
   name in the member's own folder (42-avatars.sql); the old one goes. */
var _mePhoto=false, _mePhotoBusy=false;
function mePhotoPath(u){ const m=typeof u==='string' && u.match(/\/storage\/v1\/object\/public\/avatars\/(.+)$/); return m?decodeURIComponent(m[1]):''; }
function mePhotoRm(path){ try{ if(path && sb) sb.storage.from('avatars').remove([path]).catch(()=>{}); }catch(e){} }
/* v: an address, false (none), or undefined (Google's); returns the old upload's path */
function mePhotoSet(v){
  const old=mePhotoPath(HF.data.prefs&&HF.data.prefs.photo);
  HF.data.prefs=Object.assign({},HF.data.prefs);
  if(v===undefined) delete HF.data.prefs.photo; else HF.data.prefs.photo=v;
  HF.save(); updateAvatar(); _mePhoto=false;
  try{ renderMe(); }catch(e){}
  if(typeof kelasPhotoSync==='function') kelasPhotoSync();
  return old;
}
function mePhotoFile(inp){
  const f=inp&&inp.files&&inp.files[0]; if(!f) return;
  if(typeof sb==='undefined' || !sb || !HF.userId){ toast('Sign in to add a photo.'); return; }
  const rd=new FileReader();
  rd.onload=()=>{ const img=new Image();
    img.onload=()=>{ const s=Math.min(img.width,img.height), N=512, cv=document.createElement('canvas'); cv.width=cv.height=N;
      cv.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,N,N);
      cv.toBlob(b=>mePhotoUpload(b),'image/jpeg',.85); };
    img.onerror=()=>toast('That photo could not be opened.');
    img.src=rd.result; };
  rd.readAsDataURL(f);
}
async function mePhotoUpload(blob){
  if(!blob) return;
  _mePhotoBusy=true; try{ renderMe(); }catch(e){}
  try{
    const path=HF.userId+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.jpg';
    const up=await sb.storage.from('avatars').upload(path,blob,{contentType:'image/jpeg',cacheControl:'31536000'});
    if(up.error) throw up.error;
    const url=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    _mePhotoBusy=false;
    mePhotoRm(mePhotoSet(url));
    toast('Photo updated');
  }catch(e){ _mePhotoBusy=false; toast('Could not upload the photo. Try again.'); try{ renderMe(); }catch(e2){} }
}
function mePhotoHTML(){
  const p=HF.data.prefs||{}, has=!!hfPhoto(), onG=!!HF.gphoto && p.photo===undefined;
  if(_mePhotoBusy) return '<div class="meph"><div class="meph-t">Uploading your photo…</div></div>';
  if(!_mePhoto) return '';
  return '<div class="meph"><input type="file" id="meph-f" accept="image/*" style="display:none" onchange="mePhotoFile(this)">'+
    '<button onclick="$(\'meph-f\').click()">'+glyph('photo')+(has?'Change photo':'Add a photo')+'</button>'+
    (HF.gphoto && !onG?'<button onclick="mePhotoRm(mePhotoSet(undefined))">Use my Google photo</button>':'')+
    (has?'<button class="danger" onclick="mePhotoRm(mePhotoSet(false))">Remove photo</button>':'')+
    '<button onclick="_mePhoto=false;renderMe()">Cancel</button>'+
    '<div class="meph-t">'+((typeof kelasLinked==='function'&&kelasLinked())?'Your class sees it on the leaderboard, posts and comments.':'Shown on your profile.')+'</div></div>';
}
function greetWord(){ const h=new Date().getHours(); return h<12?'Good morning':(h<18?'Good afternoon':'Good evening'); }
function donutSVG(pct,color,size){
  const r=size/2-4, C=2*Math.PI*r, off=C*(1-Math.max(0,Math.min(100,pct))/100);
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" style="flex:none;">'+
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" style="stroke:var(--tint)" stroke-width="6"/>'+
    /* A path from twelve o'clock, not a rotated circle — the app flattens
       transforms (.app *{transform:none}), which started every ring at three. */
    (pct>0?'<path d="M'+size/2+' '+(size/2-r)+' a'+r+' '+r+' 0 1 1 0 '+(2*r)+' a'+r+' '+r+' 0 1 1 0 '+(-2*r)+'" fill="none" stroke="'+color+'" stroke-width="6" stroke-linecap="round"'+
    ' stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'"/>':'')+'</svg>';
}
/* Consistency, not a made-up fitness grade: share of the weekly goal actually hit,
   averaged over the last 4 weeks. Every point of it comes from logged sessions. */
function consistency(){
  const goal=HF.data.weekGoal||5; let tot=0;
  for(let w=0;w<4;w++){
    const ws=weekStartISO(iso(-7*w)), we=weekStartISO(iso(-7*(w-1)));
    const seen={};
    Object.values(HF.data.sessions).forEach(s=>{ const d=sessionISO(s); if(d&&d>=ws&&(w===0||d<we)) seen[d]=1; });
    tot+=Math.min(1,Object.keys(seen).length/goal);
  }
  return Math.round(tot/4*100);
}
function weekMinutes(){
  const mon=weekStartISO(); let m=0;
  Object.values(HF.data.sessions).forEach(s=>{ const d=sessionISO(s); if(d&&d>=mon) m+=(s.mins||20); });
  return m;
}

/* ── HOME ── */
/* ── Home, after the Apple Fitness Summary ──
   The date small, the greeting large; the week; membership for those who
   are not members; T42; what is up next; the Activity card with three
   rings — days against the week's goal, minutes against 150, consistency —
   and the tiles under it; the month's challenge; then programs and short
   sessions in the Fitness+ shapes the Train tab uses. */
/* The three rings: red, yellow, and white (black in light) — the HITFAT
   palette. Coloured through CSS variables so the theme can swap them. */
const RING_C={days:'var(--rc0)', mins:'var(--rc1)', cons:'var(--rc2)'};
function ringArc(cx,cy,r,pct){
  /* Drawn as a path from twelve o'clock: the app's legacy CSS kills every
     transform, so a rotated circle would start at three. */
  const p=Math.max(0,Math.min(99.99,pct))/100, a=p*2*Math.PI;
  const x=cx+r*Math.sin(a), y=cy-r*Math.cos(a);
  return 'M'+cx+' '+(cy-r)+' A'+r+' '+r+' 0 '+(p>.5?1:0)+' 1 '+x.toFixed(2)+' '+y.toFixed(2);
}
function ringsSVG(vals,size){
  const c=size/2, w=size*.11, rs=[c-w/2, c-w*1.6, c-w*2.7], cols=[RING_C.days,RING_C.mins,RING_C.cons];
  return '<svg class="hrings" viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" aria-hidden="true">'+
    vals.map((v,i)=>'<circle cx="'+c+'" cy="'+c+'" r="'+rs[i]+'" fill="none" style="stroke:'+cols[i]+'" stroke-opacity=".22" stroke-width="'+w+'"/>'+
      (v>0?'<path d="'+ringArc(c,c,rs[i],v)+'" fill="none" style="stroke:'+cols[i]+'" stroke-width="'+w+'" stroke-linecap="round"/>':'')).join('')+
    '</svg>';
}
/* The paywall promises a reminder before a membership ends, and nothing
   renews by itself — so this is that reminder: a card on Home from two
   weeks out, and on the last day, until it is renewed or has ended. */
function renewCard(){
  if(typeof memberUntil!=='function') return '';
  const until=memberUntil(); if(!until) return '';            // All Access never ends
  const ms=new Date(until)-new Date(), days=Math.ceil(ms/864e5);
  if(!(ms>0) || days>14) return '';
  const tier=memberTier()==='coach'?'HITFAT+ Coach':'HITFAT+';
  return '<div class="renew"><div class="renew-k">'+(days<=1?'Ends today':'Ends in '+days+' days')+'</div>'+
    '<div class="renew-t">Your '+tier+' ends on '+fmtDate(until)+'</div>'+
    '<div class="renew-s">It does not renew by itself. Renew now and the new months start from that date, so none are lost.</div>'+
    '<button class="bigbtn" onclick="openStore()">Renew</button></div>';
}
function renderHome(){
  const nm=((HF.data.prefs&&HF.data.prefs.name)||'').trim();
  const streak=liveStreak();
  const now=new Date();
  const dateLine=now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();

  // 1) header — the date small, the greeting large, the avatar
  $('home-hdr').innerHTML='<div class="hsum">'+
    '<div class="hsum-l"><div class="k">'+dateLine+'</div>'+
    '<div class="t">'+(nm?'Hi, '+hesc(nm.split(/\s+/)[0]):'Summary')+'</div></div>'+
    '<div class="sc-pills" id="sc-pills"></div></div>';
  /* The avatar already sits in the bar above, on every tab; a second one
     beside the greeting showed the same initial twice. */

  // 2) (16 Oct) the week strip went: Progress has the month's calendar
  $('home-week').innerHTML=(typeof kelasHomeCard==='function') ? kelasHomeCard()+kelasPerkLine() : '';   // a class member's door, at the top

  // 3) membership, then T42
  /* (9 Nov 2026) someone with one program and no HITFAT+: her own card first,
     no other program's offer above it, then the line that says what is hers */
  const pk=(typeof packProg==='function')?packProg():null, mine=id=>!pk||owns('prog_'+id);
  /* (10 Nov 2026, Seth: StartFIT, AYAH2FIT and MAK2FIT each as a big card
     looked "serabut" for All Access) everyone else: one big card for each
     program under way, every other program and course in one swipe row */
  if($('home-t42')) $('home-t42').innerHTML=(typeof hcHomeCard==='function'?hcHomeCard():'')+(pk?homePack(mine):homeGoing()+homeRow())+(typeof aicHomeCard==='function'?aicHomeCard():'')+(contentOpen()?'':fyJoinCard())+renewCard()+
    ((typeof t42HomeCard==='function') ? t42HomeCard() : '');

  // 4) Up Next went into Today's Plan (one row: the plan's next day, or find a plan)
  $('home-today').innerHTML='';

  // 5) the month's challenge (16 Oct: the rings, streak and session tiles
  //    went, the HITFAT Score and Progress already say all of it)
  const _club=(typeof clubHomeCard==='function') ? clubHomeCard() : '';
  $('home-activity').innerHTML=_club+fsec('This Month','The challenge everyone is on.')+monthlyCard();

  // 6) Popular Programs and Quick Workouts live in Train; Home keeps only
  //    the Club's one quiet invitation, for people not already members
  $('home-plans').innerHTML='';
  $('home-quick').innerHTML='';
  try{
    if(typeof Club!=='undefined' && Club.state==='ready' && !Club.isMember() && !Club.isStaff())
      $('home-quick').innerHTML += clubPromoHTML();
  }catch(e){}
  if(typeof mascotRender==='function') mascotRender();
}
/* Home for someone with one program and no HITFAT+ (9 Nov): unchanged */
function homePack(mine){
  return (typeof mfHomeCard==='function'&&mine(typeof MF_ID!=='undefined'?MF_ID:'')?mfHomeCard():'')+(typeof ayHomeCard==='function'&&mine(typeof AY30_ID!=='undefined'?AY30_ID:'')?ayHomeCard():'')+((typeof scBurnIsPlan==='function'&&scBurnIsPlan())||!mine(WL30_ID)?'':wlHomeCard())+(typeof lbHomeCard==='function'&&mine(LB30_ID)?lbHomeCard():'')+(typeof d6HomeCard==='function'&&mine(D6_ID)?d6HomeCard():'')+packStrip('home')+homeCourses();
}
/* (10 Nov 2026) Home for everyone else. "Continue": a big card for each
   program under way, so the one she is doing is the first thing she sees.
   "Program" (was "Program & Kursus" until 24 Nov, Seth: just "Program"): every program not started yet and every course, as one
   row of small posters to swipe. A man does not get MAK2FIT 30 in the row and
   a woman does not get AYAH2FIT 30, once Eat knows which (Train still lists
   both). A program finished drops out, as before. */
function homeSex(){ const n=(HF.data&&HF.data.nutrition)||{}; return n.gender==='male'||n.gender==='female'?n.gender:''; }
function homeGoing(){
  /* the plan Today's Plan already shows is not shown again here */
  const c=[], tp=(typeof scPlanNext==='function'&&scPlanNext()||{}).p, on=id=>!(tp&&tp.id===id);
  if(typeof mfLive==='function'){ mfEnsure();
    const d=mfDone(); if(on(MF_ID) && mfLive() && mfOwned() && d>0 && d<MF_N)
      c.push(hpoCard(MF,{wide:true,ms:'Session',len:'',kick:'Session '+(d+1)+' · '+mfMinutes(mfSession(d))+' min',go:'mfOpenSession('+d+')'})); }
  if(typeof ayLive==='function'){ ayEnsure();
    const nx=ayNext(); if(on(AY30_ID) && ayLive() && ayOwned() && ayDone()>0 && nx<AY_DAYS.length)
      c.push(hpoCard(AY30,{wide:true,len:'',kick:'Day '+(nx+1)+' · '+ayMinutes(ayDay(nx))+' min',go:'ayOpenDay('+nx+')'})); }
  if(typeof wlKept==='function' && !(typeof scBurnIsPlan==='function'&&scBurnIsPlan())){
    const nx=wlNext(), tot=WL30_DAYS.length; if(on(WL30_ID) && wlKept() && wlOwned() && wlDone()>0 && nx<tot)
      c.push(hpoCard(WL30,{wide:true,len:'',kick:'Day '+(nx+1)+' · '+wlMinutes(wlDay(nx))+' min',go:'wlOpenDay('+nx+')'})); }
  if(typeof lbHomeCard==='function' && on(LB30_ID)) c.push(lbHomeCard());
  if(typeof d6HomeCard==='function') c.push(d6HomeCard());
  const h=c.join('');
  return h ? fsec('Continue','Your programs under way.')+h : '';
}
function homeRow(){
  const t=[], sex=homeSex(), P=o=>typeof hpoTile==='function'?hpoTile(o):'';
  const sq=(p,kick,len,go)=>hpoCard(p,{cls:'hpo-sq hpo-br',kick:kick,len:len,go:go});
  if(typeof syHomeTile==='function') t.push(syHomeTile());   /* HITFAT SYNC 30 first: testers only until it has a price */
  if(typeof gyHomeTile==='function') t.push(gyHomeTile());   /* Baru Masuk Gym (27 Dec 2026): testers only */
  const rfT=(typeof rfHomeTile==='function')?rfHomeTile():'';   /* RAMADHAN FIT 30 (27 Nov 2026): sold on its own, so the row no longer says all of it is in HITFAT+ */
  if(rfT) t.push(rfT);
  if(typeof mfLive==='function'){ mfEnsure();
    if(mfLive() && !mfDone()) t.push(sq(MF,mfOwned()?'New':'RM'+MF_PRICE,MF_N+' sessions')); }
  if(typeof ayLive==='function' && sex!=='female'){ ayEnsure();
    if(ayLive() && !ayDone()) t.push(sq(AY30,ayOwned()?'New':'RM'+AY30_PRICE,AY_DAYS.length+' days')); }
  if(typeof wlKept==='function' && !(typeof scBurnIsPlan==='function'&&scBurnIsPlan()) && wlKept() && !wlDone())
    t.push(sq(WL30,wlOwned()?'':'RM'+WL30_PRICE,WL30_DAYS.length+' days'));
  if(typeof lbFull==='function' && sex!=='male' && !lbFull() && lbNext()<LB30_DAYS.length)
    t.push(P({t:LB30_NAME,kick:'30 days',lv:'For women · at home',pal:'magenta',img:'/img/p/lad4.jpg',pic:'lad4',pos:'50% 15%',go:"openProgram('"+LB30_ID+"')"}));
  if(typeof d6Full==='function' && !d6Full() && d6Next()<D6_TOT) t.push(d6LearnCard());
  if(typeof ifLearnTile==='function') t.push(ifLearnTile());
  if(typeof acHomeCard==='function' && acHomeCard()){
    const nx=acNext(), n=acCount();
    t.push(P({t:'Nutrition Academy',kick:'Ep '+String(acNum(nx)).padStart(2,'0'),lv:n?n+' / '+AC_EPS.length+' done':nx.t,pal:'green',glyph:'play',go:"acOpen('"+nx.id+"')"}));
  }
  const tl=t.filter(Boolean);
  if(!tl.length) return '';
  return fsec('Program',tl.length>2?'Swipe to see them all.'+(contentOpen()&&!rfT?' All included in your HITFAT+.':''):'')+
    '<div class="hrow">'+tl.join('')+'</div>';
}
/* Home: the courses not yet started (a course under way shows its own
   full card above) and IF and the Academy, as the Learn tab's colour tiles */
function homeCourses(){
  /* (16 Oct) the courses as posters, like Train after FIIT */
  const t=[], P=o=>typeof hpoTile==='function'?hpoTile(o):'';
  /* (9 Nov 2026) for someone with one program and no HITFAT+, each says whose it is */
  const T=(h,own)=>typeof packTile==='function'&&own!==null?packTile(h,own?'own':'lock'):h;
  if(typeof lbFull==='function' && !lbFull() && lbNext()<LB30_DAYS.length)
    t.push(T(P({t:LB30_NAME,kick:'30 days',lv:'For women · at home',pal:'magenta',img:'/img/p/lad4.jpg',pic:'lad4',pos:'50% 15%',go:"openProgram('"+LB30_ID+"')"}),lbOwned()));
  if(typeof d6Full==='function' && !d6Full() && d6Next()<D6_TOT) t.push(typeof packTile==='function'?packTile(d6LearnCard(),d6Owned()?'own':'RM'+D6_PRICE):d6LearnCard());
  if(typeof ifLearnTile==='function') t.push(T(ifLearnTile(),ifOwned()));
  if(typeof acHomeCard==='function' && acHomeCard()){
    const nx=acNext(), n=acCount();
    t.push(T(P({t:'Nutrition Academy',kick:'Ep '+String(acNum(nx)).padStart(2,'0'),lv:n?n+' / '+AC_EPS.length+' done':nx.t,pal:'green',glyph:'play',go:"acOpen('"+nx.id+"')"}),acLadies()?true:acLocked(nx)?false:null));
  }
  if(!t.length) return '';
  return fsec('Courses','Follow along, day by day.')+'<div class="hpo-grid hcourses">'+t.join('')+'</div>';
}
function daysSince(){ const l=HF.data.lastISO; return l?daysBetween(l,iso(0)):0; }
/* A two-up Home tile: label, one number, one line, and a ring. */
function homeTile(icon,label,value,sub,ring,go){
  return '<div class="acard htile" onclick="'+go+'"><div class="ah">'+ic(icon)+'<div class="t">'+label+'</div></div>'+
    '<div class="htile-b"><div><div class="big">'+value+'</div><div class="sub">'+sub+'</div></div>'+ring+'</div></div>';
}
/* When a streak is zero, the useful thing is when the last session was. */
function lastTrainedLine(){
  if(!HF.count()) return 'Train today to start';
  const d=daysSince();
  return d===0 ? 'Last session today' : d===1 ? 'Last session yesterday' : 'Last session '+d+' days ago';
}
function hesc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function wks(n){ return n+(n===1?' week':' weeks'); }
function nextUp(){
  const started=PROGRAMS.filter(p=>p.weeks && progDone(p.id)>0 && progDone(p.id)<progDays(p));
  const p=started[0]; if(!p) return null;
  const idx=progDone(p.id); let c=0;
  for(const w of p.weeks){ for(const d of w.days){ if(c===idx) return {p, idx, day: d.rest?{name:'Rest day',rest:true}:d}; c++; } }
  return null;
}

/* ── PROGRAM DETAIL ── */
let curProg=null, curWeek=1;
function findProg(id){
  /* the programs shown only to some accounts join the list on demand, so a direct link finds them */
  if(typeof MF_ID!=='undefined' && id===MF_ID && typeof mfEnsure==='function') mfEnsure();
  if(typeof AY30_ID!=='undefined' && id===AY30_ID && typeof ayEnsure==='function') ayEnsure();
  return PROGRAMS.find(p=>p.id===id)||CHALLENGES.find(c=>c.id===id);
}
function openProgram(id){
  const p=findProg(id); if(!p) return;
  if(!progClipsReady(p)){ toast(p.name+' is coming soon — its videos are being filmed.'); return; }
  /* Every program opens its page — the way Fitness+ shows an episode to
     someone who has not subscribed. A locked one says so on its button;
     its days and its player still refuse (openDay, playDay, playSingle). */
  curProg=p; curWeek=1; pdxMore=false;
  const done=progDone(p.id); let acc=0;
  (p.weeks||[]).forEach((w,i)=>{ if(done>=acc) curWeek=i+1; acc+=w.days.length; });
  hidePanels(); $('progdetail').style.display='block'; renderProgram(); $('screen').scrollTop=0;
}
function closeProgramDetail(){ switchTab('train'); }
function backToProgram(){ hidePanels(); $('progdetail').style.display='block'; renderProgram(); }
/* ── the program page, after Fitness+ ──
   A full-bleed poster with the title on it; the one action in lime and
   Preview beside it; the description folded to two lines with MORE; the
   sessions as a list of episodes; related programs at the end. */
let pdxMore=false;
function pdxToggle(){ pdxMore=!pdxMore; renderProgram(); }
/* The bar that stays at the top as the page scrolls, as in Fitness+: the
   back button over the hero at first, then a blurred bar with the page's
   one action as a pill in the middle once the hero has gone. */
function pdxBar(kicker,pill){
  pdxBarWatch();
  return '<div class="pdx-bar"><div class="pdx-bar-in">'+
    '<button class="pdx-back" aria-label="Back" onclick="'+(kicker==='day'?'backToProgram()':'closeProgramDetail()')+'">'+glyph('chevleft')+'</button>'+
    (pill?'<button class="pdx-pill" onclick="'+pill.go+'" tabindex="-1">'+glyph(pill.icon)+pill.label+'</button>':'')+
    '<span class="pdx-bar-r"></span></div></div>';
}
/* a picture shot lying or wide (glute bridge, plank) sits in a band across
   the hero, whole, instead of a sliver of it in a tall frame */
function pdxArt(p){
  const land=hasPhoto(p) && FOCAL[p.id] && FOCAL[p.id][2]>1.1;
  return hpoArt(p,{ar:land?FA.poster:FA.hero, cls:'hpo-hero'+(land?' land':'')});
}
/* a movement's picture: a frame of its own clip (img/mv/<clip id>.jpg, 25 Dec 2026) */
function mvPic(e){ return e&&e.v&&DB.some(x=>x.v===e.v) ? '/img/mv/'+String(e.v).replace(/\D.*$/,'')+'.jpg' : ''; }
function mvThumb(e){ const u=mvPic(e); return '<span class="mvt">'+(u?'<img src="'+u+'" alt="" loading="lazy" onerror="this.remove()">':'')+'<i>'+glyph('play')+'</i></span>'; }
/* a workout's round buttons, over its picture, after Ladder: sound, share, and done for a plan's day */
function pdxActs(name,done){
  const b=(ic,l,go)=>'<button onclick="'+go+'"><i>'+ic+'</i><span>'+l+'</span></button>';
  return '<div class="pdx-acts">'+
    b('<svg class="gly" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>','Sound','coPanel()')+
    b('<svg class="gly" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.5L12 3.5l4 4M6 11.500H5v9h14v-9h-1"/></svg>','Share','pdxShare(\''+String(name).replace(/['"\\<>&]/g,'')+'\')')+
    (done?b(glyph('check'),'Mark done','completeDay()'):'')+'</div>';
}
function pdxShare(name){
  const t='Jom train sekali: '+name+' di HITFAT+', u='https://app.hitfat.io';
  try{ if(navigator.share){ navigator.share({title:'HITFAT+',text:t,url:u}).then(null,()=>{}); return; } }catch(e){}
  try{ navigator.clipboard.writeText(t+' '+u).then(()=>toast('Copied'),()=>toast(u)); }catch(e){ toast(u); }
}
function pdxHero(p,kicker,title,sub,meta,pill,foot,pic){
  return pdxBar(kicker,pill)+
    /* tall pictures keep the head in frame: crop from near the top */
    /* the cover, big (18 Oct): its palette, the athlete cut out with the edge */
    '<div class="pdx-hero pdx-hpo">'+(pic?'<div class="hpo hpo-art hpo-hero pdx-pic" style="background-image:url(\''+pic+'\')"></div>':pdxArt(p))+
    '<div class="pdx-ov"></div>'+
    '<div class="pdx-in"><div class="pdx-t" style="--l:'+Math.max.apply(null,String(title).split(/\s+/).map(x=>x.length))+'">'+title+'</div>'+
    (sub?'<div class="pdx-s">'+sub+'</div>':'')+
    (meta?'<div class="pdx-m">'+meta+'</div>':'')+(foot||'')+'</div></div>';
}
let _pdxWatch=false;
function pdxBarWatch(){
  if(_pdxWatch) return; _pdxWatch=true;
  try{
    const sc=$('screen'); if(!sc || !sc.addEventListener) return;
    sc.addEventListener('scroll',()=>{
      const on=sc.scrollTop>330;
      Array.prototype.forEach.call(document.querySelectorAll('.pdx-bar'),b=>b.classList.toggle('on',on));
    },{passive:true});
  }catch(e){}
}
function pdxSub(p){
  if(!p.weeks) return (p.goal||p.level||'Workout');
  const n=p.weeks.length;
  return (n===1?'1 Week':n+' Weeks')+' of '+String(p.goal||'Training').replace(/\b\w/g,c=>c.toUpperCase());
}
/* ── Training details, after FIIT's class details (16 Oct) ──
   Level, intensity, metric, equipment, target area and goal, then a front
   and back body with the muscles the moves work lit in HITFAT red (the main
   ones full, the ones one move touches lighter), and the kcal estimate the
   player itself uses. Everything is worked out from the moves themselves. */
const TD_MAP={Legs:['quads','hams','glutes','calves'],Glutes:['glutes','hams'],Calves:['calves'],Core:['abs','obl','lowback'],
  Arms:['biceps','forearms','triceps'],Triceps:['triceps'],Shoulders:['delts','reardelts'],Back:['upback','lats','lowback'],
  Chest:['chest','triceps'],Cardio:['quads','calves','glutes','abs','delts'],Power:['quads','glutes','hams','delts','abs'],
  'Full Body':['quads','glutes','hams','abs','delts','chest','upback','calves']};
function tdWork(exs){
  const hit={};
  exs.forEach(e=>(TD_MAP[e.m]||[]).forEach(r=>{ hit[r]=(hit[r]||0)+1; }));
  return hit;
}
/* the area named by zone: upper body, lower body, core, or all of them */
const TD_ZONE={Arms:'up',Triceps:'up',Shoulders:'up',Chest:'up',Back:'up',Legs:'low',Glutes:'low',Calves:'low',Core:'core',
  Cardio:'all',Power:'all','Full Body':'all'};
function tdArea(exs){
  const c={}, z={}; exs.forEach(e=>{ if(e.m && e.m!=='Mobility'){ c[e.m]=(c[e.m]||0)+1; z[TD_ZONE[e.m]||'x']=1; } });
  const k=Object.keys(c).sort((a,b)=>c[b]-c[a]);
  if(!k.length) return 'Mobility';
  if(z.all || (z.up && z.low)) return 'Full Body';
  if(k.length<=2) return k.join(' & ');
  if(z.up && !z.low) return z.core ? 'Upper Body & Core' : 'Upper Body';
  if(z.low && !z.up) return z.core ? 'Lower Body & Core' : 'Lower Body';
  return k.slice(0,2).join(' & ');
}
function tdIntensity(p,exs){
  let n={Beginner:4,Intermediate:6,Advanced:8}[p.level]||5;
  const hard=exs.filter(e=>/Cardio|Power|Full Body/.test(e.m)).length, soft=exs.filter(e=>/Mobility|Core/.test(e.m)).length;
  if(hard>=exs.length/3) n++;
  if(soft>exs.length/2) n--;
  return Math.max(1,Math.min(10,n));
}
function tdKit(exs){
  const k={}; exs.forEach(e=>{ if(e.eq && !/body ?weight|none/i.test(e.eq)) k[e.eq]=1; });
  const a=Object.keys(k); return a.length?a.slice(0,2).join(' & '):'No equipment';
}
/* the body: one smooth outline (a mirrored curve, TD_OUTLINE), the muscle
   regions laid over it and clipped to it, with thin gaps between them in the
   card's colour, so it reads as one figure in segments */
const TD_OUTLINE='M45.0 26.0C42.2 26.6 40.3 28.7 38.0 29.5C35.7 30.3 33.1 30.1 31.0 31.0C28.9 31.9 27.1 32.7 25.5 35.0C23.9 37.3 22.5 41.2 21.5 45.0C20.5 48.8 20.2 53.8 19.5 58.0C18.8 62.2 18.2 65.8 17.5 70.0C16.8 74.2 16.1 79.2 15.5 83.0C14.9 86.8 14.6 90.2 14.2 93.0C13.8 95.8 12.7 97.8 12.8 100.0C12.9 102.2 13.8 105.1 14.8 106.0C15.8 106.9 18.1 106.8 19.0 105.5C19.9 104.2 20.1 100.4 20.5 98.0C20.9 95.6 21.0 94.0 21.5 91.0C22.0 88.0 22.8 83.5 23.5 80.0C24.2 76.5 24.8 73.7 25.5 70.0C26.2 66.3 27.0 61.5 28.0 58.0C29.0 54.5 30.7 49.0 31.5 49.0C32.3 49.0 32.5 53.8 33.0 58.0C33.5 62.2 34.5 68.7 34.5 74.0C34.5 79.3 33.6 84.7 33.2 90.0C32.8 95.3 32.1 100.0 32.0 106.0C31.9 112.0 32.3 119.5 32.8 126.0C33.3 132.5 34.6 139.3 34.8 145.0C35.0 150.7 33.8 154.2 34.0 160.0C34.2 165.8 35.2 175.0 35.8 180.0C36.4 185.0 38.0 187.1 37.8 190.0C37.6 192.9 33.8 196.0 34.8 197.5C35.8 199.0 42.1 199.5 43.8 199.0C45.5 198.5 45.1 196.5 45.2 194.5C45.3 192.5 44.2 191.1 44.2 187.0C44.2 182.9 44.7 176.2 45.0 170.0C45.3 163.8 45.8 157.0 46.2 150.0C46.6 143.0 46.8 134.7 47.2 128.0C47.6 121.3 47.9 114.2 48.4 110.0C48.9 105.8 49.5 103.0 50.0 103.0C50.5 103.0 51.1 105.8 51.6 110.0C52.1 114.2 52.4 121.3 52.8 128.0C53.2 134.7 53.4 143.0 53.8 150.0C54.2 157.0 54.7 163.8 55.0 170.0C55.3 176.2 55.8 182.9 55.8 187.0C55.8 191.1 54.7 192.5 54.8 194.5C54.9 196.5 54.5 198.5 56.2 199.0C57.9 199.5 64.2 199.0 65.2 197.5C66.2 196.0 62.4 192.9 62.2 190.0C62.0 187.1 63.6 185.0 64.2 180.0C64.8 175.0 65.8 165.8 66.0 160.0C66.2 154.2 65.0 150.7 65.2 145.0C65.4 139.3 66.7 132.5 67.2 126.0C67.7 119.5 68.1 112.0 68.0 106.0C67.9 100.0 67.2 95.3 66.8 90.0C66.4 84.7 65.5 79.3 65.5 74.0C65.5 68.7 66.5 62.2 67.0 58.0C67.5 53.8 67.7 49.0 68.5 49.0C69.3 49.0 71.0 54.5 72.0 58.0C73.0 61.5 73.8 66.3 74.5 70.0C75.2 73.7 75.8 76.5 76.5 80.0C77.2 83.5 78.0 88.0 78.5 91.0C79.0 94.0 79.1 95.6 79.5 98.0C79.9 100.4 80.0 104.2 81.0 105.5C82.0 106.8 84.2 106.9 85.2 106.0C86.2 105.1 87.1 102.2 87.2 100.0C87.3 97.8 86.2 95.8 85.8 93.0C85.3 90.2 85.0 86.8 84.5 83.0C84.0 79.2 83.2 74.2 82.5 70.0C81.8 65.8 81.2 62.2 80.5 58.0C79.8 53.8 79.5 48.8 78.5 45.0C77.5 41.2 76.1 37.3 74.5 35.0C72.9 32.7 71.1 31.9 69.0 31.0C66.9 30.1 64.3 30.3 62.0 29.5C59.7 28.7 57.8 26.6 55.0 26.0C52.2 25.4 47.8 25.4 45.0 26.0Z';
function tdBody(hit){
  const f=r=>hit[r]?(hit[r]>=2?'tdm on':'tdm on2'):'tdm';
  const R=(r,x,y,w,h,rx)=>'<rect class="'+f(r)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||3)+'"/>';
  const E=(r,cx,cy,rx,ry)=>'<ellipse class="'+f(r)+'" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/>';
  const both=(fn)=>fn(0)+fn(1), mx=(x,w,i)=>i?100-x-w:x, mc=(cx,i)=>i?100-cx:cx;
  const fig=(id,inner)=>'<svg viewBox="0 0 100 210" aria-hidden="true"><defs><clipPath id="'+id+'"><path d="'+TD_OUTLINE+'"/></clipPath></defs>'+
    '<ellipse class="tdn" cx="50" cy="14.5" rx="9.2" ry="11.2"/><path class="tdn" d="'+TD_OUTLINE+'"/>'+
    '<g clip-path="url(#'+id+')">'+inner+'</g></svg>';
  const front=fig('tdcF',
    both(i=>E('delts',mc(26.5,i),39,8.6,9))+
    both(i=>R('chest',mx(33.5,16,i),33,16,18.5,5))+
    both(i=>E('biceps',mc(22.2,i),58,6.2,11.5))+
    both(i=>E('forearms',mc(18.4,i),82,5.8,12.5))+
    R('abs',41,53,18,10,3)+R('abs',41,64,18,10,3)+R('abs',41,75,18,12,4)+
    both(i=>R('obl',mx(32,8.4,i),53,8.4,33,3))+
    both(i=>R('quads',mx(31,18.4,i),101,18.4,42,6))+
    both(i=>R('calves',mx(32,15.6,i),151,15.6,37,6)));
  const back=fig('tdcB',
    R('upback',35,29,30,18,4)+
    both(i=>E('reardelts',mc(26.5,i),39,8.6,9))+
    both(i=>R('lats',mx(32.5,16.8,i),48,16.8,22,4))+
    both(i=>E('triceps',mc(22.2,i),58,6.2,11.5))+
    both(i=>E('forearms',mc(18.4,i),82,5.8,12.5))+
    R('lowback',37.5,71,25,16,4)+
    both(i=>R('glutes',mx(31.5,18,i),88,18,21,8))+
    both(i=>R('hams',mx(31.5,18,i),110,18,33,6))+
    both(i=>R('calves',mx(32,15.6,i),151,15.6,37,6)));
  return '<div class="td-body"><div><span>Front</span>'+front+'</div><div><span>Back</span>'+back+'</div></div>';
}
function trainingDetails(p,exs){
  if(!exs || !exs.length) return '';
  const lv=tdIntensity(p,exs), mins=p.dur||Math.round(exs.length*3), kc=Math.round(mins*(typeof PL_KCAL_MIN!=='undefined'?PL_KCAL_MIN:7));
  const bars='<span class="td-bars">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=Math.round(lv/2)?'on':'')+'" style="height:'+(4+i*2)+'px"></i>').join('')+'</span>';
  const row=(k,v)=>'<div class="td-r"><b>'+k+'</b><span>'+v+'</span></div>';
  return '<div class="td">'+
    '<div class="td-h">Training details</div>'+
    row('Level',p.level||'All levels')+
    row('Intensity',bars+'<em>'+lv+'</em><small>/10</small>')+
    row('Metric','Time')+
    row('Equipment',p.kit||tdKit(exs))+
    row('Target area',tdArea(exs))+
    row('Goal',p.goal||'Workout')+
    tdBody(tdWork(exs))+
    '<div class="td-kcal">'+glyph('flame')+'<b>≈ '+kc+'</b> kcal · estimate for '+mins+' min</div></div>';
}
function renderProgram(){
  const p=curProg; if(!p) return;
  if(p.hub) return p.hub==='mf' ? renderMF() : p.hub==='ay' ? renderAY30() : p.hub==='lb30' ? renderLB30() : p.hub==='d6' ? renderD6() : p.hub==='hx' ? renderHX() : renderWL30();
  const tot=progDays(p), done=progDone(p.id), pct=tot?Math.round(done/tot*100):0;
  const owned=ownsProgram(p), multi=!!(p.weeks&&p.weeks.length);
  const meta=[p.level, multi?planPerWeek(p)+' days a week':'', (plxSets(p)?plxMins(p):p.dur)+' min'+(multi?' a day':'')].filter(Boolean).join(' · ');
  /* the one action, then Preview */
  let nextGi=-1;
  if(multi){ let c=0; p.weeks.forEach(w=>w.days.forEach(d=>{ if(nextGi<0 && c>=done && !d.rest) nextGi=c; c++; })); }
  const pill=!owned ? {icon:'lock',label:'Unlock',go:'openPaywall(\''+p.name.replace(/'/g,"\\'")+' is part of HITFAT+.\')'}
           : !multi ? {icon:'play',label:'Start',go:'playSingle(\''+p.id+'\')'}
           : nextGi>=0 ? {icon:'play',label:'Day '+(nextGi+1),go:'openDay(\''+p.id+'\','+nextGi+')'} : null;
  const solo=owned&&!multi;
  let h=pdxHero(p,'program',p.name,pdxSub(p),meta,pill,solo?pdxActs(p.name)+'<button class="bigbtn" onclick="playSingle(\''+p.id+'\')">'+glyph('play')+'Start Workout</button>':'');
  if(!solo) h+='<div class="pdx-btns">';
  if(!owned){
    h+='<button class="bigbtn" onclick="openPaywall(\''+p.name.replace(/'/g,"\\'")+' is part of HITFAT+.\')">Unlock with HITFAT+</button>';
  } else if(!multi){ /* its button is on the picture */
  } else if(nextGi>=0){
    h+='<button class="bigbtn" onclick="openDay(\''+p.id+'\','+nextGi+')">'+glyph('play')+
       (done>0?'Continue · Day '+(nextGi+1):'Start Plan')+'</button>';
  } else {
    h+='<div class="pdx-done">'+glyph('trophy')+'Plan complete — every day done.</div>';
  }
  if(owned && multi && nextGi>=0)
    h+='<button class="pdx-prev" onclick="openDay(\''+p.id+'\','+nextGi+')">'+glyph('play')+'Preview Day '+(nextGi+1)+'</button>';
  if(!solo) h+='</div>';

  /* the description, two lines until MORE */
  if(p.desc)
    h+='<div class="pdx-desc'+(pdxMore?' open':'')+'">'+p.desc+'</div>'+
       '<button class="pdx-morebtn" onclick="pdxToggle()">'+(pdxMore?'LESS':'MORE')+'</button>';

  if(multi && done>0)
    h+='<div class="pdx-prog"><div class="pdx-prog-l">'+Math.min(done,tot)+' of '+tot+' days</div>'+
       '<div class="pdx-prog-r">'+pct+'%</div></div><div class="pbar"><i style="width:'+pct+'%"></i></div>';

  /* the sessions, as episodes */
  if(multi){
    h+='<div class="fsec"><div class="ft">'+(p.weeks.length>1?'In This Plan':'In This Week')+'</div></div>';
    if(p.weeks.length>1)
      h+='<div class="filters pdx-weeks">'+p.weeks.map((w,i)=>
        '<button class="chip'+((i+1)===curWeek?' y':'')+'" onclick="curWeek='+(i+1)+';renderProgram()">Week '+(i+1)+'</button>').join('')+'</div>';
    const wk=p.weeks[curWeek-1];
    let offd=0; for(let i=0;i<curWeek-1;i++) offd+=p.weeks[i].days.length;
    h+='<div class="pdx-eps">'+(wk.days||[]).map((d,di)=>{
      const gi=offd+di, isDone=gi<done;
      if(d.rest) return '<div class="pdx-rest" onclick="markRest(\''+p.id+'\','+gi+')">'+glyph('moon')+
        '<span>Day '+(gi+1)+' · Rest &amp; recover</span>'+(isDone?'<b>✓</b>':'')+'</div>';
      /* a numbered tile on a picture of that kind of training (24 Dec 2026), as on
         Home. Not the plan's own photo: that one repeated down the list read as unfinished */
      return '<div class="fwr pdx-ep'+(isDone?' done':'')+'" onclick="openDay(\''+p.id+'\','+gi+')">'+
        '<div class="th pdx-dt" style="background:url(\''+trDayPic(d.name,gi)+'\') 50% 24%/cover">'+
          '<span class="k">DAY</span><b>'+(gi+1)+'</b>'+(isDone?'<span class="ok">'+glyph('check')+'</span>':'')+'</div>'+
        '<div class="tx"><div class="t">'+(d.name||'Workout')+'</div>'+
        '<div class="m">'+(/^Day \d+$/.test(d.name||'')?'':'Day '+(gi+1)+' · ')+(d.ex?d.ex.length:0)+' exercises · '+(d.min||p.dur)+' min</div></div>'+
        '<span class="pdx-chev">›</span></div>';
    }).join('')+'</div>';
  } else {
    const exs=pickEx(p.ex||[], progEq(p));
    h+=(plxSets(p)?plxPlanHTML(p):pdxPlanHTML(exs, p.rounds||3))+trainingDetails(plxSets(p)?Object.assign({},p,{dur:plxMins(p)}):p,exs);
  }

  /* related: same goal, not this one */
  const rel=PROGRAMS.filter(x=>x.id!==p.id && x.goal===p.goal && !x.rehab && !!x.weeks===multi).slice(0,8);
  if(rel.length) h+='<div class="fsec"><div class="ft">Related</div></div>'+
    '<div class="hscroll">'+rel.map(x=>flandCard(x)).join('')+'</div>';
  $('pgd-body').innerHTML=h;
}
/* a day's focus, from its name, as a glyph */
function pdxDayGlyph(n){
  n=String(n||'').toLowerCase();
  return /mobil|stretch|recover|yoga|pulih|rehat/.test(n)?'leaf'
    : /core|abs|finisher|plank/.test(n)?'target'
    : /cardio|condition|hiit|burn|metcon|sweat|interval/.test(n)?'flame'
    : /upper|push|pull|arm|chest|back|shoulder/.test(n)?'workout'
    : /lower|leg|glute|squat|lunge/.test(n)?'steps'
    : /full|power|total/.test(n)?'bolt' : 'workout';
}
function markRest(pid,gi){
  if(progDone(pid)===gi){ HF.data.progress[pid]=gi+1; HF.save(); toast('Rest day logged'); renderProgram(); }
}

/* The class plan, as FIIT shows it before a class: every move with its
   work time, the rest between, the rounds, and the total. A tap plays the
   move's clip. */
function pdxPlanHTML(exs, rounds){
  if(!exs || !exs.length) return '';
  const rest=(typeof REST_SECS!=='undefined')?REST_SECS:20, work=exs.reduce((a,e)=>a+(e.dur||45),0);
  const tot=Math.round(((work+rest*exs.length)*rounds-rest)/60);
  const same=exs.every(e=>(e.dur||45)===(exs[0].dur||45));
  return '<div class="fsec"><div class="ft">Class plan</div><div class="fs">'+exs.length+' moves × '+rounds+' round'+(rounds===1?'':'s')+' · about '+tot+' min</div></div>'+
    '<div class="pdx-plan"><div class="pdx-plh"><span class="w">'+(same?(exs[0].dur||45)+'s':'')+' work</span><span class="r">'+rest+'s rest</span><span class="x">× '+rounds+'</span></div>'+
    exs.map((e,i)=>'<div class="pdx-ex pdx-pl" onclick="playExercise(\''+e.n.replace(/'/g,"\\'")+'\')">'+
      mvThumb(e)+
      '<div class="tx"><div class="t">'+e.n+'</div><div class="m">'+e.m+' · '+e.eq+'</div></div>'+
      '<span class="pdx-dur">'+(e.dur||45)+'s</span></div>').join('')+'</div>';
}

/* ── DAY DETAIL ── */
let curDay=null;
function openDay(pid,gi){
  const p=findProg(pid); if(!p) return;
  if(p.hub==='hx'){ curProg=p; return hxOpenDay(gi); }
  if(p.hub) return p.hub==='mf' ? mfOpenSession(gi) : p.hub==='ay' ? ayOpenDay(gi) : p.hub==='lb30' ? lbOpenDay(gi) : p.hub==='d6' ? d6OpenDay(gi) : wlOpenDay(gi);
  if(!ownsProgram(p)) return lockedProgram(p);
  curProg=p;
  let c=0, day=null, wk=1, dn=1;
  for(let wi=0;wi<p.weeks.length;wi++) for(let di=0;di<p.weeks[wi].days.length;di++){
    if(c===gi){ day=p.weeks[wi].days[di]; wk=wi+1; dn=di+1; } c++;
  }
  if(!day||day.rest) return;
  curDay={p,day,gi};
  const exs=pickEx(day.ex, progEq(p));
  let h=pdxHero(p,'day',(day.name||'Workout'),p.name+' · Week '+wk+', Day '+dn,
                day.tf?tfMeta(day):exs.length+' exercises · '+(p.rounds||3)+' rounds · '+p.dur+' min',{icon:'play',label:'Start',go:'playDay()'},
                pdxActs(day.name||'Workout',true)+'<button class="bigbtn" onclick="playDay()">'+glyph('play')+'Start Workout</button>',
                trDayPic(day.name,gi));   /* the picture its card has in For You */
  /* the class plan first, then the details (18 Oct, FIIT style) */
  h+=day.tf ? tfPlanHTML(day)+trainingDetails(Object.assign({},p,{dur:day.min,kit:TF_KIT}),exs) : pdxPlanHTML(exs, p.rounds||3)+trainingDetails(p,exs);
  $('dd-body').innerHTML=h;
  hidePanels(); $('daydetail').style.display='block'; $('screen').scrollTop=0;
}
function completeDay(){
  if(!curDay) return;
  const {p,day,gi}=curDay;
  HF.markDone(p.id+'-d'+gi,{name:day.name||'Workout',mins:day.min||p.dur||20});
  if(progDone(p.id)===gi){ HF.data.progress[p.id]=gi+1; HF.save(); }
  toast('Day complete 🔥');
  backToProgram();
}

/* ── LIBRARY ── */
let libEq='All';
function openLibrary(eq){ if(eq) libEq=eq;
  hidePanels(); $('library').style.display='block'; renderLibrary(); $('screen').scrollTop=0; }
function renderLibrary(){
  const lib=libDB();
  if(!BAR_ENABLED && libEq===BAR_EQ) libEq='All';
  const eqs=['All'].concat(Array.from(new Set(lib.map(e=>e.eq))));
  const list=lib.filter(e=>libEq==='All'||e.eq===libEq);
  /* The Library's sub-pages share one head (Library, then the name), and the
     movements are one grouped list with a play button each, as the day page
     lists its exercises. A movement still being filmed is not offered as if
     it played: it sits in Coming Soon at the end, with no play button. */
  const ready=list.filter(hasClip), soon=list.filter(e=>!hasClip(e));
  const nReady=lib.filter(hasClip).length, nSoon=lib.length-nReady;
  const row=e=>'<div class="librow" onclick="playExercise(\''+e.n.replace(/'/g,"\\'")+'\')">'+mvThumb(e)+
      '<div class="tx"><div class="t">'+e.n+'</div>'+
      '<div class="m">'+e.m+' · '+e.eq+' · '+(e.dur||45)+'s</div></div></div>';
  const soonRow=e=>'<div class="librow soon"><div class="tx"><div class="t">'+e.n+'</div>'+
      '<div class="m">'+e.m+' · '+e.eq+'</div></div><span class="soon-tag">Soon</span></div>';
  $('lib-body').innerHTML='<div class="hgroup"><div class="k">Library</div><h2>Exercises</h2>'+
    '<p>'+nReady+' movements with a demo video'+(nSoon?' · '+nSoon+' coming soon':'')+'.</p></div>'+
    '<div class="filters">'+eqs.map(q=>'<button class="chip'+(q===libEq?' y':'')+'" onclick="libEq=\''+q+'\';renderLibrary()">'+q+'</button>').join('')+'</div>'+
    (ready.length?'<div class="liblist">'+ready.map(row).join('')+'</div>':'')+
    (soon.length?fsec('Coming Soon','Being filmed now. They play here as soon as the video is in.')+
      '<div class="liblist">'+soon.map(soonRow).join('')+'</div>':'');
}

/* A movement plays only with its video. A program is ready only when every
   movement in it has one; until then it is Coming Soon rather than a page
   whose player shows "clip coming soon" halfway through a session. */
function hasClip(e){ return !!(e && e.v); }
const _clipsReady={};
function progClipsReady(p){
  if(!p) return false;
  if(p.id in _clipsReady) return _clipsReady[p.id];
  const names=[];
  (p.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>(d.ex||[]).forEach(n=>names.push(n))));
  (p.ex||[]).forEach(n=>names.push(n));
  const ok=names.every(n=>{ const e=DB.find(x=>x.n===n); return hasClip(e); });
  return (_clipsReady[p.id]=ok);
}

/* ── ME ──
   The person first (24 Dec 2026): who they are with today's Bara, the plan as
   a picture with their week on it, then the rows. The membership sits in the
   profile card; someone without one gets the offer as a poster. */
const ME_PIC={'Lose fat':['br-fatloss','br-beginner'],'Get stronger':['br-strength','br-equipment'],'Move better':['br-core','br-recovery'],'Get started':['br-quick','br-beginner']};
const ME_SAY=['','Jom gerak!','Sikit lagi!','Dah panas!','Padu!'];
function meWoman(){ return ((HF.data.nutrition||{}).gender)==='female'; }
/* Edit Plan, opened on the part that was tapped */
function meEdit(tab){ startOnboarding(); _obTab=tab; renderOb(); }
function meSwitch(on,go,label){
  return '<button class="mesw'+(on?' on':'')+'" role="switch" aria-checked="'+(!!on)+'" aria-label="'+label+'" onclick="'+go+'"><i></i></button>';
}
function meSince(){
  const d=Object.values(HF.data.sessions||{}).map(s=>s&&s.date).filter(Boolean).sort()[0];
  return d?'Training since '+fmtDate(d):'Your first workout starts your story';
}
function meHero(tier,until){
  const p=HF.data.prefs||{}, name=(p.name||'').trim(), st=(typeof scStreak==='function')?scStreak().n:liveStreak(), n=pgWorkoutsAll(), m=pgMinsAll();
  const lv=typeof scScore==='function'?scLevel(scScore(iso(0),scWorkoutDays())):2;
  const stat=(v,l)=>'<div onclick="switchTab(\'progress\')"><b>'+v+'</b><span>'+l+'</span></div>';
  return '<div class="mehr"><div class="mehr-top"><button class="meav" onclick="_mePhoto=!_mePhoto;renderMe()" aria-label="Profile photo">'+avatarHTML(88)+'<span class="meav-cam">'+glyph('photo')+'</span></button>'+
      '<div class="mehr-b" onclick="switchTab(\'home\')" role="button" aria-label="Bara today"><span data-noi18n>'+ME_SAY[lv]+'</span><img src="/img/mascot/m'+lv+'.png" alt=""></div></div>'+
    '<div class="mehr-n"'+(name?'':' onclick="meEdit(\'goal\')"')+'>'+hesc(name||'Set your name')+'</div>'+
    '<div class="mehr-s">'+meSince()+'</div>'+mePhotoHTML()+
    '<div class="mehr-st">'+stat(st,'day streak')+stat(n,n===1?'workout':'workouts')+(m>=60?stat(pg1(m/60),'hours'):stat(m,'minutes'))+'</div>'+
    '<div class="mehr-m" onclick="openStore()"><div><b>'+(tier==='coach'?'HITFAT+ Coach':tier?'HITFAT+ Member':'Free account')+'</b><span>'+
      (tier?(until?'Until '+fmtDate(until):'All Access'):'3 free scans a month')+'</span></div><i>'+(tier?'Manage':'See plans')+'</i></div></div>';
}
function mePlan(){
  const p=HF.data.prefs||{}, pic=(ME_PIC[p.goal]||ME_PIC['Get started'])[meWoman()?1:0];
  const list=(Array.isArray(p.dayList)&&p.dayList.length)?p.dayList:obDefaultDays(p.days||3);
  const done=typeof scWorkoutDays==='function'?scWorkoutDays():{}, today=(new Date().getDay()+6)%7;
  const chip=(v,tab)=>v?'<button onclick="event.stopPropagation();meEdit(\''+tab+'\')">'+hesc(v)+'</button>':'';
  return fsec('Your plan','')+'<div class="mepl" onclick="meEdit(\'goal\')"><div class="mepl-p" style="background-image:url(/img/p/'+pic+'.jpg)"><div class="ov"></div>'+
      '<div class="mepl-t">'+hesc(p.goal||'Pick your goal')+'</div>'+
      '<div class="mepl-c">'+chip(p.level,'goal')+chip(p.equip,'equip')+'</div></div>'+
    '<div class="mepl-d" onclick="event.stopPropagation();meEdit(\'schedule\')"><b>'+list.length+(list.length===1?' day':' days')+' a week</b><div class="mepl-w">'+OB_DAY_NAMES.map((d,i)=>{
      const ok=i<=today&&done[iso(i-today)], on=list.indexOf(i)>=0;
      return '<div class="'+(ok?'ok':on?'on':'')+(i===today?' now':'')+'" aria-label="'+d+(ok?', trained':on?', training day':', rest')+'"><i>'+(ok?glyph('check'):'')+'</i><span>'+d.slice(0,2)+'</span></div>'; }).join('')+'</div></div>'+
    '<button class="mepl-e">'+glyph('pencil')+'Edit Plan</button></div>';
}
function renderMe(){
  const signedIn=!!(sb&&HF.userId), tier=memberTier(), until=memberUntil();
  let h='<div class="hsum"><div class="hsum-l"><div class="t">Me</div></div></div>'+meHero(tier,until)+mePlan();
  if(!tier) h+='<div class="mepromo" style="background-image:url(/img/p/'+(meWoman()?'p10':'m3')+'.jpg)" onclick="openStore()"><div class="ov"></div><div class="pw-mark">HITFAT<span>+</span></div>'+
      '<div class="t">Train with everything</div>'+
      '<div class="s">Every program, unlimited meal scans and 14-day meal plans.</div>'+
      '<span class="mepromo-b">See Plans</span></div>';
  else if(AICOACH_LIVE) h+='<div class="glist" style="margin-top:12px;">'+grow('spark','AI Coach',(typeof aicPlan==='function'&&aicPlan())?'Your plan':'Get your plan','openAICoach()')+'</div>';
  if(tier==='coach'){
    h+=fsec('Your Coach','')+'<div class="glist">'+
      grow('person','Monthly review','Message coach','coachReview()')+
      (COACH_GROUP_URL?grow('people','Members group','WhatsApp','coachGroup()'):'')+
      (T42_LIVE?grow('trophy','T42 included','One edition','openT42()'):'')+'</div>';
  }
  if(typeof kelasMeRow==='function' && kelasMeRow()) h+=fsec('HITFAT HQ','')+'<div class="glist">'+kelasMeRow()+'</div>';
  if(typeof affSection==='function') h+=affSection();
  h+=fsec('Challenges','')+'<div class="glist">';
  if(T42_LIVE && typeof T42!=='undefined' && T42.state==='ready' && (T42.challenge||T42.past))
    h+=grow('trophy','T42 Challenge', meT42Line(), 'openT42()');
  if(typeof openClub==='function' && typeof Club!=='undefined' && Club.state==='ready' && (Club.isMember()||Club.isStaff()))
    h+=grow('building','HITFAT Club', Club.isStaff()?'Staff':'Member', 'openClub()');
  h+='</div>';
  h=h.replace(fsec('Challenges','')+'<div class="glist"></div>','');

  h+=fsec('Settings','')+'<div class="glist">'+
    '<div class="grow grow-ctl">'+ic('bell')+'<div class="grow-l">Sounds</div>'+
    meSwitch(typeof hfSoundOn==='function'&&hfSoundOn(),'hfSoundSet('+!(typeof hfSoundOn==='function'&&hfSoundOn())+')','Sounds')+'</div>'+
    '<div class="grow grow-ctl">'+ic('palette')+'<div class="grow-l">Appearance</div>'+
    '<div class="obseg meseg">'+
    '<button class="'+(currentTheme()==='light'?'on':'')+'" onclick="setThemeLight()">Light</button>'+
    '<button class="'+(currentTheme()==='dark'?'on':'')+'" onclick="setThemeDark()">Dark</button></div></div>'+
    (LANG_LIVE?'<div class="grow grow-ctl">'+ic('doc')+'<div class="grow-l">Language</div>'+
    '<div class="obseg meseg" data-noi18n>'+
    '<button class="'+(LANG==='ms'?'on':'')+'" onclick="setLang(\'ms\')">BM</button>'+
    '<button class="'+(LANG==='ms'?'':'on')+'" onclick="setLang(\'en\')">EN</button></div></div>':'')+
    (typeof pushRow==='function'?pushRow():'')+
    (typeof scRamRow==='function'?scRamRow():'')+
    '</div>';

  h+=fsec('Account','')+'<div class="glist">'+
    (signedIn?'<div class="grow grow-ctl">'+ic('person')+'<div class="grow-l">Signed in<div class="pu-sub">'+hesc(HF.email||'')+'</div></div><button class="pu-how" onclick="signOut()">Sign Out</button></div>':'')+
    grow('doc','Privacy Policy','',"location.href='/privacy'")+
    grow('clipboard','Terms of Use','',"location.href='/terms'")+
    grow('card','Refund Policy','',"location.href='/refund'")+'</div>'+
    '<button class="mereset" onclick="confirmReset()">Reset Progress</button>';
  $('me-body').innerHTML=h;
}

function coachReview(){
  const p=HF.data.prefs||{};
  window.open('https://wa.me/'+COACH_WA+'?text='+encodeURIComponent(
    'Hi coach, this is '+((p.name||'').trim()||'a HITFAT+ Coach member')+' — I would like my monthly review.'),'_blank');
}
function coachGroup(){ if(COACH_GROUP_URL) window.open(COACH_GROUP_URL,'_blank'); }

/* One row of a grouped list: a tile, a label, the value on the right. */
function grow(icon,label,value,go){
  return '<div class="grow" onclick="'+go+'">'+ic(icon)+'<div class="grow-l">'+hesc(label)+'</div>'+
    '<div class="grow-v">'+hesc(value)+'</div><span class="chev">›</span></div>';
}
function meT42Line(){
  try{
    const st=T42.stage();
    if(st==='active')   return 'Day '+T42.dayNo()+' of '+((T42.challenge&&T42.challenge.total_days)||42);
    if(st==='upcoming') return 'Starts in '+T42.daysTo()+' days';
    if(st==='unpaid')   return 'Payment pending';
    if(st==='closing')  return 'Results coming';
    if(st==='finished') return 'Completed';
    return T42.past ? 'My T42 Journey' : 'Join';
  }catch(e){ return ''; }
}
function confirmReset(){
  if(!confirm('Reset all progress? Sessions, programs and logs are erased. This cannot be undone.')) return;
  const keep=HF.data.prefs; HF.apply(null); HF.data.prefs=keep; HF.data.onboarded=true; HF.save();
  toast('Progress reset'); switchTab('home');
}

/* ── ONBOARDING, after the Fitness+ "Build Your Plan" sheet ──
   A large title on a grouped sheet; the goal and the equipment as tiles
   with icons, the level as a segmented control, the week as seven day
   circles, the readiness note and its tick, and one lime button held at
   the bottom. The answers are the same five it always asked, over four
   short screens the first time; Edit Plan keeps its tabs. */
let _ob={};
const OB_DAYS=['M','T','W','T','F','S','S'];
function obDefaultDays(n){ return ({2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]})[n]||[0,2,4]; }
/* (23 Oct 2026) someone who came from a program's landing page (?beli=, an
   ad) goes straight to buying it after signing in: no plan questions in
   English first. Sensible plan defaults are set (changed any time in Me);
   the program has its own safety note before Day 1. */
function obFromLanding(){
  let b=''; try{ b=localStorage.getItem('hf_buy')||''; }catch(e){}
  if(!b || typeof BUY_GO==='undefined' || !BUY_GO[b]) return false;
  const p=HF.data.prefs||{};
  HF.data.prefs=Object.assign({},p,{goal:p.goal||'Lose fat', level:p.level||'Beginner', days:p.days||3,
    dayList:(Array.isArray(p.dayList)&&p.dayList.length)?p.dayList:obDefaultDays(3), equip:p.equip||'Bodyweight only', name:p.name||''});
  HF.data.onboarded=true; HF.save();
  /* the first name Google gave, for Bara and the class card */
  try{ sb && sb.auth.getSession().then(r=>{ const u=r&&r.data&&r.data.session&&r.data.session.user, m=(u&&u.user_metadata)||{};
    const nm=String(m.full_name||m.name||'').trim().split(/\s+/)[0]||'';
    if(nm && !HF.data.prefs.name){ HF.data.prefs.name=nm.slice(0,24); HF.save(); try{ updateAvatar(); }catch(e){} } }); }catch(e){}
  switchTab('home'); if(typeof handleBuyParam==='function') handleBuyParam();
  return true;
}
function startOnboarding(){
  if(!HF.data.onboarded && obFromLanding()) return;
  /* sign-in can call this a second time while the questions are open: keep the answers */
  if(!HF.data.onboarded && $('ob').classList.contains('on') && (_obStep>0 || _ob.goal)) return;
  const p=HF.data.prefs||{};
  _ob={goal:p.goal||null, level:p.level||'Beginner', days:p.days||3,
       dayList:(Array.isArray(p.dayList)&&p.dayList.length)?p.dayList.slice():obDefaultDays(p.days||3),
       equip:p.equip||'Bodyweight only', ack:!!HF.data.readiness, name:p.name||''};
  _obTab='schedule'; _obStep=0;
  $('ob').classList.add('on'); renderOb(); $('ob').scrollTop=0;
}
let _obTab='schedule', _obStep=0;
const OB_STEPS=['Your Goal','Your Week','Your Equipment','Almost There'];
function obGo(d){
  if(d>0 && _obStep===0 && !_ob.goal){ toast('Pick a goal to continue'); return; }
  _obStep=Math.max(0,Math.min(OB_STEPS.length-1,_obStep+d));
  renderOb(); $('ob').scrollTop=0;
}
function obSetTab(t){ _obTab=t; renderOb(); }
function obPick(f,v){ _ob[f]=v; renderOb(); }
function obAck(){ _ob.ack=!_ob.ack; renderOb(); }
function obDay(i){
  const l=_ob.dayList, k=l.indexOf(i);
  if(k>=0){ if(l.length<=2){ toast('Two days a week at least'); return; } l.splice(k,1); }
  else { if(l.length>=6){ toast('Keep one day to rest'); return; } l.push(i); l.sort(); }
  _ob.days=l.length; renderOb();
}
function obClose(){ $('ob').classList.remove('on'); }
function renderOb(){
  const q=v=>"'"+String(v).replace(/'/g,"\\'")+"'";
  const tile=(f,v,label,sub,icon)=>'<button class="obtile'+(_ob[f]===v?' on':'')+'" onclick="obPick(\''+f+'\','+q(v)+')">'+
      '<span class="obtile-ic">'+glyph(icon)+'</span><span class="obtile-t">'+label+'</span>'+
      (sub?'<span class="obtile-s">'+sub+'</span>':'')+'</button>';
  const LV={Beginner:'New to this, or coming back after a break.',
            Intermediate:'You train regularly and know the moves.',
            Advanced:'A strong base — you want a real challenge.'};
  const first=!HF.data.onboarded;
  if(!first) return renderObEdit(tile,LV,q);
  /* The first run: one question to a screen (23 Dec 2026). All of it on one
     long sheet put the safety tick two screens under the button that needs it. */
  const last=_obStep===OB_STEPS.length-1;
  let b='';
  if(_obStep===0){
    b='<div class="obsub">What do you want most right now? You can change it later in your profile.</div>'+
      '<div class="obgrid">'+
        tile('goal','Lose fat','Lose Fat','Burn more, keep muscle','flame')+
        tile('goal','Get stronger','Get Stronger','Strength you can feel','workout')+
        tile('goal','Move better','Move Better','Mobility and joints','leaf')+
        tile('goal','Get started','Just Get Started','The habit first','sunrise')+
      '</div>';
  } else if(_obStep===1){
    b='<div class="obsub">Be honest: a plan you can keep beats a hard one you skip.</div>'+
      '<div class="obq">Your Level</div>'+
      '<div class="obseg">'+['Beginner','Intermediate','Advanced'].map(l=>
        '<button class="'+(_ob.level===l?'on':'')+'" onclick="obPick(\'level\','+q(l)+')">'+l+'</button>').join('')+'</div>'+
      '<div class="obnote">'+LV[_ob.level]+'</div>'+
      '<div class="obq">Weekly Schedule</div>'+
      '<div class="obcard"><div class="obdays">'+OB_DAYS.map((d,i)=>
        '<button class="'+(_ob.dayList.indexOf(i)>=0?'on':'')+'" onclick="obDay('+i+')" aria-label="'+OB_DAY_NAMES[i]+'">'+d+'</button>').join('')+'</div>'+
      '<div class="obrow"><span>Days a week</span><b>'+_ob.days+' days</b></div></div>';
  } else if(_obStep===2){
    b='<div class="obsub">What you have to hand. Sessions are picked to match.</div>'+
      '<div class="obgrid obgrid3">'+
        tile('equip','Bodyweight only','Bodyweight','Just you','person')+
        tile('equip','Home basics','Home Basics','Chair, towel, bottles','home')+
        tile('equip','Dumbbell / Kettlebell','Weights','Dumbbell or kettlebell','workout')+
      '</div>';
  } else {
    b='<div class="obq">Your Name</div>'+
      '<input class="inp obname" id="ob-name" maxlength="24" placeholder="What should we call you?" value="'+String(_ob.name||'').replace(/"/g,'&quot;')+'" oninput="_ob.name=this.value">'+
      '<div class="obq">Before You Start</div>'+
      '<div class="obcard obread">'+
        '<div class="ri">'+glyph('check')+'<span>Train to your own ability — scale any movement so it suits you today.</span></div>'+
        '<div class="ri">'+glyph('warning')+'<span>Stop if you get chest pain, dizziness, unusual breathlessness or sharp pain.</span></div>'+
        '<div class="ri">'+glyph('heart')+'<span>If you have a condition, an injury, or any doubt about starting exercise, get medical advice first.</span></div>'+
        '<div class="obrow obtick'+(_ob.ack?' on':'')+'" onclick="obAck()"><span class="box">'+(_ob.ack?'✓':'')+'</span>'+
          '<span>I have read this and understand I train at my own pace and responsibility.</span></div>'+
      '</div>';
  }
  const ready=_obStep===0?!!_ob.goal:last?!!_ob.ack:true;
  $('ob-in').innerHTML=
    '<div class="cpbar">'+OB_STEPS.map((_,i)=>'<i class="'+(i<=_obStep?'on':'')+'"></i>').join('')+'</div>'+
    '<div class="cpstep">Step '+(_obStep+1)+' of '+OB_STEPS.length+'</div>'+
    '<h1 class="obh">'+OB_STEPS[_obStep]+'</h1>'+b+
    '<div class="obfoot"><div class="obfoot-b">'+
      (_obStep?'<button class="bigbtn sec" onclick="obGo(-1)">Back</button>':'')+
      '<button class="bigbtn'+(ready?'':' obwait')+'" onclick="'+(last?'finishOb()':'obGo(1)')+'">'+(last?'Start Training':'Next')+'</button></div>'+
    (ready?'':'<div class="obhint">'+(last?'Tick the box to start.':'Pick one to continue.')+'</div>')+'</div>';
}
/* ── EDIT PLAN, after the Fitness+ "Get Started" sheet ──
   The same answers as onboarding, laid out the way Fitness+ edits a plan:
   the plan in progress on one row, a segmented control, and the week as a
   card for each training day with the session that lands on it. */
const OB_DAY_NAMES=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function obWeekCards(){
  const nx=nextUp(), p=nx&&nx.p&&nx.p.weeks?nx.p:null;
  /* The plan's next sessions, in order, onto the chosen days in order — a
     missed day moves along, it is not lost. */
  const ses=[];
  if(p){ let c=0; p.weeks.forEach(w=>w.days.forEach(d=>{ if(c>=nx.idx && !d.rest) ses.push(d); c++; })); }
  return _ob.dayList.map((di,k)=>{
    const d=ses[k];
    return '<div class="obwk"><div class="obwk-h"><div><div class="obwk-d">'+OB_DAY_NAMES[di]+'</div>'+
      '<div class="obwk-m">'+(p?p.dur+'min':'Training day')+'</div></div>'+
      '<button class="obpill" onclick="obDay('+di+')">Remove</button></div>'+
      '<div class="obwk-s">'+glyph(d?'workout':'calendar')+'<div><div class="t">'+hesc(d?(d.name||'Workout'):'Any session')+'</div>'+
      '<div class="m">'+(d?(d.ex?d.ex.length+' exercises':'')+(p?' · '+hesc(p.name):''):'From your plan, or one you pick')+'</div></div></div></div>';
  }).join('');
}
function renderObEdit(tile,LV,q){
  const nx=nextUp(), p=nx&&nx.p&&nx.p.weeks?nx.p:null;
  const wkNo=p?(()=>{ let c=0,w=1; p.weeks.forEach((wk,wi)=>wk.days.forEach(()=>{ if(c===nx.idx) w=wi+1; c++; })); return w; })():0;
  const tabs=[['schedule','Schedule'],['goal','Goal'],['equip','Equipment']];
  let h='<button class="obx" aria-label="Close" onclick="obClose()">✕</button>'+
    '<h1 class="obh">Your Plan</h1>'+
    '<div class="obplan" onclick="'+(p?'obClose();openProgram(\''+p.id+'\')':'obClose();switchTab(\'train\');setTrSeg(\'plans\')')+'">'+
      glyph('calendar')+'<span>'+(p?'Week '+wkNo+' of '+hesc(p.name):'No plan yet — pick one')+'</span><span class="chev">›</span></div>'+
    '<div class="obseg obtabs">'+tabs.map(t=>
      '<button class="'+(_obTab===t[0]?'on':'')+'" onclick="obSetTab(\''+t[0]+'\')">'+t[1]+'</button>').join('')+'</div>';

  if(_obTab==='schedule'){
    h+='<div class="obq">Weekly Schedule</div>'+
      '<div class="obsub">Pick your training days. A session missed can be done later — you have got this.</div>'+
      '<div class="obcard"><div class="obdays">'+OB_DAYS.map((d,i)=>
        '<button class="'+(_ob.dayList.indexOf(i)>=0?'on':'')+'" onclick="obDay('+i+')" aria-label="'+OB_DAY_NAMES[i]+'">'+d+'</button>').join('')+'</div>'+
      '<div class="obrow"><span>Days a week</span><b>'+_ob.days+' days</b></div></div>'+
      '<div class="obwks">'+obWeekCards()+'</div>';
  } else if(_obTab==='goal'){
    h+='<div class="obq">Your Goal</div>'+
      '<div class="obgrid">'+
        tile('goal','Lose fat','Lose Fat','Burn more, keep muscle','flame')+
        tile('goal','Get stronger','Get Stronger','Strength you can feel','workout')+
        tile('goal','Move better','Move Better','Mobility and joints','leaf')+
        tile('goal','Get started','Just Get Started','The habit first','sunrise')+
      '</div>'+
      '<div class="obq">Your Level</div>'+
      '<div class="obseg">'+['Beginner','Intermediate','Advanced'].map(l=>
        '<button class="'+(_ob.level===l?'on':'')+'" onclick="obPick(\'level\','+q(l)+')">'+l+'</button>').join('')+'</div>'+
      '<div class="obnote">'+LV[_ob.level]+'</div>'+
      '<div class="obq">Your Name</div>'+
      '<input class="inp obname" id="ob-name" maxlength="24" placeholder="What should we call you?" value="'+String(_ob.name||'').replace(/"/g,'&quot;')+'" oninput="_ob.name=this.value">';
  } else {
    h+='<div class="obq">Equipment</div>'+
      '<div class="obsub">What you have to hand. Sessions are picked to match.</div>'+
      '<div class="obgrid obgrid3">'+
        tile('equip','Bodyweight only','Bodyweight','Just you','person')+
        tile('equip','Home basics','Home Basics','Chair, towel, bottles','home')+
        tile('equip','Dumbbell / Kettlebell','Weights','Dumbbell or kettlebell','workout')+
      '</div>';
  }
  /* Someone onboarded before the readiness note existed still has to tick it. */
  if(!_ob.ack) h+='<div class="obq">Before You Start</div>'+
    '<div class="obcard obread"><div class="obrow obtick" onclick="obAck()"><span class="box"></span>'+
    '<span>I have read the safety note and understand I train at my own pace and responsibility.</span></div></div>';
  h+='<div class="obfoot"><button class="bigbtn" onclick="finishOb()">Save Plan</button></div>';
  $('ob-in').innerHTML=h;
}
function finishOb(){
  const first=!HF.data.onboarded;
  if(!_ob.goal){ toast('Pick a goal to continue'); if(!first){ _obTab='goal'; } else _obStep=0; renderOb(); $('ob').scrollTop=0; return; }
  if(!_ob.ack){ toast('Please tick the readiness box'); if(first){ _obStep=OB_STEPS.length-1; renderOb(); } return; }
  HF.data.prefs=Object.assign({},HF.data.prefs,{goal:_ob.goal,level:_ob.level||'Beginner',
    days:_ob.days||3,dayList:(_ob.dayList||[]).slice(),equip:_ob.equip||'Bodyweight only',name:(_ob.name||'').trim().slice(0,24)});
  HF.data.readiness=true; HF.data.onboarded=true; HF.save();
  try{ sb && sb.auth.getSession().then(r=>{ if(r&&r.data&&r.data.session) syncProfile(r.data.session); }); }catch(e){}
  updateAvatar();
  $('ob').classList.remove('on');
  /* The first run lands on Home; an edit stays where it was opened. */
  if(first){ if(!(typeof ramEnter==='function' && ramEnter())){ switchTab('home'); if(typeof handleBuyParam==='function') handleBuyParam(); } }
  else { try{ renderMe(); renderHome(); }catch(e){} toast('Plan saved'); }
}


/* ── appearance ──
   The attribute is set in <head> before first paint; this only changes it
   afterwards and remembers the choice on this device. */
function currentTheme(){
  var t=document.documentElement && document.documentElement.getAttribute
    ? document.documentElement.getAttribute('data-theme') : null;
  return t==='light' ? 'light' : 'dark';
}
function setTheme(t){
  t = t==='dark' ? 'dark' : 'light';
  try{ document.documentElement.setAttribute('data-theme',t); }catch(e){}
  try{ localStorage.setItem('hitfat_theme',t); }catch(e){}
  try{
    var m=document.querySelector('meta[name="theme-color"]');
    if(m && m.setAttribute) m.setAttribute('content', t==='dark' ? '#000000' : '#F2F2F7');
  }catch(e){}
  try{ renderMe(); }catch(e){}
}
function setThemeLight(){ setTheme('light'); }
function setThemeDark(){ setTheme('dark'); }
