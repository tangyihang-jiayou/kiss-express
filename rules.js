'use strict';
// Timings are seconds relative to crossing the beaks, independent of viewport and refresh rate.
const TARGET = 1314;
const WARN = .48;
const drops = [
  ['临时加班','亲爱的，改下稿。'],['六点闹钟','你早安，我晚安。'],
  ['妈妈来电','快收嘴！我妈！'],['高铁候补','嘴到了，票没到。'],
  ['电量 1%','亲完这口就关机。'],['网络卡顿','卡在撅嘴那帧了。'],
  ['深夜泡面','异地恋，异地胖。'],['周末调休','周六长了个班。'],
  ['暴雨预警','想你的雨下到了这里。'],['接住 +100','多亲一百公里！'],
  ['无敌 3 秒','恋爱脑无敌！'],['机票涨价','早知道自己飞了。']
];
const prize = n=>n===9||n===10;
function verdict(r){
  if(r.win && r.from) return ['双向奔鹅','这趟路，你走一半，我走一半。'];
  if(r.win && r.hard) return ['跨国嘴强王者','海关都没拦住你俩。'];
  if(r.win && r.hp===3) return ['天鹅眷侣','一千多公里，口红都没蹭掉。'];
  if(r.win) return ['双向奔鹅','隔着屏幕欠的抱抱，今天补上。'];
  if(r.km>=1214) return ['出站口的鹅','你先别走，我看见你了！'];
  if(r.office>=2) return ['鹅厂劳模','这把亲老板的次数有点多。'];
  if(r.dodged>=5 && r.km<657) return ['避嫌大师','危险全躲开了，对象也是。'];
  if(r.hits>=3 && r.elapsed<13) return ['头铁恋爱脑','三口亲完，医保卡都冒烟了。'];
  if(r.close>=3) return ['极限拉扯大师','每一口都在试探生活的底线。'];
  return ['纯爱网友','今天先亲到这儿，剩下的见面补。']
}
class Round {
  constructor(hard=false,from=0,events=()=>{},random=Math.random){
    Object.assign(this,{hard,from,km:from,events,hp:3,hits:0,elapsed:0,phase:'play',age:0,
      limit:hard?33:45,held:false,stretch:0,stun:0,boost:0,combo:0,dodged:0,close:0,
      contact:false,lastRelease:-100,kisses:0,office:0,win:false,objects:[],cooldown:0});
    // Shuffle hazards without immediate repeats. Keep the first teaching beats predictable.
    const deck=[0,2,1,9,3,4,10,7,11,5,8,9,6];
    const pool=[0,1,2,3,4,5,6,7,8,11];
    let at=hard?2:3.15;
    for(let i=0;at<this.limit+1;i++){
      const pick=pool.filter(n=>n!==this.objects.at(-1)?.id);
      const id=deck[i]??(i%9===5?10:i%6===2?9:pick[Math.floor(random()*pick.length)]);
      let difficulty=Math.min(1,i/13);
      const fall=(1.58-.55*difficulty)*(hard?.71:1);
      this.objects.push({at,id,fall,passed:false,sign:i%2?1:-1});
      let interval=2.13-.76*difficulty+random()*.29;
      if(i>5&&i%5===3) interval=1.04;
      if(id===10) interval=.90;
      at+=interval*(hard?.70:1);
    }
  }
  get left(){return Math.max(0,TARGET-Math.floor(this.km))}
  get seconds(){return Math.max(0,Math.ceil(this.limit-this.elapsed))}
  get next(){return this.objects.find(o=>!o.passed)}
  get rate(){return this.boost>0?2:this.combo>1.25?1.5:1}
  set(pressed){
    if(this.held===pressed)return;
    if(!pressed && this.contact)this.lastRelease=this.elapsed;
    this.held=pressed;
  }
  enter(phase){this.phase=phase;this.age=0;this.events(phase)}
  bonus(n){
    // A dodge can bring us close, but the final gesture must start with a kiss.
    const limit=this.contact?1313:1312;
    this.km=Math.max(this.km,Math.min(limit,this.km+n))
  }
  advance(dt){
    this.age+=dt;
    if(this.phase==='finish'){
      if(this.age>.55 && !this.held)this.enter('reunion');
      return
    }
    if(this.phase==='reunion'){
      if(this.age>.74&&!this.win){
        this.km=TARGET;this.win=true;this.events('finalKiss')
      }
      if(this.age>3.05)this.enter('result');
      return
    }
    if(this.phase==='defeat'){
      if(this.age>1.12)this.enter('result');
      return
    }
    if(this.phase!=='play')return;
    this.elapsed+=dt;
    for(const key of ['stun','boost','cooldown'])this[key]=Math.max(0,this[key]-dt);
    const out=this.held&&this.stun<=0;
    this.stretch=Math.max(0,Math.min(1,this.stretch+dt*(out?5.8:-10)));
    const now=out&&this.stretch>=.985;
    if(now && !this.contact){this.kisses++;this.events('kiss')}
    this.contact=now;
    this.combo=now?this.combo+dt:0;
    if(now)this.bonus(dt*39*this.rate);
    if(this.km>=1313){this.enter('finish');return}
    for(const o of this.objects){
      if(o.passed)continue;
      let time=this.elapsed-o.at, radius=.134*o.fall;
      // If a warning would have been hidden by the star, protect that last crossing.
      if(this.boost>0&&time>=-WARN*o.fall)o.shield=true;
      if(time < -radius)break;
      const good=prize(o.id);
      if(good&&now){
        o.passed=true;
        if(o.id===10)this.boost=3;
        else this.bonus(100);
        this.events('collect',o);
      }else if(!good && o.shield){
        o.passed=true;this.bonus(30);this.events('smash',o);
      }else if(!good&&this.stun<=0&&this.stretch>.55&&this.cooldown<=0){
        this.hits++;this.hp--;if(o.id===0||o.id===7)this.office++;
        o.passed=true;this.stun=.52;this.cooldown=.93;this.contact=false;this.combo=0;
        this.events('hit',o);
        if(this.hp===0){this.enter('defeat');return}
      }else if(time>=radius){
        o.passed=true;o.bypass=true;
        if(!good && this.cooldown<=0){
          const diff=o.at-radius-this.lastRelease;
          this.dodged++;
          if(diff>-.04&&diff<.205){
            this.close++;this.bonus(52);this.events('close',o)
          }else this.events('dodge',o);
        }
      }
    }
    if(this.km>=1313)this.enter('finish');
    else if(this.elapsed>=this.limit)this.enter('defeat')
  }
}
