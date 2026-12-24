/* ═══ THE GLASS BUBBLE (24 Dec 2026) ═══
   After the bar the user showed: press a tab and the grey capsule lifts into a
   clear drop of glass, glides (or follows the finger) and settles again.
   Browsers have no lens, so this makes one: copies of the row, each cut to a ring
   of the drop: a little enlarged in the middle, squeezed more and more towards the rim, so
   the neighbours bend in at the edge as they do in glass. The real row has a hole there. Everything is measured from the row, in px.
   Without what it needs, or with reduced motion, the plain CSS capsule stays. */
var _tb=null;
function tabBubble(){
  var bar=$('tabs'), row=bar&&bar.querySelector?bar.querySelector('.trow'):null;
  if(_tb||!row||!window.PointerEvent||!window.MutationObserver||!window.requestAnimationFrame) return;
  try{ if(window.matchMedia('(prefers-reduced-motion:reduce)').matches) return; }catch(e){}
  var tabs=[].slice.call(row.querySelectorAll('.tab')), RINGS=[[0,.7],[1.5,.75],[3,.81],[5,.87],[7.5,.94],[10,1],[12.5,1.06]];
  if(!tabs.length) return;
  var mk=function(c){ var e=document.createElement('span'); e.className=c; e.setAttribute('aria-hidden','true'); return e; };
  var bub=mk('tbub'), rim=mk('tbrim'), lens=RINGS.map(function(r,i){ var l=mk('tblens'+(i<3?' fr':'')), c=mk('tbcopy'); l.appendChild(c); bar.appendChild(l); return {el:l,copy:c,inset:r[0],s:r[1]}; });
  bar.insertBefore(bub,row); bar.appendChild(rim); bar.classList.add('tbon');
  var W=0,H=0,X0=0,Y0=0,BH=0,DN=8, x=0,v=0,to=0, g=0,gv=0, held=false,drag=false,sx=0,fired=0, raf=0,last=0, on=true;
  var measure=function(){ W=row.offsetWidth; H=row.offsetHeight; X0=row.offsetLeft; Y0=row.offsetTop; BH=bar.offsetHeight; DN=Math.max(2,Math.min(8,window.innerHeight-bar.getBoundingClientRect().bottom)); return W>0; };
  var active=function(){ return tabs.findIndex(function(t){ return t.classList.contains('active'); }); };
  var mid=function(i){ return (i+.5)*W/tabs.length; };
  var px=function(e){ return e.clientX-bar.getBoundingClientRect().left-X0; };
  var at=function(p){ return Math.max(0,Math.min(tabs.length-1,Math.floor(p/(W/tabs.length)))); };
  /* a rounded box as a path; h is its height, r its corner */
  var box=function(l,t,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); var f=function(n){ return n.toFixed(2); };
    return 'M'+f(l+r)+' '+f(t)+'h'+f(w-2*r)+'a'+f(r)+' '+f(r)+' 0 0 1 '+f(r)+' '+f(r)+'v'+f(h-2*r)+'a'+f(r)+' '+f(r)+' 0 0 1 '+f(-r)+' '+f(r)+'h'+f(-(w-2*r))+'a'+f(r)+' '+f(r)+' 0 0 1 '+f(-r)+' '+f(-r)+'v'+f(-(h-2*r))+'a'+f(r)+' '+f(r)+' 0 0 1 '+f(r)+' '+f(-r)+'z'; };
  var clip=function(el,p){ var c=p?'path(evenodd,"'+p+'")':''; el.style.webkitClipPath=c; el.style.clipPath=c; };
  var copy=function(){ var h=tabs.map(function(t){ return '<span class="tab">'+t.innerHTML+'</span>'; }).join(''); lens.forEach(function(l){ l.copy.innerHTML=h; }); };
  var draw=function(){
    var tw=W/tabs.length, sp=Math.min(Math.abs(v)*.014,20), G=Math.max(0,Math.min(1.12,g));
    var w=tw+10-12*G+sp, q=(BH-H)/2, a0=(q+8)*G-sp*.17, b0=(q+DN)*G-sp*.17, h=H+a0+b0, l=x-w/2, t=-a0, r=h/2-(h/2-34)*Math.min(1,G)*.35, up=g>.02;
    [bub,rim].forEach(function(e){ var s=e.style; s.left=(X0+l)+'px'; s.top=(Y0+t)+'px'; s.width=w+'px'; s.height=h+'px'; s.borderRadius=r+'px'; s.opacity=on?(e===bub?1-Math.min(1,g)*.8:Math.min(1,Math.max(0,g))):0; });
    rim.style.setProperty('--d',Math.max(0,a0-q)+'px'); rim.style.setProperty('--e',Math.max(0,b0-q)+'px');
    if(!up||!on){ clip(row,''); lens.forEach(function(l){ l.el.style.visibility='hidden'; }); bar.classList.remove('tbup'); return; }
    bar.classList.add('tbup');
    clip(row,box(-X0-4,-60,W+2*X0+8,H+120,0)+box(l,t,w,h,r));
    lens.forEach(function(L,i){
      var m=Math.min(1,G)*Math.min(1,tw/92), a=L.inset*m, n=lens[i+1], b=n?n.inset*m:0, s=1+(L.s-1)*G;
      L.el.style.visibility='visible';
      L.copy.style.setProperty('transform-origin',x+'px '+H/2+'px'); L.copy.style.setProperty('transform','scale('+s.toFixed(4)+')','important');
      clip(L.el,box(l+a,t+a*.3,w-2*a,h-a*.6,r-a*.6)+(n?box(l+b,t+b*.3,w-2*b,h-b*.6,r-b*.6):''));   /* thin above and below, where the label is */
    });
  };
  var step=function(now){
    var dt=Math.min(.032,Math.max(.001,(now-last)/1000)), n=2, d=dt/n; last=now;
    while(n--){
      v+=((to-x)*(drag?1500:430)-v*(drag?70:33))*d; x+=v*d;
      var up=held||Math.abs(to-x)>W/tabs.length*.10;
      gv+=(((up?1:0)-g)*(up?760:300)-gv*(up?46:29))*d; g+=gv*d;
    }
    if(!held&&Math.abs(to-x)<.2&&Math.abs(v)<4&&Math.abs(g)<.004&&Math.abs(gv)<.05){ x=to; v=g=gv=0; raf=0; draw(); return; }
    draw(); raf=requestAnimationFrame(step);
  };
  var go=function(){ if(!raf){ last=performance.now(); raf=requestAnimationFrame(step); } };
  var snap=function(){ if(!measure()) return; var i=active(); on=i>=0; if(on){ x=to=mid(i); } v=g=gv=0; draw(); };
  /* the app moved to another tab, by a tap here or from anywhere else */
  var follow=function(){ if(held) return; var i=active(), was=on; if(!measure()) return; on=i>=0; if(!on){ draw(); return; }
    if(!was){ x=to=mid(i); draw(); return; } if(Math.abs(mid(i)-to)>1||!raf){ if(!raf) copy(); to=mid(i); go(); } };
  bar.addEventListener('pointerdown',function(e){
    if(e.button||!measure()) return;
    held=true; drag=false; sx=e.clientX; if(!on){ on=true; x=mid(at(px(e))); }
    to=mid(at(px(e))); copy(); try{ bar.setPointerCapture(e.pointerId); }catch(_){}
    go();
  });
  bar.addEventListener('pointermove',function(e){
    if(!held) return; if(!drag&&Math.abs(e.clientX-sx)>7) drag=true;
    if(drag){ var h=W/tabs.length/2; to=Math.max(h,Math.min(W-h,px(e))); }
  });
  bar.addEventListener('pointerup',function(e){
    if(!held) return; held=drag=false;
    var r=bar.getBoundingClientRect();
    if(e.clientY<r.top-60||e.clientY>r.bottom+60){ follow(); return; }   /* slid off the bar: nothing chosen */
    var i=at(px(e)); to=mid(i); fired=Date.now(); go();
    requestAnimationFrame(function(){ tabs[i].click(); });
  });
  bar.addEventListener('pointercancel',function(){ held=drag=false; follow(); });
  /* the browser's own click after a tap already handled above; keys and screen readers pass */
  bar.addEventListener('click',function(e){ if(e.isTrusted&&e.detail>0&&Date.now()-fired<700){ e.stopPropagation(); e.preventDefault(); } },true);
  new MutationObserver(follow).observe(row,{attributes:true,attributeFilter:['class'],subtree:true});
  if(window.ResizeObserver) new ResizeObserver(function(){ if(!raf) snap(); }).observe(bar); else window.addEventListener('resize',snap);
  copy(); snap(); _tb={state:function(){ return {x:x,to:to,g:g,held:held,on:on}; }};
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',tabBubble); else tabBubble();
