// Run with node --test. No packages, DOM or sound device needed.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'..','rules.js'),'utf8');
const {Round,prize,WARN}=Function(script+'\nreturn {Round, prize, WARN}')();

function play(g,button,until=60){
  for(let i=0;i<until*120;i++){
    g.set(button(g));
    g.advance(1/120);
    assert.ok(g.km>=g.from && g.km<=1314);
    if(g.phase==='result')break;
  }
  return g
}
test('Holding continuously loses all three hearts',()=>{
  const g=play(new Round(),()=>true);
  assert.equal(g.hp,0);assert.equal(g.hits,3);assert.equal(g.win,false);
  assert.ok(g.elapsed<9 && g.km>0)
});
test('Inactive player gets a timeout, not a free win',()=>{
  const g=play(new Round(),()=>false);
  assert.equal(g.hp,3);assert.equal(g.km,0);assert.equal(g.phase,'result')
});
test('A relay starts at the sent distance. Release completes the last kilometre',()=>{
  const g=play(new Round(false,1312),()=>true,4);
  assert.equal(g.left,1);assert.equal(g.phase,'finish');
  play(g,()=>false);
  assert.ok(g.win);assert.equal(g.left,0);assert.equal(g.phase,'result')
});
test('A caught star protects all crossings whose warning was hidden',()=>{
  const hits=[];
  const g=new Round(false,0,(id,obj)=>{if(id==='hit')hits.push(obj)});
  g.objects=[{id:10,at:.6,fall:1},{id:0,at:3.75,fall:1},{id:1,at:4.8,fall:1}];
  play(g,()=>true,5);
  assert.deepEqual(hits.map(o=>o.id),[1]);assert.equal(g.hp,2)
});
for(const hard of [false,true])test('Both a cautious and close dodge route can win on '+(hard?'hard':'normal'),()=>{
  let seed=1234;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(const late of [false,true]){
    for(let i=0;i<40;i++){
      const g=play(new Round(hard,0,()=>{},random),g=>{
        const o=g.next;
        if(g.phase!=='play')return false;
        if(!o||prize(o.id)||o.shield||g.boost>0)return true;
        return o.at-g.elapsed>(late?.134*o.fall+.12:WARN*o.fall-.20)
      });
      assert.equal(g.hp,3);assert.ok(g.win);assert.ok(g.dodged>0);
      if(late)assert.ok(g.close>0)
    }
  }
})
test('A last-second dodge still leaves the reunion gesture to the player',()=>{
  const g=new Round(false,1298);
  g.bonus(52);
  assert.equal(g.left,2);
  play(g,()=>true,.5);
  assert.equal(g.phase,'finish');
  assert.equal(g.left,1);
  play(g,()=>false,6);
  assert.ok(g.win)
})
