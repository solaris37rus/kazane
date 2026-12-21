'use strict';
let save={trials:{},open:0,seals:{},best:{},runs:{},total:0,audio:true,shake:true,help:false,last:0,clear:false};
const key='kazane.journey.v1';let storageOK=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(key))||{})}catch{storageOK=false}
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{storageOK=false}}
let state='title',back='title',page=save.last>>2,g,fx=[],note='',noteFor=0,shake=0,buttons=[],hover=[-1,-1],tick=0;
let sound,beat=0,next=0;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const pad=new Map,keys=new Set,edges=new Set;
const format=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
function audio(){
 if(!save.audio)return;
 try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume()}catch{}
}
function tone(hz,end,len,vol=.05,wave='sine',delay=0){
 if(!save.audio||!sound||sound.state!=='running')return;
 let a=sound.currentTime+delay,o=sound.createOscillator(),v=sound.createGain();
 o.type=wave;o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(end,a+len);
 v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(vol,a+.012);v.gain.exponentialRampToValueAtTime(.0001,a+len);
 o.connect(v);v.connect(sound.destination);o.start(a);o.stop(a+len+.01)
}
function music(){
 if(!sound||!save.audio||state!=='play'||sound.currentTime<next)return;
 let boss=g.boss?.active&&g.boss.hp,root=[147,165,123.5,196,110,130.81][g.ch],scale=[0,3,5,7,10,12,15,17,19];
 let phrase=[2,4,5,-1,7,5,4,-1,3,-1,2,1,0,-1,-1,-1,1,3,5,6,7,-1,5,4,2,-1,3,1,0,-1,1,-1];
 let i=phrase[(beat+8*g.ch)%32],f=root*2**(scale[i]/12);
 if(i>=0){tone(f*2,f*1.996,.48,.024,'triangle');tone(f*4,f*4,.14,.012)}
 if(beat%4===0){let a=root*[1,.75,.66,.89][(beat>>3)%4];tone(a,a,1.5,.047,'triangle');tone(102,45,.28,.05)}
 if(boss&&beat%2===0)tone(110,38,.22,.07);
 next=sound.currentTime+(boss?.162:g.mode==='R'?.19:.231);beat++
}
function say(s){note=s;noteFor=1.95}
function persist(){if(g&&!g.done&&!g.trial)save.runs[g.id]=g.snapshot();store()}
function effect(k,o){
 const x=o.x,y=o.y-(o===g.p?19:0);
 let count=9,c=gold;
 switch(k){
 case 'rewind':tone(1050,102, .58,.072);c=mint;count=32;break;
 case 'returned':tone(240,670,.28);c=mint;count=24;break;
 case 'charged':say('↶  Время вернёт тебя при падении');tone(490,1200,.39);c=mint;break;
 case 'guard':tone(976,620,.1);c=mint;break;
 case 'trialWin':save.trials[g.ch]=Math.min(save.trials[g.ch]||Infinity,g.elapsed);store();state='prize';clearInput();tone(659,1318,.63);return;
 case 'trialFail':state='prize';clearInput();tone(240,54,.36);return;
 case 'jump':tone(260,620,.15,.043,'triangle');c=cream;break;
 case 'spring':tone(220,990,.26,.06);count=18;break;
 case 'dash':if(save.total>=72){c=gold;count=65}else c=mint;tone(710,89,.19,.04,'triangle');break;
 case 'land':tone(96,44,.12,.04);c='#ffd7a3';count=6;break;
 case 'hurt':case 'lost':tone(180,33,.28,.065,'sawtooth');shake=.95;c=red;count=24;break;
 case 'cut':tone(490,56,.11,.027,'sawtooth');return;
 case 'strike':case 'blast':tone(145,52,.24,.1,'triangle');tone(930,154,.086,.04);shake=.48;count=20;break;
 case 'air':tone(460,1360,.28,.062);c=mint;break;
 case 'coin':tone(880+g.coins%3*110,1260,.13,.033);count=5;break;
 case 'feather':say('Перо памяти  ·  '+save.total+' / 72');persist();count=30;break;
 case 'heal':say('Сердце восстановлено');c=red;break;
 case 'check':say('Фонарь зажжён   •   Путь сохранён');persist();count=23;break;
 case 'cage':say('Лиса на свободе   '+g.rescue+' / 3');c=mint;break;
 case 'boss':tone(122,51,1.5,.14);return;
 case 'victory':count=70;shake=1;say('Печать снята. Пройди в ворота.');break;
 case 'win':
  state='win';clearInput();save.best[g.id]=Math.min(save.best[g.id]||Infinity,g.clock);
  delete save.runs[g.id];save.last=Math.min(23,g.id+1);save.open=Math.max(save.last,save.open);
  if(g.id===23)save.clear=true;store();break;
 }
 if(['win','victory','check','feather','heal','cage'].includes(k))[523,659,784,1046].forEach((a,i)=>tone(a,a,.43,.045,'triangle',i*.086));
 for(let j=0;j<count;j++){
  const a=Math.random()*6.28,v=50+Math.random()*245;
  fx.push({x,y,vx:v*cos(a),vy:v*sin(a)-50,c,w:3+Math.random()*7,life:.2+Math.random()*.32})
 }
}
function clearInput(){pad.clear();keys.clear();edges.clear()}
function loadLevel(id,restart=false){
 clearInput();save.last=id;page=id>>2;
 if(restart)delete save.runs[id];
 g=new Run(id,save,save.runs[id],effect);state='intro';beat=0;fx=[];noteFor=shake=0;persist()
}
function pause(){if(state==='play'){clearInput();state='pause';persist()}}
function play(){clearInput();state='play';audio()}
function atlas(){page=save.last>>2;state='atlas';clearInput()}
const unlocks=[[6,'+1 сердце'],[14,'Быстрый рывок'],[24,'+1 сердце'],[42,'Серия ударов'],[55,'Двойной урон стражам'],[72,'Золотой след']];
function option(){back=state;state='options'}
function active(k){return keys.has(k)||[...pad.values()].includes(k)}
function act(k){
 if(state==='play'){
   if(k==='pause')pause();else edges.add(k);return
 }
 if(k==='pause'){
  if(state==='options')state=back;
  else if(state==='pause')play();
  else if(state==='challenge'||state==='prize')state='atlas';else if(state==='intro')atlas();else state='title';return
 }
 if(k==='enter'||k==='jump'){
  if(state==='title')loadLevel(save.last);else if(['intro','pause','challenge'].includes(state))play();else if(state==='prize'){startTrial(g.ch);play()}
  else if(state==='win')advance();else if(state==='end')atlas();
  else if(state==='atlas'&&page*4<=save.open)loadLevel(Math.min(page*4+3,save.open))
 }
 if(state==='atlas'&&(k==='left'||k==='right'))page=clamp(page+(k==='left'?-1:1),0,5)
}
function advance(){if(g.id===23)state='end';else loadLevel(g.id+1)}
const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyZ:'jump',KeyX:'attack',KeyJ:'attack',ShiftRight:'dash',ShiftLeft:'dash',KeyC:'dash',KeyK:'dash',Enter:'enter',Escape:'pause',KeyP:'pause'};
addEventListener('keydown',e=>{
 let k=bindings[e.code];if(!k||e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();
 if(e.repeat)return;audio();keys.add(k);act(k)
});
addEventListener('keyup',e=>keys.delete(bindings[e.code]));
function point(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*540/r.height]}
function inside(x,y,w,h,pt){return pt[0]>=x&&pt[0]<=x+w&&pt[1]>=y&&pt[1]<=y+h}
function findBtn(pt){return buttons.find(b=>inside(b.x,b.y,b.w,b.h,pt))}
canvas.onpointerdown=e=>{
 e.preventDefault();audio();canvas.setPointerCapture(e.pointerId);
 let b=findBtn(point(e));if(!b||b.state!==state)return;
 if(typeof b.fn==='string'){pad.set(e.pointerId,b.fn);act(b.fn)}
 else{tone(620,770,.11,.035);b.fn()}
};
canvas.onpointermove=e=>{
 hover=point(e);let b=findBtn(hover);canvas.style.cursor=b?'pointer':'default';
 if(['left','right'].includes(pad.get(e.pointerId)))pad.set(e.pointerId,b&&['left','right'].includes(b.fn)?b.fn:'left'===pad.get(e.pointerId)?'left':'right')
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pad.delete(e.pointerId);
addEventListener('blur',()=>{pause();clearInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();clearInput()}});
addEventListener('pagehide',persist);
function box(x,y,w,h,fn){if(fn)buttons.push({x,y,w,h,fn,state});return fn&&inside(x,y,w,h,hover)}
function btn(s,x,y,w,h,fn,primary=false,size=17){
 let hot=box(x,y,w,h,fn);
 let c=primary?(hot?'#ff633e':'#d93624'):hot?'#394054f5':'#10182ce8';
 rect(x,y+3,w,h,'#05091870',8);
 rect(x,y,w,h,primary?gold:'#c4b8aa61',8);rect(x+1.25,y+1.25,w-2.5,h-2.5,c,7);
 if(primary){text('✦',x+21,y+h/2,13,gold);text('✦',x+w-21,y+h/2,13,gold)}
 text(s,x+w/2,y+h/2-1,size,cream);
}
function ribbon(s,x,y){text(s,x,y,14,gold);line([x-166,y,x-122,y],gold,1);line([x+122,y,x+166,y],gold,1)}
function label(s,x,y,n=34){ctx.shadowColor='#080c22';ctx.shadowBlur=11;text(s,x,y,n,cream,'center',true);ctx.shadowBlur=0}
function prose(s,x,y,w,n=19){
 ctx.font=n+'px Georgia,serif';let ln='';
 for(let word of s.split(' ')){
   if(ctx.measureText(ln+word).width>w){text(ln.trim(),x,y,n,cream,'center',true,false);ln='';y+=n*1.45}
   ln+=word+' ';
 }text(ln.trim(),x,y,n,cream,'center',true,false)
}
function shade(n){bg(n);weather(n,tm,0);rect(0,0,960,540,'#070d22a1')}
function menu(){
 switch(state){
 case 'title':
 bg(7);rect(0,0,690,540,grad(0,0,610,0,'#051325ea','#09132d00'));weather(7,tm,0);
 rect(0,360,600,180,grad(0,540,0,360,'#0b1528aa','#0a112300'));
 ribbon('С К А З А Н И Е   В Е Т Р А',240,91);
 ctx.save();ctx.translate(241,166);ctx.rotate(-.05);ctx.transform(1,0,-.12,1,0,0);
 text('КАДЗАНЭ',1,5,78,'#91222a','center',true);text('КАДЗАНЭ',0,0,78,cream,'center',true);
 poly('#ee402aff',-175,41,161,34,197,38,-80,47,-195,45);ctx.restore();
 text('П И С Ь М О   И З   З А В Т Р А',239,236,16,gold);
 btn(save.runs[save.last]||save.open?'Продолжить':'Начать путь',96,292,286,57,()=>loadLevel(save.last),true,21);
 btn('Главы',96,364,138,46,atlas);btn('Настройки',244,364,138,46,option);
 if(save.open||save.total)text('Глава '+((save.last>>2)+1)+'   •   '+save.total+' / 72 перьев',238,445,16);
 if(!touch)text('ENTER   /   НАЧАТЬ',239,490,12,'#fff2d6c0');break;
 case 'challenge':case 'prize':trialMenu();break;
 case 'atlas':
 shade(page);
 let eligible=!!save.best[page*4];
 btn(save.trials[page]?'Письмо   '+save.trials[page].toFixed(1)+' с':eligible?'Святилище':'После этапа '+(page+1)+'.1',735,27,192,43,eligible?()=>startTrial(page):null,eligible,15);btn('‹  Меню',36,27,110,43,()=>state='title');
 ribbon('Г Л А В А    '+(page+1)+'   /   6',480,39);label(chapters[page][0],480,90,36);
 for(let i=0;i<6;i++)btn(''+(i+1),276+i*70,130,58,43,()=>page=i,i===page);
 for(let i=0;i<4;i++){
  let id=page*4+i,y=195+i*65,s=save.seals[id]||0,ok=id<=save.open;
  let hot=box(165,y,630,56,ok?()=>loadLevel(id):null);
  rect(165,y,630,56,hot?'#354159f2':'#0a1429ee',8);rect(165,y,4,56,ok?gold:'#6f7286');
  text((i+1)+'   '+routes[id][0],188,y+27,18,ok?cream:'#9997a2','left');
  let tag=save.runs[id]?'В пути':save.best[id]?format(save.best[id]):ok?'Играть':'Закрыто';
  text(tag,656,y+27,16,ok?mint:'#a4a8ba','right');
  for(let j=0;j<3;j++)feather(697+j*32,y+28,s&(1<<j)?gold:'#515870')
 }
 let up=unlocks.find(u=>u[0]>save.total);
 text('Перьев  '+save.total+' / 72'+(up?'     •     '+up[1]+' за '+up[0]:'     •     Все силы открыты'),480,484,17,gold);break;
 case 'intro':
 shade(g.ch);ribbon('Г Л А В А   '+(g.ch+1)+'     /     '+(g.id%4+1),480,71);
 label(g.name,480,135,43);
 prose(g.cp?'Продолжение от фонаря № '+(g.cp+1):g.id%4===0?chapters[g.ch][2]:extra[g.mode]||info[g.ch],480,204,630,22);
 text(g.mode==='B'?'Страж  •  '+chapters[g.ch][1]+(g.ch?'     /     Щит пробивает отражённый выстрел':''):g.id===0?'12 монет вернут тебя на крышу при падении. Ищи перья наверху.':info[g.ch],480,288,17,gold);
 text(touch?'◀  ▶   Бег       ↑  Двойной прыжок       ✦  Клинок       »  Рывок':'A / D   Бег       Пробел ×2   Прыжок       X   Клинок       Shift   Рывок',480,343,17,mint);
 btn('К главам',265,401,152,55,atlas);btn('В путь',435,401,260,55,play,true,20);break;
 case 'pause':
 shade(g.ch);label('На привале',480,80,40);text(g.name+'    •    '+format(g.clock),480,131,18,gold);
 btn('Продолжить',334,174,292,53,play,true);
 btn('Настройки',334,241,292,47,option);
 btn('Начать этап заново',334,301,292,47,()=>g.trial?startTrial(g.ch):loadLevel(g.id,true));
 btn('К главам',334,361,292,47,()=>{page=g.ch;state='atlas'});
 text(g.trial?'Путь тени повторяет твои движения':'Продолжение от последнего фонаря',480,462,16);break;
 case 'options':
 shade(page);label('Настройки',480,70,37);
 for(let [i,[k,s]] of [['audio','Музыка и звуки'],['shake','Тряска камеры'],['help','Лёгкий режим']].entries()){
  btn(s+'     '+(save[k]?'Вкл':'Выкл'),310,129+i*61,340,50,()=>{save[k]=!save[k];if(k==='help'&&g)g.p.hp=Math.min(g.p.hp+(save.help?2:0),g.maxHp);store();audio()})
 }
 text('Лёгкий режим даёт два сердца, длинную защиту и медленный туман.',480,351,17,gold);
 btn('Назад',357,408,246,52,()=>state=back,true);break;
 case 'win':
 shade(g.ch);ribbon('Э Т А П   П Р О Й Д Е Н',480,66);label(g.name,480,128,40);
 if(g.id%4===0)text('На карте глав открыто святилище',480,235,16,mint);
 if(g.boss)prose(chapters[g.ch][3],480,194,658,20);
 else text('Монеты    '+g.coins+'         Враги    '+g.kills+'         Падения и поражения    '+g.dead,480,201,18,cream);
 for(let i=0;i<3;i++){let x=420+60*i,s=(save.seals[g.id]||0)&1<<i;if(s)glow(x,273,48,'#ffb718bb');feather(x,273,s?gold:'#50536a')}
 text('Время   '+format(g.clock)+'      •      Рекорд   '+format(save.best[g.id]),480,335,19,gold);
 btn('К главам',255,399,157,54,atlas);btn(g.id===23?'Финал':'Дальше',433,399,272,54,advance,true,20);break;
 case 'end':
 bg(6);weather(6,tm,0);rect(0,280,960,260,grad(0,280,0,540,'#05132b00','#04132bff'));
 label('Кадзанэ вернулась домой',480,348,39);
 text('Шесть печатей сняты    •    Перьев '+save.total+' / 72    •    Писем '+Object.keys(save.trials).length+' / 6',480,397,19);
 btn('К главам',367,447,226,52,atlas,true);break;
 }
 if(!storageOK)text('Браузер заблокировал сохранение',480,524,15,red)
}
function controls(){
 btn('♪',821,12,50,46,()=>{save.audio=!save.audio;audio();store()},false,23);if(!save.audio)line([837,45,855,24],red,3);
 btn('II',884,12,53,46,pause,false,21);
 if(touch){
  for(let [k,s,x,y,r] of [['left','◀',68,465,45],['right','▶',175,465,45],['jump','↑',889,448,53],['attack','✦',775,465,43],['dash','»',670,464,42]]){
   box(x-r-5,y-r-5,r*2+10,r*2+10,k);
   disc(x,y,r+2,'#fff3d4c9');disc(x,y,r,active(k)?'#e64129ee':'#101a32b9');text(s,x,y-2,34)
  }
 }else if(!g.trial&&g.id===0&&g.cp===0){rect(122,492,716,38,'#09162bc4',7);text('← →   Бег       Пробел ×2   Прыжок       X   Удар       Shift   Рывок       Esc   Пауза',480,512,16)}
}
let prev=0,acc=0;
function frame(now){
 let dt=clamp((now-prev)/1000,0,.068);prev=now;buttons=[];ctx.setTransform(1.5,0,0,1.5,0,0);
 if(state==='play'){
  music();tm+=dt;acc+=dt;noteFor-=dt;shake=Math.max(0,shake-dt*4);
  while(acc>=1/120&&state==='play'){
    g.tick(1/120,{move:Number(active('right'))-Number(active('left')),jump:edges.has('jump'),dash:edges.has('dash'),attack:active('attack')||edges.has('attack'),hold:active('jump')});
    acc-=1/120;edges.clear()
  }
  fx=fx.filter(q=>{q.life-=dt;q.x+=dt*q.vx;q.y+=dt*q.vy;q.vy+=dt*480;return q.life>0});
  if(g.trial)drawTrial(g);else{scene(g);hud(g)}controls()
 }else{tm+=dt;acc=0;menu()}
 requestAnimationFrame(frame)
}
ctx.setTransform(1.5,0,0,1.5,0,0);text('К А Д З А Н Э',480,262,25,gold);
ready.then(()=>requestAnimationFrame(frame)).catch(()=>text('Не удалось загрузить рисунки',480,321,18,red));

