import assert from "node:assert/strict";import {createRequire} from "node:module";
const{chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-uryuu-defense.mjs",url).href);
 const log=await p.evaluate(async()=>{
  const {uryuuGuard:g}=await import("./stock-uryuu-defense.mjs"),{loadOriginalUryuuEncounter}=await import("./original-stock-uryuu.mjs"),{loadOriginalNarutoGuardPack}=await import("./original-naruto-guard-pack.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e={id:"uryuu",reactions:await loadOriginalUryuuEncounter(),uryuuGuard:await loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"})},c={actionEnabled:true,animation:true,mode:40,stage},clear=a=>({...a,active:"move",pose:"idle",frame:1}),out=[];
  for(const d of [-1,1]){
   const p1={...createLocalStockActor("ichigo",{slot:"p1",x:500-24*d,y:570,facing:d}),frame:131,cachedBodyFrame:131,active:"attack",actionLabel:"砍1"};
   let a={...createLocalStockActor("uryuu",{slot:"p2",x:500,y:570,facing:-d}),actorSymbol:387,qi:0};
   for(let i=0;i<6;i++)a=g.step(e,a,{down:true},c,a,clear);
   if(!g.hasGrant(a)||a.frame!==964||a.energyMax!==150)throw Error("guard source");
   const s=g.sample(e,p1,a);if(!s||g.sample(e,{...p1,x:900},a)||g.sample(e,p1,{...a,uryuuDefenseGrant:{frame:964}}))throw Error("strict overlap or guard provenance");
   const exact=g.resolve(e,s,p1,{...a,energy:8}),smashed=g.resolve(e,s,p1,{...a,energy:7}),back={...a,facing:d};
   if(g.resolve(e,s,p1,back)||g.resolve(e,{...s,rect:{...s.rect,width:s.rect.width+1}},p1,a)||g.hasGrant(exact.actor))throw Error("rear/false rectangle/hitstun");
   if(exact.contact.kind!=="block"||smashed.contact.kind!=="break"||smashed.actor.frame!==985||smashed.actor.hp!==994||smashed.actor.energy!==0)throw Error("stamina threshold");
   const frames=[];let n=smashed.actor;for(let i=0;i<44&&n.active!=="move";i++){n=g.step(e,n,{},c,n,clear);frames.push(n.frame);}
   if(frames.at(-1)!==1||!frames.includes(992))throw Error("native hurt42 recovery");
   out.push({d,hit:s.rect,block:exact.contact.hpAfter,break:smashed.contact.hpAfter,hold:frames.length});
  }
  return out;
 });console.log(JSON.stringify(log));
}finally{await b.close();}
