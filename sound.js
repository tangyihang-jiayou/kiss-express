'use strict';
function read(key,fallback=0){try{return Number(localStorage.getItem('kiss:'+key))||fallback}catch{return fallback}}
function save(key,val){try{localStorage.setItem('kiss:'+key,String(val))}catch{}}
const sound={
  off:!!read('mute'),
  start(){
    try{
      if(!this.a){
        const ctx=new (window.AudioContext||window.webkitAudioContext)();
        this.a=ctx;
        this.master=ctx.createGain();this.master.gain.value=this.off?0:.74;
        this.master.connect(ctx.destination);
        for(let [key,url] of Object.entries(sounds)){
          fetch(url).then(r=>r.arrayBuffer()).then(buff=>ctx.decodeAudioData(buff))
            .then(s=>{this[key]=s}).catch(()=>{})
        }
        const noise=this.noise=ctx.createBuffer(1,ctx.sampleRate*.34,ctx.sampleRate);
        const arr=noise.getChannelData(0);
        for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
      }
      if(this.a.state!=='running')this.a.resume().catch(()=>{})
    }catch{}
  },
  toggle(){
    this.start();this.off=!this.off;save('mute',+this.off);
    if(this.master)this.master.gain.value=this.off?0:.74;
    this.play('tap')
  },
  blip(f,to,len,vol,type='sine',delay=0){
    const a=this.a, t=a.currentTime+delay, osc=a.createOscillator(),gain=a.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+len);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    osc.connect(gain);gain.connect(this.master);osc.start(t);osc.stop(t+len+.02)
  },
  clip(buffer,vol=1,rate=1,delay=0){
    if(!buffer)return;
    const a=this.a, source=a.createBufferSource(),gain=a.createGain();
    source.buffer=buffer;source.playbackRate.value=rate;
    gain.gain.value=vol;source.connect(gain);gain.connect(this.master);source.start(a.currentTime+delay)
  },
  play(id,n=0){
    if(!this.a||this.off)return;
    const b=this.blip.bind(this);
    switch(id){
      case 'tap':b(570,1010,.12,.24);break;
      case 'out':b(190,760,.21,.11,'triangle');break;
      case 'in':b(680,155,.14,.19);break;
      case 'kiss':this.clip(this.smack,1.1,1+(n%3)*.095);b(360,185,.12,.28);break;
      case 'tick':b(770+n*90,960+n*95,.068,.08);break;
      case 'warn':b(391,332,.12,.11,'square');break;
      case 'hit':this.clip(this.noise,.065,1.9);
        b(266,40,.35,.38,'triangle');break;
      case 'close':b(450,1430,.24,.19);b(1680,2050,.22,.09,'sine',.10);break;
      case 'collect':case 'smash':
        b(170,1300,.19,.3);b(785,1710,.3,.17,'triangle',.07);b(1610,2130,.37,.12,'sine',.15);break;
      case 'defeat':b(382,50,.78,.17,'sawtooth');break;
      case 'finish':b(1060,1020,1.3,.14);b(1065,1030,1.4,.14);break;
      case 'finalKiss':this.clip(this.smack,1.28,.8);this.clip(this.smack,.52,1.36,.22);
        for(let i=0;i<12;i++)b(920+Math.random()*1000,2200,.43,.065,'sine',.18+i*.05);break;
    }
  }
};
const sounds={smack:'assets/smack.mp3'};
