'use strict';
// Static desktop surround. The portrait playfield itself is identical on mobile.
function backdrop(w,h,playW){
  const sky=$('sky'),d=min(2,devicePixelRatio),prev=c;
  sky.width=w*d;sky.height=h*d;c=sky.getContext('2d');c.scale(d,d);setupPen();
  c.fillStyle=gradient(0,h,'#179ef9','#a3fcf1');c.fillRect(0,0,w,h);
  const gap=(w-playW)/2;
  if(gap>20){
    for(let y=0;y<h;y+=15)for(let x=0;x<w;x+=15)
      oval(x+(y%2)*7,y,2,2,'#ffffff30');
    for(let s of [1,-1]){
      transform(s===1?0:w,0,0,s,1);
      const right=s<0;
      const z=clamp(gap/380,.5,h/580);
      for(let a=0;a<8;a++){
        const x=gap*(a/6-.1),r=(.13+.08*(1+sin(a*12.7)))*gap;
        oval(x,h*.98+sin(a*5)*30,r,r,'#ebfffc')
      }
      for(let a=0;a<9;a++){
        const x=gap*(a/6-.1),r=(.13+.08*(1+sin(a*2.7)))*gap;
        oval(x,h*1.07+cos(a)*40,r,r,'#98ecff')
      }
      if(gap>122){
        const x=gap*.48,y=h*(right?.34:.53);
        c.beginPath();c.moveTo(-40,y+156*z);c.bezierCurveTo(x*.85,y+105*z,x*.4,y+41*z,x*.68,y+49*z);
        c.bezierCurveTo(x*.95,y+60*z,x*.41,y+180*z,x*.38,y+75*z);
        c.quadraticCurveTo(x*.37,y+32*z,x,y+5*z);
        c.setLineDash([10,12]);c.strokeStyle='#ffffffcc';c.lineWidth=4*z;c.stroke();c.setLineDash([]);
        transform(x,y,right?-.23:-.34,z)
        if(right){
          box(-65,-39,130,81,10,'#fff6de',ink,5)
          path('M-60 36 L0 -9 L60 36',null,ink,4)
          path('M-61 -34 L-8 9 Q0 15 8 9 L61 -34','#ffe9bd',ink,5)
          heart(0,6,40,pink,ink)
        }else sprite(11,0,0,159,-.1)
        shine(-85,-50,18);shine(88,36,10);end()
        heart(gap*.65,h*(right?.69:.21),57*z,pink,ink,.25)
        heart(gap*.44,h*(right?.63:.16),27*z,'#ff89b0',ink,-.2)
        shine(gap*.26,h*(right?.74:.29),15*z,'#fff',null)
      }
      end()
    }
  }
  c=prev
}
function world(n,t){
  if(n<1)c.drawImage(art.day,0,0,W,H);
  if(n>0){c.globalAlpha=n;c.drawImage(art.night,0,0,W,H);c.globalAlpha=1}
  if(n>0&&n<1){
    c.fillStyle='rgba(255,107,115,'+sin(n*Math.PI)*.31+')';c.fillRect(0,0,W,H)
  }
  for(let i=1;i<16;i++){
    let s=(.55+.45*sin(i*44+t*2.8))*(i%4+1)*2.3;
    if(s>.15)shine((i*151+i*i*3)%W,H*(.035+((i*17)%49)/90),s,'#fffc',null)
  }
}
function roundButton(x,y,what){
  bind(x,y,52,52,what);
  transform(x,y)
  oval(0,3,21,21,ink,ink,3);oval(0,0,21,21,paper,ink,3.2);
  if(what==='audio'){
    path('M-12 -4 L-7 -4 L-1 -10 L-1 10 L-7 4 L-12 4Z',ink,ink,2)
    if(sound.off){stroke(ink,3,5,-4,12,4);stroke(ink,3,5,4,12,-4)}
    else path('M4 -5 Q9 0 4 5 M9 -9 Q17 0 9 9',null,ink,2.8)
  }else if(what==='pause'){
    box(-8,-9,6,18,2,ink);box(2,-9,6,18,2,ink)
  }else if(what==='home'){
    path('M-12 0 L0 -11 L12 0 L9 0 L9 9 L3 9 L3 2 L-3 2 L-3 9 L-9 9 L-9 0Z',ink,ink,2)
  }
  end()
}
function pill(x,y,w,h,str,size,fill=paper,col=ink){
  box(x-w/2,y-h/2+3,w,h,h/2,ink,ink,3)
  box(x-w/2,y-h/2,w,h,h/2,fill,ink,3)
  write(str,x,y-1,size,col,0,ink,'center',w-13)
}
function mainButton(x,y,label,id,fill=yellow,w=289,h=72,fs=32,down=false){
  if(id&&id!=='play')bind(x,y,w+10,h+16,id);
  transform(x,y+(down?6:0))
  let shade=fill===yellow?'#ff9427':fill===pink?'#cf134f':fill==='#51edff'?'#00a4ec':'#a7c8f8';
  box(-w/2,-h/2+(down?1:8),w,h,h*.5,ink,ink,5)
  box(-w/2,-h/2,w,h+(down?2:6),h*.5,shade,ink,4.5)
  box(-w/2+2.3,-h/2+2,w-4.6,h-5,h*.5,fill)
  stroke('#ffffff96',4,-w*.34,-h/2+8,-w*.21,-h/2+8)
  oval(-w*.375,-h*.32,4,2.5,'#ffffffb5',null,0,-.52)
  const col=fill===pink?paper:ink;
  let play=id==='play'||id==='retry';
  if(play){
    const dx=min(w*.5-32,fs*label.length/2+20);
    if(id==='retry'){
      transform(-dx,0,0,1.15)
      path('M-10 -3 A10 10 0 1 1 -9 6 M-11 -11 L-11 -2 L-3 -2',null,col,3.8);end()
    }else heart(-dx,1,fs*1.1,fill===pink?yellow:pink,ink,-.17)
  }
  write(label,play?14:0,-2,fs,col,.9,col,'center',w-(play?84:20))
  end()
}
function renderMenu(){
  let t=clock,y=track(),ty=topEdge+39;
  const ty2=ty+32+max(0,H-810)*.23;
  let logoW=min(398,(y-ty2-123)*1.48),lh=logoW*2/3;
  world(0,t);
  const angle=sin(t*1.7)*.018, gap=sin(t*2.8);
  // A little boarding-pass tag sits above the masthead.
  transform(M,ty2+5,-.08)
  box(-76,-22,152,44,12,ink,ink,3)
  for(let dir of [-1,1]){
    let a=dir*91;
    for(let i=0;i<3;i++)stroke(ink,5,a+dir*(12-i*7),-11+i*10,a-dir*4,-11+i*10)
  }
  write('异 地 恋',0,-3,24,paper,0)
  end()
  transform(M,ty2+lh/2+14+sin(t*2.6)*3,angle,1+sin(t*2.6)*.012)
  c.drawImage(art.logo,-logoW/2,-lh/2,logoW,lh);end()
  let s=min(1.42,H/555),hx=209+gap*5-s*96;
  goose(false,hx,y+sin(t*3)*4,s,'idle',t,1,0,.06+.04*gap);
  goose(true,hx,y+cos(t*3)*4,s,'idle',t,1,0,-.04+.04*gap);
  heart(M,y-46+sin(t*4)*4,42+sin(t*5)*4,pink,ink,.11*sin(t*4));
  heart(M+26,y-76+cos(t*4)*5,19,'#ff92ad',ink,.27);
  shine(M-33,y-63+sin(t*3)*3,11);shine(M-9,y+54,10,paper,ink,.17)
  const statY=y+(ctl()-y)*.51;
  transform(M,statY,-.035);
  let text=relay?'TA 亲了 '+relay+' km，剩下的交给你':rival?'TA 用了 '+(rival/100).toFixed(2)+' 秒，能赢吗？':'距离见面还有 1314 km';
  pill(0,0,relay||rival?312:244,41,text,19,paper);
  end()
  const best=read(mode()+'time'),pb=read(mode()+'km');
  if(best||pb)write(best?'最快 '+(best/100).toFixed(2)+' 秒':'最远 '+pb+' km',M,ty-8,15,paper,5,ink)
  pill(70,ty,105,36,relay||rival?'退出挑战':hard?'地狱  ⇄':'普通  ⇄',17,hard?'#ff89ac':paper);
  bind(70,ty,122,50,'mode');roundButton(410,ty,'audio');
  let by=ctl()-min(11,(H-720)*.05)+3*sin(t*3);
  transform(M,by,0,1+sin(t*3)*.017);
  mainButton(0,0,relay?'按住接力':'按住亲嘴','play');end()
  write('松手躲障碍  ·  亲满 1314 公里',M,baseEdge-30,17,'white',5,ink);
}
function speedLines(power,t){
  transform(M,track());
  for(let i=0;i<32;i++){
    let u=(t*2+i*.526)%1,a=i*TAU/32,
      d=155+145*(1-u),len=40+70*abs(sin(7*i));
    transform(0,0,a);
    c.fillStyle=power?'#fffb7288':'#fff6';c.beginPath();c.moveTo(d,0);c.lineTo(d+len,5);c.lineTo(d+len,-5);c.fill();end()
  }
  end()
}
function particlesLayer(){
  for(let p of particles){
    let k=1-p.age/p.life,r=p.size*min(1,k*3);
    if(p.type==='heart')heart(p.x,p.y,r,pink,ink,p.r*.25)
    else if(p.type==='shine')shine(p.x,p.y,r*.65,p.color,ink,p.r)
    else {transform(p.x,p.y,p.r);box(-r*.3,-r*.2,r*.6,r*.4,1,p.color,ink,1.3);end()}
  }
}
function progress(g){
  const u=topEdge+39;
  box(13,u-18,101,36,20,paper,ink,3);
  for(let i=0;i<3;i++)heart(34+29*i,u+1,25,i<g.hp?pink:'#afb7d3',ink);
  roundButton(356,u,'audio');roundButton(411,u,'pause')
  const x0=25, w=400;
  const n=String(g.left);
  num(n,M-13,u+2,54,paper,8);num('km',M-10+n.length*14,u+12,22,yellow,5,ink,'left');
  const y=u+47;
  box(x0,y-9,w,18,10,paper,ink,4)
  box(x0+3,y-6,max(8,(w-6)*g.km/TARGET),12,7,pink)
  const pos=x0+clamp(g.km/TARGET*w,12,w-12);
  heart(x0+w,y,29,pink,ink,.2);sprite(11,pos,y-2,43,-.03)
  const low=g.seconds<=8;
  transform(58,u+88)
  box(-39,-15,78,30,16,low?pink:ink,ink,3);
  oval(-20,0,8.7,8.7,null,paper,2.4);
  stroke(paper,2,-20,-5,-20,0,-16,2);
  num(g.seconds+'s',11,0,22,low?'white':yellow);
  end()
  write('还差',137,u,14,paper,4,ink)
  if(g.boost>0||g.combo>1.25){
    const power=g.boost>0;
    pill(376,u+88,121,31,power?'无敌 '+g.boost.toFixed(1)+'s':'热吻 ×1.5',16,yellow)
  }
}
function dropLayer(g){
  let y=track(),top=topEdge+102;
  c.save();c.beginPath();c.rect(0,top,W,H-top);c.clip();
  for(let o of g.objects){
    if(o.passed&&!o.bypass)continue;
    let phase=1+(g.elapsed-o.at)/o.fall;
    if(phase<-.17||phase>2.5)continue;
    let fallY=mix(top,y,phase);
    if(fallY>H+110)continue;
    let safe=prize(o.id),urgent=phase>1-WARN&&phase<1.14&&!safe&&!o.shield&&!g.boost;
    const x=M+o.sign*12*sin(phase*Math.PI);
    transform(x,fallY);
    if(phase>1.08)c.globalAlpha=clamp((1.53-phase)*2.32);
    for(let k=0;k<5;k++){
      let len=63+abs(sin(k*25+g.elapsed*24))*50;
      stroke(safe?'#fff478bb':'#ffffff9c',k%2?5:2,k*14-28,-23,k*14-28,-len);
    }
    const rotation=sin(g.elapsed*8)*.133;
    if(safe){
      let gr=c.createRadialGradient(0,0,17,0,0,77);gr.addColorStop(0,'#fffc64');gr.addColorStop(1,'#fffc6400');
      oval(0,0,77,77,gr);shine(-48,-26,10);shine(47,24,12);
    }
    sprite(o.id,0,0,98,rotation);
    if(urgent&&g.held&&!o.passed&&g.stun<=0){
      transform(89,-21,-.12,1+.06*sin(25*clock))
      box(-29,-27,58,54,16,'#ff284d',ink,3.5)
      path('M-27 -6 L-39 2 L-27 8','#ff284d',ink,3.5)
      write('松！',5,-1,25,paper,0,ink,'center',50);end()
    }
    if(phase<=1.12){
      let bg=safe?yellow:urgent?'#ee2851':ink;
      box(-58,-87,116,33,16,bg,ink,2.8)
      write(o.shield&&!safe?'撞飞！':drops[o.id][0],0,-72,17,safe?ink:paper,0,ink,'center',103)
    }
    end()
  }
  c.restore()
}
function sceneActors(g){
  const t=clock, y=track(),o=g.next;
  const e=o?(o.at-g.elapsed)/o.fall:10;
  const risk=e<WARN&&!prize(o?.id)&&!o?.shield&&!g.boost;
  const hurt=g.stun>0||g.phase==='defeat';
  const boost=g.boost>0, kiss=g.contact, intro=sm(g.age/.35);
  const stretch=sm(g.stretch);
  let mood=hurt?'ouch':risk&&g.held?'panic':kiss?boost?'cool':'kiss':risk?'panic':'idle';
  const v=clamp((.4-e)*-15,-7,7);
  let scale=1.04+.07*stretch, x=mix(30,M-97*scale,stretch);
  if(g.phase==='play'&&g.elapsed<.35){x=mix(65,x,intro);scale=mix(1.37,scale,intro)}
  if(hurt)x=26+sin(t*34)*6;
  const bump=pulse/.16;
  for(let j=0;j<2;j++){
    const w=sin(t*5+j*1.44);
    goose(!!j,x,y+(1-stretch)*w*6+(hurt?18:0),scale,mood,t,v,stretch,hurt?-.18:.025*w, .6*bump+.25*sin(t*17))
  }
  if(kiss&&!hurt){
    heart(M,y-48+sin(t*7)*3,33+bump*18,pink,ink,.15*sin(t*9));
    for(let j of [-1,1])shine(M+j*(47+4*sin(t*9)),y-37,9,yellow,ink,j*.4)
  }
}
function playUI(g){
  const o=g.next,y=track();
  const until=o?(o.at-g.elapsed)/o.fall:5,good=o&&prize(o.id),boost=g.boost>0;
  const danger=!good&&until<WARN&&!o?.shield&&!boost;
  const label=boost?'按住乱亲！':g.stun?'撞嘴了！':danger?g.held?'快松手！':'躲好了！':good&&until<.8?'按住接住！':g.contact?'正在热吻':'按住亲嘴';
  let s=1+(!lessMotion&&danger?.03*sin(clock*24):0);
  transform(M,ctl(),0,s)
  mainButton(0,0,label,'play',danger||g.stun?pink:boost||good&&until<.8?'#51edff':yellow,286,69,30,g.held&&!g.stun)
  end()
  let subtitle=boost?'无敌时间  ·  障碍全撞飞！':g.elapsed<6?'按住亲嘴   ·   松手躲障碍':good?'接住奖励，离见面更近':'擦嘴躲过  +52 km';
  write(subtitle,M,baseEdge-26,17,paper,5,ink)
  const hintY=y+(ctl()-y)*.51;
  if(alerts.length){
    let {s,col,age,span}=alerts[0];
    transform(M,hintY,-.057,max(.1,pop(age/.19)));
    c.globalAlpha=clamp((span-age)*6);
    write(s,0,2,25,ink,8,ink,'center',381);
    write(s,0,-1,25,col,6,ink,'center',381);end()
  }else if(g.contact){
    transform(M,hintY,-.04)
    pill(0,0,189,36,g.combo>1.25?'再亲就缺氧了！':'贴贴中  +39 km/s',17,g.combo>1.25?yellow:paper);end()
  }else if(g.elapsed<2.1){
    pill(M,hintY,198,34,'长按任意处，别松手',17)
  }
}
function scenePlay(g){
  const boost=g.boost>0&&g.phase==='play';
  transform(0,0);
  if(boost){
    c.fillStyle='rgba(254,56,119,'+(.2+.07*sin(clock*12))+')';c.fillRect(0,0,W,H)
  }
  if(!lessMotion){
    if(boost||g.combo>1.25)speedLines(boost,clock);
    c.translate(shock*17*sin(clock*95),shock*23*sin(clock*70))
  }
  sceneActors(g);particlesLayer();dropLayer(g);comicFX(g);end()
  if(flash>0&&!lessMotion){
    c.fillStyle=g.stun?'#ff285c':'#fff';c.globalAlpha=flash*.84;c.fillRect(0,0,W,H);c.globalAlpha=1
  }
  progress(g);playUI(g)
  if(g.phase==='defeat'&&g.age>.27){
    transform(M,H*.35,-.08,max(.02,pop(g.age/.4)))
    write(g.hp===0?'嘴都撞麻了！':'时间到！',0,5,48,ink,11)
    write(g.hp===0?'嘴都撞麻了！':'时间到！',0,0,48,yellow,9);end()
  }
}
function finale(g){
  let y=track(),finish=g.phase==='finish',p=finish?0:g.age;
  const fly=sm((p-.32)/.43),smush=sm((p-.72)/.14),move=sm((p-.94)/.57);
  const retract=finish?sm(g.age/.4):1;
  const x=mix(118,33,retract)+move*85;
  const x2=mix(mix(118,27,retract),205,fly)-move*87;
  let slam=sin(sm((p-.7)/.28)*Math.PI);
  if(fly>.45&&!lessMotion)speedLines(true,clock)
  goose(false,x,y,1.11-.085*slam,smush?'love':retract>.54?'panic':'kiss',clock,0,move,slam*.2,slam)
  goose(true,x2,y-(fly-fly*fly)*145,1.11,fly>.5||retract<.5?'kiss':'love',clock,0,fly,-.07*(1-fly),slam)
  particlesLayer()
  transform(M,H*.28,-.06,1+.035*sin(clock*4));
  if(!g.win){
    write('还剩最后 1 公里',0,-48,26,paper,6)
    write('“这次换我来。”',0,6,37,yellow,9);
  }else{
    write('异地恋',0,-54,30,paper,7);
    write('变成本地恋啦！',0,2,47,yellow,10);
    heart(0,98,68+6*sin(clock*10));shine(-50,84,14);shine(50,103,16);
  }
  end();
  if(finish){
    mainButton(M,ctl(),g.age>2.4?'快松嘴啊！':'松手，等 TA 来',null,pink,324,72,29)
  }else if(g.win){
    pill(M,ctl(),276,51,'见面了，就别松手了。',21)
  }
  if(flash>0&&!lessMotion){c.globalAlpha=flash;c.fillStyle='white';c.fillRect(0,0,W,H);c.globalAlpha=1}
}
function stats(g,poster=false){
  const [title,verdictLine]=verdict(g),t=poster?1:clock,win=g.win;
  const sub=win?(g.from?'接力成功':g.hard?'地狱难度通关':'终于见面啦'):(g.from?'接力中断':lostTo+' 拆散了你们');
  let size=min(1,(baseEdge-topEdge-224)/486);
  let anchor=topEdge+(baseEdge-topEdge-200)*.50;
  transform(M,anchor,0,size);
  // A souvenir ticket with a live portrait.
  box(-185,-217,370,464,30,ink,ink,5);
  box(-185,-225,370,464,30,paper,ink,5)
  c.save();c.beginPath();c.roundRect(-182,-222,364,226,[28,28,0,0]);c.clip();
  c.fillStyle=gradient(-222,10,win?'#fd8fc1':'#68dbff',win?'#fff1c7':'#d7feff');c.fillRect(-185,-225,370,236)
  for(let i=0;i<17;i++) for(let k=0;k<10;k++)oval(i*25-190,-211+k*24,3,3,'#ffffff66')
  transform(-M,0)
  for(let right of [true,false]){
    goose(right,win?128:98,-65,1,win?right?'kiss':'love':right?'panic':'ouch',t,0,.7,right?-.12:.06)
  }
  if(win)heart(M,-119,39,pink,ink,-.18)
  else{stroke(ink,5,M-4,-86,M+7,-71,M-7,-57,M+4,-43)}
  end();end()
  stroke(ink,4,-184,4,184,4)
  transform(0,-212,-.055);pill(0,0,254,44,sub,20,win?yellow:pink,win?ink:paper);end();
  write(title,0,-164,34,win?pink:paper,7,ink);
  write(verdictLine,0,32,18,ink,0,ink,'center',335)
  c.setLineDash([4,6]);stroke('#bbb3bc',2,-158,57,158,57);c.setLineDash([])
  const big=win?g.elapsed.toFixed(2):String(g.left);
  const race=rival&&win;
  write(win?race?round(g.elapsed*100)<rival?'赢过 TA 啦！':'TA 更快一步':g.from?'你的接力用时':'见面用时':'离见面还差',0,82,17,'#593f6a');
  num(big,-14,126,61,pink);write(win?'秒':'km',big.length*14+3,137,21,pink,0,ink,'left');
  let nums=[(floor(g.km)-g.from)+' km',g.dodged+' 次',g.close+' 次'];
  for(let i=0;i<3;i++){
    let x=(i-1)*112;
    if(i)stroke('#d8cbd0',2,x-56,174,x-56,216)
    write(nums[i],x,185,20);write(['本次亲了','躲开障碍','极限缩脖'][i],x,211,14,'#6a637b')
  }
  if(record&&!poster){
    transform(140,75,.21);
    box(-37,-16,74,32,8,yellow,ink,2.8);write('新纪录',0,-1,17);end()
  }
  end()
}
function results(g){
  c.fillStyle='#17133543';c.fillRect(0,0,W,H);
  const f=max(.05,pop(g.age/.28));
  transform(M,H/2,0,f);c.translate(-M,-H/2);stats(g);end()
  roundButton(35,topEdge+36,'home');roundButton(415,topEdge+36,'audio')
  const y=baseEdge-143;
  mainButton(M,y,'再亲一次','retry',yellow,325,63,29)
  mainButton(137,y+81,g.from||g.win||g.km<1?'分享挑战':'发给 TA 接力','share',pink,194,50,19)
  mainButton(324,y+81,'晒战绩','photo',paper,153,50,19)
  if(g.age<.26)buttons=[]
}
function makePoster(){
  const tmp=document.createElement('canvas'),prev=c,ht=H,top=topEdge,base=baseEdge;
  tmp.width=1080;tmp.height=1920;H=baseEdge=800;topEdge=0;
  c=tmp.getContext('2d');c.scale(2.4,2.4);setupPen();
  world(game.win?1:0,2);stats(game,true);
  transform(M,658,-.04);c.drawImage(art.logo,-130,-93,260,174);end();
  write('异地恋，亲个嘴怎么了！',M,761,21,paper,6,ink);
  H=ht;topEdge=top;baseEdge=base;c=prev;return tmp.toDataURL()
}
function pausedLayer(){
  buttons=[];c.fillStyle='#141531a0';c.fillRect(0,0,W,H);
  let y=H/2;
  box(42,y-210,366,425,29,paper,ink,5)
  transform(M,y-208,-.05);pill(0,0,225,57,'通话已暂停',26,yellow);end()
  let rows=[[0,'障碍来了，松手缩脖'],[9,'按住接爱心，加 100 公里'],[10,'接住星星，无敌乱亲 3 秒']];
  for(let i=0;i<3;i++){
    const yy=y-142+i*61;
    sprite(rows[i][0],93,yy,48,-.11);
    write(rows[i][1],133,yy,17,ink,0,ink,'left',253)
  }
  mainButton(M,y+63,'继续亲嘴','pause',yellow,289,61,27)
  mainButton(151,y+151,'重来','retry',paper,134,47,19)
  mainButton(300,y+151,'回到首页','home',paper,136,47,19)
  roundButton(409,topEdge+40,'audio')
}
function draw(){
  buttons=[];
  if(!game){renderMenu();return}
  world(night,clock)
  switch(game.phase){
    case 'play':case 'defeat':scenePlay(game);break;
    case 'finish':case 'reunion':finale(game);break;
    case 'result':results(game);break;
  }
  if(paused)pausedLayer();
  if(toastTime>0)pill(M,H*.55,270,51,toast,20,ink,paper)
}
function comicFX(g){
  const y=track();
  if(impact){
    const {age,id}=impact,t=age/.56;
    const alpha=clamp((1-t)*3);
    transform(M,y-56-150*t,0,.65+.35*pop(t*3));
    c.globalAlpha=alpha;
    if(t<.55&&!lessMotion){
      transform(0,25,-.06,t*1.8+.3)
      path('M-120 -24 L-69 -42 L-112 -118 L-38 -68 L-17 -130 L10 -71 L78 -124 L63 -53 L131 -64 L89 -4 L146 65 L55 51 L14 105 L-50 55 L-134 77 L-84 21Z',yellow,ink,4.5)
      end()
    }
    sprite(id,0,12,112-t*51,t*5);
    transform(-90,-37,-.25)
    write('哐！',0,4,50,ink,10);write('哐！',0,0,50,'#ff405e',7);end();
    end()
  }else if(cheer>0&&(!g.next||g.next.at-g.elapsed>g.next.fall*.67)){
    const t=1-cheer/.48;
    transform(M,y-119-81*t,-.11,.7+.42*pop(t*3));
    c.globalAlpha=clamp((1-t)*3);
    const label=g.kisses%3===0?'啵啵！':'啵！';
    write(label,12,6,48,ink,10);write(label,12,1,48,yellow,8);
    end()
  }
  if(g.boost>0){
    const t=clock*4;
    for(let i=0;i<10;i++){
      const a=i*TAU/10+t;
      shine(M+cos(a)*184,y+sin(a)*102,9+4*sin(t*4+i),yellow,ink,a)
    }
    if(g.boost>2.43){
      transform(M,H*.29,-.09,max(.1,pop((3-g.boost)*6)));
      write('恋爱脑觉醒！',8,6,42,ink,10);
      write('恋爱脑觉醒！',8,0,42,yellow,8);end()
    }
  }
}

init();
