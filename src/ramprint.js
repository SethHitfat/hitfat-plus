/* ═══ RAMADHAN FIT 30: the calendar for the wall ═══
   Seth, 23 Dec 2026, on the old printed table: "boleh tak kalau biar lebih
   proper dan cantik kalau orang nak print … biar nampak branding power la".
   One A4 page drawn on a canvas at 300 dots an inch and saved as a PDF, so what
   shows on the phone is what comes out of any printer. (window.print() left the
   layout, the margins and the colours to the browser.) The paper stays white
   round a black head: strong on a fridge, and kind to ink. ES5. */
var RP_W=2480, RP_H=3508, RP_M=96, RP_LIME='#DFFF00', RP_INK='#0E0F12', RP_RED='#F01822';
var rpPdf=null, rpPic='', rpKey='', rpBusy='';

function rpName(){ var n=''; try{ n=String((Kelas.data&&Kelas.data.name)||'').trim(); }catch(e){} return n; }
/* what the page depends on: draw again only when one of these changes */
function rpNow(){ return [ramBase(),ramTier(),ramSlot().k,rpName()].join('|'); }
/* one day: [name, minutes, on|rest|walk]. A workout is lime at every level: on a
   beginner's page "light" days were white, and the month looked empty */
function rpDay(i){
  var key=ramSessKey(i), S=RAM_SESS[key]; if(!S) return ['Walk',(RAM_STEPS/1000)+',000 steps','walk'];
  return [S.n.replace(/\s*\d+$/,''),ramMinutes(key,ramV(i))+' min',key==='stretch'?'rest':'on'];
}
/* Sunday first, as on the calendars people hang here; it also keeps Ramadhan 2027 on
   five rows if the date moves by a day. Raya takes what is left of the last row */
function rpGrid(){ var off=ramDate(ramBase()).getDay(); return {off:off, rows:Math.ceil((off+RAM_DAYS+1)/7)}; }

function rpBox(c,x,y,w,h,r,fill,line,lw){
  c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
  if(fill){ c.fillStyle=fill; c.fill(); } if(line){ c.strokeStyle=line; c.lineWidth=lw||3; c.stroke(); }
}
function rpWide(px){ return '900 expanded '+px+'px Archivo, Inter, sans-serif'; }
function rpInter(w,px){ return w+' '+px+'px Inter, sans-serif'; }
/* text that never runs out of its box: smaller until it fits */
function rpText(c,t,x,y,font,w,px,max,col,al){
  c.textAlign=al||'left'; c.fillStyle=col; c.font=font(w,px);
  while(max && px>16 && c.measureText(t).width>max){ px-=2; c.font=font(w,px); }
  c.fillText(t,x,y); return c.measureText(t).width;
}
function rpBig(w,px){ return rpWide(px); }
/* the HF mark in white, its plus in red */
function rpMark(im){
  var o=document.createElement('canvas'), c; o.width=im.width; o.height=im.height; c=o.getContext('2d'); c.drawImage(im,0,0);
  c.globalCompositeOperation='source-atop'; c.fillStyle=RP_RED; c.fillRect(im.width*.835,0,im.width*.12,im.height*.225); c.fillRect(im.width*.765,im.height*.06,im.width*.235,im.height*.105); return o;
}
/* the picture in the head is drawn, not a photo: no coach on it (Seth, 23 Dec 2026:
   "gambar coach tak payah letak"), and lines stay sharp on paper */
function rpStar(c,x,y,r){ for(var k=0;k<2;k++){ c.beginPath(); for(var j=0;j<4;j++){ var a=Math.PI/4*k+Math.PI/2*j; c[j?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a)); } c.closePath(); c.stroke(); } }
/* a pointed arch: its middle, its foot, half its width, its height */
function rpArch(c,x,y,w,h){ var s=y-h+w*1.15; c.beginPath(); c.moveTo(x-w,y); c.lineTo(x-w,s); c.quadraticCurveTo(x-w,y-h+w*.42,x,y-h); c.quadraticCurveTo(x+w,y-h+w*.42,x+w,s); c.lineTo(x+w,y); }
function rpCrescent(c,x,y,r,col){ var d=r*.44, q=r*.86, a=Math.acos((d*d+r*r-q*q)/(2*d*r)), b=Math.acos((d*d+q*q-r*r)/(2*d*q)), t=Math.PI+.35;
  c.beginPath(); c.arc(x,y,r,t+a,t-a+Math.PI*2); c.arc(x+d*Math.cos(t),y+d*Math.sin(t),q,t+Math.PI*2-(Math.PI-b),t+(Math.PI-b),true); c.closePath(); c.fillStyle=col; c.fill(); }
function rpLamp(c,x,top,y,k){
  var g=c.createRadialGradient(x,y,4*k,x,y,120*k); g.addColorStop(0,'rgba(255,214,120,.42)'); g.addColorStop(1,'rgba(255,214,120,0)'); c.fillStyle=g; c.fillRect(x-120*k,y-120*k,240*k,240*k);
  c.fillStyle='#D9B45A'; c.fillRect(x-1.5,top,3,y-62*k-top); c.beginPath(); c.moveTo(x,y-66*k); c.lineTo(x+30*k,y-34*k); c.lineTo(x-30*k,y-34*k); c.closePath(); c.fill();
  c.fillRect(x-34*k,y-34*k,68*k,8*k); c.fillRect(x-34*k,y+40*k,68*k,9*k); c.fillRect(x-20*k,y+49*k,40*k,8*k);
  c.fillStyle='#FFE9A8'; c.beginPath(); c.moveTo(x-25*k,y-26*k); c.lineTo(x+25*k,y-26*k); c.lineTo(x+30*k,y+40*k); c.lineTo(x-30*k,y+40*k); c.closePath(); c.fill();
  c.fillStyle='#D9B45A'; [-12,8].forEach(function(o){ c.fillRect(x+o*k,y-26*k,4*k,66*k); });
}
function rpScene(c,x,y,w,h){
  var i, j, g, ax=x+w*.56, foot=y+h, step=118;
  c.lineWidth=3; for(i=0;i*step<w+step;i++) for(j=0;j*step<h+step;j++){ c.strokeStyle='rgba(223,255,0,'+(.17*Math.min(1,i*step/(w*.55))).toFixed(3)+')'; rpStar(c,x+i*step,y+j*step+20,step*.42); }
  rpArch(c,ax,foot,370,h-34); g=c.createLinearGradient(0,y,0,foot); g.addColorStop(0,'#13231A'); g.addColorStop(1,'#2C4A17'); c.fillStyle=g; c.fill(); c.strokeStyle=RP_LIME; c.lineWidth=9; c.stroke();
  rpArch(c,ax,foot,334,h-84); c.strokeStyle='rgba(223,255,0,.45)'; c.lineWidth=3; c.stroke();
  g=c.createRadialGradient(ax,y+h*.53,60,ax,y+h*.53,330); g.addColorStop(0,'rgba(255,236,170,.36)'); g.addColorStop(1,'rgba(255,236,170,0)'); c.save(); rpArch(c,ax,foot,334,h-84); c.clip(); c.fillStyle=g; c.fillRect(ax-340,y,680,h);
  c.fillStyle='#FFF3C9'; [[-215,.42,5],[190,.36,6],[235,.62,4],[-240,.7,4],[60,.2,4],[-90,.25,5],[150,.82,4]].forEach(function(o){ c.beginPath(); c.arc(ax+o[0],y+h*o[1],o[2],0,Math.PI*2); c.fill(); }); c.restore();
  rpCrescent(c,ax,y+h*.55,205,'#F8E7AE');
  rpLamp(c,ax-436,y,y+126,.85); rpLamp(c,ax-30,y+40,y+h*.5,.95);
}

function rpPaint(cv,mark){
  var c=cv.getContext('2d'), M=RP_M, W=RP_W-2*M, t=ramTier(), nm=rpName(), g=rpGrid(), i, x, y, gr;
  cv.width=RP_W; cv.height=RP_H; c.textBaseline='alphabetic'; c.fillStyle='#fff'; c.fillRect(0,0,RP_W,RP_H);

  /* the head: the moon in its arch, the name of the program */
  var HH=740; c.save(); rpBox(c,M,M,W,HH,56,RP_INK); c.clip();
  rpScene(c,M+1270,M,W-1270,HH);
  c.fillStyle=RP_LIME; c.fillRect(M,M+HH-16,W,16); c.restore();
  if(mark) c.drawImage(mark,M+70,M+54,130,140);
  x=M+226+rpText(c,'HITFAT',M+222,M+146,rpBig,0,56,0,'#fff'); rpText(c,'+',x,M+146,rpBig,0,56,0,RP_RED);
  rpText(c,'RAMADHAN',M+66,M+366,rpBig,0,176,1290,'#fff');
  rpText(c,'FIT 30',M+66,M+544,rpBig,0,190,1290,RP_LIME);
  rpText(c,ramNice(ramBase())+' – '+ramNice(ramAdd(ramBase(),RAM_DAYS-1))+' '+ramDate(ramAdd(ramBase(),RAM_DAYS-1)).getFullYear(),M+70,M+624,rpInter,700,48,0,'#fff');
  rpText(c,t==='walk'?'Move Daily  ·  6,000 steps a day':RL_NAME[t]?RL_NAME[t]+'  ·  '+(t==='beg'?3:4)+' workouts a week':'app.hitfat.io',M+70,M+684,rpInter,500,38,0,'#C9CAD0');

  /* whose it is, and what the colours mean */
  y=M+HH+80; rpText(c,'NAME',M+6,y,rpInter,800,32,0,'#6B6D75');
  if(nm) rpText(c,nm,M+124,y+4,rpInter,800,48,860,RP_INK);
  c.fillStyle='#B9BBC2'; c.fillRect(M+124,y+18,880,4);
  x=M+W; (t==='walk'?[]:[['Reset','#E4E5EA'],['Workout',RP_LIME]]).forEach(function(k){ x-=rpText(c,k[0],x,y,rpInter,700,34,0,RP_INK,'right')+18; x-=62; rpBox(c,x,y-30,62,36,18,k[1],RP_INK,3); x-=44; });

  /* the days */
  var gy=y+92, gap=14, cw=(W-gap*6)/7, FH=480, ch=(RP_H-M-FH-gy-24-gap*(g.rows-1))/g.rows, z=Math.min(1,ch/372);   /* six rows: everything in a day a little smaller */
  ['SUN','MON','TUE','WED','THU','FRI','SAT'].forEach(function(d,j){ rpText(c,d,M+j*(cw+gap)+cw/2,gy-22,rpInter,800,30,0,'#6B6D75','center'); });
  for(i=0;i<RAM_DAYS;i++){
    var n=g.off+i; x=M+n%7*(cw+gap); y=gy+Math.floor(n/7)*(ch+gap);
    var D=rpDay(i), st=-1; RR.forEach(function(s,j){ if(s.k===i) st=j; });
    rpBox(c,x,y,cw,ch,26,'#fff',st<0?'#C9CBD2':RP_INK,st<0?3:7);
    var ty=y;
    if(st>=0){ c.save(); rpBox(c,x,y,cw,58*z,26,RP_INK); c.fillRect(x,y+30*z,cw,28*z); c.restore();
      rpText(c,RR[st].n.toUpperCase(),x+20,y+42*z,rpBig,0,32*z,150,RP_LIME); rpText(c,RR[st].d+' to Raya',x+cw-18,y+41*z,rpInter,700,25*z,130,'#fff','right'); ty=y+56*z; }
    var big=(st>=0?76:100)*z, py=y+ch-212*z, by=y+ch-94*z, mid=(ty+py)/2+big*.36;
    rpText(c,String(i+1),x+20,mid,rpBig,0,big,0,RP_INK);
    rpText(c,ramNice(ramAdd(ramBase(),i)),x+cw-20,mid,rpInter,600,31*z,0,'#5A5C64','right');
    rpBox(c,x+14,py,cw-28,100*z,18,D[2]==='on'?RP_LIME:D[2]==='rest'?'#E4E5EA':'#fff',D[2]==='walk'?RP_INK:'',3);
    rpText(c,D[0],x+32,py+45*z,rpInter,800,36*z,cw-64,RP_INK); rpText(c,D[1],x+32,py+82*z,rpInter,600,29*z,cw-64,'#33353B');
    ['Fast','Water','Train'].forEach(function(k,j){ var bx=x+14+(cw-28)*(j+.5)/3; rpBox(c,bx-22*z,by,44*z,44*z,11,'#fff',RP_INK,4); rpText(c,t==='walk'&&j===2?'Walk':k,bx,by+76*z,rpInter,600,26*z,0,RP_INK,'center'); });
  }
  /* Raya: where the month ends */
  i=g.off+RAM_DAYS; var c0=i%7, rx=M+c0*(cw+gap), rw=M+W-rx; y=gy+Math.floor(i/7)*(ch+gap);
  c.save(); rpBox(c,rx,y,rw,ch,26,RP_INK); c.clip();
  var mr=ch*.34, mx=rx+rw-mr-60; if(rw>700){ c.lineWidth=3; c.strokeStyle='rgba(223,255,0,.16)'; for(var q2=0;rx+rw-60-q2*118>rx+680;q2++) for(var q3=0;q3*118<ch+60;q3++) rpStar(c,rx+rw-60-q2*118,y+40+q3*118,50); rpCrescent(c,mx,y+ch*.48,mr,'#F8E7AE'); }
  c.fillStyle=RP_LIME; c.fillRect(rx,y+ch-12,rw,12); c.restore();
  var rm=rw>700?rw-2*mr-110:rw-60;
  rpText(c,'RAYA!',rx+36,y+ch*.48,rpBig,0,Math.min(150,ch*.4),rm,RP_LIME);
  rpText(c,'Selamat Hari Raya',rx+38,y+ch*.48+62*z,rpInter,800,46*z,rm,'#fff'); rpText(c,ramNice(rrRaya())+' · you made it',rx+38,y+ch*.48+110*z,rpInter,500,34*z,rm,'#C9CAD0');

  /* three things to fill in with a pen */
  y=RP_H-M-FH+4; var pw3=(W-2*gap)/3, P=function(k,t2,s){ var X=M+k*(pw3+gap); rpBox(c,X,y,pw3,226,26,'#F4F5F7'); rpText(c,t2,X+30,y+52,rpBig,0,34,pw3-60,RP_INK); rpText(c,s,X+30,y+90,rpInter,500,28,pw3-60,'#5A5C64'); return X+30; };
  x=P(0,'1-MINUTE TEST','Squats in one minute'); [['Start',0],['Shine',1]].forEach(function(k){ var X=x+k[1]*346; rpBox(c,X,y+110,322,96,18,'#fff','#8D9098',3); rpText(c,k[0],X+20,y+169,rpInter,700,30,0,'#6B6D75'); });
  x=P(1,'BAJU RAYA CHECK','Same baju, four times. No scale.'); RR.forEach(function(s,j){ var X=x+(pw3-60)*(j+.5)/4; rpBox(c,X-28,y+110,56,56,28,'#fff',RP_INK,4); rpText(c,s.n,X,y+202,rpInter,700,28,0,RP_INK,'center'); });
  x=P(2,'MY WHY','I am doing this for'); c.fillStyle='#8D9098'; c.fillRect(x,y+146,pw3-60,3); c.fillRect(x,y+200,pw3-60,3);

  /* the foot */
  y+=226+gap; var fh=RP_H-M-y; rpBox(c,M,y,W,fh,40,RP_INK);
  rpText(c,t==='walk'?'Berjalan setiap hari. Sikit pun dikira.':'Ringan sebelum berbuka. Berat 2 jam selepas berbuka.',M+60,y+76,rpInter,800,44,W-420,'#fff');
  rpText(c,'6 gelas air dari berbuka sampai sahur. Pening atau tak sedap badan? Berhenti dan rehat.',M+60,y+126,rpInter,500,32,W-420,'#C9CAD0');
  rpText(c,'app.hitfat.io',M+60,y+fh-40,rpBig,0,42,0,RP_LIME);
  rpText(c,'Dates are estimated. Follow the official announcement.',M+60+540,y+fh-42,rpInter,500,28,W-1060,'#8D9098');
  var q=null; try{ q=qrEncode('https://app.hitfat.io'); }catch(e){}
  if(q){ var qs=fh-44, u=Math.floor((qs-28)/q.length), a=u*q.length, X=M+W-24-qs, Y=y+22, d=(qs-a)/2; rpBox(c,X,Y,qs,qs,18,'#fff'); c.fillStyle='#000';
    q.forEach(function(r,ri){ for(var k=0;k<r.length;k++) if(r[k]) c.fillRect(X+Math.round(d)+k*u,Y+Math.round(d)+ri*u,u,u); }); }
}

/* a one-page A4 PDF round one JPEG */
function rpMake(jpg){
  var at=[], n=0, L=[], add=function(s){ L.push(s); n+=typeof s==='string'?s.length:s.size; }, obj=function(k,s){ at[k]=n; add(k+' 0 obj\n'+s); }, draw='q 595.28 0 0 841.89 0 0 cm /P Do Q';
  add('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
  obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</P 5 0 R>>>>/Contents 4 0 R>>\nendobj\n');
  obj(4,'<</Length '+draw.length+'>>\nstream\n'+draw+'\nendstream\nendobj\n');
  obj(5,'<</Type/XObject/Subtype/Image/Width '+RP_W+'/Height '+RP_H+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.size+'>>\nstream\n'); add(jpg); add('\nendstream\nendobj\n');
  var x=n; add('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(function(k){ return ('000000000'+at[k]).slice(-10)+' 00000 n \n'; }).join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');
  return new Blob(L,{type:'application/pdf'});
}
function rpLoad(src){ return new Promise(function(ok){ var im=new Image(); im.onload=function(){ ok(im); }; im.onerror=function(){ ok(null); }; im.src=src; }); }
function rpFonts(){
  var F=document.fonts; if(!F || !F.load) return Promise.resolve();
  return Promise.race([Promise.all([rpWide(80)].concat([500,600,700,800].map(function(w){ return rpInter(w,40); })).map(function(f){ return F.load(f).catch(function(){}); })),new Promise(function(ok){ setTimeout(ok,4000); })]);
}
/* draw it once the page is on the screen; the button wakes up when the PDF is ready */
function rpDraw(){
  var key=rpNow(); if(!$('rp-img')) return; if(rpKey===key && rpPdf){ rpShow(); return; } if(rpBusy===key) return; rpBusy=key;
  Promise.all([rpLoad('/img/brand/hfplus-mark.png'),rpFonts()]).then(function(a){
    var cv=document.createElement('canvas'); rpPaint(cv,a[0]?rpMark(a[0]):null);
    cv.toBlob(function(b){ cv.width=cv.height=1; rpBusy=''; if(!b){ rpFail(); return; } if(rpPic) URL.revokeObjectURL(rpPic); rpPic=URL.createObjectURL(b); rpPdf=rpMake(b); rpKey=key; if(rpNow()!==key) rpDraw(); else rpShow(); },'image/jpeg',.92);
  }).catch(function(){ rpBusy=''; rpFail(); });
}
function rpShow(){ var i=$('rp-img'), b=$('rp-go'); if(!i || !b) return; i.innerHTML='<img src="'+rpPic+'" alt="RAMADHAN FIT 30 calendar, one A4 page">'; b.disabled=false; }
function rpFail(){ var i=$('rp-img'); if(i) i.innerHTML='<button class="ram-go2" onclick="rpDraw()">Could not make the page. Try again</button>'; }

function rfPrintHTML(){
  setTimeout(rpDraw,60);
  return '<div class="rp"><h2 class="lx-w">Put it on<br>the fridge</h2><p>One A4 page. Cross off each day with a pen.</p><div class="rp-pg" id="rp-img"><span>Making your calendar…</span></div></div>'+
    '<div class="rp-bar ram-noprint"><button class="ram-go" id="rp-go" disabled onclick="rfPrint()">'+glyph('doc')+'Print or save PDF</button></div>';
}
/* phones: the share sheet, which has Print, Files and WhatsApp. Computers: the file */
function rfPrint(){
  if(!rpPdf) return; var nm='HITFAT-Ramadhan-Fit-30.pdf', f=null, n=navigator, a, u;
  try{ f=new File([rpPdf],nm,{type:'application/pdf'}); }catch(e){}
  try{ if(f && (/iPhone|iPad|Android/i.test(n.userAgent||'') || n.maxTouchPoints>1) && n.canShare && n.canShare({files:[f]})){ n.share({files:[f],title:'RAMADHAN FIT 30'}).catch(function(e){ if(!e || e.name!=='AbortError') toast('Could not open. Try again'); }); return; } }catch(e){}
  u=URL.createObjectURL(rpPdf); a=document.createElement('a'); a.href=u; a.download=nm; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){ URL.revokeObjectURL(u); },60000);
}
