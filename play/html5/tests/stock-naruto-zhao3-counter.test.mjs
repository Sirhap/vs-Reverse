import test from "node:test";
import assert from "node:assert/strict";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {startCpuNarutoZhao3,stepCpuNarutoZhao3} from "../core/stock-cpu-naruto-zhao3.mjs";
import {sampleZhao3Counter,combineZhao3Contacts,stepInterruptedZhao3} from "../core/stock-naruto-zhao3-counter.mjs";
import fs from "node:fs";
const json=JSON.parse(fs.readFileSync(new URL("../assets/naruto-zhao3/manifest.json",import.meta.url)));
const [a,,,d,x,y]=json.marker.body,[sx,,,sy,dx,dy]=json.source.outer;
const body={x:(dx+x*sx/65536)/20,y:(dy+y*sy/65536)/20,width:1319*a*sx/(65536**2*20),height:810*d*sy/(65536**2*20)};
const rows=json.frames.map(r=>({...r,body}));
const ctx={mode:22,animation:true,trackQi:true}, spawn=(id,slot,x,facing)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi:0});
function pair(frame,j=1){
  const a=spawn("ichigo","p1",470,1),b=spawn("naruto","p2",500,-1);
  let s=startCpuNarutoZhao3(b,{zhao3:true},{mode:22,actionEnabled:true});
  while(s.frame<frame)s=stepCpuNarutoZhao3(s,{worldRan:true,animation:true});
  const f=j===1?131:148;
  return [{...a,active:"attack",actionLabel:j===1?"砍1":"砍2",actionState:10,frame:f,cachedBodyFrame:f},
    {...b,active:"zhao3",zhao3State:s,zhao3Cell:rows.find(r=>r.frame===frame),actionState:11,actionLabel:"招3",frame,cachedBodyFrame:frame,steel:s.steel}];
}
test("J1/J2 into 招3 steel: 65% HP, 40% energy, original second velocity, signed ongoing action and no false overload at exact zero",()=>{
  for(const [j,power,kick] of [[1,40,3],[2,50,2]]){
    const [a,b]=pair(493,j);
    const r=sampleZhao3Counter(a,{...b,energy:power*.4},ctx);
    assert(r);assert.deepEqual([r.p2.hp,r.p2.energy,r.p2.energyOverLoad,r.p2.energyCooldown,r.p2.hitGap,r.freeze],[1000-power*.65,0,false,24,4,24]);
    assert.deepEqual([r.p2.vec2X,r.p2.damping2X,r.p2.actionLabel,r.p2.zhao3State,r.contacts[0].effectSoundId],[kick,kick*.1*3,"招3",b.zhao3State,31]);
    assert.deepEqual([r.p1.qi,r.p2.qi],[power*.17,power*.08]);
    assert.equal(sampleZhao3Counter(a,{...b,energy:power*.4-.001},ctx).p2.energyOverLoad,true);
    assert.equal(sampleZhao3Counter(a,{...b,hitGap:1},ctx),null);
    assert.equal(sampleZhao3Counter(a,{...b,hp:power*.65},ctx),null);
  }
});
test("ordinary interruption once steel drops, including airborne -3, hurt visuals and airborne recovery; cold and disjoint markers reject",()=>{
  const [a,b]=pair(497); const air={...b,y:560,inAir:true,grounded:false,vecY:-18};
  const r=sampleZhao3Counter(a,air,ctx);
  assert.deepEqual([r.p2.hp,r.p2.active,r.p2.frame,r.p2.vecY,r.p2.steel,r.freeze],[960,"zhao3-interrupted",1033,-3,false,3]);
  let victim=r.p2, frames=[victim.frame];
  for(let i=0;i<160&&victim.active==="zhao3-interrupted";i++){
    victim=stepInterruptedZhao3(victim,{animation:i%2===1});
    frames.push(victim.frame);
  }
  assert(frames.includes(1040));assert.equal(victim.active,"move");assert.equal(victim.zhao3State,null);
  assert.equal(sampleZhao3Counter(a,{...b,cachedBodyFrame:496},ctx),null);
  assert.equal(sampleZhao3Counter({...a,x:100},b,ctx),null);
  assert.equal(sampleZhao3Counter(a,{...b,zhao3State:{}},ctx),null);
  assert.equal(sampleZhao3Counter(a,{...b,steel:true,energyOverLoad:true},ctx).p2.hp,960);
});
test("simultaneous hits use pre-hit samples; neither victim overwrites the other's gauge, last source freeze wins",()=>{
  const [a,b]=pair(496);const r=sampleZhao3Counter(a,b,ctx);
  const f={p1:{...a,hp:970,qi:2.4,active:"zhao3-hurt"},p2:{...b,qi:5.1},freeze:3,contacts:[{id:"zh3"}]};
  const t=combineZhao3Contacts(a,b,r,f);
  assert.deepEqual([t.p1.hp,t.p2.hp,t.p1.active,t.p2.active,t.freeze,t.contacts.map(x=>x.id)],[970,960,"zhao3-hurt","zhao3-interrupted",3,["k1","zh3"]]);
  assert(Math.abs(t.p1.qi-9.2)<1e-12&&Math.abs(t.p2.qi-8.3)<1e-12);
});
