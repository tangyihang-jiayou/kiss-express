'use strict';
// World coordinates are in 450-wide drawing units. Both actors share a mirrored rig.
const ink='#151433', pink='#ff2666', yellow='#ffdf2a', paper='#fffef4';
const TAU=Math.PI*2, {sin,cos,abs,min,max,floor,ceil,round,sqrt}=Math;
const clamp=(n,a=0,b=1)=>min(b,max(a,n)), mix=(x,y,k)=>x+(y-x)*k;
const sm=t=>clamp(t)**2*(3-2*clamp(t));
const pop=t=>1-Math.pow(1-clamp(t),3)*cos(t*5);
const canvas=document.getElementById('play');
let c=canvas.getContext('2d',{alpha:false}), W=450, H=800, M=225;
const art={}, paths=new Map();
function path(d,fill,line=ink,b=4) {
  let a=paths.get(d);
  if(!a){a=new Path2D(d); paths.set(d,a)}
  if(fill){c.fillStyle=fill;c.fill(a)}
  if(line){c.strokeStyle=line;c.lineWidth=b;c.stroke(a)}
}
function oval(x,y,w,h,col,line=null,b=4,rot=0){
  c.beginPath(); c.ellipse(x,y,w,h,rot,0,TAU);
  if(col){c.fillStyle=col;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=b;c.stroke()}
}
function box(x,y,w,h,r,f,l=null,b=4){
  c.beginPath();c.roundRect(x,y,w,h,min(r,w/2,h/2));
  if(f){c.fillStyle=f;c.fill()}
  if(l){c.strokeStyle=l;c.lineWidth=b;c.stroke()}
}
function stroke(col,b,...p){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.strokeStyle=col;c.lineWidth=b;c.stroke()
}
function gradient(y,Y,a,b){
  let g=c.createLinearGradient(0,y,0,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g
}
function transform(x,y,r=0,s=1,sy=s){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,sy)}
function end(){c.restore()}
function write(s,x,y,size,color=ink,b=0,edge=ink,align='center',limit=440,font='Heavy'){
  c.textAlign=align;c.textBaseline='middle';
  c.font=size+'px '+font+', Pop, "PingFang SC", "Microsoft YaHei", sans-serif';
  if(b){c.strokeStyle=edge;c.lineWidth=b;c.strokeText(s,x,y,limit)}
  c.fillStyle=color;c.fillText(s,x,y,limit)
}
function num(s,x,y,size,col='white',b=0,edge=ink,align='center'){
  write(s,x,y,size,col,b,edge,align,450,'Pop')
}
function heart(x,y,size,col=pink,out=ink,r=0){
  transform(x,y,r,size/40)
  path('M0 18 C-3 15 -21 5 -20 -7 C-19 -18 -6 -22 0 -12 C7 -23 21 -17 20 -6 Q20 4 0 18Z',col,out,3)
  if(col!==ink)oval(-11,-9,4.2,2.4,'#fff9',null,0,-.67)
  end()
}
function shine(x,y,r=12,fill=yellow,out=ink,rot=0){
  transform(x,y,rot,r/12)
  path('M0 -14 Q2 -2 11 0 Q2 2 0 14 Q-2 2 -11 0 Q-2 -2 0 -14Z',fill,out,2.5)
  end()
}
const cells=[
  [15,45,342,345],[358,34,361,348],[742,57,332,334],
  [6,446,367,270],[380,406,274,324],[706,396,372,333],
  [21,733,320,357],[343,746,366,330],[712,742,366,356],
  [6,1126,358,287],[364,1096,332,326],[696,1144,383,241],
];
function sprite(i,x,y,size,r=0){
  const [a,b,w,h]=cells[i], z=size/max(w,h);
  transform(x,y,r,z)
  c.drawImage(art.drops,a,b,w,h,-w/2,-h/2,w,h)
  end()
}

function bow() {
  path('M-3 -3 C-31 -33 -41 -28 -40 -6 S-36 24 -4 7 Q5 2 4 0Z','#ff4b82')
  path('M3 -3 C31 -33 40 -24 40 -4 S33 25 4 7 Q-4 2 -4 0Z','#ff4b82')
  path('M-35 7 Q-26 11 -5 1 L-5 8 Q-33 22 -35 7 M36 7 Q26 10 6 0 L6 8 Q29 22 36 7','#e8155c',null)
  for(let a of [-1,1]){
    oval(a*30,-11,3.8,3.8,paper);oval(a*23,4,3.2,3.2,paper);
    stroke('#a91c58',3,a*9,1,a*17,-3)
  }
  box(-9,-10,18,22,7,'#ff164e',ink,3.5)
  oval(-3,-4,2.8,2.8,'#ffadb4')
}
function cap(){
  path('M-34 -1 Q-61 -8 -72 2 C-81 15 -54 16 -28 13Z','#2d89ec')
  path('M-42 7 Q-43 -30 -7 -32 Q22 -35 31 -4 Q-5 -11 -42 7Z','#31d5ff')
  path('M-39 4 Q-36 -19 -16 -26 Q-30 -14 -25 -1Z','#4398ff',null)
  path('M-9 -31 Q4 -26 7 -9',null,'#246ecb',2.7)
  path('M-41 3 Q-4 -14 32 -7 L34 2 Q-5 -4 -40 13Z','#368dec',ink,3.5)
  oval(-10,-32,6,3.4,yellow,ink,2.7)
  heart(-11,-19,14,yellow,ink,-.2)
  stroke('#aff4ff',3,-29,-15,-25,-19)
}
function neck(x,y,foot,right,t,stretch){
  const q=sin(t*4+(right?1:0)), bend=22*q*(1-stretch), dx=x-9
  function curve(w,color,off=0){
    c.beginPath()
    c.moveTo(-22,foot+32+off)
    c.bezierCurveTo(104+q*9,foot-12+off,-55+bend,y+69+off,dx,y+8+off)
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  curve(63,ink);curve(54,'#b9c9ed');curve(45,right?'#fff8e2':'#fffefb',-4.3)
  // A round belly and the far wing peeking in from each rooftop.
  transform(1,foot+5+q*3,stretch*.13)
  path('M-65 -25 Q-9 -77 33 -51 Q85 -30 79 37 Q73 109 -10 112 L-65 110Z',right?'#fff5dc':'#fafafe',ink,5)
  path('M-57 8 C-8 41 61 30 76 4 C85 56 48 129 -57 91Z','#c7d6fa',null)
  path('M-44 36 Q-10 -6 40 -33 Q67 -42 55 -15 C75 -20 79 -1 62 9 C78 16 64 34 45 34 Q20 54 -44 57Z','#fffdfa',ink,4.5)
  path('M-8 42 Q37 38 61 17 Q54 29 40 30 Q36 41 -8 46Z','#c6d9fe',null)
  path('M55 -15 L42 -7 M61 9 L49 14',null,ink,3)
  end()
}
function eye(right,mood,blink,watch,t){
  transform(13,-5)
  if(mood==='ouch'){
    stroke(ink,6,-10,-10,10,10);stroke(ink,6,10,-10,-10,10)
  }else if(mood==='love'){
    heart(0,0,33,'#ff2962',ink,.08)
    shine(-10,-18,6,'#ffe56c',ink)
  }else if(mood==='cool'){
    path('M-36 -19 L29 -19 L26 -3 Q24 13 10 14 L-11 13 Q-26 9 -26 -9 L-37 -11Z',ink)
    path('M-21 -13 L-10 -13 L-20 3Z M-1 -13 L6 -13 L-8 8 L-15 8Z','#6ddfff',null)
  }else if(mood==='kiss'||blink){
    path('M-14 -7 Q-6 8 12 -4',null,ink,5)
    if(right){stroke(ink,3,-12,-4,-19,-2);stroke(ink,3,-6,0,-11,5)}
    if(mood==='kiss') path('M-18 -20 Q-10 -24 -4 -19',null,ink,3.5)
  }else{
    let scared=mood==='panic', wide=scared?18:15
    oval(0,0,wide,wide+1.7,'white',ink,3.8)
    let px=scared?3:6,py=scared?-7:watch
    oval(px,py,scared?4:8,scared?5:9,ink)
    oval(px-2,py-3,scared?1.3:2.75,scared?1.3:2.75,'white')
    if(right){stroke(ink,3.3,-12,-11,-17,-18);stroke(ink,3.3,-6,-15,-8,-22)}
    if(scared)path('M-18 -23 Q-11 -32 -3 -28',null,ink,4)
    else path('M-15 -23 Q-9 -27 -3 -24',null,ink,3.3)
  }
  end()
}
function bill(mood,t,press){
  const hurt=mood==='ouch', panic=mood==='panic', kiss=mood==='kiss'||mood==='cool'
  transform(33,9,hurt?.14:0,1+(kiss?.075:0)-press*.06,1+press*.28)
  if(hurt||panic){
    path('M0 -7 C24 -11 48 -42 63 -24 Q71 -11 45 -6 Q11 -3 45 9 C76 13 64 40 44 31 Q12 11 -2 10Z','#ff8c24',ink,4.5)
    path('M12 -9 L49 -5 Q23 1 49 10 Q5 11 12 -9Z','#7e2442',ink,3)
    oval(24,-16,3.6,2,ink)
    oval(43,-24,9,2,'#fff6b8',null,0,-.37)
  }else{
    path('M1 -10 C23 -11 30 -21 49 -20 C63 -20 69 -6 56 0 C72 10 59 24 41 19 Q24 15 6 13 Q-5 8 1 -10Z','#ffad26',ink,4.3)
    path('M6 7 Q27 8 48 10 Q55 11 60 6 Q61 25 38 16 Q12 11 6 7Z','#ff681e',null)
    path('M26 2 Q43 -1 56 0',null,ink,3.5)
    oval(16,-4,3.2,1.9,'#8c3e26',null,0,-.15)
    oval(41,-13,10,2.7,'#fff2a2',null,0,-.16)
  }
  end()
}
// x is measured inward from the actor's side of the screen.
function goose(right,x,y,s,mood,t,watch=0,stretch=0,tilt=0,press=0){
  transform(right?W:0,0,0,right?-1:1,1)
  const wave=sin(t*4.1+(right?1.2:0)), hurt=mood==='ouch';
  neck(x,y,y+H*.215,right,t,stretch)
  transform(x,y,tilt,s)
  const face='M-48 -12 Q-42 -44 -14 -48 Q25 -55 43 -24 Q49 -13 47 2 C57 29 32 46 8 44 C-18 48 -53 35 -54 10 Q-56 0 -48 -12Z';
  // Keep a dark contour between the face and its elastic neck.
  path(face,'#bfcef4',ink,4.7)
  path('M-49 -9 C-27 -64 37 -54 45 -6 C48 17 35 33 5 35 Q-26 35 -52 13 Q-55 0 -49 -9Z',right?'#fff8e2':'#fffefb',null)
  path('M-43 18 Q-39 31 -39 36 L-9 42 L-4 27Z',right?'#fff8e2':'#fffefb',null)
  path(face,null,ink,4.7)
  if(hurt){
    path('M-43 -13 Q2 -39 33 -23 Q34 -9 25 2 L-35 9Z','#ad98f95e',null)
    for(let i=0;i<4;i++) stroke('#63538e',2,-28+i*7,-16,-27+i*7,-6)
  }
  oval(-12,13,16,9,mood==='kiss'||mood==='love'?'#ff7795':'#ffa8b3',null,0,-.16)
  for(let i=0;i<3;i++) stroke('#f95379',1.9,-22+i*7,16,-19+i*7,11)
  eye(right,mood,(t+(right?.72:0))%3.35<.115,watch,t)
  bill(mood,t,press)
  if(right){transform(-20,-42,-.34+.08*wave,.98);bow();end()}
  else{transform(-13,-38,.1+.04*wave,1);cap();end()}
  if(mood==='panic'||hurt){
    transform(-51,-12+wave*6,-.38)
    path('M0 -10 C-27 23 20 20 0 -10Z','#4de3ff',ink,3)
    oval(-3,4,2,3,'white');end()
  }
  end();end()
}
