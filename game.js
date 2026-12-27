'use strict';
const $=id=>document.getElementById(id), overlay=$('overlay');
const baseURL='https://tangyihang-jiayou.github.io/kiss-express/';
const deep=/^#(relay|race)-(0|1)-(\d{1,4})$/.exec(location.hash);
let relay=deep?.[1]==='relay'?clamp(+deep[3],0,1312):0;
let rival=deep?.[1]==='race'?clamp(+deep[3],1,9999):0;
let hard=deep?deep[2]==='1':false;
let game=null,paused=false,pointer=null,clock=0,ready=false,night=0,topEdge=0,baseEdge=800;
let buttons=[],particles=[],alerts=[],shock=0,flash=0,closeShot=0,toast='',toastTime=0,record=false;
let lostTo='',pulse=0,currentSound=0,impact=null,cheer=0;
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const track=()=>round(H*.576), ctl=()=>baseEdge-94;
const mode=()=>hard?'hard':'normal';
function resize(){
  const w=window.innerWidth,h=window.innerHeight,desktop=w/h>.69;
  const height=desktop?h-56:min(h,w*2.3),width=desktop?height*.5625:min(w,height*.64);
  H=round(W*height/width);const ratio=clamp(devicePixelRatio,1,3);
  const dpr=clamp(ratio*width/W,1,3);
  const frame=$('frame');frame.style.width=width+'px';frame.style.height=height+'px';
  frame.classList.toggle('inset',desktop);
  const safe=getComputedStyle($('safe'));
  topEdge=desktop?0:parseFloat(safe.paddingTop)*W/width;
  baseEdge=H-(desktop?0:parseFloat(safe.paddingBottom)*W/width);
  canvas.width=round(W*dpr);canvas.height=round(H*dpr);
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);setupPen()
  if(ready){backdrop(w,h,width);draw()}
}
function setupPen(){c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high'}
function bind(x,y,w,h,id){buttons.push({x,y,w,h,id})}
function note(s){toast=s;toastTime=1.85}
function start(pressed=true){
  paused=false;particles=[];alerts=[];game=new Round(hard,relay,eventFX);
  lostTo='';currentSound=0;impact=null;cheer=0;shock=flash=closeShot=toastTime=0;record=false;
  game.set(pressed);if(pressed)sound.play('out')
}
function home(){
  pointer=null;paused=false;game=null;night=0;relay=rival=0;
  particles=[];alerts=[];shock=flash=toastTime=0;
  if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function pause(){
  if(!game||game.phase!=='play')return;
  paused=!paused;game.set(false);pointer=null;
}
function keyAction(id,pid){
  switch(id){
    case 'audio':sound.toggle();return;
    case 'mode':if(relay||rival)home();else hard=!hard;break;
    case 'pause':pause();break;
    case 'home':home();break;
    case 'retry':start(false);break;
    case 'photo':photo();break;
    case 'share':share();break;
    case 'play':
      pointer=pid;
      if(!game){start();return}
      if(game.phase==='play'&&!paused){game.set(true);sound.play('out')}
      return;
  }
  sound.play('tap')
}
// Wait for the completed tap before opening a native share sheet or a modal.
let pendingTap=null;
canvas.addEventListener('click',()=>{
  const id=pendingTap;
  pendingTap=null;
  if(id&&game?.phase==='result'&&overlay.hidden)keyAction(id)
});
function down(pid,x,y){
  pendingTap=null;
  if(!ready||!overlay.hidden||pointer!==null)return;
  sound.start();
  const b=buttons.find(b=>abs(x-b.x)<=b.w/2&&abs(y-b.y)<=b.h/2);
  if(pid!=='key'&&(b?.id==='photo'||b?.id==='share'))pendingTap=b.id;
  else if(b)keyAction(b.id,pid);
  else if(!paused&&(!game||game.phase==='play'))keyAction('play',pid)
}
function up(pid){
  if(pid!==pointer)return;
  pointer=null;
  if(game?.phase==='play' && game.held)sound.play('in');
  if(game)game.set(false)
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  const r=canvas.getBoundingClientRect();
  down(e.pointerId,W*(e.clientX-r.left)/r.width,H*(e.clientY-r.top)/r.height)
});
for(let ev of ['pointercancel','pointerup','lostpointercapture'])
  canvas.addEventListener(ev,e=>up(e.pointerId));
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(!overlay.hidden){if(e.code==='Escape')overlay.hidden=true;return}
  if(e.ctrlKey||e.metaKey||e.altKey||!ready)return;
  if(['Space','Enter','KeyM','KeyP','KeyR','Escape'].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  sound.start();
  if(e.code==='Space'||e.code==='Enter'){
    if(paused)pause();
    else if(game?.phase==='result')start(true);
    else down('key',M,ctl());
  }else if(e.code==='Escape'||e.code==='KeyP')pause();
  else if(e.code==='KeyM')sound.toggle();
  else if(e.code==='KeyR'&&game)start(false)
});
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')up('key')});
function leave(){
  if(!paused&&game?.phase==='play')pause();
  if(pointer!==null)up(pointer)
}
window.addEventListener('blur',leave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
window.addEventListener('resize',resize);
$('close').onclick=()=>overlay.hidden=true;
overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.hidden=true});
function photo(){
  $('shareText').hidden=true;$('poster').hidden=$('save').hidden=false;
  $('caption').textContent='长按图片也可以保存';
  $('poster').src=$('save').href=makePoster();overlay.hidden=false;
}
async function share(){
  let pass=!game.win&&!game.from&&game.km>=1,km=floor(game.km);
  let msg=pass?'这 1314 公里我亲了 '+km+' 公里，剩下 '+game.left+' 公里换你来！':
    (game.win?'我用 '+game.elapsed.toFixed(2)+' 秒亲完了最后 '+(TARGET-game.from)+' 公里！':'我亲了 '+km+' 公里！')+' 你来试试？';
  let url=baseURL+(pass?'#relay-'+Number(hard)+'-'+km:game.win&&!game.from?'#race-'+Number(hard)+'-'+round(game.elapsed*100):'');
  try{
    if(navigator.share){await navigator.share({title:document.title,text:msg,url});return}
  }catch(e){if(e.name==='AbortError')return}
  try{
    await navigator.clipboard.writeText(msg+' '+url);
    note(pass?'接力链接已复制！':'挑战链接已复制！')
  }catch{
    $('poster').hidden=$('save').hidden=true;$('shareText').hidden=false;
    $('caption').textContent='复制文字和链接，发给对方';
    $('shareText').value=msg+' '+url;overlay.hidden=false;$('shareText').select()
  }
}

function burst(x,y,amount=12,type='heart',speed=1){
  for(let i=0;i<amount;i++){
    const a=Math.random()*TAU,v=(90+Math.random()*320)*speed,life=.36+Math.random()*.6;
    particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-100,r:a,age:0,life,
      color:[yellow,pink,'#50efff','#fff','#ff6c39'][i%5],size:10+Math.random()*22,type})
  }
}
function tell(s,col=paper,span=1.2){alerts=[{s,col,age:0,span}]}
function eventFX(id,o){
  const y=track(),g=game;
  sound.play(id,g.kisses);
  switch(id){
    case 'kiss':pulse=.16;cheer=.48;burst(M,y,7,'heart',.52);break;
    case 'collect':tell(drops[o.id][1],yellow);burst(M,y,21,'shine');flash=.25;break;
    case 'smash':tell('撞飞'+drops[o.id][0]+' +30',yellow,.85);burst(M,y,16,'paper');shock=.14;break;
    case 'close':tell('极限缩脖！+52',yellow,.85);closeShot=.24;burst(M,y,10,'shine');break;
    case 'hit':
      cheer=0;impact={id:o.id,age:0};
      lostTo=drops[o.id][0];tell(drops[o.id][1]);shock=.36;flash=.32;
      burst(M,y,23,'paper');if(!lessMotion)navigator.vibrate?.(36);break;
    case 'finish':alerts=[];night=1;break;
    case 'defeat':
      if(g.hp>0){tell('通话时间已耗尽');lostTo='倒计时'}
      break;
    case 'finalKiss':
      shock=.29;flash=.68;burst(M-62,y,55,'heart',1.45);burst(M,y,52,'paper',1.2);
      if(!lessMotion)navigator.vibrate?.([24,50,24]);break;
    case 'result':{
      pointer=null;
      if(g.from)break;
      let n=round(g.elapsed*100),best=read(mode()+'time');
      if(g.win&&(!best||best>n)){record=true;save(mode()+'time',n)}
      if(!best&&g.km>read(mode()+'km')){save(mode()+'km',floor(g.km));record=true}
      break;
    }
  }
}
function step(dt){
  toastTime=max(0,toastTime-dt);
  if(paused)return;
  clock+=dt;
  for(let k of particles){k.x+=k.vx*dt;k.vy+=440*dt;k.y+=k.vy*dt;k.age+=dt;k.r+=dt*4}
  particles=particles.filter(k=>k.age<k.life);
  for(let k of alerts)k.age+=dt;
  alerts=alerts.filter(k=>k.age<k.span);
  if(impact&&(impact.age+=dt)>.56)impact=null;
  cheer=max(0,cheer-dt);
  shock=max(0,shock-dt);flash=max(0,flash-dt);pulse=max(0,pulse-dt);closeShot=max(0,closeShot-dt);
  const g=game;if(!g)return;
  night=mix(night,sm((g.km-500)/390),min(1,dt*4));
  if(g.phase==='play'){
    const o=g.next;
    if(o&&o.at-g.elapsed<o.fall*WARN&&!o.alerted){
      o.alerted=true;
      if(!prize(o.id)&&!o.shield&&!g.boost&&g.held)sound.play('warn')
    }
    if(g.contact){
      const q=floor(g.combo*4);
      if(q!==currentSound){currentSound=q;sound.play('tick',min(9,q));burst(M,track()-25,1,'heart',.62)}
    }
  }
  // Small substeps prevent tunneling on low refresh displays.
  let total=dt;
  while(total>0){const chunk=min(1/120,total);g.advance(chunk);total-=chunk}
}
let lastFrame=0;
function animate(now){
  if(!document.hidden&&overlay.hidden){
    step(clamp((now-lastFrame)*.001,0,.085));draw()
  }
  lastFrame=now;requestAnimationFrame(animate)
}
async function init(){
  resize();
  try{
    await Promise.all([
      ...Object.entries(assets).map(([k,v])=>new Promise((resolve,reject)=>{
        const img=art[k]=new Image();img.onload=resolve;img.onerror=reject;img.src=v
      })),
      ...['Heavy','Pop'].map(f=>document.fonts.load('20px '+f).catch(()=>{}))
    ])
    ready=true;resize();$('wait').remove();lastFrame=performance.now();
    requestAnimationFrame(animate)
  }catch(e){$('wait').textContent='网络卡住了，点我重连';$('wait').onclick=()=>location.reload();console.error(e)}
}
const assets={day:'assets/day.webp',night:'assets/night.webp',drops:'assets/drops.webp',logo:'assets/logo.webp'};
