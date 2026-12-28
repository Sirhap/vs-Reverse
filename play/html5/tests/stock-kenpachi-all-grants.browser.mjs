import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),entry=await R.loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),results=[];
  const cases=[["j1-u",136,142,{skill:true},333],["j2-down",153,160,{attack:true,down:true},210],["j3-u",174,186,{skill:true},333],["j3-up-u",174,186,{skill:true,up:true},458],["up-j-u",246,269,{skill:true},333],["up-j22-up-u",246,301,{skill:true,up:true},458],["late-down",153,165,{attack:true,down:true},null]];
  for(const face of [-1,1])for(const [id,stop,grant,input,expected] of cases){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p1"?35*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,energyCooldown:120,fzqi:100})});
   let held=true,sent=false,branch=false,frames=[],hits=[],seen=null;
   for(let i=0;i<380;i++){
    let p2={};
    if(i>=18&&held){if(id.startsWith("up-j")){p2=i===18?{attack:true,up:true}:{};if(w.p2.frame>=246&&w.p2.frame<259)held=false;}
     else if(w.p2.frame>=stop&&w.p2.frame<stop+7)held=false;else p2={attack:true};}
    if(id==="up-j22-up-u"&&!branch&&w.p2.frame===269){p2={attack:true};branch=true;}
    if(!sent&&w.p2.frame===grant){p2=input;sent=true;}
    w=D.stepLocalDuel(w,[{},p2],hooks);for(const h of w.contacts)hits.push([h.id,h.sourceFrame,h.hpAfter]);
    if(frames.at(-1)!==w.p2.frame)frames.push(w.p2.frame);
    if(sent&&w.p2.frame===expected&&seen===null)seen=[w.p2.frame,w.p2.actionLabel,w.p2.kenpachiGround?.group??w.p2.kenpachiVariant?.group];
    if(sent&&i>55&&w.p2.active==="move"&&w.p2.pose==="idle")break;
   }
   results.push({face,id,expected,sent,branch,seen,frames,hits});
  }
  // Native neutral U has no target seeking. Away from the opponent it only
  // gains its authored 10 Qi, never imaginary damage or contact Qi.
  for(const face of [-1,1]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p1"?-250*face:0),facing:pos.slot==="p1"?face:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})}),hits=[];
   for(let i=0;i<190;i++){const input=i>=18&&i<30?(face===1?{right:true}:{left:true}):i===40?{skill:true}:{};if(i===40&&w.p2.facing!==face)throw Error("reverse orientation not admitted");w=D.stepLocalDuel(w,[{},input],hooks);hits.push(...w.contacts);}
   results.push({face,id:"reverse-u",hits,qi:w.p2.qi,hp:w.p1.hp});
  }
  for(const face of [-1,1]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p1"?-250*face:0),facing:pos.slot==="p1"?face:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})}),hits=[],frames=[],held=true,shortcut=false;
   for(let i=0;i<200;i++){let p2={};
    if(i>=18&&i<30)p2=face===1?{right:true}:{left:true};else if(i>=40&&held){if(w.p2.frame>=153&&w.p2.frame<160)held=false;else p2={attack:true};}
    if(!shortcut&&w.p2.frame===160){p2={up:true,attack:true};shortcut=true;}
    w=D.stepLocalDuel(w,[{},p2],hooks);hits.push(...w.contacts);if(frames.at(-1)!==w.p2.frame)frames.push(w.p2.frame);if(shortcut&&w.p2.active==="move"&&w.p2.pose==="idle")break;
   }
   results.push({face,id:"reverse-short-up-j",hits,frames,shortcut,qi:w.p2.qi,hp:w.p1.hp});
  }
  for(const face of [-1,1]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p1"?-250*face:0),facing:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})}),hits=[],frames=[],landing=false,minY=570,floor=[];
   for(let i=0;i<250;i++){let p2={};if(i>=18&&i<30)p2=face===1?{right:true}:{left:true};else if(i===40)p2={up:true,skill:true};
    if(!landing&&w.p2.frame===64&&w.p2.kenpachiVariant?.phase==="land"){p2={attack:true};landing=true;}
    w=D.stepLocalDuel(w,[{},p2],hooks);hits.push(...w.contacts);minY=Math.min(minY,w.p2.y);if(frames.at(-1)!==w.p2.frame)frames.push(w.p2.frame);if(w.p2.kenpachiVariant?.landEffect)floor.push([w.p2.frame,w.p2.y]);if(landing&&w.p2.active==="move"&&w.p2.pose==="idle")break;
   }
   results.push({face,id:"reverse-up-u-land-j",hits,frames,landing,minY,floor,qi:w.p2.qi,hp:w.p1.hp});
  }
  entry.dispose();return results;
 });
 console.log(JSON.stringify(proof));
 for(const q of proof){if(q.id==="reverse-up-u-land-j"){assert(q.landing&&q.frames.includes(58)&&q.frames.includes(136)&&!q.hits.length&&q.qi===5&&q.hp===1000);assert.equal(q.minY,465);assert.deepEqual(q.floor,[[63,570]]);continue;}if(q.id==="reverse-short-up-j"){assert(q.shortcut&&q.frames.includes(259)&&!q.frames.includes(246)&&!q.hits.length&&q.qi===0&&q.hp===1000);continue;}if(q.id==="reverse-u"){assert.deepEqual(q.hits,[]);assert.equal(q.qi,10);assert.equal(q.hp,1000);continue;}assert(q.sent,q.id);if(q.expected!=null){assert.equal(q.seen?.[0],q.expected,q.id);const hp={"j1-u":840,"j2-down":780,"j3-u":730,"j3-up-u":720,"up-j-u":810,"up-j22-up-u":730}[q.id];assert.equal(q.hits.at(-1)?.[2],hp,q.id);}else{assert(!q.frames.includes(210),q.id);assert.equal(q.seen,null);}}
}finally{await b.close()}
