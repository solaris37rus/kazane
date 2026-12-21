'use strict';
// A single screen memory chase in each region. All actions use the campaign controller.
const trials=[
 ['След на черепице','012345',35,2.4,'Путник, я узнал твой шаг. Сколько бы раз ты ни возвращалась, ты всегда начинаешь с левой ноги.'],
 ['Зеркальный пруд','3401253',32,2.15,'Мы с тобой пускали бумажных лис по воде. Ты спросила, сумеют ли они найти дом.'],
 ['Синий лёд','5240315',31,2.1,'Снег спрятал дорогу. Но твои лисы ждали меня на каждой развилке.'],
 ['Голос тэнгу','14230541',30,1.9,'Ворон забрал колокольчик, чтобы я услышал его с другой стороны перевала.'],
 ['Горячие чернила','24153024',29,1.75,'Я шёл за колокольчиком, пока пальцы не потеплели. Вдали зажигались окна.'],
 ['Вчерашняя ты','530241035',29,1.6,'Ты всё-таки научила их возвращаться. Теперь научись отпускать. Я люблю тебя. Папа.']
];
class Shrine extends Run{
 constructor(n,save,fx=off){
  super(n*4,save,null,fx);
  this.trial=true;this.name=trials[n][0];this.mode='T';this.mobs=[];this.items=[];this.hints=[];this.stops=[130];this.end=2000;
  let pts=[[208,331],[469,238],[739,324],[756,145],[216,148],[477,420]];
  this.tiles=[[0,443,960],...pts.slice(0,5).map(([x,y],j)=>[x-83,y,(n>2?132:166)])].map(([x,y,w],j)=>({x,y,h:y,a:x,w,k:j===0?'dock':'high',phase:0,fall:0}));
  this.flames=pts.map(([x,y])=>({x:x-(n>2?16:0),y:y-37}));
  this.order=trials[n][1];this.limit=trials[n][2];this.delay=trials[n][3];this.index=0;
  this.p.x=84;this.p.y=443;this.p.land=this.tiles[0];this.history=[];this.shadow=null;this.elapsed=0;this.failed=false
 }
 tick(dt,input){
   if(this.done||this.failed)return;
   super.tick(dt,input);
   let p=this.p;this.cam=0;p.x=clamp(p.x,17,943);
   if(!this.started)return;
   this.elapsed+=dt;
   this.history.push({x:p.x,y:p.y,dir:p.dir});
   if(this.history.length>Math.round(this.delay*120))this.shadow=this.history.shift();
   if(this.shadow&&abs(p.x-this.shadow.x)<24&&abs(p.y-this.shadow.y)<44&&!p.dash){
    this.failed='Тень настигла тебя'
   }
   if(this.elapsed>=this.limit)this.failed='Время истекло';
   if(this.failed){this.effect('trialFail',p);return}
   let a=this.flames[this.order[this.index]];
   if(abs(p.x-a.x)<35&&abs(p.y-38-a.y)<46){
    this.index++;this.effect('air',a);
    if(this.index===this.order.length){this.done=true;this.effect('trialWin',p)}
   }
 }
}
function drawTrial(g){
 bg(g.ch);rect(0,0,960,540,'#100d2b63');weather(g.ch,tm,0);
 for(let t of g.tiles)tileDraw(t,g.ch);
 let target=g.order[g.index];
 for(let i=0;i<6;i++){
  let {x,y}=g.flames[i],on=target==i;
  if(on){glow(x,y,62,'#ffb932fd');disc(x,y,23+sin(tm*6)*3,'#ffed833e');text('▼',x,y-41,15,gold)}
  rect(x-13,y-17,26,34,ink,8);rect(x-10,y-14,20,28,on?gold:'#544963',7);
  text(on?'✦':g.order[g.index+1]==i?'•':'',x,y,19,on?ink:cream);rect(x-2,y+17,4,9,red)
 }
 if(g.shadow){
  for(let i=0;i<55;i+=5){let v=g.history[i];if(v)disc(v.x,v.y-30,4,'#ff3475b0')}
  let s=g.shadow;glow(s.x,s.y-32,54,'#ec1255dd');ctx.save();ctx.globalAlpha=.72;ctx.filter='brightness(.35) sepia(1) saturate(7) hue-rotate(282deg)';hero({...g.p,...s,inv:0,land:false});ctx.restore();
 }
 hero(g.p);
 rect(0,0,960,68,grad(0,0,0,68,'#02081aff','#02081a00'));
 text('Фонари   '+g.index+' / '+g.order.length,111,30,20,gold);
 label(g.name,480,29,25);
 text((g.limit-g.elapsed).toFixed(1)+' с',739,29,20,mint);
 if(!g.started){rect(285,280,390,48,'#0d162aee',8);text('Беги к золотому фонарю. Не стой на месте!',480,304,16,cream)}
}
function startTrial(n){
 page=n;clearInput();g=new Shrine(n,save,effect);state='challenge';fx=[];noteFor=shake=0
}
function trialMenu(){
 shade(g.ch);ribbon('С В Я Т И Л И Щ Е    '+(g.ch+1),480,72);
 if(state==='challenge'){
  label(g.name,480,139,41);
  prose('Коснись всех золотых фонарей за '+g.limit+' секунд. Через '+String(g.delay).replace('.',',')+' с тень повторит твой путь. Если она догонит тебя, проскочи сквозь неё рывком.',480,207,618,21);
  text('Награда   •   Часть письма от отца',480,336,18,gold);
  btn('Начать',424,399,266,52,play,true);
 }else{
  label(g.done?'Строки отца':g.failed,480,140,38);
  if(g.done)prose(trials[g.ch][4],480,207,620,22);
  else prose('У следующего фонаря видна маленькая точка. Планируй второй прыжок ещё в воздухе.',480,207,610,21);
  text('Фонари   '+g.index+' / '+g.order.length+'      •      Время   '+g.elapsed.toFixed(1)+' с',480,337,18,gold);
  btn('Ещё раз',424,399,266,52,()=>{startTrial(g.ch);play()},true)
 }
 btn('К главам',258,399,148,52,()=>{state='atlas';clearInput()})
}
