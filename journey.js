const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),abs=Math.abs,sin=Math.sin,cos=Math.cos,PI=Math.PI;
const off=()=>{};
function layout(id){
 const [name,route,mode]=routes[id],ch=id>>2,tiles=[],mobs=[],items=[],stops=[],hints=[];
 let x=0,seg=0,idx=0;
 function tile(gap,w,y,k='',side=false){
   let a=x+gap,mid=a+w*.5;
   let t={x:a,y,w,a,h:y,k,phase:idx*3.71+id,fall:0,dx:0};
   tiles.push(t);
   if(!side)x=a+w;
   if('eft'.includes(k)&&k)mobs.push({home:mid,x:mid,y:y-23,k,hp:k=='t'?2:1,cd:0.9,phase:idx,flash:0,span:w*.36});
   if(k==='a')items.push({x:mid,y:y-54,k:'air',used:0});
   if(gap>60&&!side&&k!=='dock'){
    const last=tiles[tiles.length-2];
    let h=Math.max(84,Math.min(y,last.h)-56);
    for(let i=1;i<=3;i++)items.push({x:a-gap*(1-i/4),y:h-(i===2?18:0),k:'coin'});
   }
   idx++;
   return t;
 }
 function dock(start=false){
  let t=tile(start?0:95,start?545:340,400,'dock');
  stops.push(t.a+130);
 }
 dock(true);
 let parts=route.split(' '),n=0;
 for(let line of parts){
  if(seg)dock();
  for(let l=0;l<line.length;l++){
   let c=line[l],data=terrain[c].split(',').map(p=>p.split(' '));
   let special=n===Math.floor((seg+.48)*route.replaceAll(' ','').length/parts.length);
   if(mode==='B'&&parts.length===2)special=[1,4,6].includes(n)||id===23&&[1,5,9].includes(n);
   if(id==23)special=[1,5,9].includes(n);
   if(n===0&&id===0)hints.push([300,281,'Дважды нажми прыжок']);
   if(id===0&&n===2)hints.push([x+210,113,'Клинок или прыжок сверху']);
   if(id===0&&n===3)hints.push([x-131,158,'Фонарь запоминает путь']);
   let rise=((id*11+seg*3+n)%5-2)*9;
   let anchors=[];
   for(let [g,w,y,k] of data){
    let h=clamp(+y+rise,150,427);
    if(id===0)h=+y;
    if(+g>=320)hints.push([x-70,Math.max(108,h-168),'В воздухе → рывок']);
    let t=tile(+g,+w,h,k||'');
    anchors.push(t);
   }
   if(special){
    let t=anchors.reduce((best,p)=>p.h>best.h?p:best);
    let at=t.x+t.w/2;
    let high=clamp(t.h-202,131,213);
    tile(at-x-68,136,high,'high',true);
    items.push({x:at,y:high-33,k:'feather',bit:1<<items.filter(a=>a.k==='feather').length});
   }else if((n+ch)%3===1){
    // Hollow upper track with an optional heal
    for(let t of anchors.slice(1,4)){
     if(t.h<285)continue;
     tile(t.x-x,132,t.h-152,'high',true);
     items.push({x:t.x+66,y:t.h-186,k:'heal'});
    }
   }
   if(mode==='F'&&l===line.length-1){
     let t=tile(92,285,351,'rescue');
     items.push({x:t.x+154,y:318,k:'cage'});
   }
   n++;
  }
  seg++;
 }
 dock();
 let arena=x-290;
 tile(0,mode==='B'?780:240,400,'end');
 let boss=mode==='B'?{x:arena+685,y:330,hp:12+ch*3,max:12+ch*3,active:false,t:0,turn:0,flash:0}:null;
 return {name,mode,id,ch,tiles,mobs,items,stops,hints,arena,boss,end:x-105};
}
class Run{
 constructor(id,save,resume,effect=off){
  Object.assign(this,layout(id));
  this.save=save;this.effect=effect;this.t=0;this.clock=resume?.time||0;this.dead=resume?.dead||0;
  this.cp=clamp(resume?.cp||0,0,this.stops.length-1);
  this.ink=resume?.ink||0;this.rewinds=resume?.rewinds||0;this.coins=resume?.coins||0;this.kills=resume?.kills||0;this.rescue=this.mode==='F'?this.cp:0;
  this.shots=[];this.cam=0;this.freeze=0;this.done=false;this.attempt=0;
  for(let it of this.items){
   if(it.k==='feather')it.got=!!(save.seals[id]&it.bit);
   else if(it.x<this.stops[this.cp])it.got=true;
  }
  this.spawn();
 }
 get maxHp(){return 4+Number(this.save.total>=6)+Number(this.save.total>=24)+(this.save.help?2:0)}
 spawn(){
  let x=this.stops[this.cp];
  this.p={x,y:400,vx:0,vy:0,dir:1,hp:this.maxHp,inv:.6,air:1,land:this.tiles.find(t=>t.x<=x&&t.x+t.w>=x&&t.y===400),grace:.1,dash:0,dcd:0,can:true,atk:0,acd:0,buf:0,combo:0,step:0,squash:0};
  this.anchor=null;this.retrace=null;this.trail=[];this.cam=clamp(x-295,0,this.end-855);this.fog=x-690;this.started=false;
  this.shots=[];this.death=0;
  if(this.boss&&this.boss.hp>0)Object.assign(this.boss,{active:false,x:this.arena+685,y:330,t:0,turn:0,hp:this.boss.max,warn:0,action:null});
  for(let t of this.tiles)t.fall=0;
 }
 hit(fall=false,dir=-1){
  const p=this.p;
  if((!fall&&(p.inv>0||p.dash>0))||this.death)return;
  p.hp-=fall?10:1;p.inv=this.save.help?2.3:1.28;p.vx=dir*212;p.vy=-285;p.land=null;
  this.effect('hurt',p);this.freeze=.052;
  if(p.hp<=0){this.dead++;this.death=.48;this.effect('lost',p)}
 }
 snapshot(){return {ink:this.ink,rewinds:this.rewinds,id:this.id,time:this.clock,cp:this.cp,dead:this.dead,coins:this.coins,kills:this.kills}}
 shoot(x,y,vx,vy,r=10){this.shots.push({x,y,vx,vy,r,age:0})}
 hurtBoss(d){
  let b=this.boss;if(!b||b.hp<=0||b.flash>0)return;
  if(d<3&&b.turn>1&&b.t<b.warn&&this.ch>=1){this.effect('guard',b);return}
  b.hp=Math.max(0,b.hp-d);b.flash=.17;this.freeze=.044;this.effect('strike',b);
  if(!b.hp){this.shots=[];this.effect('victory',b);this.p.inv=2}
 }
 bossStep(dt){
  const b=this.boss,p=this.p,L=this.arena;
  if(!b||!b.hp||p.x<L+30&&!b.active)return;
  if(!b.active){b.active=true;this.effect('boss',b)}
  const rage=b.hp<=b.max/2;
  b.t+=dt;b.flash-=dt;
  const patterns=['lf','dfj','rfr','jdrf','dldj','rjdfl'];
  if(!b.action){
   let seq=patterns[this.ch];
   b.action=seq[b.turn++%seq.length];b.t=0;b.from=b.x;b.side=b.x>L+425?-1:1;
   b.target=clamp(p.x,L+105,L+765);b.to=L+(b.side===1?741:114);b.warn=rage?.57:.84;
  }
  let t=b.t-b.warn,A=b.action,s=b.side;
  if(t>0&&t<=dt){
   if(A==='l'||A==='f'){
    for(let i=0;i<(A==='l'?2:rage?5:3);i++)this.shoot(b.x,372-i*(A==='l'?125:54),s*(250+i*21+this.ch*12),0,13)
   }
   if(A==='r')for(let i=-3;i<=3;i++)this.shoot(b.target+i*134,-16-abs(i)*55,0,320,14);
   if(this.ch===1&&A==='f')this.shoot(b.x,270,s*315,81,18);
   if(this.ch===2&&A==='r')this.shoot(b.x,378,s*222,0,15);
   if(this.ch===3&&A==='j')for(let i=-1;i<=1;i++)this.shoot(b.target+i*120,32,0,248);
   if(this.ch===4&&A==='d')this.shoot(b.x,358,s*270,0,19);
   if(this.ch===5&&rage&&A!=='r')this.shoot(b.target,-23,0,293,20);
   this.effect('blast',b)
  }
  if(A==='d'||A==='j'){
   let u=clamp(t/(rage?.6:.83),0,1);
   b.x=b.from+(b.to-b.from)*(.5-.5*cos(PI*u));b.y=330-(A==='j'?216:0)*sin(PI*u);
   if(A==='j'&&t>(rage?.6:.83)&&t<=(rage?.6:.83)+dt)this.shoot(b.x,380,-s*322,0,14);
  }
  if(t>(rage?1.17:1.46))b.action=null;
  if(abs(p.x-b.x)<52&&abs(p.y-30-b.y)<63)this.hit(false,Math.sign(p.x-b.x)||1)
 }
 tick(dt,input){
  if(this.done)return;
  let p=this.p;
  if(input.jump)p.buf=.145;
  if(input.dash)this.queued=true;
  if(this.freeze>0){this.freeze-=dt;return}
  this.t+=dt;this.clock+=dt;
  if(this.retrace){
   let r=this.retrace;
   r.t+=dt;
   let a=this.trail[Math.max(0,Math.floor((1-r.t/.58)*(this.trail.length-1)))];
   p.x=a.x;p.y=a.y;this.cam=a.cam;
   if(r.t>=.58){
    let t=this.anchor.t;
    p.x=t.x+this.anchor.dx;p.y=t.y;p.vx=p.vy=p.atk=p.dash=p.buf=0;
    p.land=t;p.inv=1.5;p.air=1;p.can=true;p.dcd=0;
    this.fog=Math.min(p.x-450,this.fog);this.retrace=null;this.queued=false;this.trail=[];
    this.effect('returned',p)
   }
   return
  }
  if(this.death){if((this.death-=dt)<=0)this.spawn();return}
  for(let k of ['inv','grace','dcd','atk','acd','dash','buf','squash'])p[k]=Math.max(0,p[k]-dt);
  const x=p.x;
  if(input.move||p.buf>0||this.queued)this.started=true;
  for(let t of this.tiles){
   if(abs(t.a-x)>1400)continue;
   let old=t.x,oy=t.y;
   if(t.k==='m')t.x=t.a+sin(this.t*2+t.phase)*58;
   if(t.k==='v')t.y=t.h+sin(this.t*2.35+t.phase)*67;
   if(t.k==='b')t.hot=(this.t+t.phase)%2.8;
   if(t.fall>0){t.fall+=dt;if(t.fall>=2.7)t.fall=0}
   if(p.land===t){
    p.x+=t.x-old;p.y+=t.y-oy;
    if(t.fall>.47){p.land=null;p.grace=.075}
   }
  }
  if(p.land){p.air=1;p.grace=.11;p.can=true}
  if(!p.dash&&input.move)p.dir=input.move;
  if(p.buf&&(p.grace||p.air)){
   if(!p.grace)p.air--;
   p.vy=-616;p.buf=p.grace=p.dash=0;p.land=null;this.effect('jump',p);
  }
  if(this.queued&&p.can&&!p.dcd){
   p.dash=.166;p.dcd=this.save.total>=14?.27:.49;p.can=false;p.vy=0;p.land=null;this.effect('dash',p);
  }this.queued=false;
  if(input.attack&&!p.acd){
    p.combo=(p.combo+1)%3;p.atk=.22;p.acd=this.save.total>=42?.24:.31;p.swung=new Set;this.effect('cut',p);
  }
  if(!p.dash){
   let accel=dt*(input.move?2500:2800);
   p.vx+=clamp(input.move*276-p.vx,-accel,accel);
   p.vy=Math.min(890,p.vy+dt*(p.vy<0&&!input.hold?2290:1440));
  }else p.vx=p.dir*766;
  p.x+=p.vx*dt;p.step+=abs(p.x-x);
  let min=this.boss?.active&&this.boss.hp?this.arena+18:16;
  let max=this.boss?.hp?this.arena+850:this.end+35;
  let cage=this.items.find(a=>a.k==='cage'&&!a.got);
  if(cage)max=Math.min(max,cage.x-35);
  p.x=clamp(p.x,min,max);
  let old=p.y;p.y+=p.vy*dt;
  if(p.y<79){p.y=79;p.vy=Math.max(p.vy,0)}
  let last=p.land;p.land=null;
  for(let t of this.tiles){
   if(p.x<t.x-10||p.x>t.x+t.w+10||t.fall>.47)continue;
   if(old<=t.y+2&&p.y>=t.y&&p.vy>=0){
    p.y=t.y;if(!last&&p.vy>345){p.squash=.1;this.effect('land',p)}
    p.vy=0;p.land=t;
    if(t.k==='c'&&!t.fall)t.fall=.001;
    if(t.k==='j'&&abs(p.x-t.x-t.w/2)<41){p.land=null;p.vy=-935;p.air=1;p.grace=0;p.can=true;this.effect('spring',p)}
   }
   if((t.k==='s'||t.k==='b'&&t.hot>1.92)&&abs(p.x-t.x-t.w/2)<42&&p.y>t.y-(t.k==='s'?21:108)&&p.y<t.y+40)this.hit(false,-p.dir)
  }
  if(p.land&&!['c','s','b','j','v','m'].includes(p.land.k)&&p.x>=p.land.x+24&&p.x<=p.land.x+p.land.w-24&&p.x>=this.stops[this.cp]-70){
    this.anchor={t:p.land,dx:p.x-p.land.x};this.trail.length=0;
  }
  if(this.anchor&&this.ink===12){
    if(this.trail.length>360)this.trail.shift();
    this.trail.push({x:p.x,y:p.y,cam:this.cam})
  }
  if(p.y>558){
    if(this.anchor&&this.ink===12&&this.trail.length&&!this.death){
     this.retrace={t:0};this.ink=0;this.rewinds++;this.effect('rewind',p);return
    }
    this.hit(true)
  }
  if(this.death)return;
  if(this.mode==='R'&&this.started){
   this.fog=Math.max(this.fog+dt*(this.save.help?98:165+this.ch*8),p.x-1040);
   if(this.fog>=p.x)this.hit(true);
  }
  const slash=o=>p.atk>.014&&p.atk<.198&&(o.x-p.x)*p.dir>-29&&(o.x-p.x)*p.dir<110&&abs(p.y-33-o.y)<69&&!p.swung.has(o);
  for(let it of this.items){
   if(it.got||abs(it.x-p.x)>135)continue;
   if(it.used>0){it.used-=dt;continue}
   if(it.k==='cage'){if(!slash(it))continue;this.rescue++}
   else if(abs(p.x-it.x)>30||abs(p.y-32-it.y)>40)continue;
   if(it.k==='feather'){this.save.seals[this.id]|=it.bit;this.save.total++}
   if(it.k==='heal'){if(p.hp>=this.maxHp)continue;p.hp++}
   if(it.k==='coin'&&this.ink<12&&++this.ink===12)this.effect('charged',p);
   if(it.k==='coin'&&++this.coins%24===0){p.hp=Math.min(this.maxHp,p.hp+1);this.effect('heal',p)}
   if(it.k==='air'){p.can=true;p.dcd=0;p.air=1;it.used=1}else it.got=true;
   this.effect(it.k,it)
  }
  for(let e of this.mobs){
   if(e.hp<=0||abs(e.home-p.x)>760)continue;
   e.flash-=dt;e.x=e.home+sin(e.phase+this.t*(e.k==='t'?2.4:1.65))*e.span;
   if(e.k==='f'){
    e.y=e.base??=e.y;e.y=e.base-66+sin(this.t*3)*41;
    if(abs(e.x-p.x)<485&&(e.cd-=dt)<=0){
     let a=Math.atan2(p.y-31-e.y,p.x-e.x);this.shoot(e.x,e.y,cos(a)*203,sin(a)*203);e.cd=2.75
    }
   }
   let touch=abs(e.x-p.x)<32&&abs(e.y-p.y+26)<45;
   let stomp=touch&&p.vy>35&&old<e.y;
   if(slash(e)||stomp){
    if(stomp){p.vy=-502;p.air=1;p.can=true;p.land=null}
    else p.swung.add(e);
    e.hp--;e.flash=.12;if(!e.hp)this.kills++;
    this.effect('strike',e);this.freeze=.032
   }else if(touch&&e.flash<=0)this.hit(false,p.x>e.x?1:-1)
  }
  let b=this.boss;
  if(b?.active&&b.hp&&p.atk>.014&&p.atk<.198&&!p.swung.has(b)&&(b.x-p.x)*p.dir>-48&&(b.x-p.x)*p.dir<139&&abs(p.y-36-b.y)<103){
   p.swung.add(b);this.hurtBoss(this.save.total>=55?2:1)
  }
  this.bossStep(dt);
  this.shots=this.shots.filter(o=>{
   o.x+=o.vx*dt;o.y+=o.vy*dt;o.age+=dt;
   if(b?.active&&!b.hp)return false;
   if(!o.back&&slash(o)){
    o.back=true;this.effect('air',o);let a=b?.active?Math.atan2(b.y-o.y,b.x-o.x):p.dir<0?PI:0;
    o.vx=cos(a)*580;o.vy=sin(a)*580;
   }
   if(o.back&&b?.hp&&abs(o.x-b.x)<55&&abs(o.y-b.y)<67){this.hurtBoss(3);return false}
   if(!o.back&&abs(p.x-o.x)<13+o.r&&abs(p.y-31-o.y)<23+o.r){this.hit(false,Math.sign(o.vx)||1);return false}
   return o.age<4&&o.y<530&&abs(p.x-o.x)<1200
  });
  if(p.x>=this.stops[this.cp+1]-32&&p.y<=410&&!this.death){
   this.cp++;this.anchor={t:this.tiles.find(t=>t.x===this.stops[this.cp]-130),dx:130};this.trail=[];p.hp=this.maxHp;this.fog=p.x-800;this.effect('check',p)
  }
  let target=b?.active&&b.hp?this.arena-30:p.x-312+input.move*46;
  this.cam+=clamp(target-this.cam,-1240*dt,1240*dt)*Math.min(1,abs(target-this.cam)/78+.07);
  this.cam=clamp(this.cam,0,this.end-855);
  if(!this.death&&p.x>=this.end-26&&p.y>290&&!b?.hp){
   this.done=true;this.effect('win',p)
  }
 }
}

