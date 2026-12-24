import assert from "node:assert/strict";
export {recordNarutoJ1Audio} from "./mode21-naruto-directional-j.mjs";
export function observeTrainingNarutoDirectionalJ(){
 const drawn=new Set(),proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(im,...a){const r=Reflect.apply(draw,this,[im,...a]);
  if(this.canvas.id==="duel"&&a.length===8&&im.width===59&&im.height===184)drawn.add(a[1]);
  return r;};
 Object.defineProperty(window,"__narutoHitCels",{get:()=>[...drawn]});
}
export async function verifyTrainingNarutoDirectionalJ({p,waitFight,born}){
 const w=async (f,label)=>(await waitFight(f,label)).last;
 const idle=r=>r.p1.frame===1&&r.p2.frame===1&&!r.p1.j&&!r.p2.j;
 const voices=()=>p.evaluate(()=>__narutoJ1Audio);
 const initial=await w(idle,"native training idle");assert.equal(initial.p1.hp,1000);assert.equal(initial.p2.hp,1000);
 await p.keyboard.down("ArrowLeft");const walking=await w(r=>r.p2.x<born.p2.x-20&&r.p2.frame>=10&&r.p2.frame<=23,"P2 walking prior to direction J");
 const i=(await voices()).length;await p.keyboard.down("Numpad1");const far=await w(r=>r.p2.admitted===128&&r.p2.j&&r.p2.left,"far directional J falls back");
 assert.equal(far.p2.x,walking.p2.x-4);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowLeft");
 await w(idle,"far slash completes");assert.deepEqual((await voices()).slice(i),[58]);assert.equal((await w(idle,"wait")).p1.hp,1000);
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await w(r=>r.p2.x-r.p1.x<=45,"approach original J range");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
 const near=await w(idle,"settle near target");assert(near.p2.x-near.p1.x>=22);
 const j=(await voices()).length;await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad1");await w(r=>r.p2.admitted===128,"near out-of-catch J");
 await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowLeft");const hit=await w(r=>r.p1.hp===980,"P2 native F132");
 const h=hit.contacts.find(h=>h.attacker==="p2");assert.deepEqual([h.sourceFrame,h.hpBefore,h.hpAfter],[132,1000,980]);
 await w(r=>idle(r)&&r.p1.hp===1000,"Mode40 restores real HP deficit");
 assert.deepEqual((await voices()).slice(j),[58,3]);assert((await p.evaluate(()=>__narutoHitCels)).includes(1));
 // Close source admission is independently tested by the grounded-pair unit test.
 // The training renderer's body push can keep the displayed anchors >29px apart;
 // do not claim a synthetic close throw reach by editing actor positions.
 console.log(JSON.stringify({mode:40,narutoDirectionalJ:true,far:[128,1000],near:[132,980,1000],sounds:[58,3],hitFxPainted:true}));
}
