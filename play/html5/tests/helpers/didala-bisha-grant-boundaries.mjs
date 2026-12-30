import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaBishaGrantBoundaries({p}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const tick=async(ms=17)=>{await p.clock.runFor(ms);await sleep(1);};
 const wait=async(fn,label,max=1400)=>{for(let i=0;i<max;i++){const r=await read();if(fn(r))return r;await tick();}throw Error(label+" "+JSON.stringify(await read()));};
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p2.frame===1&&r.p2.qi===300&&r.p1.hp===1000,"real restored idle");
 const span=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 const observed=()=>p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 async function awayWalk(){
  let r=await ready();const gap=q=>Math.abs(q.p2.x-q.p1.x),right=r.p2.x>=r.p1.x,away=right?"ArrowRight":"ArrowLeft",toward=right?"ArrowLeft":"ArrowRight";
  if(gap(r)>350){await p.keyboard.down(toward);await wait(q=>gap(q)<270,"restore remote spacing");await p.keyboard.up(toward);await ready();}
  if(gap(r)<180){await p.keyboard.down(away);await wait(q=>gap(q)>240,"real remote spacing");await p.keyboard.up(away);await ready();}
  await p.keyboard.down(away);const w=await wait(q=>q.p2.pose==="walk"&&q.p2.facing===(right?1:-1),"real walking away");return [away,w];
 }
 async function tapOne(pre,keys){
  for(const k of keys)await p.keyboard.down(k);
  let r=await read();for(let i=0;i<20&&r.tick===pre.tick;i++){await tick(4);r=await read();}
  for(const k of keys)await p.keyboard.up(k);
  assert.equal(r.tick,pre.tick+1,"one actual world-input sample");return r;
 }
 for(const [kind,target] of [["neutral",478],["upper",583]]){
  const [away,g]=await awayWalk(),before=await observed();
  if(kind==="upper")await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
  const active=kind==="upper"?"didala-bisha-up":"didala-bisha";await wait(r=>r.p2.active===active,"walking native "+kind);const cast=await p.evaluate(([t,active])=>bvnStockTrainingFightEvidence.rows.find(r=>r.tick>t&&r.p2.active===active),[g.tick,active]);
  for(const k of [away,"ArrowUp","Numpad5"])await p.keyboard.up(k);
  const between=await span(g.tick,cast.tick),prev=between.at(-2);assert(prev?.p2.pose==="walk"&&prev.p2.actionState===0&&prev.tick+1===cast.tick&&!between.some(r=>r.tick>g.tick&&r.p2.frame===1));
  assert.equal(cast.p2.frame,target);assert.equal(cast.p2.qi,200);const end=await ready(),after=await observed(),rows=await span(cast.tick,end.tick);
  assert(!rows.some(r=>r.contacts.some(x=>x.attacker==="p2")));assert.equal(after.pcm.slice(before.pcm.length).filter(x=>x.join()==="11025,1,13248").length,1);
  console.log(JSON.stringify({kind,from:prev.p2.frame,ticks:[prev.tick,cast.tick],target:cast.p2.frame,qi:cast.p2.qi,draw:kind==="upper"?after.upperAtlas-before.upperAtlas:after.bishaAtlas-before.bishaAtlas}));
 }
 for(const [origin,frame,keys] of [["walk",null,["ArrowDown","Numpad5"]],["j3",163,["Numpad5"]],["j4",195,["Numpad5"]],["wj",253,["ArrowDown","Numpad5"]]]){
  const [away,g]=await awayWalk();let source=g;
  if(origin!=="walk"){
   await p.keyboard.up(away);await ready();if(origin==="wj")await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
   source=await wait(r=>r.p2.active==="candidate-j"&&r.p2.frame===frame,"real forbidden source "+origin);await p.keyboard.up("Numpad1");if(origin==="wj")await p.keyboard.up("ArrowUp");
  }
  const before=await observed(),pulse=await tapOne(source,keys);await p.keyboard.up(away);const end=await ready(),rows=await span(source.tick+1,end.tick),after=await observed(),pcm=after.pcm.slice(before.pcm.length);
  assert(pulse.p2.super&&pulse.p2.qi===source.p2.qi,"actual forbidden input sampled without spending qi");
  assert(rows.every(r=>![478,583,709].includes(r.p2.frame)&&!["didala-bisha","didala-bisha-up","didala-bisha-super"].includes(r.p2.active)&&r.p2.qi===source.p2.qi));
  assert(!pcm.some(x=>x.join()==="11025,1,13248"||x.join()==="22050,1,29952"));console.log(JSON.stringify({origin,frame:source.p2.frame,ticks:[source.tick,pulse.tick],after:pulse.p2.frame,qi:pulse.p2.qi,forbidden:true}));
 }
}
