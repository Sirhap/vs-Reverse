import test from "node:test";
import assert from "node:assert/strict";
import {resolveNarutoZhao3Sample} from "../core/stock-naruto-zhao3-contact.mjs";
import {stepNarutoZhao3Victim} from "../core/stock-naruto-zhao3-victim.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {createStockGuard,ICHIGO_GUARD_PROFILE} from "../core/stock-guard.mjs";
import {readFileSync} from "node:fs";
const manifest=JSON.parse(readFileSync(new URL("../assets/naruto-zhao3/manifest.json",import.meta.url)));
const local=(m)=>({x:(-13+m[4])/20,y:(-478+65582*m[5]/65536)/20,
  width:1319*m[0]/65536/20,height:810*m[3]*65582/65536**2/20});
const hit=(id)=>({id,...manifest.hits[id],rect:local(manifest.marker[id])});
const mk=(id,x,face,slot)=>({...createLocalStockActor(id,{x,y:570,facing:face,slot}),energy:100,qi:0,fzqi:100});
const z=(frame)=>({...mk("naruto",490,-1,"p2"),active:"zhao3",actionLabel:"招3",actionState:11,frame,cachedBodyFrame:frame});
const ctx={mode:22,animation:true,trackQi:true};
const resolve=(p1,p2,id)=>resolveNarutoZhao3Sample(p1,p2,ctx,hit(id));
test("real 招3 middle uses grounded -13 launch and can hit again only after four fighter callbacks",()=>{
  const target=mk("ichigo",460,1,"p1"),contact=resolve(target,z(496),"zh3");
  assert.deepEqual([contact.p1.hp,contact.p1.frame,contact.p1.vecX,contact.p1.vecY,contact.freeze],[970,777,-10,-13,3]);
  assert(contact.contacts[0].hitRect.width>0);
  let p=contact.p1;
  for(let i=0;i<8;i++){
    assert.equal(resolve(p,z(504),"zh32"),null);
    p=stepNarutoZhao3Victim(p,{animation:i%2===1});
  }
  assert(p.inAir&&p.y<530&&p.canBeHit);
  const next=resolve(p,{...z(504),x:p.x+12,y:p.y},"zh32");
  assert.deepEqual([next.p1.hp,next.p1.vecY,next.p1.active,next.freeze],[910,-3,"zhao3-fly",24]);
});
test("a finisher can independently hit, bounce, fall down and naturally get up with actual input still locked until recovery",()=>{
  let r=resolve(mk("ichigo",460,1,"p1"),z(504),"zh32"),p=r.p1;
  assert.deepEqual([p.hp,p.facing,p.vecX,p.vecY,p.actionState,r.freeze],[940,1,-8,0,22,24]);
  const frames=new Set(),events=[];
  for(let n=0;n<240&&p.active!=="move";n++){
    frames.add(p.frame);events.push(...p.zhao3Events);p=stepNarutoZhao3Victim(p,{animation:n%2===0});
  }
  assert.deepEqual([p.active,p.frame,p.hp],["move",1,940]);
  for(const frame of [777,790,795,805,814,823])assert(frames.has(frame),"Missing authored "+frame);
  assert(events.some(e=>e.type==="victim-voice"&&e.soundId===2)&&events.some(e=>e.type==="normal-floor")&&events.some(e=>e.type==="low-floor"));
});
test("standing front guard uses source chip, spend, hold and effect; rear guard actually gets hurt",()=>{
  const base=mk("ichigo",460,1,"p1");
  const guard={...base,...createStockGuard(base,{profile:ICHIGO_GUARD_PROFILE}),active:"guard",pose:"guard",actionState:20,
    actionLabel:"防御",frame:756,cachedBodyFrame:756,defenseActive:true};
  for(const [frame,id,cost,chip,hold,gap] of [[496,"zh3",6,1.5,5,4],[504,"zh32",12,3,10,8]]){
    const r=resolve(guard,z(frame),id);
    assert.deepEqual([r.contacts[0].kind,r.p1.hp,r.p1.energy,r.p1.defenseHold,r.p1.hitGap],["block",1000-chip,100-cost,hold,gap]);
    assert.equal(resolve({...guard,energy:cost-1},z(frame),id),null);
  }
  assert.equal(resolve({...guard,facing:-1},z(496),"zh3").p1.hp,970);
  assert.equal(resolve({...guard,x:80},z(496),"zh3"),null);
  assert.equal(resolve({...guard,cachedBodyFrame:null},z(496),"zh3"),null);
});
test("only touching a side at strictly less than 100 units recoils the owner; release latch lasts one animation",async()=>{
  const base=mk("ichigo",460,1,"p1"),p2=z(496);
  assert.equal(resolve(base,p2,"zh3").p2.vec2X??0,0);
  const r=resolve({...base,isTouchSide:true},p2,"zh3");
  assert.deepEqual([r.p2.vec2X,r.p2.vec2Y,r.p2.damping2X,r.contacts[0].sourceAction,r.contacts[0].effectFacing],
    [14,0,.3*.5*6,"naruto-zhao3",-1]);
  const {releaseNarutoZhao3HurtResume}=await import("../core/stock-naruto-zhao3-victim.mjs");
  let p=r.p1;
  for(let n=0;n<100&&p.active!=="move";n++)p=stepNarutoZhao3Victim(p,{animation:n%2===0});
  assert.equal(p.canBeHit,false);assert.equal(releaseNarutoZhao3HurtResume(p,false),p);
  assert.equal(releaseNarutoZhao3HurtResume(p,true).canBeHit,true);
  for(const ctxPatch of [{animation:false},{mode:21},{suppressContacts:true},{timeoutHpLocked:true}])
    assert.equal(resolveNarutoZhao3Sample(base,p2,{...ctx,...ctxPatch},hit("zh3")),null);
  assert.equal(resolve({...base,hp:30},p2,"zh3"),null);
});

test("a warm #642 jump body above ground remains a valid air target, not a grounded copy",()=>{
  const p={...mk("ichigo",460,1,"p1"),y:503,grounded:false,inAir:true,active:"move",pose:"jump",frame:69,cachedBodyFrame:69};
  assert.equal(resolve(p,{...z(496),y:503},"zh3").p1.vecY,-10);
  assert.equal(resolve(p,{...z(504),y:503},"zh32").p1.vecY,-3);
  assert.equal(resolve({...p,frame:790,cachedBodyFrame:790},{...z(496),y:503},"zh3"),null);
});
