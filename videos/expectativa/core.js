// Shared motion engine for the Westgate "expectativa" ads (1080x1920, canvas 2D, deterministic render(t))
const W=1080,H=1920;
const cv=document.getElementById('c');let ctx=cv.getContext('2d');
const SANS='"Inter Display","Inter",sans-serif',SERIF='"Lora",serif';
const GOLD='#D9B26A',GOLDL='#F3DDAA',CREAM='#F4EFE6',INK='#0A0A0B';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,pr=(t,a,b)=>cl((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3),eo5=x=>1-Math.pow(1-x,5),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eback=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const eel=x=>x<=0?0:x>=1?1:Math.pow(2,-10*x)*Math.sin((x*10-0.75)*2.0944)+1; // elastic bounce
let WARP=null;function warpT(s){if(!WARP)return s;if(s<=WARP[0][0])return s+(WARP[0][1]-WARP[0][0]);for(let i=1;i<WARP.length;i++){if(s<=WARP[i][0]){const [a0,b0]=WARP[i-1],[a1,b1]=WARP[i];return b0+(s-a0)*(b1-b0)/(a1-a0)}}const L=WARP[WARP.length-1];return s+(L[1]-L[0])}const v=s=>warpT(s)+V0;const vn=s=>s+V0;
function rng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const IM={},G={};
function load(n,src){return new Promise(r=>{const i=new Image();i.onload=()=>{IM[n]=i;r()};i.onerror=()=>{console.error('img '+src);r()};i.src=src})}
function grade(n,warm=1,cool=1){const im=IM[n];const c=document.createElement('canvas');const s=Math.min(1,2400/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;const g=c.getContext('2d');
  g.filter='contrast(1.10) saturate(1.10) brightness(0.98)';g.drawImage(im,0,0,c.width,c.height);g.filter='none';
  g.globalCompositeOperation='soft-light';const lg=g.createLinearGradient(0,0,0,c.height);lg.addColorStop(0,`rgba(255,190,120,${0.2*warm})`);lg.addColorStop(1,`rgba(20,60,90,${0.24*cool})`);g.fillStyle=lg;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';G[n]=c}
function photo(n,z=1,fx=.5,fy=.5,px=0,py=0,a=1,blur=0,flt=''){const im=G[n]||IM[n];if(!im)return;const s=Math.max(W/im.width,H/im.height)*z;const w=im.width*s,h=im.height*s;
  let x=W/2-fx*w+px,y=H/2-fy*h+py;x=Math.min(0,Math.max(W-w,x));y=Math.min(0,Math.max(H-h,y));
  ctx.save();ctx.globalAlpha=a;const f=(blur>0.3?`blur(${blur}px) `:'')+flt;if(f.trim())ctx.filter=f;ctx.drawImage(im,x,y,w,h);ctx.restore()}
function photoPt(n,z,fx,fy,px,py,ix,iy){const im=G[n]||IM[n];const s=Math.max(W/im.width,H/im.height)*z;const w=im.width*s,h=im.height*s;let x=W/2-fx*w+px,y=H/2-fy*h+py;x=Math.min(0,Math.max(W-w,x));y=Math.min(0,Math.max(H-h,y));return [x+ix*w,y+iy*h]}
// image drawn into a rect (cover)
function photoRect(n,x,y,w,h,z=1,fx=.5,fy=.5){const im=G[n]||IM[n];if(!im)return;const s=Math.max(w/im.width,h/im.height)*z;const iw=im.width*s,ih=im.height*s;ctx.drawImage(im,x+w/2-fx*iw+(fx-.5)*0,y+h/2-fy*ih,iw,ih)}
function txt(s,x,y,size,color='#fff',weight=700,align='left',ls=-0.03,font=SANS){ctx.font=`${weight} ${size}px ${font}`;ctx.letterSpacing=(ls*size)+'px';ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;ctx.fillText(s,x,y);ctx.letterSpacing='0px'}
function tw(s,size,weight=700,ls=-0.03,font=SANS){ctx.font=`${weight} ${size}px ${font}`;ctx.letterSpacing=(ls*size)+'px';const w=ctx.measureText(s).width;ctx.letterSpacing='0px';return w}
function shadowOn(b=40,a=.55,y=8,c='0,0,0'){ctx.shadowColor=`rgba(${c},${a})`;ctx.shadowBlur=b;ctx.shadowOffsetY=y}
function shadowOff(){ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0}
// masked rise of words. words: [[text,color,weight,font]]
function riseLine(words,cx,y,size,t,t0,stag=0.09,align='center',out=-1,dur=.55){let total=0;const ws=words.map(w=>{const ww=tw(w[0],size,w[2]||800,-0.035,w[3]||SANS);total+=ww;return ww});const sp=size*0.26;total+=sp*(words.length-1);
  let x=align==='center'?cx-total/2:cx;const outK=out>0?eio(pr(t,out,out+0.35)):0;
  words.forEach((w,i)=>{const k=eo5(pr(t,t0+i*stag,t0+i*stag+dur));if(k<=0){x+=ws[i]+sp;return}
    ctx.save();ctx.beginPath();ctx.rect(x-30,y-size*1.1,ws[i]+60,size*1.45);ctx.clip();const dy=(1-k)*size*1.15-outK*size*1.25;
    shadowOn(30,.45,6);txt(w[0],x,y+dy,size,w[1]||'#fff',w[2]||800,'left',-0.035,w[3]||SANS);shadowOff();ctx.restore();x+=ws[i]+sp})}
// blur-in with elastic scale (ElevenLabs-like kinetic word)
function blurWord(s,cx,y,size,t,t0,o={}){const k=pr(t,t0,t0+(o.dur||0.7));if(k<=0)return;const out=o.out?eio(pr(t,o.out,o.out+0.35)):0;
  const sc=lerp(o.from||1.35,1,eo5(k))*(1+out*0.25),bl=(1-eo(k))*28+out*30,a=cl(k*2.2)*(1-out);
  ctx.save();ctx.globalAlpha=a;ctx.translate(cx,y);ctx.scale(sc,sc);if(bl>0.4)ctx.filter=`blur(${bl}px)`;
  if(o.glow){ctx.shadowColor=o.glow;ctx.shadowBlur=50}else shadowOn(36,.5,6);
  txt(s,0,0,size,o.color||'#fff',o.weight||800,'center',o.ls??-0.035,o.font||SANS);ctx.restore()}
// typewriter
function typeText(s,x,y,size,t,t0,t1,color='#fff',weight=500,align='left',font=SANS,cursor=true){const n=Math.round(s.length*pr(t,t0,t1));const sub=s.slice(0,n);txt(sub,x,y,size,color,weight,align,-0.015,font);
  if(cursor&&t>t0-0.3&&(n<s.length||Math.floor(t*2.5)%2==0)&&t<t1+0.8){const w=tw(sub,size,weight,-0.015,font);const cx=align==='center'?x+w/2:x+w;ctx.fillStyle=GOLD;ctx.fillRect(cx+4,y-size*0.8,Math.max(3,size*0.07),size*0.95)}}
// glowing light bar with a word inside (expands from center)
function lightBar(word,cy,t,t0,t1,o={}){const k=eo5(pr(t,t0,t0+0.45)),out=eio(pr(t,t1,t1+0.35));if(k<=0||out>=1)return;const hh=(o.h||150)*(1-out*0.9);const w=W*k*(1+out*0.4);
  ctx.save();ctx.globalCompositeOperation='screen';const col=o.rgb||'217,178,106';
  let g=ctx.createLinearGradient(W/2-w/2,0,W/2+w/2,0);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.2,`rgba(${col},0.55)`);g.addColorStop(.5,`rgba(${col},0.95)`);g.addColorStop(.8,`rgba(${col},0.55)`);g.addColorStop(1,`rgba(${col},0)`);
  ctx.filter='blur(30px)';ctx.fillStyle=g;ctx.fillRect(W/2-w/2,cy-hh*1.1,w,hh*2.2);ctx.filter='blur(4px)';ctx.globalAlpha=0.9;ctx.fillRect(W/2-w/2,cy-hh/2,w,hh);ctx.filter='none';
  ctx.globalAlpha=0.9;g=ctx.createLinearGradient(0,cy-hh/2,0,cy+hh/2);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,250,235,0.6)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(W/2-w*0.35,cy-2,w*0.7,4);ctx.restore();
  if(word){const kk=pr(t,t0+0.1,t0+0.6);ctx.save();ctx.globalAlpha=cl(kk*2)*(1-out);ctx.translate(W/2,cy+ (o.size||96)*0.34);const sc=lerp(1.25,1,eo5(kk));ctx.scale(sc,sc);if(kk<1)ctx.filter=`blur(${(1-eo(kk))*14}px)`;
    txt(word,0,0,o.size||96,o.color||'#1a1206',o.weight||800,'center',-0.03,o.font||SANS);ctx.restore()}}
// backdrop-blurred glass card (call inside a scene; blurs what is already drawn)
const BK=document.createElement('canvas');BK.width=W/4;BK.height=H/4;
function glass(x,y,w,h,r,o={}){const g=BK.getContext('2d');g.filter='blur(6px)';g.drawImage(ctx.canvas,0,0,W/4,H/4);g.filter='none';
  ctx.save();shadowOn(o.sh??60,.55,o.shy??22);ctx.fillStyle='rgba(0,0,0,0.01)';ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();shadowOff();ctx.clip();{const m=ctx.getTransform();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BK,0,0,W,H);ctx.setTransform(m)}
  ctx.fillStyle=o.fill||'rgba(18,16,14,0.55)';ctx.fillRect(x,y,w,h);const gg=ctx.createLinearGradient(0,y,0,y+h);gg.addColorStop(0,'rgba(255,255,255,0.12)');gg.addColorStop(.35,'rgba(255,255,255,0.02)');ctx.fillStyle=gg;ctx.fillRect(x,y,w,h);ctx.restore();
  ctx.save();ctx.lineWidth=o.lw||2;const sg=ctx.createLinearGradient(x,y,x+w,y+h);sg.addColorStop(0,o.rim||'rgba(243,221,170,0.85)');sg.addColorStop(.5,'rgba(255,255,255,0.12)');sg.addColorStop(1,o.rim2||'rgba(217,178,106,0.55)');ctx.strokeStyle=sg;ctx.beginPath();ctx.roundRect(x+1,y+1,w-2,h-2,r);ctx.stroke();ctx.restore()}
// pop-in transform wrapper (scale bounce from point)
function popIn(t,t0,cx,cy,fn,o={}){const k=(o.ease||eback)(pr(t,t0,t0+(o.dur||0.5)));if(k<=0)return;const out=o.out?eio(pr(t,o.out,o.out+(o.outDur||0.35))):0;if(out>=1)return;
  ctx.save();ctx.globalAlpha=cl(pr(t,t0,t0+0.18))*(1-out);ctx.translate(cx,cy+(o.dy||0)*(1-cl(k))-(o.outDy||0)*out);const s=lerp(o.from??0.6,1,k)*(1-out*(o.outScale??0.15));ctx.scale(s,s);ctx.translate(-cx,-cy);fn();ctx.restore()}
function leak(cx,cy,r,a,hue='255,170,90'){ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${hue},${a})`);g.addColorStop(1,`rgba(${hue},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}
function flash(a,c='255,240,215'){if(a<=0)return;ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=`rgba(${c},${a})`;ctx.fillRect(0,0,W,H);ctx.restore()}
function darken(a,top=0,bot=1){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(0,0,0,${a*top})`);g.addColorStop(.45,`rgba(0,0,0,${a*0.15})`);g.addColorStop(1,`rgba(0,0,0,${a*bot})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
function bgInk(c1='#141210',c2='#050505'){const g=ctx.createRadialGradient(W/2,H*0.42,0,W/2,H*0.42,H*0.75);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
// floating gold dust
const DUST=(()=>{const R=rng(11);return Array.from({length:70},()=>({x:R()*W,y:R()*H,r:1+R()*3.2,s:0.2+R()*0.8,p:R()*6}))})();
function dust(t,a=0.6,speed=1){ctx.save();ctx.globalCompositeOperation='screen';for(const d of DUST){const y=((d.y-t*40*d.s*speed)%H+H)%H;const x=d.x+Math.sin(t*0.6+d.p)*20;const al=a*(0.35+0.65*Math.sin(t*1.3+d.p*3)**2);ctx.fillStyle=`rgba(243,215,160,${al})`;ctx.beginPath();ctx.arc(x,y,d.r,0,7);ctx.fill()}ctx.restore()}
// a gold rule drawing from center
function rule(cx,y,w,t,t0,dur=0.6,col=GOLD,h=3){const l=eo5(pr(t,t0,t0+dur));if(l<=0)return;ctx.fillStyle=col;ctx.fillRect(cx-w/2*l,y,w*l,h)}
// ---- icons (stroke) ----
function icon(name,x,y,s,col=GOLD,lw=4){ctx.save();ctx.translate(x,y);ctx.scale(s/24,s/24);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=lw*24/s;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  if(name==='check'){ctx.moveTo(5,12.5);ctx.lineTo(10,17);ctx.lineTo(19,7);ctx.stroke()}
  else if(name==='bank'){ctx.moveTo(3,9);ctx.lineTo(12,4);ctx.lineTo(21,9);ctx.closePath();ctx.moveTo(5,10);ctx.lineTo(5,17);ctx.moveTo(9.5,10);ctx.lineTo(9.5,17);ctx.moveTo(14.5,10);ctx.lineTo(14.5,17);ctx.moveTo(19,10);ctx.lineTo(19,17);ctx.moveTo(3,20);ctx.lineTo(21,20);ctx.stroke()}
  else if(name==='gift'){ctx.rect(4,10,16,10);ctx.moveTo(3,7);ctx.lineTo(21,7);ctx.lineTo(21,10);ctx.lineTo(3,10);ctx.closePath();ctx.moveTo(12,7);ctx.lineTo(12,20);ctx.moveTo(12,7);ctx.bezierCurveTo(9,2,5,4,8,7);ctx.moveTo(12,7);ctx.bezierCurveTo(15,2,19,4,16,7);ctx.stroke()}
  else if(name==='pin'){ctx.moveTo(12,21);ctx.bezierCurveTo(6,15,5,12,5,9.5);ctx.arc(12,9.5,7,Math.PI,0);ctx.bezierCurveTo(19,12,18,15,12,21);ctx.stroke();ctx.beginPath();ctx.arc(12,9.5,2.5,0,7);ctx.stroke()}
  else if(name==='key'){ctx.arc(8,12,4.5,0,7);ctx.moveTo(12.5,12);ctx.lineTo(21,12);ctx.moveTo(18,12);ctx.lineTo(18,15.5);ctx.moveTo(15,12);ctx.lineTo(15,14.5);ctx.stroke()}
  else if(name==='sun'){ctx.arc(12,12,4.2,0,7);for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.moveTo(12+Math.cos(a)*7,12+Math.sin(a)*7);ctx.lineTo(12+Math.cos(a)*9.5,12+Math.sin(a)*9.5)}ctx.stroke()}
  else if(name==='cal'){ctx.roundRect(3.5,5,17,15,2);ctx.moveTo(3.5,9.5);ctx.lineTo(20.5,9.5);ctx.moveTo(8,3);ctx.lineTo(8,7);ctx.moveTo(16,3);ctx.lineTo(16,7);ctx.stroke()}
  else if(name==='moon'){ctx.moveTo(19,14.5);ctx.bezierCurveTo(13,17,7,12,10,4.5);ctx.bezierCurveTo(4.5,6,3,13,7,17.5);ctx.bezierCurveTo(11,21.5,17,19.5,19,14.5);ctx.stroke()}
  else if(name==='lock'){ctx.roundRect(5,10.5,14,10,2);ctx.moveTo(8,10.5);ctx.lineTo(8,7.5);ctx.arc(12,7.5,4,Math.PI,0);ctx.lineTo(16,10.5);ctx.stroke()}
  else if(name==='eye'){ctx.moveTo(2,12);ctx.bezierCurveTo(6,5,18,5,22,12);ctx.bezierCurveTo(18,19,6,19,2,12);ctx.stroke();ctx.beginPath();ctx.arc(12,12,3.2,0,7);ctx.stroke()}
  else if(name==='chart'){ctx.moveTo(3,20);ctx.lineTo(21,20);ctx.moveTo(4,16);ctx.lineTo(9,11);ctx.lineTo(13,14);ctx.lineTo(20,6);ctx.moveTo(15,6);ctx.lineTo(20,6);ctx.lineTo(20,11);ctx.stroke()}
  else if(name==='home'){ctx.moveTo(3,11);ctx.lineTo(12,4);ctx.lineTo(21,11);ctx.moveTo(6,9.5);ctx.lineTo(6,20);ctx.lineTo(18,20);ctx.lineTo(18,9.5);ctx.moveTo(10,20);ctx.lineTo(10,14);ctx.lineTo(14,14);ctx.lineTo(14,20);ctx.stroke()}
  else if(name==='laptop'){ctx.roundRect(5,5,14,10,1.5);ctx.moveTo(2.5,19);ctx.lineTo(21.5,19);ctx.stroke()}
  else if(name==='wave'){ctx.moveTo(2,15);for(let i=0;i<=20;i++)ctx.lineTo(2+i,15+Math.sin(i*0.9)*2);ctx.moveTo(2,10);for(let i=0;i<=20;i++)ctx.lineTo(2+i,10+Math.sin(i*0.9+1)*2);ctx.stroke()}
  ctx.restore()}
// ---- logos ----
const TMP=document.createElement('canvas');TMP.width=W;TMP.height=H;const SHC=document.createElement('canvas');
function ctxSwap(c){const o=ctx;ctx=c.getContext('2d');return o}function ctxRestore(o){ctx=o}
function westgateLogo(cx,top,width,t,t0,shineT){const L=IM.wg;if(!L)return;const S=width/L.width;const dx=cx-width/2;
  const o=ctxSwap(TMP);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
  const part=(y0,y1,k,mode)=>{if(k<=0)return;ctx.save();const yy=top+y0*S,hh=(y1-y0)*S;ctx.beginPath();
    if(mode==='up')ctx.rect(dx-10,yy+hh*(1-k),width+20,hh*k+4);else if(mode==='rise')ctx.rect(dx-10,yy-4,width+20,hh+8);else ctx.rect(dx-10,yy-6,width*k+20,hh+12);ctx.clip();
    const off=mode==='rise'?(1-k)*hh:mode==='up'?(1-k)*30:0;ctx.drawImage(L,0,y0,L.width,y1-y0,dx,yy+off,width,hh);ctx.restore()};
  part(0,440,eo5(pr(t,t0,t0+0.55)),'up');part(480,650,eo5(pr(t,t0+0.25,t0+0.7)),'rise');part(690,1188,eio(pr(t,t0+0.45,t0+1.1)),'write');
  ctx.globalCompositeOperation='source-atop';const gy=ctx.createLinearGradient(0,top,0,top+440*S);gy.addColorStop(0,'#F6E2B0');gy.addColorStop(1,'#C79A55');ctx.fillStyle=gy;ctx.fillRect(dx,top,width,440*S);
  const sp=pr(t,shineT,shineT+0.8);if(sp>0&&sp<1){const sx=lerp(dx-300,dx+width+300,eio(sp));ctx.save();ctx.transform(1,0,-0.3,1,0,0);const g=ctx.createLinearGradient(sx-140,0,sx+140,0);g.addColorStop(0,'rgba(255,240,205,0)');g.addColorStop(.5,'rgba(255,245,215,0.95)');g.addColorStop(1,'rgba(255,240,205,0)');ctx.fillStyle=g;ctx.fillRect(sx-500,0,1000,H);ctx.restore()}
  ctx.globalCompositeOperation='source-over';ctxRestore(o);
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=40;ctx.shadowOffsetY=10;ctx.drawImage(TMP,0,0);ctx.restore()}
function imgShine(img,x,y,w,h,k,a=1){const c=SHC;c.width=Math.ceil(w);c.height=Math.ceil(h);const g=c.getContext('2d');g.drawImage(img,0,0,w,h);if(k>0&&k<1){g.globalCompositeOperation='source-atop';const sx=lerp(-w*.3,w*1.3,eio(k));g.transform(1,0,-0.3,1,0,0);const gr=g.createLinearGradient(sx-w*.1,0,sx+w*.1,0);gr.addColorStop(0,'rgba(255,240,205,0)');gr.addColorStop(.5,'rgba(255,246,220,0.9)');gr.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=gr;g.fillRect(-w,0,w*3,h)}
  ctx.save();ctx.globalAlpha=a;ctx.drawImage(c,x,y);ctx.restore()}
// official ROG Bolivia logo (textured circle) with glow halo + light sweep
function rogLogo(cx,y,w,t,t0,shineT){const L=IM.rog;if(!L)return;const k=eo5(pr(t,t0,t0+0.6));if(k<=0)return;const h=w*L.height/L.width;
  const ccx=cx-w/2+w*(150/1270),ccy=y+h*(151/300);leak(ccx,ccy,w*0.28,0.35*k,'246,214,140');
  ctx.save();ctx.globalAlpha=k;ctx.translate(0,(1-k)*36);ctx.shadowColor='rgba(230,190,110,0.35)';ctx.shadowBlur=30;imgShine(L,cx-w/2,y,w,h,pr(t,shineT,shineT+0.9));ctx.restore()}
// CTA pill button with tap
function ctaButton(label,cy,t,t0,o={}){const cp=eback(pr(t,t0,t0+0.5));if(cp<=0)return;const size=o.size||44;const pw=Math.max(560,tw(label,size,700,-0.01)+230),ph=128,x=W/2-pw/2,y=cy-ph/2;
  const tap=o.tap?pr(t,o.tap,o.tap+0.35):0;const press=tap>0&&tap<1?Math.sin(tap*Math.PI)*0.06:0;
  ctx.save();ctx.translate(W/2,cy);const pulse=1+0.022*Math.sin((t-t0)*6)*(t>t0+0.6?1:0);const s=cl(cp,0,1.15)*pulse*(1-press);ctx.scale(s,s);ctx.translate(-W/2,-cy);
  ctx.shadowColor='rgba(217,178,106,0.6)';ctx.shadowBlur=60;const g=ctx.createLinearGradient(0,y,0,y+ph);g.addColorStop(0,'#F2D69A');g.addColorStop(1,'#C9984C');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,pw,ph,ph/2);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(255,250,235,0.7)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+2,y+2,pw-4,ph-4,ph/2);ctx.stroke();
  txt(label,x+70,cy+size*0.36,size,'#16110a',700,'left',-0.01);
  ctx.fillStyle='#16110a';ctx.beginPath();ctx.arc(x+pw-66,cy,42,0,7);ctx.fill();ctx.strokeStyle=GOLDL;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+pw-84,cy);ctx.lineTo(x+pw-50,cy);ctx.moveTo(x+pw-64,cy-15);ctx.lineTo(x+pw-50,cy);ctx.lineTo(x+pw-64,cy+15);ctx.stroke();ctx.restore();
  if(o.tap){const fx=x+pw-66,fy=cy;const a=pr(t,o.tap-0.6,o.tap);if(a>0&&t<o.tap+0.9){const px=lerp(fx+160,fx+16,eio(a)),py=lerp(fy+260,fy+26,eio(a));
      if(tap>0){const r=tap*170;ctx.strokeStyle=`rgba(255,240,205,${0.8*(1-tap)})`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(fx,fy,r,0,7);ctx.stroke()}
      ctx.save();ctx.globalAlpha=cl(a*3)*(1-pr(t,o.tap+0.5,o.tap+0.9));ctx.translate(px,py);ctx.scale(1-press*2,1-press*2);shadowOn(20,.5,8);ctx.fillStyle='rgba(255,255,255,0.92)';ctx.beginPath();ctx.arc(0,0,30,0,7);ctx.fill();shadowOff();ctx.strokeStyle='rgba(0,0,0,0.25)';ctx.lineWidth=3;ctx.stroke();ctx.restore()}}}
// ---- frame assembly ----
const S=[];function scene(a,b,fn){S.push([a,b,fn])}
let TR=[]; // transitions: [time, type] type: 'whipU','whipL','zoom','blur','flash'
const A=document.createElement('canvas');A.width=W;A.height=H;const B=document.createElement('canvas');B.width=W;B.height=H;
function sceneAt(t){for(const s of S)if(t>=s[0]&&t<s[1])return s;return S[S.length-1]}
function drawScene(s,t,c){const o=ctxSwap(c);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);s[2](t);ctxRestore(o)}
const GR=document.createElement('canvas');GR.width=GR.height=256;{const g=GR.getContext('2d'),d=g.createImageData(256,256);const R=rng(7);for(let i=0;i<d.data.length;i+=4){const q=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=q;d.data[i+3]=255}g.putImageData(d,0,0)}
let LEGAL=[0,0];
function render(t){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.globalCompositeOperation='source-over';
  const s=sceneAt(t);let tr=null;for(const w of TR){if(Math.abs(t-w[0])<(w[2]||0.18)){tr=w;break}}
  if(!tr){drawScene(s,t,A);ctx.drawImage(A,0,0)}
  else{const [wt,type,hw=0.18]=tr;const k=(t-wt+hw)/(2*hw);const prev=sceneAt(wt-0.001),next=sceneAt(wt+0.001);drawScene(prev,Math.min(t,wt-0.001),A);drawScene(next,Math.max(t,wt),B);const e=eio(k);
    if(type==='whipU'||type==='whipL'){const off=e*(type==='whipU'?H:W);const blur=Math.sin(k*Math.PI)*36;ctx.save();ctx.filter=`blur(${blur}px)`;if(type==='whipU'){ctx.drawImage(A,0,-off);ctx.drawImage(B,0,H-off)}else{ctx.drawImage(A,-off,0);ctx.drawImage(B,W-off,0)}ctx.restore();flash(0.22*Math.sin(k*Math.PI))}
    else if(type==='zoom'){ctx.save();const sa=1+e*0.6,sb=1.6-0.6*e;const bl=Math.sin(k*Math.PI)*30;ctx.filter=`blur(${bl}px)`;ctx.globalAlpha=1;ctx.translate(W/2,H/2);ctx.scale(sa,sa);ctx.drawImage(A,-W/2,-H/2);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=e;ctx.translate(W/2,H/2);ctx.scale(sb,sb);ctx.drawImage(B,-W/2,-H/2);ctx.restore();flash(0.3*Math.sin(k*Math.PI))}
    else{ctx.save();const bl=Math.sin(k*Math.PI)*24;ctx.filter=`blur(${bl}px)`;ctx.drawImage(A,0,0);ctx.globalAlpha=e;ctx.drawImage(B,0,0);ctx.restore();if(type==='flash')flash(0.55*Math.sin(k*Math.PI))}}
  const vg=ctx.createRadialGradient(W/2,H/2,H*0.32,W/2,H/2,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.5)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=0.06;ctx.globalCompositeOperation='overlay';const o=Math.floor((t*997)%256);for(let y=-o;y<H;y+=256)for(let x=-((o*3)%256);x<W;x+=256)ctx.drawImage(GR,x,y);ctx.restore();
  if(t>LEGAL[0]&&t<LEGAL[1]){ctx.save();ctx.globalAlpha=0.5;txt('Imágenes ilustrativas',W-40,H-44,22,'#fff',500,'right',0.02);ctx.restore()}
  const fi=pr(t,0,0.15);if(fi<1){ctx.fillStyle=`rgba(0,0,0,${1-fi})`;ctx.fillRect(0,0,W,H)}
  const fo=pr(t,DUR-0.45,DUR);if(fo>0){ctx.fillStyle=`rgba(0,0,0,${fo})`;ctx.fillRect(0,0,W,H)}}
window.render=render;
async function boot(list,warm){for(const w of [300,400,500,600,700,800])await document.fonts.load(`${w} 40px ${SANS}`);await document.fonts.load(`500 40px ${SERIF}`);await document.fonts.load(`italic 500 40px ${SERIF}`);
  await Promise.all(list.map(n=>load(n,'assets/'+n+'.jpg')).concat([load('wg','assets/westgate-clean.png'),load('rog','assets/rog-textura.png')]));
  list.forEach(n=>IM[n]&&grade(n,warm));render(0);return true}
