import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const page=await br.newPage();await page.goto(new URL("core/stock-sasuke-zy-super-bisha.mjs",url).href);
 const r=await page.evaluate(async()=>{
 const {enterSasukeZySuperBisha:enter}=await import(location.href),{loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE}=await import("./xianshi-stage.mjs");
 const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e),rows=[];
 for(const from of ["J1","J2","J3","SJ","SU","WJ","guard","recover","stand","walk","dash"]){
  let p1=createLocalStockActor("ichigo",{slot:"p1",x:300,y:570,facing:1}),a={...createLocalStockActor("sasuke_zy",{slot:"p2",x:700,y:570,facing:-1}),qi:300},world=0;
  for(let u=0;u<100;u++){
   const c={mode:40,stage:XIANSHI_STAGE,animation:true,actionEnabled:true,tick:++world,outerTick:world,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const i=from.startsWith("J")?{attack:true}:from==="SJ"?{attack:true,down:true}:from==="SU"?{skill:true,down:true}:from==="WJ"?{attack:true,up:true}:from==="guard"?{down:true}:from==="recover"?{down:u<7}:from==="walk"?{left:true}:from==="dash"?{dash:u===0}:{};
   a=h.stepActor(a,p1,i,c);
   const f=a.frame,active=a.active;
   if(from==="stand"&&f===1||from==="walk"&&a.pose==="walk"||from==="dash"&&f===22||from==="guard"&&f===796||from==="recover"&&f===799||from==="J1"&&f===139||from==="J2"&&f===160||from==="J3"&&f===193||from==="SJ"&&f===266||from==="SU"&&f===375||from==="WJ"&&f===230){
    const source={...a,actorSymbol:966},ctx={super:true,down:true};const s=enter(e,source,ctx);
    const deny=enter(e,{...source,qi:299.999},ctx),key={J1:"candidateJ",J2:"candidateJ",J3:"candidateJ",SJ:"zyDownJ",SU:"zyDownU",WJ:"zyUpJ",guard:"xzGuardGrant",recover:"xzGuardGrant"}[from];
    const forged=key&&source[key]?!!enter(e,{...source,[key]:{...source[key]}},ctx):null;
    rows.push([from,f,active,!!s,!!deny,forged]);break;
   }
  }
 }e.dispose();return rows;
 });console.log(JSON.stringify(r));const wanted=new Map([["J1",false],["J2",false],["J3",true],["SJ",true],["SU",true],["WJ",false],["guard",true],["recover",true],["stand",true],["walk",true],["dash",false]]);assert.equal(r.length,wanted.size);for(const [kind,f,active,yes,low,forged] of r){assert.equal(yes,wanted.get(kind),kind+":"+f);assert(!low&&!forged);}
}finally{await br.close();}
