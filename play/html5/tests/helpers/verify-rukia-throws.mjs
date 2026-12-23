import assert from "node:assert/strict";
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export function recordThrows(){
 const v=[],draws=new Set(),start=AudioBufferSourceNode.prototype.start,paint=CanvasRenderingContext2D.prototype.drawImage;
 AudioBufferSourceNode.prototype.start=function(...args){const result=Reflect.apply(start,this,args),b=this.buffer;if(b&&!this.loop){
   const id=({"22050/1/5344":25,"44100/2/13824":142,"22050/2/8261":143,"11025/1/8064":9,"11025/1/9216":6})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)v.push(id);
 }return result;};
 CanvasRenderingContext2D.prototype.drawImage=function(b,...rect){const result=Reflect.apply(paint,this,[b,...rect]);
   if(this.canvas.id==="duel"&&b instanceof ImageBitmap&&rect.length===8){if(b.width===505&&b.height===96)draws.add((this.globalAlpha<.999?"shadow":"actor")+"/"+rect[0]+"/"+rect[1]);
     if(b.width===134&&b.height===630)draws.add("catch/"+rect[1]);}return result;};
 Object.defineProperties(window,{__throwVoices:{get:()=>v.slice()},__throwDraws:{get:()=>[...draws]}});
}
export async function verifyRukiaThrows({p,until,down,up,approach}){
 const isU=process.env.BVN_THROW_KIND==="u",guard=process.env.BVN_THROW_GUARD==="1",low=process.env.BVN_THROW_LOW==="1",withL=process.env.BVN_THROW_WITH_L==="1";
 const key=isU?"u":"j",first=isU?510:480,open=first+1,final=isU?522:487,name=isU?"sh2":"sh1";
 const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
 if(process.env.BVN_THROW_FALLBACK==="1"){
   const cases=[];
   for(const [key,mode,frame] of [["j","j1",149],["u","ground-u",337]]){
     const last=(await rows()).at(-1);
     assert(last.p2.x-last.p1.x>100,"must begin outside source grab distance");
     await p.keyboard.down("d");await p.keyboard.down(key);
     const entered=await until(w=>w.g.r.p1Mode===mode,"out-of-distance horizontal "+key+" falls through to "+mode,{step:5});
     assert(entered.g.r.p1.frame===frame||entered.g.r.p1.frame===frame+1);
     await p.keyboard.up(key);await p.keyboard.up("d");
     await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2.frame===1&&w.g.r.p2.hp===1000,"ordinary non-grab action and practice recovery");
     const trace=(await rows()).filter(v=>v.world>last.world);
     assert(!trace.some(v=>v.throwContact||v.p1Mode==="throw"));
     cases.push([key,mode,entered.g.r.p1.frame,trace.filter(v=>v.contact||v.groundUContact).length]);
   }
   console.log(JSON.stringify({failedCatchFallback:cases}));
 }

 if(low){await approach();await reachRukiaLowHp(p);await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&w.g.r.p2.hp===10,"original 33 throws");}
 if(guard){await p.keyboard.down("ArrowDown");await until(w=>w.g.r.p2.defenseActive,"real front guard");}
 await p.keyboard.down("d");await until(w=>w.g.r.held.right&&w.g.r.p2.x-w.g.r.p1.x<=(guard?26.01:23.7),"approach original throw edge",{step:6});
 const stamp=(await rows()).at(-1).world,oldAudio=await p.evaluate(()=>__throwVoices.length);
 if(withL)await p.keyboard.down("l");await down(key);
 await until(w=>w.g.r.held.right&&w.g.r.held[key]&&w.g.r.p1Mode==="throw","true horizontal throw",{step:5});
 await up(key);await p.keyboard.up("d");if(withL)await p.keyboard.up("l");
 if(guard){await until(w=>w.g.r.p2Mode==="throw-held","true grab bypasses guard");await p.keyboard.up("ArrowDown");}
 await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze,"native victim recover",{step:40});
 const r=(await rows()).filter(v=>v.world>stamp),h=r.filter(v=>v.throwContact),opening=h[0].throwContact,fin=h[1].throwContact;
 assert.equal(h.length,2);assert.deepEqual(h.map(v=>[v.throwContact.sourceFrame,v.p2Mode,v.freeze]),[[open,"throw-held",24],[fin.sourceFrame,isU?"throw-u-fly":"throw-j-hurt",24]]);
 assert(fin.sourceFrame>=final&&fin.sourceFrame<final+(isU?4:2));assert(fin.hitRect.width>0&&fin.hitRect.height>0);
 assert.equal(opening.bypassedGuard,guard);assert.equal(opening.hitVO.id,name);assert.equal(opening.hpLost,0);assert.equal(fin.hitVO.id,isU?"sh22":"sh12");assert.equal(fin.hpAfter,low?0:isU?850:950);
 assert.deepEqual(h.map(v=>v.throwFx.at(-1).source),[397,isU?679:651]);assert(r.some(v=>v.p2.frame===(isU?1046:1040)));
 assert(!r.some(v=>v.p1Mode==="dash"));if(withL){assert(r.some(v=>v.held.l&&v.held.right&&v.held[key]&&v.p1Mode==="throw"));assert(r.filter(v=>v.p1Mode==="throw").every(v=>v.p1.energy===100),"priority must not spend dash stamina");}
 const sounds=await p.evaluate(i=>__throwVoices.slice(i),oldAudio);assert.deepEqual(sounds,isU?[25,142,143,6]:[25,9]);
 const draws=await p.evaluate(()=>__throwDraws);assert(draws.some(v=>v.startsWith("catch/")));assert(draws.some(v=>v.startsWith("actor/")));assert.equal(draws.some(v=>v.startsWith("shadow/")),isU);
 if(isU){assert(r.some(v=>v.throwShadow.active&&v.p1.frame===515));assert(r.some(v=>v.throwShadow.paintOrder.length&&v.throwShadow.paintOrder.some(x=>x.alpha<.8)));assert(!r.find(v=>v.p1.frame===530).throwShadow.active);}
 await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p2.hp===1000,"original practice restoration");
 console.log(JSON.stringify({throw:name,frames:[open,fin.sourceFrame],hp:fin.hpAfter,guardBypassed:opening.bypassedGuard,sounds,shadow:isU,lPriority:withL,draws:draws.length}));
}
