/* ═══════════════ RAMADHAN FIT 30: CHAT ═══════════════
   24 Dec 2026, Seth, with a recording of Ladder's Chat: "aku nak coach tu tukar
   kepada chat … nak wat sebijik mcm dia punya style". The Coach tab is Chat now:

     coach   the Chat page: Team Chat, Coach Updates, topics
     chat    the team's room: real people, everyone in one room
     t:<id>  one message and its replies
     kata    Coach Updates: the lesson of each day as a post
     dm      a word with your own coach: how the body feels, the quick check
     cheer   who finished a session in the last 24 hours, and a cheer for each

   Followed: the layout and the way it moves. Not taken: Ladder's name, mark,
   people, words or pictures. And nothing is acted out: no invented members,
   messages, reactions or counts. An empty room says it is empty. What the coach
   says in "dm" and "kata" is written beforehand, and the page says so; a person
   answers in the team's room.

   One room, and Seth answers in it: he has no woman to look after a room for
   women ("tapi aku x de team wanita reply"), so the app does not offer one.
   A question somebody would rather not ask in front of the team goes to
   HITFAT's WhatsApp (Ask Privately), and the sheet says who reads it there.

   24 Dec 2026, later: in Ladder the members keep the chat alive, not the coach.
   So: cheers after a session, one question a day (5 pm, before iftar; it is a
   message like any other and the answers are its replies), and a notification
   when somebody answers or cheers you.

   The room lives in Supabase (deploy/64, 65 and 67-ram-*.sql), read and written only
   through its functions. Until 64 is run there, the room says it opens soon; until 67
   is, there are no cheers, questions or notifications and nothing says there are.
   ES5.

   The same room, once more, is HITFAT+'s own Team Chat (hfchat.js): rkHf() is where
   the two read differently. */
function rkState(is){ return {is:is,st:'idle',uid:null,hub:null,list:[],more:false,top:null,room:'',q:null,pins:false,draft:'',coach:false,id:0,sure:false,busy:false,n:0,tm:null,at:null,fresh:0,last:'',drawn:false,ask:false,team:null,did:''}; }
/* two rooms: 'a' is this program's, 'h' the app's own (hfchat.js). RK is the one on the screen */
var RKS={a:rkState('a'),h:rkState('h')}, RK=RKS.a;
function rkUse(is){ if(RK===RKS[is]) return; rkStop(); RK.busy=false; RK=RKS[is]; }
function rkHf(){ return RK.is==='h'; }
var RK_EMO=['❤️','🔥','💪','👏','🤲','😂'];
var RK_I={
  send:'<path d="M12 19V5.500M6 11.500l6-6 6 6"/>', find:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500l5 5"/>', pin:'<path d="M9 3.500h6l-1 6 3.500 3.500v1.500h-11V13L10 9.500zM12 14.500V21"/>',
  smile:'<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c1.800 2.400 5.200 2.400 7 0M9 9.500h.01M15 9.500h.01"/>', write:'<path d="M13 4.500H7a2.500 2.500 0 0 0-2.500 2.500v10A2.500 2.500 0 0 0 7 19.500h10a2.500 2.500 0 0 0 2.500-2.500v-6M10 14l.7-3L18 3.700l2.300 2.300L13 13.300z"/>',
  fire:'<path d="M12 21c-4 0-6.500-2.700-6.500-6.200 0-3.300 2.300-5 3.300-7.300.5 1.300 1.200 2 2 2.500C11 7 11.800 4.500 14 3c-.2 2.800 4.500 5.500 4.500 11.300C18.500 18.200 16 21 12 21z"/>', bell:'<path d="M6.500 16.500V11a5.500 5.500 0 0 1 11 0v5.500l1.500 1.500H5zM10 20.500h4"/>',
  talk:'<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.500 3.500V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>', ask:'<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.500c.3-3 4.800-2.800 4.600 0-.1 1.700-2.300 1.800-2.300 3.700M12 16.300h.01"/>', plus:'<path d="M12 5v14M5 12h14"/>', cup:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.500 4.500 3.800 4.500M16 5.500h3.500c0 3-1.500 4.500-3.800 4.500M12 13v4M8.500 20h7M10 17h4"/>', flag:'<path d="M6 21V4M6 4.500h11l-2 4 2 4H6"/>', bin:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>'};
function rkI(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+RK_I[k]+'</svg>'; }
function rkOn(){ return ramSeg==='chat' || ramSeg.indexOf('t:')===0 || ramSeg==='cheer'; }
/* the room is looked after by Seth, whoever coaches your workouts */
function rkSeth(cls){ return '<span class="rc-face'+(cls?' '+cls:'')+'" style="background-image:url(\''+RC_COACH.m.face+'\')"></span>'; }
function rkFace(){ return rcC()==='w'?'w':'m'; }

/* ── the server ── */
/* for the room on the screen; its answer is dropped when the other room is there by then. With R: for that room, wherever we are */
function rkRpc(fn,a,R){
  var own=!R; R=R||RK; a=a||{}; if(R.is==='h' && /^(hub|join|feed|send|team|done|cheer|push|ask)$/.test(fn)) a.p_room='h';
  return Promise.resolve(sb.rpc('ram_chat_'+fn,a)).then(function(r){ if(r && r.error) throw r.error; return own && R!==RK ? new Promise(function(){}) : r?r.data:null; });
}
function rkWhy(e){ return String((e&&(e.message||e.code))||e||''); }
/* once when the program opens; again each time Chat does */
function rkHub(R,cb){
  R=R||RK; var k, N;
  if(R.uid!==HF.userId){ if(R===RK) rkStop(); N=rkState(R.is); for(k in N) if(k!=='tm' && k!=='n') R[k]=N[k]; R.uid=HF.userId; }
  if(typeof sb==='undefined' || !sb || !sb.rpc || !HF.userId){ R.st='off'; return; }
  if(R.st==='load') return;
  var was=R.st, uid=R.uid; if(was==='idle'||was==='off') R.st='load';
  rkRpc('hub',null,R).then(function(h){ if(uid===R.uid) rkHubIs(h||{ok:false},R,cb); },function(e){
    if(uid!==R.uid) return;
    /* the functions are not in the database yet, or the phone is offline */
    if(/PGRST202|could not find the function/i.test(rkWhy(e)+' '+(e&&e.code))) R.st='off'; else if(was!=='ready') R.st='err';
    if(R===RK) rkTell(); if(cb) cb();
  });
}
function rkHubIs(h,R,cb){
  R=R||RK; R.hub=h; R.st=h.ok?'ready':h.why==='banned'?'ban':'off';
  if(!R.room && h.room) R.room=h.room;
  if(R===RK){ rkDid(); rkTell(); } if(cb) cb();
}
/* draw again only when the answer is not the one on the page: drawing the Chat
   page asks once more, so this is also what ends the asking */
function rkTell(){
  var h=RK.hub, now=RK.st+(h?[h.joined,h.new,JSON.stringify(h.ask||0),JSON.stringify(h.cheer||0),h.push].join('/'):''), same=now===RK.last; RK.last=now; if(!_ruOn) return;
  if(rkOn()){ if(!RK.drawn || !rkIn()) renderRam(); } else if(same) return; else if(ramSeg==='coach') renderRam(); else if(RU_TOP[ramSeg]) ruNav(ramSeg);
}
function rkNew(){ return RK.st==='ready' && RK.hub.joined ? (RK.hub.new||0) : 0; }
function rkIn(){ return RK.st==='ready' && !!RK.hub.joined; }
function rkJoin(){
  if(RK.busy) return; RK.busy=true;
  rkRpc('join',{p_room:null}).then(function(h){ RK.busy=false; RK.at=null; rkHubIs(h); if(rkOn()) renderRam(); if(rkBell()==='off') ruSheet('k:bell'); },function(){ RK.busy=false; toast('Could not join. Check your connection.'); });
}

/* ── cheers ── */
function rkCan(){ return rkIn() && !!RK.hub.cheer; }   /* the database has them */
/* today's session is done: say so to the team, once. A session of another program has no name here */
function rkDid(R){
  R=R||RK; var d=ramToday(), S, k, key=''; if(!(R.st==='ready' && R.hub.joined && R.hub.cheer) || R.did===d || !ramTrained()) return; R.did=d;
  S=HF.data.sessions||{}; for(k in S) if(k.indexOf('ram-')===0 && k.slice(-11)==='-'+d) key=k.slice(4,-11);
  var w=rfWk(key); if(w) key=w.key;
  rkRpc('done',{p_key:RAM_SESS[key]?key:''},R).then(function(t){ if(R===RK) rkTeamIs(t); },function(){ R.did=''; });
}
function rkTeamIs(t){
  if(!t || !t.list) return; RK.team=t;
  if(RK.hub && RK.hub.cheer) RK.hub.cheer={n:t.list.length,left:rkLeft(t.list),got:t.me?+t.me.n:0};
  if(!_ruOn) return; var el=$('rk-team'); if(ramSeg==='cheer' && el) el.innerHTML=rkTeamHTML(); else if(ramSeg==='coach') renderRam();
}
function rkLeft(L){ return L.filter(function(x){ return !x.on; }).length; }
function rkTeam(){ rkRpc('team').then(rkTeamIs,function(){ var el=$('rk-team'); if(el && !RK.team) el.innerHTML='<div class="rk-mt"><b>The list did not load</b>Check your connection.<button onclick="rkTeam()">Try again</button></div>'; }); }
/* id 0: everyone on the list */
function rkCheer(id){
  var L=RK.team?RK.team.list:[]; if(!L.length) return;
  L.forEach(function(x){ if((!id || +x.id===id) && !x.on){ x.on=true; x.n=+x.n+1; } });
  rkTeamIs(RK.team); if(typeof hfSound==='function') hfSound('pop');
  rkRpc('cheer',{p_id:id||null}).then(rkTeamIs,function(){ toast('Cheer not sent. Check your connection.'); rkTeam(); });
}
function rkAgo(t){ var m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4)); return m<1?'Just now':m<60?m+' min ago':Math.floor(m/60)+' h ago'; }
function rkSessName(key){ return RAM_SESS[key]?RAM_SESS[key].n:'Workout'; }
function rkTeamHTML(){
  var t=RK.team, me, L, n, h='', left; if(!t) return '<div class="rk-spin"></div>';
  me=t.me; L=t.list; left=rkLeft(L); n=me?+me.n:0;
  h='<div class="rk-got'+(n?' on':'')+'">'+rkI('fire')+'<div><b class="lx-w">'+(n?n+(n===1?' Cheer':' Cheers'):me?'Session Done':'No Session Yet')+'</b><span>'+
    (n?hesc(me.who.slice(0,2).join(', '))+(n>2?' and '+(n-Math.min(2,me.who.length))+' more':'')+' cheered you':me?'Your team can see it now.':'Finish a session today and your team can cheer you.')+'</span></div></div>';
  if(n) h+='<button class="rk-old" onclick="rkThank('+n+')">Say thanks in Team Chat</button>';
  h+='<div class="rk-th"><b class="rk-h">Trained in the Last 24 Hours</b>'+(left>1?'<button onclick="rkCheer(0)">Cheer all</button>':'')+'</div>';
  if(!L.length) return h+'<div class="rk-none">'+(me?'You are the first one today. Others show up here when they finish.':'Nobody yet. Be the first one today.')+'</div>';
  return h+L.map(function(x){ return '<div class="rk-tr">'+rkAv({name:x.name.replace(/^Coach /,''),ph:x.ph,staff:/^Coach ./.test(x.name)})+'<div><b>'+hesc(x.name)+'</b><span>'+hesc(rkSessName(x.key))+' · '+rkAgo(x.at)+'</span></div>'+
    '<button class="'+(x.on?'on':'')+'"'+(x.on?' disabled':'')+' aria-label="'+(x.on?'You cheered ':'Cheer ')+hesc(x.name).replace(/"/g,'&quot;')+'" onclick="rkCheer('+(+x.id)+')">'+rkI('fire')+(x.on?'Cheered':'Cheer')+(+x.n?'<i>'+(+x.n)+'</i>':'')+'</button></div>'; }).join('');
}
function rkCheerHTML(){
  if(!rkIn()) return rkRoomHTML();
  RK.drawn=true; if(!rkCan()) return '<div class="rk-mt"><b>Cheers open soon</b>Buat masa ini, kongsi sesi awak di Team Chat.<button onclick="ramSet(\'chat\')">Open Team Chat</button></div>';
  return '<div id="rk-team">'+rkTeamHTML()+'</div>';
}
function rkThank(n){ RK.draft='Terima kasih untuk '+n+' Cheer 🔥 Jom, awak pula!'; RK.coach=RK.ask=false; rkWrite(); }

/* ── notifications: the phone's own switch, and the chat's ──
   'on' | 'off' | 'install' | 'denied' | 'none' | '' (the database has none yet) */
function rkBell(){ if(!rkIn() || typeof RK.hub.push!=='boolean') return ''; var p=pushState(); return p==='on'&&!RK.hub.push?'off':p; }
function rkBellSet(on){
  ruShut(); rkRpc('push',{p_on:on}).then(function(){ RK.hub.push=on; if(on && pushState()!=='on') pushEnable(); else toast(on?'Chat notifications are on':'Chat notifications are off'); renderRam(); },function(){ toast('That did not work. Try again.'); });
}

/* what is on the page now: the room, a search in it, its pins, or a thread */
function rkKey(){ return ramSeg+'|'+RK.is+'|'+(RK.q||'')+'|'+RK.pins; }
function rkArgs(before){
  if(ramSeg.indexOf('t:')===0) return {p_parent:+ramSeg.slice(2)};
  var a={p_room:RK.room||null}; if(before) a.p_before=before; if(RK.pins) a.p_pins=true; if(RK.q) a.p_q=RK.q; return a;
}
function rkLoad(before){
  var key=rkKey(), n=++RK.n;
  rkRpc('feed',rkArgs(before)).then(function(f){
    if(n!==RK.n || key!==rkKey() || !f) return;
    var L=f.list||[], first=RK.at!==key, down=first||rkDown(), last=RK.list.length?RK.list[RK.list.length-1].id:0;
    if(first){ RK.fresh=0; RK.list=[]; }
    if(before){ RK.list=L.concat(RK.list); RK.more=!!f.more; }
    else{ var lo=L.length?L[0].id:0, old=!f.more?[]:RK.list.filter(function(m){ return m.id<lo; }); if(first||!old.length) RK.more=!!f.more;
      if(!down) RK.fresh+=L.filter(function(m){ return m.id>last && !m.mine; }).length; RK.list=old.concat(L); }
    RK.top=f.top||null; RK.at=key; rkPaint(before?'keep':down?'down':'');
    if(ramSeg==='chat' && !RK.q && !RK.pins && L.length && !before && RK.room===RK.hub.room && RK.hub.seen!==L[L.length-1].id){ RK.hub.seen=L[L.length-1].id; RK.hub.new=0; rkRpc('seen',{p_id:RK.hub.seen}).then(null,function(){}); }
  },function(e){
    if(n!==RK.n || key!==rkKey()) return;
    if(/not_found/.test(rkWhy(e))){ toast('That message is gone.'); ramSet('chat'); return; }
    if(/banned/.test(rkWhy(e))){ RK.st='ban'; renderRam(); return; }
    if(RK.at!==key){ var el=$('rk-list'); if(el) el.innerHTML='<div class="rk-mt"><b>The chat did not load</b>Check your connection.<button onclick="rkLoad()">Try again</button></div>'; }
  });
}
/* every 12 seconds while the room is on the screen, and never behind it */
function rkStart(){ if(RK.tm) return; RK.tm=setInterval(function(){ if(!_ruOn || !rkOn() || !$('rk-list')){ rkStop(); return; } if(!document.hidden && RK.at===rkKey()) rkLoad(); },12000); }
function rkStop(){ if(RK.tm) clearInterval(RK.tm); RK.tm=null; }
function rkDown(){ var s=$('screen'); return !s || s.scrollHeight-s.scrollTop-s.clientHeight<140; }
function rkBottom(){ var s=$('screen'); if(s) s.scrollTop=s.scrollHeight; RK.fresh=0; rkJump(); }
function rkJump(){ var b=$('rk-jump'); if(!b) return; b.className='rk-jump'+(rkDown()?'':' on'); b.innerHTML=ruI('down')+(RK.fresh?'<i>'+RK.fresh+'</i>':''); }
function rkPaint(how){
  var el=$('rk-list'), s=$('screen'), h; if(!el) return;
  h=s?s.scrollHeight:0; el.innerHTML=rkListHTML(); if(RK.top&&RK.top.kind==='ask'&&$('rk-in')) $('rk-in').placeholder='Your answer...';
  if(how==='down') rkBottom(); else{ if(how==='keep' && s) s.scrollTop+=s.scrollHeight-h; rkJump(); }
}
/* after renderRam has put the page up */
function rkShown(sg){
  if(sg==='coach'){ rkHub(); return; }
  if(sg==='cheer'){ if(RK.st==='idle'||RK.uid!==HF.userId) rkHub(); else if(rkCan()){ rkDid(); rkTeam(); } return; }
  if(sg==='dm' || sg==='kata'){ setTimeout(function(){ if(ramSeg===sg) rkBottom(); },0); return; }
  if(sg!=='chat' && sg.indexOf('t:')!==0){ if(RK.st==='idle' || RK.uid!==HF.userId) rkHub(); else rkDid(); return; }
  if(RK.st==='idle'||RK.uid!==HF.userId) rkHub();
  if(!rkIn()) return;
  var s=$('screen'); if(s && !s._rk){ s._rk=true; s.addEventListener('scroll',function(){ if(rkOn()||ramSeg==='kata'){ if(rkDown()) RK.fresh=0; rkJump(); } },{passive:true}); }
  if(RK.at===rkKey()) setTimeout(function(){ rkPaint('down'); },0);
  rkLoad(); rkStart();
}

/* ── one message ── */
function rkTxt(t){ return hesc(t).replace(/(^|[\s(])@([\wÀ-ɏ]{2,20})/g,'$1<em>@$2</em>').replace(/\n/g,'<br>'); }
function rkTime(t){ return new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}); }
function rkDayOf(t){ var d=new Date(t), a=ramDiff(ramISO(d),ramToday()); return a===0?'Today':a===1?'Yesterday':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); }
function rkName(m){ return m.mine?'You':(m.staff?'Coach ':'')+m.name; }
function rkAv(m){ var n=String(m.name||'M'); return '<span class="rk-av">'+hesc(n.slice(0,2).toUpperCase())+(m.ph||m.staff?'<img src="'+hesc(m.ph||RC_COACH.m.face)+'" alt="" loading="lazy" onerror="this.remove()">':'')+'</span>'; }
function rkMsg(m,th){
  var id=+m.id, r=(m.r||[]).map(function(x){ return '<button class="'+(x[2]?'on':'')+'" aria-pressed="'+!!x[2]+'" onclick="rkReact('+id+','+RK_EMO.indexOf(x[0])+')">'+x[0]+'<i>'+(+x[1])+'</i></button>'; }).join('');
  return '<div class="rk-m'+(m.nr&&!th?' has':'')+(m.hid?' hid':'')+'">'+rkAv(m)+'<div class="b"><div class="n"><b>'+hesc(rkName(m))+'</b>'+(m.staff?'<u>COACH</u>':'')+'<time>'+rkTime(m.at)+'</time>'+(m.pin?'<span>'+rkI('pin')+'Pinned</span>':'')+(m.hid?'<span>Hidden</span>':'')+(m.rep?'<span>'+(+m.rep)+' reports</span>':'')+'</div>'+
    '<button class="tx k-'+(m.kind==='coach'||m.kind==='win'||m.kind==='ask'?m.kind:'text')+'" aria-label="Message options" onclick="rkOpen('+id+')">'+(m.kind==='win'?rkI('cup'):m.kind==='ask'?'<small>Question of the Day</small>':'')+'<span>'+rkTxt(m.body)+'</span></button>'+
    (r?'<div class="rx">'+r+'<button aria-label="Add a reaction" onclick="rkOpen('+id+')">'+rkI('smile')+'</button></div>':'')+
    (!th&&(m.nr||m.kind==='ask')?'<button class="vt" onclick="ramSet(\'t:'+id+'\')">'+(m.kind==='ask'?(m.nr?(+m.nr)+(+m.nr===1?' answer':' answers')+' • ':'')+'Answer':(+m.nr)+' • View Thread')+ruI('go')+'</button>':'')+'</div></div>';
}
function rkRun(L,th){ var d='', h=''; L.forEach(function(m){ var x=rkDayOf(m.at); if(x!==d){ d=x; h+='<div class="rk-d"><span>'+x+'</span></div>'; } h+=rkMsg(m,th); }); return h; }
function rkListHTML(){
  var L=RK.list;
  if(RK.top) return rkRun([RK.top],true)+'<div class="rk-re">'+(L.length?L.length+(RK.top.kind==='ask'?(L.length===1?' answer':' answers'):L.length===1?' reply':' replies'):RK.top.kind==='ask'?'Be the first to answer':'No replies yet')+'</div>'+rkRun(L,true);
  if(!L.length) return RK.q?'<div class="rk-mt"><b>Nothing found</b>Try another word.</div>':RK.pins?'<div class="rk-mt"><b>No pinned messages</b>What the coach pins stays here.</div>':
    '<div class="rk-mt">'+rkSeth('l')+'<b>Be the first to say salam</b>Bilik ini masih kosong. Kenalkan diri: nama, dari mana, dan satu perkara yang awak nak jaga '+(rkHf()?'bulan ini':'Ramadhan ini')+'.</div>';
  return (RK.more?'<button class="rk-old" onclick="rkLoad('+(+L[0].id)+')">Earlier messages</button>':'')+rkRun(L);
}

/* ── the head of a room ── */
function rkHead(sg){
  var back='<button class="lx-ic rf-back" aria-label="Back" onclick="'+(sg.indexOf('t:')===0?'ramSet(\'chat\')':rkHf()&&!rkIn()?'ramBack()':'rkFind(null);ramPick=null;ramSet(\'coach\')')+'">'+ruI('back')+'</button>', who, end='';
  if(sg==='kata') who='<span class="rk-who"><img src="/img/brand/hfplus-duo.png" alt=""><span><b>Coach Updates</b></span></span>';
  else if(sg==='cheer') who='<span class="rk-who"><span><b>Cheers</b><em>'+(rkHf()?'HITFAT+':'Ramadhan')+' Team</em></span></span>';
  else if(sg==='dm') who='<span class="rk-who">'+rcFace()+'<span><b>'+hesc(rcCoach().n)+'</b><em>Your Coach</em></span></span>';
  else if(sg.indexOf('t:')===0) who='<span class="rk-who"><span><b>Thread</b><em>Team Chat</em></span></span>';
  else{
    if(RK.q!==null) return '<div class="lx-hd lx-sub rk-hd ram-noprint"><label class="rk-find">'+rkI('find')+'<input id="rk-q" type="search" enterkeyhint="search" maxlength="60" placeholder="Search the chat" aria-label="Search the chat" value="'+hesc(RK.q).replace(/"/g,'&quot;')+'" onchange="rkFind(this.value)"></label><button class="lx-ic" aria-label="Close search" onclick="rkFind(null);renderRam()">'+ruI('x')+'</button></div>';
    who='<button class="rk-who" onclick="ruSheet(\'k:room\')">'+rkSeth()+'<span><b>'+(rkHf()?'HITFAT+':'Ramadhan')+'</b><em>Team Chat</em></span>'+ruI('down')+'</button>';
    if(rkIn()) end='<span class="rk-two"><button aria-label="Search" onclick="RK.q=\'\';renderRam();$(\'rk-q\').focus()">'+rkI('find')+'</button><button aria-label="Pinned messages" aria-pressed="'+RK.pins+'" class="'+(RK.pins?'on':'')+'" onclick="RK.pins=!RK.pins;renderRam()">'+rkI('pin')+'</button></span>';
  }
  return '<div class="lx-hd lx-sub rk-hd ram-noprint">'+back+who+'<b></b>'+end+'</div>';
}
function rkFind(v){ RK.q=v===null?null:String(v).trim(); if(v!==null){ RK.pins=false; renderRam(); } }

/* ── the Chat page ── */
var RK_WHO_PIC={lapar:['/ladies/img/menu/plate.jpg','/ladies/img/menu/plate.jpg'],ngantuk:['/img/p/ram/m-reset-a.jpg','/img/p/ram/w-butter.jpg'],kuat:['/img/p/ram/m-after-a.jpg','/img/p/ram/w-hplank.jpg'],henti:['/img/p/ram/m-raya.jpg','/img/p/ram/w-stand.jpg']};
var RK_LEARN=[['g:sahur','Sahur That Lasts','Sahur','/ladies/img/menu/d03.jpg'],['g:garam','Salt & Thirst','Water','/ladies/img/menu/n04.jpg'],['g:tidur','Sleep & Terawih','Rest',['/img/p/ram/m-reset-b.jpg','/img/p/ram/w-back.jpg']],['g:selamat','Train Safely','Workout',['/img/p/ram/m-ready-a.jpg','/img/p/ram/w-squat.jpg']]];
function rkCard(go,pic,small,name,on){
  var p=typeof pic==='string'?pic:pic[rkFace()==='w'?1:0];
  return '<button class="rk-tp" onclick="'+go+'"><span class="ph" style="background-image:url(\''+p+'\')"></span><span class="rk-tp-b"><small>'+hesc(small)+'</small><b>'+hesc(name)+'</b></span><i class="'+(on?'on':'')+'">'+(on?ruI('check'):rkI('plus'))+'</i></button>';
}
function rkAskCard(){ var a=rkIn()&&RK.hub.ask; return (a?'<button class="rk-qd" onclick="ramSet(\'t:'+(+a.id)+'\')"><small>Question of the Day</small><b>'+hesc(a.body)+'</b><span>'+(+a.n?(+a.n)+(+a.n===1?' answer':' answers'):'No answers yet')+'<u>'+(a.did?rkI('talk')+'Read them':'Answer')+'</u></span></button>':''); }
function rkCheerCard(){ var c=rkCan()&&RK.hub.cheer; return (c?'<button class="rk-chr" onclick="ramSet(\'cheer\')">'+rkI('fire')+'<span><b>'+(+c.got?'You got '+(+c.got)+(+c.got===1?' cheer':' cheers'):'Cheers')+'</b><em>'+(+c.n?(+c.n)+(+c.n===1?' has':' have')+' trained in the last 24 hours':'Nobody in the last 24 hours yet')+'</em></span>'+(+c.left?'<i aria-label="'+(+c.left)+' to cheer">'+(+c.left)+'</i>':ruI('go'))+'</button>':''); }
function rkHubHTML(){
  var n=rkNew(), nk=rkKataNew(), w=rcWho();
  return '<div class="rk-hub"><button class="rk-ban b-m" onclick="ramSet(\'chat\')"><b class="lx-w">Ramadhan<br>Team Chat</b>'+(n?'<i aria-label="'+n+' new messages">'+(n>99?'99+':n)+'</i>':'')+'</button>'+
    rkAskCard()+rkCheerCard()+
    '<button class="rk-ban b-up" onclick="ramPick=null;ramSet(\'kata\')"><b class="lx-w">Coach<br>Updates</b><img src="/img/brand/hfplus-duo.png" alt="">'+(nk?'<i>NEW</i>':'')+'</button>'+
    '<div class="rk-ln"><span>Explore Topics</span></div>'+
    '<b class="rk-h">Which One Are You?</b><div class="rk-row">'+RC_WHO.map(function(x){ return rkCard('ramSet(\'siapa\')',RK_WHO_PIC[x[0]],w===x?'Your plan':x[5].length+' steps',x[2]+' '+x[1],w===x); }).join('')+'</div>'+
    '<b class="rk-h">Ramadhan Basics</b><div class="rk-row">'+RK_LEARN.map(function(x){ return rkCard('ramSet(\''+x[0]+'\')',x[3],x[2],x[1]); }).join('')+'</div></div>';
}
function rkWrite(){ ramSet('chat'); setTimeout(function(){ var f=$('rk-in'); if(f) f.focus(); },60); }

/* ── the team's room ── */
var RK_RULES=['Hormat dan bantu satu sama lain.','Jangan kongsi nombor telefon, alamat atau maklumat orang lain.','Tiada jualan dan tiada petua kurus segera.','Soalan peribadi? Guna Ask Privately, bukan bilik ini.','Sakit atau ada ubat? Tanya doktor, bukan chat.'];
function rkMyName(){ var n=String((HF.data.prefs&&HF.data.prefs.name)||'').trim().split(' ')[0].slice(0,18); return n||'Member'; }
function rkRoomHTML(){
  RK.drawn=rkIn();
  if(rkIn()) return '<div class="rk-list" id="rk-list" aria-live="polite">'+(RK.at===rkKey()?rkListHTML():'<div class="rk-spin"></div>')+'</div>';
  if(RK.st==='load'||RK.st==='idle') return '<div class="rk-spin"></div>';
  if(RK.st==='ban') return '<div class="rk-mt"><b>You can’t post here</b>Akses awak ke Team Chat telah ditutup oleh coach. Kalau ini silap, hubungi HITFAT.</div>';
  if(RK.st==='err') return '<div class="rk-mt"><b>The chat did not load</b>Check your connection.<button onclick="RK.st=\'idle\';rkHub();renderRam()">Try again</button></div>';
  if(RK.st==='off' && rkHf()) return '<div class="rk-mt">'+rkSeth('l')+'<b>Team Chat opens soon</b>Bilik sembang HITFAT+ belum dibuka.<button onclick="ramBack()">Back to Home</button></div>';
  if(RK.st==='off') return '<div class="rk-mt">'+rcFace('l')+'<b>Team Chat opens soon</b>Bilik sembang team belum dibuka. Sementara itu, coach ada di Direct Messages setiap hari.<button onclick="ramSet(\'dm\')">Message your coach</button></div>';
  return '<div class="rk-join">'+rkSeth('l')+'<b class="lx-w">Team Chat</b><p>Satu bilik untuk '+(rkHf()?'semua di HITFAT+':'semua peserta')+', <b>lelaki dan wanita</b>. Coach Seth ada di sini.</p><ul>'+RK_RULES.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>'+
    '<p>Nama awak di sini: <b>'+hesc(rkMyName())+'</b>. '+(rkHf()?'Semua dalam bilik ini':'Semua peserta')+' nampak nama, gambar profil dan mesej awak, dan bila awak siap satu sesi supaya mereka boleh beri Cheer.</p><button class="go" onclick="rkJoin()">JOIN THE CHAT</button></div>';
}
/* what stands at the bottom of a room */
function rkFoot(sg){
  if(sg==='dm') return rkDmFoot();
  if(sg==='kata') return '<button id="rk-jump" class="rk-jump" aria-label="Newest" onclick="rkBottom()">'+ruI('down')+'</button>';
  if(!rkIn()) return '';
  return '<button id="rk-jump" class="rk-jump'+(rkDown()?'':' on')+'" aria-label="Newest messages" onclick="rkBottom()">'+ruI('down')+'</button>'+
    (RK.q!==null||RK.pins?'':'<div class="rk-cmp"><button class="lf" aria-label="Share today" onclick="ruSheet(\'k:win\')">'+rkI('cup')+'</button><div class="in'+(RK.coach||RK.ask?' co':'')+'"><textarea id="rk-in" rows="1" maxlength="1000" aria-label="Message" placeholder="'+(RK.coach?'Announcement to the team...':RK.ask?'Question to the team...':sg==='chat'?'Type a Message...':RK.top&&RK.top.kind==='ask'?'Your answer...':'Reply...')+'" oninput="rkType(this)" onkeydown="rkEnter(event)">'+hesc(RK.draft)+'</textarea><button aria-label="Send" onclick="rkSend()">'+rkI('send')+'</button></div></div>');
}
function rkType(el){ RK.draft=el.value; el.style.height='auto'; el.style.height=Math.min(el.scrollHeight,124)+'px'; }
/* Enter sends where there is a keyboard and a mouse; on a phone it is a new line */
function rkEnter(e){ var fine=false; try{ fine=matchMedia('(pointer:fine)').matches; }catch(x){} if(e.key==='Enter' && !e.shiftKey && !e.isComposing && fine){ e.preventDefault(); rkSend(); } }
function rkSend(win){
  var t=String(win||RK.draft).trim(), sg=ramSeg; if(!t || RK.busy || !rkIn()) return;
  RK.busy=true;
  rkRpc('send',{p_body:t,p_parent:sg.indexOf('t:')===0?+sg.slice(2):null,p_kind:win?'win':RK.coach?'coach':RK.ask&&sg==='chat'?'ask':'text',p_room:RK.room||null}).then(function(m){
    RK.busy=false; if(!win){ RK.draft=''; RK.coach=RK.ask=false; } if(typeof hfSound==='function') hfSound('pop');
    if(ramSeg!==sg) return;
    ruSh=''; ruNav(sg); if(m && RK.at===rkKey()){ RK.n++; RK.list.push(m); rkPaint('down'); } rkLoad();
  },function(e){ RK.busy=false; e=rkWhy(e);
    toast(/too_many/.test(e)?'Slow down a little. Try again in a minute.':/banned/.test(e)?'You can’t post here.':/not_found/.test(e)?'That message is gone.':'Not sent. Your message is still here, try again.'); });
}
function rkFindMsg(id){ if(RK.top && RK.top.id===id) return RK.top; for(var i=0;i<RK.list.length;i++) if(RK.list[i].id===id) return RK.list[i]; return null; }
function rkPut(m){ if(!m) return; if(RK.top && RK.top.id===m.id) RK.top=m; RK.list=RK.list.map(function(x){ return x.id===m.id?m:x; }); rkPaint(); }
function rkReact(id,i){ if(!RK_EMO[i]) return; ruShut(); RK.n++; rkRpc('react',{p_msg:id,p_emoji:RK_EMO[i]}).then(rkPut,function(){ toast('Could not react. Check your connection.'); }); }
function rkOpen(id){ RK.id=id; RK.sure=false; ruSheet('k:msg'); }
function rkDo(op){
  var id=RK.id, sure={del:1,ban:1};
  if(sure[op] && RK.sure!==op){ RK.sure=op; ruNav(ramSeg); return; }
  ruShut();
  (op==='report'?rkRpc('report',{p_msg:id}):op==='del'?rkRpc('delete',{p_msg:id}):rkRpc('admin',{p_op:op,p_msg:id})).then(function(){
    toast(op==='report'?'Reported. Thank you, the coach will look at it.':'Done');
    if(op==='del' && ramSeg==='t:'+id) ramSet('chat'); else rkLoad();
  },function(){ toast('That did not work. Try again.'); });
}
/* staff: what the next message is */
function rkAs(k){ var on=!RK[k]; RK.coach=RK.ask=false; RK[k]=on; ruShut(); $('rk-in').focus(); }
function rkAskNow(){ var k=Math.max(-RAM_PREP,Math.min(ramK(),RAM_DAYS-1)); ruShut(); rkRpc('ask',rkHf()?{}:{p_k:k}).then(function(ok){ toast(ok?'Posted':'Today already has a question'); rkLoad(); },function(){ toast('That did not work. Try again.'); }); }
/* in a thread: their name goes in front, and they hear about it */
function rkAt(){ var m=rkFindMsg(RK.id), a; if(!m) return; a='@'+m.name+' '; if(RK.draft.indexOf(a)!==0) RK.draft=a+RK.draft; ruShut(); a=$('rk-in'); if(a){ a.focus(); if(a.setSelectionRange) a.setSelectionRange(a.value.length,a.value.length); } }
function rkCopy(){ var m=rkFindMsg(RK.id); ruShut(); if(m) try{ navigator.clipboard.writeText(m.body).then(function(){ toast('Copied'); },function(){}); }catch(e){} }
/* a question for HITFAT alone. It opens WhatsApp with the first line written; the rest is theirs to type */
function rkWa(){ return 'Assalamualaikum HITFAT. '+(rkHf()?'Saya guna HITFAT+':'Saya peserta RAMADHAN FIT 30')+'. Saya nak tanya secara peribadi: '; }
function rkPriv(){ ruSheet('k:priv'); }
/* today, as it is written down: nothing to share until something is done */
function rkWins(){
  if(rkHf()) return hcWins();
  var k=ramK(), d=ramPhase()==='ram'?' · Day '+(k+1)+' / '+RAM_DAYS:ramPhase()==='prep'?' · Prep':ramPhase()==='before'?' · Early Start':'', w=ruOfDay(k), L=[];
  if(ramTrained()) L.push((w?RAM_SESS[w.key].n:'Workout')+' done'+d+' 💪');
  if(rkCan() && +RK.hub.cheer.got) L.push('Got '+(+RK.hub.cheer.got)+(+RK.hub.cheer.got===1?' cheer':' cheers')+' today. Thank you, team 🔥');
  if(ramPhase()==='ram' && ramWaterN()>=6) L.push('6 / 6 glasses of water'+d+' 💧');
  if(ramPhase()==='ram' && ruActive()>1) L.push(ruActive()+' active days this Ramadhan 🔥');
  return L;
}
function rkSheetHTML(){
  var b=function(x){ return '<button'+(x[3]?' class="'+x[3]+'"':'')+' onclick="'+x[2]+'">'+x[0]+x[1]+'</button>'; }, L=[], h='', m, st=RK.hub&&RK.hub.staff;
  if(ruSh==='k:win'){
    var W=rkWins(); h='<b class="rk-sh-t">Share today</b>';
    L=W.map(function(t,i){ return [rkI('cup'),hesc(t),'rkSend(rkWins()['+i+'])']; });
    if(!W.length) h+='<p>Belum ada yang boleh dikongsi hari ini. Siapkan '+(rkHf()?'satu sesi':'sesi atau enam gelas air')+' dulu, ia akan muncul di sini.</p>';
    if(st && ramSeg==='chat'){ L.push([rkI('flag'),RK.coach?'Write as a normal message':'Write an announcement','rkAs(\'coach\')']);
      if(rkCan()) L.push([rkI('ask'),RK.ask?'Write as a normal message':'Write a question','rkAs(\'ask\')'],[rkI('talk'),'Post today’s written question now','rkAskNow()']); }
  } else if(ruSh==='k:bell'){
    var bl=rkBell(); h='<b class="rk-sh-t">Notifications</b><p>'+({on:'On. Telefon awak berbunyi bila:',denied:'Telefon awak menyekat notifikasi HITFAT+. Benarkan dalam Settings telefon, kemudian buka semula app.',none:'Browser ini tidak menyokong notifikasi. Cuba HITFAT+ di telefon awak.',install:'Di iPhone, notifikasi hanya berfungsi bila HITFAT+ ada di Home Screen.'}[bl]||'Hidupkan supaya awak tahu bila:')+'</p>'+
      (bl==='denied'||bl==='none'?'':'<ul><li>seseorang membalas mesej awak</li><li>nama awak disebut dalam thread awak</li><li>team memberi awak Cheer</li></ul>')+(bl==='off'?(pushState()==='on'?'':'<p>Ini turut menghidupkan peringatan Bara. Lepas tekan, telefon akan tanya: pilih <b>Allow</b>.</p>')+'<button class="rk-wa" onclick="rkBellSet(true)">'+rkI('bell')+'Turn on</button>':bl==='install'?'<button class="rk-wa" onclick="ruShut();pushInstallHelp()">Show me how</button>':'');
    if(bl==='on') L=[[rkI('bell'),'Turn off chat notifications','rkBellSet(false)']];
  } else if(ruSh==='k:priv'){
    h='<b class="rk-sh-t">Ask Privately</b><p>Soalan ini dibuka di WhatsApp HITFAT. '+(rkHf()?'Orang lain':'Peserta lain')+' tak nampak.</p><p>Yang jawab ialah team HITFAT.'+((rkHf()?homeSex()==='female':rcC()==='w')?' Buat masa ini kami belum ada coach wanita untuk menjawab.':'')+'</p><p>Pitam, sakit dada atau berdarah banyak? Terus ke klinik atau telefon 999.</p>'+
      '<a class="rk-wa" href="https://wa.me/'+COACH_WA+'?text='+encodeURIComponent(rkWa())+'" target="_blank" rel="noopener" onclick="ruShut()">'+rkI('talk')+'Open WhatsApp</a>';
    if(ramSeg!=='g:faq' && !rkHf()) L=[[rkI('ask'),'Read the common questions first','ruTo(\'g:faq\')']];
  } else if(ruSh==='k:room'){
    h='<b class="rk-sh-t">Team Chat</b>'+(rkIn()&&RK.room===RK.hub.room?'<p>'+(+RK.hub.people)+(+RK.hub.people===1?' person':' people')+' in this room</p>':'')+'<ul>'+RK_RULES.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>';
    L=[[rkI('talk'),'Ask Privately','rkPriv()'],rkHf()?[ruI('go'),'Back to Home','ramBack()']:[ruI('go'),'Back to the program','ruTo(\'hari\')']];
  } else{
    m=rkFindMsg(RK.id); if(!m) return '';
    h='<div class="rk-emo">'+RK_EMO.map(function(e,i){ var on=(m.r||[]).some(function(x){ return x[0]===e&&x[2]; }); return '<button class="'+(on?'on':'')+'" aria-label="React '+e+'" onclick="rkReact('+(+m.id)+','+i+')">'+e+'</button>'; }).join('')+'</div>';
    if(ramSeg==='chat' && !m.parent) L.push([rkI('talk'),'Reply in thread','ramSet(\'t:'+(+m.id)+'\')']); else if(ramSeg==='chat') L.push([rkI('talk'),'Open the thread','ramSet(\'t:'+(+m.parent)+'\')']);
    if(ramSeg.indexOf('t:')===0 && !m.mine && RK.top!==m) L.push([rkI('talk'),'Reply to '+hesc(m.name),'rkAt()']);
    L.push([ruI('list'),'Copy text','rkCopy()']);
    if(!m.mine && !m.staff && !st) L.push([rkI('flag'),'Report','rkDo(\'report\')']);
    if(st){ if(!m.parent) L.push([rkI('pin'),m.pin?'Unpin':'Pin','rkDo(\''+(m.pin?'unpin':'pin')+'\')']); L.push([ruI('lock'),m.hid?'Show again':'Hide','rkDo(\''+(m.hid?'unhide':'hide')+'\')']);
      if(!m.staff) L.push([ruI('x'),RK.sure==='ban'?'Tap again to remove them':'Remove this person from the chat','rkDo(\'ban\')','red']); }
    if(m.mine||st) L.push([rkI('bin'),RK.sure==='del'?'Tap again to delete':'Delete','rkDo(\'del\')','red']);
  }
  return '<div class="lx-sh rk-sh" onclick="ruShut()"><div role="dialog" aria-label="Chat" onclick="event.stopPropagation()"><div class="lx-grab"></div>'+h+L.map(b).join('')+'<button class="cl" onclick="ruShut()">Close</button></div></div>';
}

/* ── Coach Updates: each day's lesson as a post, the newest at the bottom ── */
function rkToday(){ return Math.min(ramK(),RAM_DAYS-1); }
/* the first post there is: this week's Early Start, or the first day of Prep */
function rkFirst(){ var k=ramK(); return k<-RAM_PREP ? Math.min(k,-RAM_EARLY) : -RAM_PREP; }
function rkKataNew(){ var p=ramPhase(); return (p==='ram'||p==='prep'||p==='before') && ramData().ku!==ramK(); }
function rkPostHTML(k){
  var L=rfLessonOf(k), Q=rcLearnOf(k), w=rkFace()==='w', P=w?['w-hero','w-squat','w-stand','w-lunge','w-arm','w-side','w-butter']:['m-hero','m-ready-a','m-stand','m-legs','m-upper','m-full','m-reset-a'];
  return '<div class="rk-pd"><b>'+ramDate(ramAdd(ramBase(),k)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+'</b>'+(k<-RAM_PREP?'Early Start · '+rrN(-k,'day')+' to Ramadhan':k<0?'Prep (bonus) · Day '+(RAM_PREP+k+1)+' / '+RAM_PREP:'Day '+(k+1)+' / '+RAM_DAYS)+'</div><article class="rk-post"><div class="ph" style="background-image:url(\'/img/p/ram/'+P[((k%7)+7)%7]+'.jpg\')"><span>'+(k<-RAM_PREP?'Early Start':k<0?'Prep '+(RAM_PREP+k+1):'Day '+(k+1))+'</span></div>'+
    '<h3 class="lx-w">'+hesc(L[0])+'</h3><p>'+hesc(L[1])+'</p><h4 class="lx-w">🌙 Why?</h4><p>'+hesc(Q[0])+'</p><h4 class="lx-w">🎯 Today’s mission</h4><ul><li>'+hesc(L[2])+'</li></ul></article>';
}
var _rkFrom=3;
function rkKataHTML(){
  var to=rkToday(), h='', k, from;
  if(ramPick!==null && ramPick!==ramK()) return '<div class="rk-kata">'+rkPostHTML(Math.max(rkFirst(),Math.min(ramPick,RAM_DAYS-1)))+'<button class="rk-old" onclick="ramPick=null;ramSet(\'kata\')">Back to today</button></div>';
  if(rkKataNew()){ ramData().ku=ramK(); HF.save(); }
  from=Math.max(rkFirst(),to-_rkFrom+1);
  if(from>rkFirst()) h+='<button class="rk-old" onclick="rkEarlier()">Earlier updates</button>';
  for(k=from;k<=to;k++) h+=rkPostHTML(k);
  return '<div class="rk-kata">'+h+'<button class="rk-ask" onclick="ramSet(\'dm\')">'+rkI('talk')+'A word with your coach'+ruI('go')+'</button></div>';
}
function rkEarlier(){ var s=$('screen'), h=s?s.scrollHeight:0; _rkFrom+=7; ramSeg='kata'; $('ramp-body').innerHTML=ruHead('kata')+rkKataHTML(); if(s) s.scrollTop+=s.scrollHeight-h; rkJump(); }

/* ── a word with your own coach: he speaks, you tap, he answers ── */
function rkSay(t,k){ return '<div class="rk-m">'+rcFace()+'<div class="b"><div class="n"><b>'+hesc(rcCoach().n)+'</b><u>COACH</u>'+(k?'<time>'+hesc(k)+'</time>':'')+'</div><div class="tx"><span>'+hesc(t)+'</span></div></div></div>'; }
function rkMe(t,undo){ return '<div class="rk-m me"><span class="rk-av">'+hesc(rkMyName().slice(0,2).toUpperCase())+(typeof hfPhoto==='function'&&hfPhoto()?'<img src="'+hesc(hfPhoto())+'" alt="" referrerpolicy="no-referrer" onerror="this.remove()">':'')+'</span><div class="b"><div class="n"><b>You</b>'+(undo?'<button onclick="'+undo+'">Change</button>':'')+'</div><div class="tx k-me"><span>'+hesc(t)+'</span></div></div></div>'; }
/* which question is open: 'feel', then the quick check, then none */
function rkStep(){
  var p=ramPhase(), k=ramK(), a=rcAnswers()[k]; if(p!=='ram' && p!=='prep' && p!=='before') return '';
  if(ruOfDay(k) && !ramTrained() && !rcFeel()) return 'feel';
  return a===0||a===1?'':'q';
}
function rkDmHTML(){
  var p=ramPhase(), k=ramK(), st=rkStep(), f=rcFeel(), a, Q, h='<div class="rk-list rk-dm"><div class="rk-d"><span>Today</span></div><div class="rk-auto">Pesanan harian yang coach tulis untuk awak. Nak jawapan terus? Tanya di Team Chat, atau secara peribadi.</div>', dy;
  if(p==='syawal'||p==='after') return h+rkSay('Tahniah, awak dah sampai ke Syawal. Makan perlahan, bergerak sikit setiap hari, dan sambung puasa enam bila bersedia. Penimbang naik minggu Raya? Sebahagian besarnya air, jadi jangan risau.')+'</div>';
  h+=rkSay(rcNote(k),rcWeek(k).n); if(p==='ram' && rcWho()) h+=rkSay(rcWhoTip(k),'For you');
  if(st==='feel') return h+rkSay(rcFeelLine())+'</div>';
  if(f){ RC_FEEL.forEach(function(x){ if(x[0]===f) h+=rkMe(x[1],ramTrained()?'':'rcSetFeel(null)'); }); h+=rkSay(rcFeelLine()); }
  Q=rcLearnOf(k); a=rcAnswers()[k]; h+=rkSay(Q[1],'Quick check');
  if(st==='q') return h+'</div>';
  h+=rkMe(Q[2+a])+rkSay((a===Q[4]?'Betul. ':'Belum tepat. ')+Q[5]);
  if(p==='ram'){ dy=(typeof scDaily==='function')?scDaily():{};
    h+=rkSay('Dua perkara untuk ditanda malam ini:')+'<div class="ram-card rk-tk"><div class="ram-li" onclick="ramSet(\'buka\')"><span class="ram-ico">'+glyph('food')+'</span><div class="ram-li-b"><b>Iftar in 2 Steps</b><span>Small bite → Maghrib → main meal</span></div><span class="ram-chk'+(((ramDay().i||0)&3)===3?' on':'')+'"></span></div>'+
      '<div class="ram-li" onclick="scRamToggle();ramRefresh()"><span class="ram-ico">'+glyph('moon')+'</span><div class="ram-li-b"><b>Fasting today</b><span>Mark it once you have broken your fast</span></div><span class="ram-chk'+(dy.ram?' on':'')+'"></span></div></div>'; }
  return h+'</div>';
}
function rkDmFoot(){
  var st=rkStep(), Q;
  if(st==='feel') return '<div class="rk-an four">'+RC_FEEL.map(function(x){ return '<button onclick="rcSetFeel(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('')+'</div>';
  if(st==='q'){ Q=rcLearnOf(ramK()); return '<div class="rk-an">'+[Q[2],Q[3]].map(function(t,i){ return '<button onclick="rcAnswer('+ramK()+','+i+')">'+hesc(t)+'</button>'; }).join('')+'</div>'; }
  return '<div class="rk-an two"><button onclick="rkPriv()">Ask Privately</button><button class="go" onclick="ramSet(\'chat\')">Ask in Team Chat</button></div>';
}
