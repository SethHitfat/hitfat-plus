/* ═══ THE LINE BETWEEN A PHONE AND A TV (24 Dec 2026) ═══
   A small ES5 client for Supabase Realtime broadcast, spoken straight over a
   WebSocket: the TV page (/play, tvpage.html) has to run in a smart TV's own
   browser, some of them on a Chrome from 2018, where supabase-js does not.
   The app uses the same file, so both ends speak one language. Nothing is
   stored on the server: a message goes to whoever is on the same topic.
   build.py puts it in both pages. ES5 only. */
function tvLink(url,key,topic,onMsg,onUp){
  var L={up:false, dead:false}, ws=null, ref=0, hb=null, back=1000, wait=0, re=null, T='realtime:'+topic;
  function raw(t,e,p){ try{ if(ws && ws.readyState===1){ ws.send(JSON.stringify({topic:t,event:e,payload:p,ref:String(++ref),join_ref:'1'})); return true; } }catch(x){} return false; }
  function up(v){ if(L.up!==v){ L.up=v; if(onUp) onUp(v); } }
  function drop(){
    if(hb){ clearInterval(hb); hb=null; }
    var w=ws; ws=null; up(false);
    if(w){ w.onopen=w.onmessage=w.onclose=w.onerror=null; try{ w.close(); }catch(x){} }
    if(L.dead || re) return;
    re=setTimeout(function(){ re=null; open(); },back); back=Math.min(back*2,10000);
  }
  function open(){
    if(L.dead || ws) return;
    try{ ws=new WebSocket(url.replace(/^http/,'ws')+'/realtime/v1/websocket?vsn=1.0.0&apikey='+encodeURIComponent(key)); }catch(x){ ws=null; drop(); return; }
    wait=0;
    ws.onopen=function(){
      raw(T,'phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],'private':false}});
      hb=setInterval(function(){ if(wait>1) return drop(); wait++; raw('phoenix','heartbeat',{}); },15000);
    };
    ws.onmessage=function(e){
      var m; try{ m=JSON.parse(e.data); }catch(x){ return; }
      wait=0;
      if(m.topic!==T) return;
      if(m.event==='phx_reply' && !L.up){ if(m.payload && m.payload.status==='ok'){ back=1000; up(true); } else drop(); return; }
      if(m.event==='phx_error' || m.event==='phx_close') return drop();
      if(m.event==='broadcast' && m.payload && !L.dead) onMsg(String(m.payload.event||''),m.payload.payload||{});
    };
    ws.onclose=ws.onerror=drop;
  }
  L.send=function(ev,p){ return L.up && raw(T,'broadcast',{type:'broadcast',event:ev,payload:p||{}}); };
  L.close=function(){ L.dead=true; onUp=null; if(re){ clearTimeout(re); re=null; } drop(); };
  /* a phone that has slept holds a line that looks open and is not */
  L.fresh=function(){ if(L.dead) return; back=1000; if(re){ clearTimeout(re); re=null; } if(ws){ L.dead=true; drop(); L.dead=false; } open(); };
  open();
  return L;
}
var TV_ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function tvRand(n,abc){
  var s='', i, a=null, c=(typeof window!=='undefined')&&(window.crypto||window.msCrypto);
  try{ a=new Uint8Array(n); c.getRandomValues(a); }catch(x){ a=null; }
  for(i=0;i<n;i++) s+=abc.charAt(a?a[i]%abc.length:Math.floor(Math.random()*abc.length));
  return s;
}
/* what someone typed, as a code: spaces and small letters are fine. 0, 1, O and I are never in one */
function tvCode(s){ s=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,''); return s.length===6 && /^[2-9A-HJ-NP-Z]{6}$/.test(s) ? s : ''; }
