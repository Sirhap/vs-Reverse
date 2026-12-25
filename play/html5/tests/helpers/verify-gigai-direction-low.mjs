import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export function recordGigaiDirectionLow(){
 const sounds=[],start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.sampleRate+"/"+this.buffer.numberOfChannels+"/"+this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiDirectionLow=sounds;
}
export async function verifyGigaiDirectionLow({p,c,until,down,up,approach,touchCombat}){
 const kind=process.env.BVN_GIGAI_DIRECTION_LOW,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),sounds=()=>p.evaluate(()=>__gigaiDirectionLow);
 const wait=(fn,label,step=5)=>until(fn,label,{step,n:1500}),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function keys(ks,on){if(cdp){const boxes=await Promise.all(ks.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2})):[]});}
  else for(const k of on?ks:ks.slice().reverse())await (on?down(k):up(k));}
 await approach();assert.equal(await reachRukiaLowHp(p),33);await wait(w=>idle(w)&&w.g.r.p2.hp===10,"original ten HP living target");
 const before=await last(),audioStart=(await sounds()).length;console.log(JSON.stringify({kind,gap:before.p2.x-before.p1.x}));
 const ks=kind==="downLink"?["s","j"]:kind==="upJ"?["w","j"]:["w","u"];
 await keys(ks,true);await wait(w=>w.g.r.p1Mode===(kind==="downLink"?"down-j":kind==="upJ"?"up-j":"up-u"),"original physical direction action");await keys(ks,false);
 if(kind==="downLink"){await wait(w=>w.g.r.p1.frame===270&&w.g.r.p2.hp===0,"real F270 source follow-up grant");await keys(["w","u"],true);await wait(w=>w.g.r.p1Mode==="up-u","authentic W+U follows actual airborne zero target");await keys(["w","u"],false);}
 await wait(w=>idle(w)&&w.g.r.p2.hp===0,"all original directional reactions recovered living at zero",15);
 const r=await after(before.world),hits=r.filter(w=>w.downJContact||w.upJContact||w.upUContact),heard=(await sounds()).slice(audioStart);
 console.log(JSON.stringify({kind,touchCombat,hits:hits.map(w=>[w.contact.hitVO.id,w.contact.sourceFrame,w.contact.hpBefore,w.contact.hpAfter,w.contact.hpLost,w.contact.victimFrame,w.p2Mode,w.freeze]),floors:[...new Set(r.flatMap(w=>w.upUFloorFx?.map(f=>f.source)??[]))],sounds:heard,resting:[r.at(-1).p1.y,r.at(-1).p2.y]}));
 const expected=kind==="downLink"?[["kj1",10,0,10,24],["zh3",0,0,0,24]]:kind==="upJ"?[["kj2",10,0,10,3],["kj2",0,0,0,3]]:[["zh3",10,0,10,24]];
 assert.deepEqual(hits.map(w=>[w.contact.hitVO.id,w.contact.hpBefore,w.contact.hpAfter,w.contact.hpLost,w.freeze]),expected);
 if(kind==="downLink"){assert(hits[0].downJImpactFx?.source===679&&hits[1].upUImpactFx?.source===679&&hits[1].upUContact.target.inAir);assert(heard.includes("22050/1/17952")&&heard.includes("11025/1/9216"));}
 if(kind==="upJ"){assert(hits.every(w=>w.upJImpactFx?.source===690));assert(heard.filter(s=>s==="22050/1/16128").length>=2);}
 if(kind!=="upJ"){assert.deepEqual([...new Set(r.flatMap(w=>w.upUFloorFx?.map(f=>f.source)??[]))],[543,261]);assert(heard.includes("22050/1/26262")&&heard.includes("22050/1/15296"));}
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"same original target restored after complete reactions",15);
 console.log(JSON.stringify({kind,restored:1000,originalLivingZero:true}));
}
