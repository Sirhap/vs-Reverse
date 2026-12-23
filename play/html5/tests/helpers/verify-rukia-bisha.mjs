import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export function recordBishaAudio(){
  const trace=[],orig=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    const played=Reflect.apply(orig,this,args),b=this.buffer;if(!this.loop&&b){
      const id=({"1/13248":8,"2/55296":284,"2/48288":285,"1/11291":82,"1/9216":6,"1/33888":19})[b.numberOfChannels+"/"+b.length];
      if(id)trace.push(id);
    }return played;
  };Object.defineProperty(window,"__nativeBishaAudio",{get:()=>trace.slice()});
}
export async function verifyRukiaBisha({p,until,down,up,approach}){
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
  if(process.env.BVN_RUKIA_BISHA_LINK==="1"){
    // Hold J throughout the authentic 1→2→3 chain; add I inside the grant.
    await down("j");await until(w=>w.g.r.p1Mode==="j3"&&w.g.r.p1.frame>=220,"J3 super grant",{step:8});
    await down("i");await until(w=>w.g.r.p1Mode==="ground-bisha","J3 switched to super",{step:8});
    await up("i");await up("j");await until(idle,"J3 cast recovered",{step:55});
    const req=(await rows()).flatMap(r=>r.events).find(e=>e.type==="bisha-request");
    assert.equal(req.from,"j3");assert(req.grantFrame>=220&&req.grantFrame<=235);
    const hit=(await rows()).some(r=>r.bishaContact),audio=await p.evaluate(()=>window.__nativeBishaAudio);
    assert.deepEqual(audio,hit?[8,284,285,82,6]:[8,284,285,82]);
    console.log(JSON.stringify({nativeBishaCancel:req.from,grant:req.grantFrame,hit,audio}));
  }
  const low=process.env.BVN_RUKIA_BISHA_LOW==="1";
  if(low){await approach();await reachRukiaLowHp(p);await until(w=>idle(w)&&w.g.r.p2.hp===10,"ten-HP practice target");}
  const before=(await rows()).at(-1).world,audioStart=await p.evaluate(()=>window.__nativeBishaAudio.length);
  async function cast(){
    await down("i");await until(w=>w.g.r.held.i&&w.g.r.p1Mode==="ground-bisha","trusted neutral I cast");await up("i");
    await until(w=>w.g.r.bishaScreen?.frame>=4,"native cut-in");
    if(process.env.BVN_RUKIA_BISHA_SHOT)await p.locator("#duel").screenshot({path:process.env.BVN_RUKIA_BISHA_SHOT});
    // Wait for the native face AND additive #842 to finish, but not the black stage.
    await until(w=>w.g.r.bishaScreen?.frame===71,"black terminal before endBisha");
    const rgb=await p.evaluate(()=>Array.from(document.querySelector("#duel").getContext("2d").getImageData(10,510,1,1).data));
    assert.deepEqual(rgb,[0,0,0,255]);
    await until(w=>idle(w),"bisha and target fully recover",{step:55});
  }
  await cast();
  if(!low){
    const whiff=(await rows()).filter(r=>r.world>before);assert(!whiff.some(r=>r.bishaContact));assert.equal(whiff.at(-1).p2.hp,1000);
    await approach();await cast();
  }
  const rr=(await rows()).filter(r=>r.world>before),c=rr.find(r=>r.bishaContact),a=c?.bishaContact;
  assert(a);assert.deepEqual([a.hitVO.id,a.hpBefore,a.hpAfter,a.hpLost,a.ownerQiDelta,a.targetQiDelta,c.p2.frame,c.freeze],["bs",low?10:1000,low?0:720,low?10:280,0,20,1033,24]);
  const screens=rr.filter(r=>r.bishaScreen);assert(screens.some(r=>r.bishaScreen.frame===71&&r.p1.frame<592));assert(screens.every(r=>r.p1.frame>=547&&r.p1.frame<592));
  for(const r of rr.filter(r=>r.p1Mode==="ground-bisha"&&r.p1.frame>=548&&r.p1.frame<=591))assert(!r.restore.worldRan);
  assert(screens.some(r=>r.bishaScreen.slot===1));assert(rr.some(r=>r.p2Mode==="ground-bisha-fly"&&r.p2.frame===1046));
  const audio=await p.evaluate(i=>window.__nativeBishaAudio.slice(i),audioStart);assert.deepEqual(audio,low?[8,284,285,82,6]:[8,284,285,82,8,284,285,82,6]);
  await until(w=>idle(w)&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"mode40 health and qi restored",{step:60});
  console.log(JSON.stringify({nativeBisha:true,hp:[a.hpBefore,a.hpAfter],frame:a.sourceFrame,cutStop:71,hitstop:c.freeze,audio}));
}
