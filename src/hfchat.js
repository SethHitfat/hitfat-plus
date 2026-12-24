/* ═══════════════ HITFAT+ TEAM CHAT ═══════════════
   24 Dec 2026, Seth: "chat dekat yang home tak ada ke? Yang official." →
   "Bina chat di Home". The app's own room, for everybody, opened from a card on
   Home. It is ramchat.js with a second room: the same messages, threads, cheers,
   question of the day and notifications, its own people (room 'h' on the server,
   deploy/68-hf-chat.sql) and HITFAT+'s red. Its pages stand in #ramp:

     coach   the Team Chat page: the room, the question, the cheers
     chat, t:<id>, cheer   as in ramchat.js

   Hidden from everybody, the testers too: Seth tests Ramadhan's chat first
   ("ko sorok dulu", 24 Dec 2026). HFC_LIVE=true here shows it, and the server
   still lets nobody but staff in until 'hf_chat_open' = 'all' in plus_settings.
   ES5. */
var HFC_LIVE=false, hcOn=false;
function hcLive(){ return HFC_LIVE; }
function openHfChat(seg){
  if(!hcLive()) return;
  hidePanels(); $('ramp').style.display='block'; hcOn=true; rkUse('h');
  ramSeg=seg||(rkIn()?'coach':'chat'); renderRam(); $('screen').scrollTop=0;
}
/* the room and a thread have their own bar to write in; the other two keep the app's tabs */
function hcCls(){ return 'pad lx-in is-hf is-'+(ramSeg.indexOf('t:')===0?'t':ramSeg)+((ramSeg==='coach'||ramSeg==='cheer')&&!ruSh?' is-hft':''); }
function hcRender(el){
  var sg=ramSeg; $('ramp').className=hcCls();
  el.innerHTML=(sg==='coach'?hcTop():rkHead(sg))+(sg==='coach'?hcHubHTML():sg==='cheer'?rkCheerHTML():rkRoomHTML());
  ruNav(sg); rkShown(sg);
}
function hcNav(el,sg){ $('ramp').className=hcCls(); el.className='is-hf'; el.innerHTML=(sg==='coach'||sg==='cheer'?'':rkFoot(sg))+(ruSh?rkSheetHTML():''); }
function hcTop(){
  return '<div class="lx-top ram-noprint"><div class="lx-hd"><button class="lx-ic rf-back" aria-label="Back to Home" onclick="ramBack()">'+ruI('back')+'</button><b class="lx-name">Team Chat</b><button class="lx-ic" aria-label="Write a message" onclick="rkWrite()">'+rkI('write')+'</button></div><div class="lx-chips rk-chips">'+
    (rkBell()?'<button onclick="ruSheet(\'k:bell\')">'+rkI('bell')+'Notifications'+(rkBell()==='on'?'':'<em>Off</em>')+'</button>':'')+'<button onclick="rkPriv()">'+ruI('lock')+'Ask Privately</button></div></div>';
}
function hcHubHTML(){
  var n=rkNew();
  return '<div class="rk-hub"><button class="rk-ban b-hf" onclick="ramSet(\'chat\')"><b class="lx-w">HITFAT+<br>Team Chat</b><img src="/img/brand/hfplus-duo.png" alt="">'+(n?'<i aria-label="'+n+' new messages">'+(n>99?'99+':n)+'</i>':'')+'</button>'+rkAskCard()+rkCheerCard()+'</div>';
}

function hcWins(){
  var L=[], n=typeof liveStreak==='function'?liveStreak():0;
  if(ramTrained()) L.push('Workout done today 💪');
  if(rkCan() && +RK.hub.cheer.got) L.push('Got '+(+RK.hub.cheer.got)+(+RK.hub.cheer.got===1?' cheer':' cheers')+' today. Thank you, team 🔥');
  if(n>1) L.push(n+' day streak 🔥');
  return L;
}

/* ── the card on Home, under Today's Plan ── */
function hcHomeCard(){
  if(!hcLive() || typeof sb==='undefined' || !sb || !sb.rpc || !HF.userId) return '';
  var R=RKS.h; if(R.uid!==HF.userId || Date.now()-(R.asked||0)>30000){ rkHub(R,hcPaint); R.asked=Date.now(); }
  return '<div id="hc-card">'+hcCardHTML()+'</div>';
}
function hcPaint(){ var el=$('hc-card'); rkDid(RKS.h); if(el) el.innerHTML=hcCardHTML(); }
function hcCardHTML(){
  var R=RKS.h, h=R.hub, a, c, n, s; if(R.st==='off'||R.st==='ban'||R.st==='err') return '';
  a=h&&h.joined&&h.ask; c=h&&h.joined&&h.cheer; n=h&&h.joined?+h.new||0:0;
  s=!h||!h.joined?'Cheer each other on':n?(n>99?'99+':n)+(n===1?' new message':' new messages'):c&&+c.n?(+c.n)+(+c.n===1?' has':' have')+' trained in the last 24 hours':'You are up to date';
  return '<div class="hcc"><button class="hcc-t" onclick="openHfChat()">'+rkI('talk')+'<span><b>Team Chat</b><em>'+s+'</em></span>'+(h&&!h.joined?'<u>Join</u>':n?'<i aria-hidden="true">'+(n>99?'99+':n)+'</i>':ruI('go'))+'</button>'+
    (a?'<button class="hcc-q" onclick="openHfChat(\'t:'+(+a.id)+'\')"><small>Question of the Day</small><b>'+hesc(a.body)+'</b><span>'+(+a.n?(+a.n)+(+a.n===1?' answer':' answers'):'No answers yet')+'<u>'+(a.did?'Read them':'Answer')+'</u></span></button>':'')+'</div>';
}
