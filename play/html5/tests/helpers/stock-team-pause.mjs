import assert from "node:assert/strict";
const read=p=>p.evaluate(()=>{
 const b=window.bvnStockTeamBattleEvidence;
 const slim=a=>({x:a.x,y:a.y,hp:a.hp,qi:a.qi,fzqi:a.fzqi,energy:a.energy,frame:a.frame,pose:a.pose,key:a.teamActorKey});
 return {generation:b.generation,phase:b.phase,world:b.worldTick,outer:b.outerTick,clock:b.clock,p1:slim(b.p1),p2:slim(b.p2),roster:b.roster,
   cpu:b.cpu,input:b.rows.findLast(r=>r.keys)?.keys??null,pause:b.pause,rows:b.rows.length,events:b.events,bgm:b.bgm,
   title:window.bvnStockTitleEvidence?.generation,sfx:window.teamSelectionMedia.samples.length};
});
const frozen=s=>({world:s.world,outer:s.outer,clock:s.clock,p1:s.p1,p2:s.p2,roster:s.roster,cpu:s.cpu,rows:s.rows,bgm:s.bgm});
const step=async(p,ms=4)=>p.clock.runFor(ms);
async function until(p,pred,label,limit=120){
 for(let i=0;i<limit;i++){const s=await read(p);if(pred(s))return s;await step(p,12);}
 throw Error(label+" "+JSON.stringify(await read(p)));
}
async function open(p){
 await p.keyboard.down("Escape");
 try{return await until(p,s=>s.pause?.open||s.events.some(e=>e.type==="team-resource-release"),"physical Escape pauses Mode12");}
 finally{await p.keyboard.up("Escape");}
}
async function pick(p,tap,key,confirm=false){
 for(let i=0;i<3;i++){
  const s=await until(p,s=>(confirm?s.pause?.confirm:s.pause?.paint)?.rows?.some(r=>r.key===key&&r.enabled!==false&&r.height>0),"signed menu "+key);
  const row=(confirm?s.pause.confirm:s.pause.paint).rows.find(r=>r.key===key&&r.enabled!==false&&r.height>0);
  await tap(row.x+row.width/2,row.y+row.height/2);await step(p,80);
  const n=await read(p);
  if(key==="continue"&&!n.pause?.open||key==="game-title"&&n.pause?.titleConfirmOpen||key==="no"&&!n.pause?.titleConfirmOpen||key==="yes"&&n.events.some(e=>e.type==="team-resource-release"))return n;
 }
 throw Error("Physical signed menu choice failed: "+key);
}
export async function exitStockTeamTitle({p,tap,wait,generation}){
 // Older representative cases historically pressed ESC directly to exit.
 // Active battles now use the real PauseDialog; only explicitly unsupported
 // combat boundaries retain the existing emergency ESC exit.
 const s=await until(p,v=>v.phase==="active"||v.phase.endsWith("-boundary"),"exit-ready Mode12",650);
 if(s.phase==="active"){
  const menu=s.pause?.open?s:await open(p);assert(menu.pause?.open);
  await pick(p,tap,"game-title");await pick(p,tap,"yes",true);
 }else await p.keyboard.press("Escape");
 return wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
}
export async function verifyStockTeamPause({p,tap,wait,generation,errors,external}){
 let before;
 await p.keyboard.down("KeyD");
 try{
  // Obtain a real source decision on an actual active callback before ESC.
  // No random tape or state injection; a missing sample is a failed witness.
  before=await until(p,s=>s.phase==="active"&&s.clock.renderTimeFrame>0&&s.input?.right===true&&
    s.cpu.lastDecision?.tick===s.outer&&!s.cpu.lastDecision.boundary&&Object.values(s.cpu.lastDecision.commands??{}).some(Boolean),"natural pending CPU input and nonzero countdown divider",500);
  const opened=await open(p);
  console.log(JSON.stringify({stage:"pause-attempt",before:{world:before.world,clock:before.clock,p1:before.p1,p2:before.p2,pending:before.cpu.lastDecision,input:before.input},after:{phase:opened.phase,pause:opened.pause,title:opened.title,events:opened.events.slice(-5)}}));
  assert(opened.pause?.open&&!opened.events.some(e=>e.type==="team-resource-release"),"ESC must pause an active Mode12, not dispose it");
  assert.equal(opened.world,before.world);
  assert.deepEqual(opened.clock,before.clock);
  assert.deepEqual([opened.p1,opened.p2],[before.p1,before.p2]);
  assert.equal(opened.pause.focus,2);
  assert(Object.values(opened.cpu.commandsUsed).every(v=>v===false),"pause must clear pending sampled CPU commands");
  const menu=await until(p,s=>s.pause?.paint?.verified,"painted original pause");
  assert.deepEqual(menu.pause.paint.rows.map(r=>r.key),["game-title","move-list","continue"]);
  await step(p,1300);
  const held=await read(p);assert.deepEqual(frozen(held),frozen(menu));
  // Old held D remains physically down through trusted touch CONTINUE.
  const resumed=await pick(p,tap,"continue");
  assert.equal(resumed.pause.open,false);
  await p.keyboard.down("KeyD"); // trusted keyboard repeat must not re-arm the cleared move
  const first=await until(p,s=>s.world>held.world,"resumed Mode12 world");
  const resumedRow=await p.evaluate(t=>bvnStockTeamBattleEvidence.rows.find(r=>r.tick>t&&r.keys),held.world);
  assert(resumedRow,"missing first resumed actual source input row");
  assert(Object.values(resumedRow.cpu).every(v=>v===false),"old CPU decision must not be consumed by first resumed callback");
  assert(Object.values(resumedRow.keys).every(v=>v===false),"old held P1 input must not be consumed by first resumed callback");
  assert.equal(first.input?.right,false);
  assert.equal(first.input?.attack,false);
  assert.equal(first.clock.round,1);assert.equal(first.p1.key,before.p1.key);assert.equal(first.p2.key,before.p2.key);
  assert.deepEqual(first.roster,before.roster);
  console.log(JSON.stringify({stage:"resume",frozen:frozen(held),resumedRow,first:{world:first.world,clock:first.clock,input:first.input,p1:first.p1,p2:first.p2},pauseMenu:menu.pause.paint.manifest}));
 }finally{await p.keyboard.up("KeyD");}
 const again=await open(p);assert(again.pause?.open);
 const confirm=await pick(p,tap,"game-title");assert(confirm.pause.titleConfirmOpen&&confirm.pause.confirm.verified&&confirm.pause.confirm.focus==="no");
 const preNo=await read(p);await pick(p,tap,"no",true);const canceled=await read(p);
 assert(canceled.pause.open&&!canceled.pause.titleConfirmOpen);assert.deepEqual(frozen(canceled),frozen(preNo));
 await pick(p,tap,"game-title");
 const yes=await pick(p,tap,"yes",true);assert(yes.events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));
 const title=await wait(w=>w.t?.generation>generation&&w.t.titleInput,"actual confirmed title");
 const retired=await read(p);await step(p,600);assert.equal((await read(p)).world,retired.world);
 const cues=await p.evaluate(n=>window.teamSelectionMedia.samples.slice(n),before.sfx);
 assert(cues.includes(6341)&&cues.includes(13750),"actual pause focus/confirm source PCM");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({stage:"title-confirm",noKept:frozen(canceled),yes:yes.events.slice(-3),titleGeneration:title.t.generation,pcm:cues.filter(n=>[6341,13750].includes(n)),confirmManifest:confirm.pause.confirm.manifest}));
}
