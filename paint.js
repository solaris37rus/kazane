'use strict';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),cream='#fff5dd',gold='#ffd77d',ink='#10172a',mint='#87ffe9',red='#ff5440';
const images={};
const ready=Promise.all(['hero','yokai','sky','world'].map(k=>new Promise((resolve,reject)=>{
 let i=images[k]=new Image;i.onload=resolve;i.onerror=reject;i.src='art/'+k+'.png';
})));
let tm=0;
const rect=(x,y,w,h,c,r=0)=>{ctx.fillStyle=c;if(!r){ctx.fillRect(x,y,w,h);return}ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()};
const disc=(x,y,r,c,sy=1)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,r*sy,0,0,2*PI);ctx.fill()};
function line(v,c,w=2,fill=false){
 ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);
 if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
}
const poly=(c,...a)=>line(a,c,0,true);
function text(s,x,y,size=17,c=cream,align='center',serif=false,bold=true){
 ctx.fillStyle=c;ctx.font=(bold?'bold ':'')+size+'px '+(serif?'Georgia,serif':'"Segoe UI", Arial, sans-serif');ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)
}
function grad(x,y,u,v,a,b){let g=ctx.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)
}
function bg(n,cam=0){
 let k=[2,1,3,0,1,2,3,0][n],im=n>=3&&n<7?images.sky:images.world;
 let w=im.width/2,h=im.height/2;
 let extra=n>5?0:80;
 ctx.drawImage(im,(k%2)*w+3,Math.floor(k/2)*h+3,w-6,h-6,-extra*(1-cos(cam*.00084)),-extra*.5625,960+extra*2,540+extra*1.125)
}
function weather(n,t,x){
 for(let i=0;i<48;i++){
  let a=((i*837+(n===3?99:34)*t-x*.13)%1070+1070)%1070-50,b=(i*1277+t*(24+i%21)*(n===4||n===5?-1:1)+24*sin(i+t)+560000)%570-20;
  let c=[red,'#b8f879','#ffffff','#fff8d5','#ffbd49','#ef97ff','#ffdbd3','#ff7036'][n];
  ctx.globalAlpha=.46+(i%6)*.09;
  if(n===2||n===4||n===5)disc(a,b,1+i%3*.6,c);
  else {ctx.save();ctx.translate(a,b);ctx.rotate(i+t*2);poly(c,-6,0,2,-2,6,0,1,2);ctx.restore()}
 }ctx.globalAlpha=1
}
function lamp(x,y,on){
 line([x-9,y,x-9,y-96,x+13,y-96],ink,6);
 line([x+6,y-96,x+6,y-79],gold,1.5);
 if(on)glow(x+6,y-66,62,'#ffb22ad4');
 rect(x-5,y-84,22,32,ink,8);rect(x-4,y-81,20,26,on?'#ff8b23':'#615869',7);
 rect(x+1,y-80,10,24,on?'#fff5b0':'#92879b',5);line([x+6,y-54,x+6,y-43],red,3);
}
function gate(x,y,open){
 if(open){glow(x,y-66,112,'#ffe392ee');rect(x-47,y-140,94,140,grad(x,y-140,x,y,'#fff5c633','#fff6cafe'))}
 for(let d of [-1,1]){
  let a=x+d*53;rect(a-7,y-149,14,149,'#66223a');rect(a-5,y-149,8,140,'#e2442f');rect(a-10,y-35,20,35,ink);
  rect(a-9,y-38,18,4,gold);
 }
 rect(x-79,y-124,158,9,'#a3312f');rect(x-81,y-149,162,12,'#ef4f31');
 poly(ink,x-95,y-165,x-62,y-158,x+62,y-158,x+95,y-165,x+85,y-148,x-85,y-148);
 rect(x-12,y-145,24,35,gold);rect(x-10,y-143,20,31,ink);text('✦',x,y-127,19,gold)
}
function tileDraw(t,ch){
 if(t.fall>.47)return;
 let x=t.x+(t.fall?sin(tm*70)*3:0),y=t.y,w=t.w,m=x+w/2;
 let lip=['#ffbe74','#b1ee8f','#bbfaff','#ffdf94','#ff9546','#eeaeff'][ch],base=['#342438','#103439','#192446','#242c46','#3a182c','#261935'][ch];
 let floating=t.k==='high'||t.k==='v'||t.k==='m'||t.k==='c'||t.k==='a';
 let h=floating?28:540-y+15;
 rect(x,y,w,h,grad(x,y,x,y+115,base,'#090d20'));
 if(!floating){
   let variant=(t.a%7+ch)%4;
   if(ch===1||ch===4){
    for(let i=4;i<w-6;i+=26){
     let a=x+i,b=y+38+12*sin(i);
     rect(a,y+20,19,h,ch===1?'#234b47':'#502333');rect(a+3,y+20,3,h,'#ffe7ac29');
     for(let q=b;q<550;q+=76)rect(a-1,q,21,5,'#101623');
    }
    for(let i=2;i<w-15;i+=15){let a=x+i,b=y+28+11*sin(i);poly(ch===1?'#47835f':'#a93730',a-8,y+18,a+5,b+8,a+16,y+17);poly(ch===1?'#72ad68':'#ff793b',a-6,y+18,a,b,a+5,y+18)}
   }else if(ch===2||variant===3){
    for(let j=0;j<h/25;j++)for(let i=0;i<w;i+=47){
     let a=x+i,q=y+24+j*25;
     rect(a,q,Math.min(w-i,45),23,['#27304a','#161e34','#23253e','#363453'][(i+j+t.a)%4],4);
     rect(a+2,q,Math.min(w-i,41),2,'#8599cd69');
    }
    if(ch===2)for(let i=3;i<w-7;i+=14){
      let a=x+i;poly('#91d7ff',a,y+14,a+5,y+35+20*sin(i),a+11,y+17);poly('#e3faff',a,y+15,a+5,y+32+20*sin(i),a+6,y+17)
    }
   }else for(let i=10;i<w-15;i+=44){
    rect(x+i,y+14,9,h,'#101327');rect(x+i,y+28,2,h,'#684052');
    if((i-10)%88===0&&variant!==1){
     rect(x+i+15,y+51,20,35,'#0e1122');
     for(let q=0;q<2;q++)for(let j=0;j<3;j++)rect(x+i+18+q*8,y+54+j*10,6,8,(i+t.a)%3===0?'#523245':'#ffb05b')
    }
   }
   if(variant===1&&ch!==1&&ch!==2&&ch!==4)for(let j=0;j<w-60;j+=88){
    let a=x+j+53;line([a-42,y+23,a,y+40,a+44,y+23],'#c99764',1.8);
    rect(a-3,y+38,6,40,gold);glow(a,y+55,43,'#ff912478');rect(a-10,y+42,20,27,'#de3520',8);rect(a-5,y+42,10,27,'#ff9742',4);line([a-11,y+45,a+11,y+45],ink,3);line([a-11,y+66,a+11,y+66],ink,3);
   }
   for(let j=0;j<w-15;j+=29){
    poly(base,x+j,y+8,x+j+12,y-8-7*sin(x+j),x+j+9,y,x+j+23,y-5,x+j+19,y+6)
   }
 }else{
   poly(base,x+5,y+24,x+26,y+43,x+42,y+23);poly(base,x+w-5,y+24,x+w-29,y+43,x+w-42,y+23);
 }
 rect(x-4,y+11,w+8,11,'#181429');rect(x-5,y+19,w+10,2,'#ac6543');
 for(let i=0;i<w;i+=20){
   let a=x+i;rect(a,y+3,Math.min(w-i,18),13,t.k==='c'?'#488dc6':'#455063',4);
   rect(a,y+5,Math.min(w-i,18),6,t.k==='c'?mint:'#273148',3);
 }
 rect(x-5,y-1,w+10,5,t.k==='high'?gold:lip,2);rect(x,y,w,1.5,cream);
 if(t.k==='v'||t.k==='m')text(t.k==='v'?'↕':'↔',m,y+13,20,mint);
 if(t.k==='c')for(let i=0;i<4;i++){let a=x+18+29*i;poly('#96edff',a,y+19,a+6,y+38+8*sin(i),a+13,y+19);line([a,y,a+6,y+9,a-1,y+15,a+6,y+23],ink,2)}
 if(t.k==='s')for(let a=m-42;a<m+40;a+=17){poly('#981633',a,y,a+8,y-28,a+18,y);poly('#fff1cd',a+3,y-3,a+8,y-26,a+9,y-5)}
 if(t.k==='j'){
  for(let i=-3;i<=3;i++)line([m,y,m+11*i,y-32+abs(i)*6],gold,7);
  for(let i=0;i<3;i++){let q=y-44-(tm*70+i*21)%63;line([m-10,q,m,q-7,m+10,q],cream,3)}
 }
 if(t.k==='b'){
  rect(m-44,y-3,88,7,red);
  if(t.hot>1.92){glow(m,y-55,95,'#ff3405f0');for(let i=-3;i<=3;i++){let a=m+i*12;poly('#ff6416',a-12,y,a+5,y-110+sin(tm*15+i)*23,a+12,y);poly('#fff796',a-8,y,a,y-75+sin(tm*18+i)*20,a+7,y)}}
  else if(t.hot>1.13){rect(m-42,y-116,84,116,'#ff251852');text('!',m,y-53,32,cream)}
 }
}
function feather(x,y,c){
 ctx.save();ctx.translate(x,y);ctx.rotate(.55);
 poly(c,0,-18,7,-10,7,0,3,4,7,3,3,10,0,13,-5,9,-7,4,-3,5,-7,-1,-5,-11);
 line([0,-10,0,18],cream,1.5);ctx.restore()
}
function itemDraw(o){
 let x=o.x,y=o.y+sin(tm*3+o.x)*3;
 if(o.k==='coin'){
  let s=7+2*sin(tm*5+x*.03);
  disc(x,y,s+1,'#833914',1.18);disc(x,y-1,s,gold,1.18);disc(x,y-1,s-2,'#ee9219',1.23);rect(x-2,y-5,4,7,cream,1)
 }else if(o.k==='feather'){glow(x,y,48,'#ffbe43ef');feather(x,y,'#ffae14');text('✦',x+14,y-12,16,cream)}
 else if(o.k==='heal'){disc(x,y,15,ink);text('♥',x,y,21,red)}
 else if(o.k==='air'){glow(x,y,33,'#00ffccdd');poly(mint,x,y-18,x+12,y,x,y+18,x-12,y);poly('#008fa8',x,y-9,x+5,y,x,y+9,x-5,y)}
 else if(o.k==='cage'){
   rect(x-34,y-35,68,67,'#09162ae0',8);
   poly(cream,x-20,y-16,x-5,y-9,x+7,y-9,x+21,y-16,x+14,y+7,x,y+16,x-14,y+7);
   for(let a of [-9,9])disc(x+a,y,3,'#bc3c23');
   for(let a=-32;a<=33;a+=16)rect(x+a-1,y-34,3,66,mint);
   for(let a of [-34,29])rect(x-38,y+a,76,5,mint);
   text('УДАР',x,y-56,15,ink);text('УДАР',x,y-58,15,mint)
 }
}
function enemy(i,x,y,s,dir,flash){
 ctx.save();ctx.translate(x,y);ctx.scale(-dir,1);if(flash>0){ctx.globalAlpha=.63;glow(0,0,s*.65,'#ffffffaa')}
 let im=images.yokai,w=im.width/3,h=im.height/3;
 ctx.drawImage(im,i%3*w+5,Math.floor(i/3)*h+5,w-10,h-10,-s/2,-s/2,s,s);ctx.restore()
}
const frames=[[25,5,303,300,173],[398,6,273,334,535],[764,9,260,331,899],[1130,5,282,296,1275],[22,368,243,340,175],[385,356,260,314,525],[745,356,277,328,899],[1101,416,330,290,1292],[10,731,279,339,180],[350,748,380,317,515],[743,762,350,306,898],[1111,749,289,316,1265]];
function hero(p){
 let x=p.x,y=p.y,run=abs(p.vx)>30;
 let i=p.dash?7:p.atk?(p.atk>.17?8:p.atk>.065?9:10):p.inv>1.05?11:!p.land?(p.vy<0?5:6):run?Math.floor(p.step/23)%4:4;
 let [u,v,w,h,mid]=frames[i],z=.224;
 if(p.land)disc(x,y-1,24,'#0a0c2380',.18);
 ctx.save();ctx.translate(x,y);ctx.scale(p.dir,1-p.squash*.9+(i===4?.015*sin(tm*4):0));
 if(p.inv>0&&sin(tm*34)<0)ctx.globalAlpha=.84;
 if(p.dash){for(let j=3;j>0;j--){ctx.globalAlpha=.17;ctx.drawImage(images.hero,u,v,w,h,(u-mid)*z-j*26,-h*z,w*z,h*z)}ctx.globalAlpha=1}
 ctx.drawImage(images.hero,u,v,w,h,(u-mid)*z,-h*z,w*z,h*z);
 if(p.atk>.014&&p.atk<.196){
  ctx.save();ctx.translate(6,-35);ctx.scale(1,p.combo===2?-.78:.78);
  ctx.rotate(.4-p.atk*5);ctx.beginPath();ctx.arc(0,0,94,-.92,1.12);ctx.arc(-9,0,95,1.05,-.85,true);ctx.fillStyle=cream;ctx.fill();
  ctx.beginPath();ctx.arc(0,0,99,-.75,1.22);ctx.lineWidth=3;ctx.strokeStyle=mint;ctx.stroke();ctx.restore()
 }
 ctx.restore()
}

function scene(g){
 let p=g.p,x=g.cam,b=g.boss,n=g.ch;
 bg(n,x);rect(0,0,960,540,'#14193224');
 // The nearest silhouettes scroll independently of the sky.
 ctx.save();ctx.translate(-x*.36,0);
 for(let a=Math.floor(x*.36/390)*390-390;a<x*.36+1180;a+=390){
   let y=392+85*sin(a);
   ctx.globalAlpha=.52;
   if(n===1||n===4){
    for(let j=0;j<3;j++){
     let u=a+j*30;
     line([u,540,u+60,y-365],'#102634',14);
     for(let i=0;i<8;i++){let q=y-i*55,r=u+(540-q)*.105;line([r-8,q,r+9,q],'#54634e',4);poly('#102634',r,q,r+34,q-33,r+76,q-38,r+37,q-17)}
    }
   }else{
    rect(a,y,162,210,'#191a35');for(let i=0;i<3;i++){let q=y-i*35;poly('#191a35',a-34+i*18,q,a+81,q-52,a+196-i*18,q,a+162,q+9,a,q+9)}
    rect(a+79,y-169,4,66,'#191a35')
   }
 }
 ctx.restore();ctx.save();
 let shock=save.shake?shake*shake:0;
 ctx.translate(-x+shock*7*sin(tm*92),shock*5*cos(tm*117));
 for(let t of g.tiles)if(t.x+t.w>x-40&&t.x<x+1000)tileDraw(t,n);
 for(let [i,u] of g.stops.entries())if(u>x-60&&u<x+1020)lamp(u-47,400,i<=g.cp);
 if(g.end<x+1080)gate(g.end,400,!b?.hp);
 for(let o of g.items)if(!o.got&&!(o.used>0)&&o.x>x-50&&o.x<x+1010)itemDraw(o);
 for(let e of g.mobs)if(e.hp>0&&e.x>x-80&&e.x<x+1040){
   enemy({e:0,f:1,t:2}[e.k],e.x,e.y+sin(tm*5+e.phase)*2,e.k==='e'?62:68,p.x>e.x?1:-1,e.flash)
 }
 if(b?.hp&&b.x<x+1100){
  if(b.t<b.warn){
   if(b.turn>1&&g.ch>0){disc(b.x,b.y,87,'#76daf34d');ctx.strokeStyle=mint;ctx.lineWidth=2;ctx.stroke()}
   if(b.action==='r')for(let i=-3;i<=3;i++)rect(b.target+i*134-17,0,34,400,'#ff33486b');
   else if(b.action==='d'||b.action==='j')rect(g.arena,b.action==='j'?95:290,870,97,'#ff38414a');
   else for(let i=0;i<(b.action==='l'?2:b.hp<=b.max/2?5:3);i++)rect(g.arena,362-i*(b.action==='l'?125:54),870,20,'#ff455669');
   disc(b.x,b.y-98,16,red);text('!',b.x,b.y-98,20)
  }
  disc(b.x,400,65,'#08132f88',.14);enemy(3+n,b.x,b.y+sin(tm*5)*3,156,p.x>b.x?1:-1,b.flash)
 }
 for(let o of g.shots){let c=o.back?mint:red;glow(o.x,o.y,35,c+'de');disc(o.x,o.y,o.r,c);disc(o.x,o.y,o.r*.57,cream)}
 if(g.retrace){
   for(let j=0;j<g.trail.length;j+=5){
    let a=g.trail[j];disc(a.x,a.y-26,3,mint)
   }
   glow(p.x,p.y-40,125,'#70fff3bc')
 }
 if(!g.death)hero(p);
 for(let q of fx){
   ctx.globalAlpha=clamp(q.life*4,0,1);rect(q.x,q.y,q.w,q.w*.58,q.c)
 }ctx.globalAlpha=1;
 ctx.restore();
 if(g.mode==='N'){
  let z=ctx.createRadialGradient(p.x-x,p.y-35,123,p.x-x,p.y-35,420);
  z.addColorStop(0,'#0009250a');z.addColorStop(1,'#040a20e0');rect(0,0,960,540,z);
  for(let o of g.items)if(!o.got&&o.x>x&&o.x<x+960)disc(o.x-x,o.y,3,gold)
 }
 if(g.mode==='R'){
   let edge=g.fog-x;
   if(edge>-160){rect(0,0,edge+158,540,grad(edge,0,edge+155,0,'#451548','#f9266e00'));for(let i=0;i<12;i++)disc(edge-17+sin(tm*4+i)*12,i*48,43,'#671535a6')}
 }
 weather(n,tm,x);
 for(let [u,y,s] of g.hints)if(u-x>-180&&u-x<1080){
   let w=s.length*9+34;rect(u-x-w/2,y-18,w,35,'#0e1229de',8);text(s,u-x,y-1,16,cream)
 }
}
function hud(g){
 const p=g.p,b=g.boss;
 rect(0,0,960,108,grad(0,0,0,108,'#070e26e6','#070e2600'));
 let w=g.maxHp*23;
 for(let i=0;i<g.maxHp;i++)text('♥',31+i*23,28,25,p.hp>i?'#ff604c':'#64617a');
 rect(20,50,w,5,'#18203c',3);rect(20,50,p.can?clamp(1-p.dcd/.49,0,1)*w:0,5,mint,3);
 disc(w+49,33,10,gold);disc(w+49,33,7,'#ef891e');rect(w+47,29,4,8,cream);
 text(g.coins,w+67,33,17,cream,'left');
 let a=w+132;disc(a,32,17,'#112334');ctx.beginPath();ctx.arc(a,32,15,-PI/2,-PI/2+PI*2*g.ink/12);ctx.lineWidth=3;ctx.strokeStyle=mint;ctx.stroke();text('↶',a,32,20,g.ink===12?mint:cream);
 let count=g.save.seals[g.id]||0;
 for(let i=0;i<3;i++)feather(705+i*26,35,(count&(1<<i))?gold:'#625f76');
 text((g.ch+1)+' · '+(g.id%4+1)+'    '+g.name,480,24,17,cream);
 rect(350,45,260,5,'#090d24',3);rect(350,45,260*clamp(p.x/g.end,0,1),5,gold,3);
 for(let a of g.stops)disc(350+260*a/g.end,47,4,a<=p.x?cream:'#837b94');
 if(g.mode==='F')text('Лисы  '+g.rescue+'/3',480,67,15,mint);
 if(g.mode==='R')text('Туман   '+Math.max(0,Math.round((p.x-g.fog)/10))+' м',480,69,15,p.x-g.fog<285?'#ff8b79':cream);
 if(b?.active&&b.hp){rect(305,68,350,48,'#09122bd9',9);text(chapters[g.ch][1],480,83,17,gold);rect(317,99,326,7,'#4e3548');rect(317,99,326*b.hp/b.max,7,red)}
 if(noteFor>0){let l=Math.max(248,note.length*9+34);rect(480-l/2,125,l,37,'#0d162bec',9);text(note,480,143,16,gold)}
 if(g.retrace){rect(0,0,960,540,'#2bf6ed35');text('↶   ОТМОТКА',480,407,24,cream)}
 if(g.death)rect(0,0,960,540,'#2007288a');
}

