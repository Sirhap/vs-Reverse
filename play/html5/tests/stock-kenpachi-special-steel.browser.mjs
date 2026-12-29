import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await browser.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);const out=await p.evaluate(async()=>{
 const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
 const e=await loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),h=createTrainingCandidateHooks(e),camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},c=(i)=>({mode:40,stage,camera,tick:i,outerTick:i,animation:i%2===0,actionEnabled:true}),res=[];
 for(const d of [-1,1])for(const [id,frame,superCast,over] of [["normal",607,false,false],["normal-over",607,false,true],["normal-off",610,false,false],["super",805,true,false],["super-over",805,true,true]]){
  let target={...createLocalStockActor("kenpachi",{slot:"p2",x:500,y:570,facing:d}),qi:300,energy:over?10:100,energyOverLoad:over,energyCooldown:999},dummy=createLocalStockActor("ichigo",{slot:"p1",x:500+350*d,y:570,facing:-d}),t=0;
  while(++t<400&&target.frame!==frame){const cut=advanceTrainingSasukeCutIn(e,{p1:dummy,p2:target,outerTick:t,camera},{animation:t%2===0});target=cut?.p2??h.stepActor(target,dummy,{super:t===1,down:t===1&&superCast},c(t));}
  if(target.frame!==frame||target.active!=="kenpachi-bisha"||target.cachedBodyFrame!==frame)throw Error("no signed target "+id+" "+target.frame);
  let owner=createLocalStockActor("ichigo",{slot:"p1",x:target.x+32*d,y:target.y,facing:-d});
  for(let i=1;i<100&&owner.frame!==131;i++)owner=h.stepActor(owner,target,{attack:i===1},c(i));
  if(owner.frame!==131||owner.cachedBodyFrame!==131)throw Error("no original blade");
  const r=h.resolveContacts(owner,target,c(402)),contact=r.contacts.find(x=>x.target==="p2"),v=r.p2;
  let a=v,gaps=[];if(contact?.kind==="steel")for(let i=1;i<=12;i++){a=h.stepActor(a,dummy,{},c(402+i));gaps.push([a.hitGap,a.canBeHit,a.frame,a.vec2X??0]);}
  res.push({id,d,frame,kind:contact?.kind,energy:v.energy,hp:v.hp,active:v.active,over:v.energyOverLoad,extra:v.vec2X??0,super:v.isSuperSteelBody,gaps});
 }e.dispose();return res;});console.log(JSON.stringify(out));for(const r of out){const steel=["normal","super","super-over"].includes(r.id);assert.equal(r.kind,steel?"steel":"hit",r.id);assert.equal(r.hp,r.id.startsWith("super")?988:steel?974:960);if(steel){assert.equal(r.active,"kenpachi-bisha");assert.equal(r.energy,r.id==="super-over"?2:r.id==="super"?92:84);assert.equal(r.extra,r.id==="normal"?-3*r.d:0);assert(r.gaps.some(g=>g[0]===0&&g[1]===true),"real four-callback hit gap "+r.id);}}
}finally{await browser.close()}
