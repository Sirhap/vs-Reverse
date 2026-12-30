import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaBishaGrants({p}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const tick=async()=>{await p.clock.runFor(17);await sleep(1);};
 const wait=async(fn,label,max=1200)=>{for(let i=0;i<max;i++){const r=await read();if(fn(r))return r;await tick();}throw Error(label+" "+JSON.stringify(await read()));};
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p2.frame===1&&r.p2.qi===300&&r.p1.hp===1000,"real restored idle");
 const all=()=>p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 const span=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 async function faceAway(){
  let r=await ready(),right=r.p2.x>=r.p1.x,dir=right?"ArrowRight":"ArrowLeft",toward=right?"ArrowLeft":"ArrowRight";
  const gap=r=>Math.abs(r.p2.x-r.p1.x);
  if(gap(r)>350){await p.keyboard.down(toward);await wait(r=>gap(r)<270,"restore legal spacing");await p.keyboard.up(toward);r=await ready();}
  if(gap(r)<180){await p.keyboard.down(dir);await wait(r=>gap(r)>240,"real remote spacing");await p.keyboard.up(dir);r=await ready();}
  await p.keyboard.down(dir);await wait(r=>r.p2.pose==="walk"&&r.p2.facing===(right?1:-1),"real reverse-facing");await p.keyboard.up(dir);return ready();
 }
 for(const [origin,from,to,kind,target] of [["j3",168,173,"neutral",478],["wj",260,265,"neutral",478],["j4",195,200,"upper",583],["sj",229,234,"upper",583],["j3",168,173,"super",709],["wj",260,265,"super",709]]){
  const pre=await faceAway(),before=await all();
  if(origin==="wj")await p.keyboard.down("ArrowUp");if(origin==="sj")await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");
  const g=await wait(r=>r.p2.active==="candidate-j"&&r.p2.frame>=from&&r.p2.frame<=to,"authentic original grant "+origin);
  await p.keyboard.up("Numpad1");if(origin==="wj")await p.keyboard.up("ArrowUp");if(origin==="sj")await p.keyboard.up("ArrowDown");
  if(kind==="upper")await p.keyboard.down("ArrowUp");if(kind==="super")await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
  const stem=kind==="neutral"?"didala-bisha":kind==="upper"?"didala-bisha-up":"didala-bisha-super";
  await wait(r=>r.p2.active===stem,"native "+origin+" -> "+kind);
  const entered=await p.evaluate(([t,stem])=>bvnStockTrainingFightEvidence.rows.find(r=>r.tick>t&&r.p2.active===stem),[g.tick,stem]);
  await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");await p.keyboard.up("ArrowDown");
  const between=await span(g.tick,entered.tick),prev=between.at(-2);
  assert.equal(entered.p2.frame,target);assert.equal(entered.p2.qi,g.p2.qi-(kind==="super"?300:100));
  assert(prev&&prev.p2.active==="candidate-j"&&prev.p2.frame>=from&&prev.p2.frame<=to&&entered.tick===prev.tick+1);
  assert(!between.some(r=>r.p2.frame===1));
  const end=await ready(),rows=await span(entered.tick,end.tick),after=await all(),pcm=after.pcm.slice(before.pcm.length),hits=rows.flatMap(r=>r.contacts.filter(h=>h.attacker==="p2"));
  const art=kind==="neutral"?"bishaAtlas":kind==="upper"?"upperAtlas":"superAtlas",sourceCue=kind==="super"?[22050,1,29952]:[11025,1,13248];
  const out={origin,kind,grant:[g.tick,g.p2.frame],previous:[prev.tick,prev.p2.frame],entry:[entered.tick,entered.p2.frame,entered.p2.qi],hp:[pre.p1.hp,end.p1.hp],hits,draw:after[art]-before[art],pcm};console.log(JSON.stringify(out));
  assert.equal(hits.length,0);assert.equal(end.p1.hp,1000);assert(out.draw>20);assert.equal(pcm.filter(x=>x.length===sourceCue.length&&x.every((v,i)=>v===sourceCue[i])).length,1);
 }
}
