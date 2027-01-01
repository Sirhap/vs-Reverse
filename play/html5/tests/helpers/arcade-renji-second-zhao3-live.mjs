// Live normal R2 trial. A single test-only original zhao3 source roll is
// scoped to the real active encounter; all damage and timing are actual.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {readArcadeBleachSecondNeutralGrant} from "../../core/stock-arcade-candidate-ai.mjs";
import {readStockFirstJFrame} from "../../core/stock-first-j.mjs";
export function chooseRenjiZhao3Approach(g,chosen,stopped){
 if(chosen||stopped||g?.phase!=="battle"||g.reason||g.p1.hp<500)return null;
 return g.p2.x-g.p1.x>115?"d":null;
}
export async function installRenjiSecondZhao3Live(page){
 const data=readFileSync(new URL("../../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n");
 const line=s=>data.findIndex(l=>l.includes(s))+1;
 const lines={dash:line('const dash=sample("dash"'),skill:line("for(const k of available)if(sample(k,"),move:line('sample("move"')};
 assert(Object.values(lines).every(v=>v>0));
 const marker=readArcadeBleachSecondNeutralGrant("renji","zhao3").body,idleBody=readStockFirstJFrame("naruto",1).body;
 await page.evaluate(async config=>{
  const {installRenjiZhao3Probe}=await import(new URL("tests/helpers/arcade-renji-second-zhao3-probe.mjs",location.href));
  installRenjiZhao3Probe(config);
 },{lines,marker,idleBody});
}
export function assertRenjiZhao3Live(proof){
 const {probe,contacts,frames,decision,p1,p2,score,startScore,missionDraws}=proof;
 assert.equal(probe.stats.chosen?.key,"zhao3");
 assert.equal(probe.stats.chosen.roll,.001074);
 assert.equal(decision?.action,"zhao3");
 assert(decision.inRange?.zhao3===true||decision.draws.some(d=>d.key==="zhao3"&&d.pass));
 assert.deepEqual(decision.draws.filter(d=>d.pass&&["skill1","skill2","zhao1","zhao2","zhao3","attack","bisha","bishaUp","bishaSuper"].includes(d.key)).map(d=>d.key),["zhao3"]);
 assert.equal(probe.stats.calls,probe.stats.high+probe.stats.move.length+1);
 assert(frames.includes(381)&&frames.includes(383)&&frames.includes(418),"actual animation through last visible frame");
 assert.deepEqual([proof.recovery?.lastSourceFrame,proof.recovery?.firstIdle],[418,1],"real source F418→F1 (authored F419 returns immediately)");
 assert(contacts.length>0&&contacts.length<=7,"one to seven actual persistent source contacts");
 let hp=500;
 for(const [i,h] of contacts.entries()){
  assert.deepEqual([h.attacker,h.target,h.sourceAction,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hpBefore,h.hpAfter],["p2","p1","renji-zhao3","zh3",20,1,hp,hp-20]);
  assert(h.frame>=383&&h.frame<=407);
  if(i>0)assert(h.frame-contacts[i-1].frame>=4);
  hp-=20;
 }
 assert.deepEqual([p1.id,p1.actorSymbol,p1.hp,p1.frame,p1.active,p2.id,p2.actorSymbol,p2.hp,p2.frame,p2.active],["naruto",737,hp,1,"move","renji",696,500,1,"move"]);
 assert(Math.abs(p1.qi-contacts.length*1.6)<1e-8&&Math.abs(p2.qi-(5+contacts.length*3.4))<1e-8);
 assert.equal(score,startScore);assert.equal(missionDraws,2);
 assert(probe.draw.renji>0&&probe.draw.narutoHurt>0);
 const pcm=(n,hz,c)=>probe.audio.filter(a=>a[0]===n&&a[1]===hz&&a[2]===c).length;
 assert.equal(pcm(59904,44100,2),1);assert.equal(pcm(2778,44100,1),4);
 assert.equal(pcm(7423,22050,1),contacts.length);
 assert.deepEqual(probe.keys,[["keydown","KeyD"],["keyup","KeyD"]]);
}
export async function runRenjiSecondZhao3Live(page,{read,errors=[],shot,limit=1000}={}){
 let state=await read(),g=state.r2.ground,held=false,stopped=false,entered=false,decision=null,recovery=null,lastSourceFrame=null,seen=new Set(),contacts=new Map();
 const startScore=state.a.mission.score;
 assert.equal(state.a.phase,"bleach-second-active");assert.equal(state.a.loaded.jobs,6);assert.deepEqual([g.p1.hp,g.p2.hp],[500,500]);
 try{
  for(let i=0;i<limit;i++){
   state=await read();g=state.r2.ground;const probe=await page.evaluate(()=>window.__bvnRenjiZhao3Fixture.read());
   if(errors.length||g?.reason||state.a.phase!=="bleach-second-active")throw Error(JSON.stringify({scope:"true R2 Renji zhao3",phase:state.a.phase,reason:g?.reason,errors,probe,frames:[...seen],contacts:[...contacts.values()],actors:[g?.p1,g?.p2],decisions:g?.decisions?.slice(-5)}));
   decision??=g.decisions.find(d=>d.action==="zhao3"&&d.draws.some(x=>x.key==="zhao3"&&x.pass));
   if(g.p2.active==="renji-ground-u"){entered=true;lastSourceFrame=g.p2.frame;seen.add(g.p2.frame);}
   // Authored F419 immediately returns F1. Record the actual last visible
   // frame and first idle, rather than manufacturing a visible F419 sample.
   if(entered&&g.p2.active==="move"&&g.p2.frame===1&&!recovery)recovery={lastSourceFrame,firstIdle:g.p2.frame,tick:g.tick};
   for(const h of g.contacts)contacts.set([h.round,h.tick,h.frame,h.kind].join("/"),h);
   if(entered&&g.p1.active==="move"&&g.p1.frame===1&&g.p2.active==="move"&&g.p2.frame===1)break;
   const key=chooseRenjiZhao3Approach(g,probe.stats.chosen,stopped);
   if(key&&!held){await page.keyboard.down(key);held=true;}
   if(!key&&held){await page.keyboard.up("d");held=false;stopped=true;}
   if(shot&&entered&&contacts.size===1&&!seen.has("shot")){await page.screenshot({path:shot});seen.add("shot");}
   await page.clock.runFor(8);
  }
 }finally{if(held)await page.keyboard.up("d");}
 state=await read();g=state.r2.ground;
 const probe=await page.evaluate(()=>window.__bvnRenjiZhao3Fixture.read());
 const proof={controlled:true,probe,contacts:[...contacts.values()],frames:[...seen].filter(Number.isInteger),decision,recovery,p1:g.p1,p2:g.p2,score:g.score,startScore,missionDraws:probe.missionDraws};
 console.log(JSON.stringify({renjiSecondZhao3:proof}));
 assertRenjiZhao3Live(proof);assert.deepEqual(errors,[]);return proof;
}
