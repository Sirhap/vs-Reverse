import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),G=await import("./stock-konan-defense.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,energy=100)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),actorSymbol:id==="konan"?561:642,energy,energyMax:100,energyCooldown:0,energyOverLoad:false,qi:0,fzqi:100}),ctx=(outer,tick=outer)=>({stage,mode:40,tick,outerTick:outer,actionEnabled:true,animation:outer%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),S={down:true},DJ={down:true,attack:true},DU={down:true,skill:true};
  const paths=[],contacts=[];
  for(const d of [-1,1]){
   const b=mk("ichigo","p1",500+180*d,-d),a=mk("konan","p2",500,d);
   const get=(input,n=12)=>{let p=a;for(let i=1;i<=n;i++)p=h.stepActor(p,b,input,ctx(i));return p;};
   const direct=[h.stepActor(a,b,DJ,ctx(1)).frame,h.stepActor(a,b,DU,ctx(1)).frame,h.stepActor(a,b,{...DJ,skill:true},ctx(1)).frame];
   let p=get(d===1?{right:true}:{left:true},3);const walk=p.frame;p=h.stepActor(p,b,DJ,ctx(4));const first=[p.frame,p.active,G.hasKonanDefenseGrant(p)];p=h.stepActor(p,b,DJ,ctx(5));const next=[p.frame,p.active];
   const warming=[1,2,3,4].map(n=>{const q=get(S,n);return [q.frame,q.defenseActive];});
   const guard=get(S),grants=[DJ,DU].map(input=>h.stepActor(guard,b,input,ctx(13)).frame),forged=!G.hasKonanDefenseGrant({...guard,konanDefenseGrant:{...guard.konanDefenseGrant}});
   p=guard;let i=13;while(p.frame!==934&&i<45)p=h.stepActor(p,b,{},ctx(i++));
   const recovery=[p.frame,p.defenseActive,G.hasKonanDefenseGrant(p)],recoverGrants=[DJ,DU].map(input=>h.stepActor(p,b,input,ctx(i)).frame);
   let released=p;while(released.pose!=="idle"&&i<65)released=h.stepActor(released,b,{},ctx(i++));
   const nextIdle=[released.frame,released.active,G.hasKonanDefenseGrant(released)];
   paths.push({d,direct,walk,first,next,warming,grants,forged,recovery,recoverGrants,nextIdle,missing:!G.isKonanDefenseEntry({...e,konanGuard:{...e.konanGuard}})});
   for(const [energy,back] of [[100,false],[8,false],[7,false],[100,true]]){
    let p1=mk("ichigo","p1",500+28*d,-d),p2=mk("konan","p2",500,back?-d:d,energy);
    if(energy<100)p2={...p2,energyCooldown:24};
    let freeze=0,tick=0,hit=null,held=null,rows=[],hits=[];
    for(let outer=1;outer<180;outer++){
     if(freeze>1){freeze--;continue;}tick++;
     const c=ctx(outer,tick);p1=h.stepActor(p1,p2,{attack:tick===14},c);
     const during=hit!==null&&tick===hit+1;
     p2=h.stepActor(p2,p1,hit===null||during?during?DJ:S:{},c);if(during)held=[p2.frame,p2.active,p2.defenseHiting];
     ({p1,p2}=h.pushBodies(p1,p2,c));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
     for(const z of pair.contacts){hits.push(z);if(z.attacker==="p1")hit=tick;}
     rows.push([p2.frame,p2.active,p2.hp,p2.energy,p2.energyCooldown,p2.defenseHiting,p2.defenseHold,p2.hitGap,p2.isAllowBeHit]);
     if(hit&&p2.frame===1&&p2.active==="move"&&p2.isAllowBeHit!==false)break;
    }
    const firstHit=hits.find(z=>z.attacker==="p1"),end=rows.at(-1),breakRows=rows.filter(r=>r[1]==="konan-guard-break"),holdRows=rows.filter(r=>r[5]);
    contacts.push({d,energy,back,firstHit,held,end,breakFrames:[...new Set(breakRows.map(r=>r[0]))],holdFrames:[...new Set(holdRows.map(r=>r[6]))],frames:[...new Set(rows.map(r=>r[0]))],qi:p2.qi,after:rows.find(r=>r[2]!==1000)});
   }
  }
  e.dispose();return {paths,contacts};
 });
 console.log(JSON.stringify(proof));
 for(const r of proof.paths){assert.deepEqual(r.direct,[269,442,269]);assert(r.walk>=10&&r.first[1]==="konan-guard"&&r.first[2]&&r.next[0]===269);assert.deepEqual(r.warming,[[928,false],[929,false],[929,false],[930,true]]);assert.deepEqual(r.grants,[269,442]);assert.deepEqual(r.recovery,[934,true,true]);assert(r.recoverGrants.every((f,i)=>f===269+i*173||f===270+i*173));assert.deepEqual(r.nextIdle,[1,"move",false]);assert(r.forged&&r.missing);}
 for(const r of proof.contacts){
  const v=r.firstHit;assert(v);
  if(r.back){assert.equal(v.kind,"hit");assert.equal(v.hpAfter,960);assert(!r.frames.includes(934));}
  else if(r.energy===7){assert.equal(v.kind,"break");assert.deepEqual([v.hpAfter,v.energyBefore,v.energyAfter,v.extraChip,v.effectType,v.holdAnimation],[994,7,0,4,2,42]);assert(r.breakFrames.includes(946)&&r.breakFrames.includes(953));assert(r.qi===3.2);}
  else {assert.equal(v.kind,"block");assert.deepEqual([v.hpAfter,v.energyBefore,v.energyAfter,v.chip,v.effectType,v.holdAnimation,v.hitGap],[998,r.energy,r.energy-8,2,2,5,4]);assert(r.held[1]==="konan-guard"&&r.held[2]&&r.frames.includes(934));assert(r.holdFrames.includes(5));assert(r.qi===3.2);}
  assert.equal(r.end[0],1);assert.equal(r.end[1],"move");assert(r.end[8]!==false);
 }
 for(const path of ["guard/naruto-guard-contact.png","guard/naruto-guard-contact.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+path+"*",r=>r.abort());await bad.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
  const proof=await bad.evaluate(async()=>{
   const R=await import("./original-arcade-second-stage.mjs"),H=await import(location.href),A=await import("./local-duel-actors.mjs"),G=await import("./stock-konan-defense.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
   const e=await R.loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),a=A.createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:1}),b=A.createLocalStockActor("ichigo",{slot:"p1",x:650,y:570,facing:-1}),c={mode:40,stage,animation:false,tick:1,outerTick:1,actionEnabled:true,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const out=[G.isKonanDefenseEntry(e),h.stepActor(a,b,{down:true},c).frame,h.stepActor(a,b,{attack:true},c).frame];e.dispose();return out;
  });assert.deepEqual(proof,[false,1,161]);await bad.close();
 }
 console.log(JSON.stringify({missingGuardMedia:2,ordinaryJPreserved:true}));
}finally{await browser.close();}
