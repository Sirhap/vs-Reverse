import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/local-naruto-ground-bisha.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalNarutoGroundBisha}=await import("./original-naruto-ground-bisha.mjs"),
        {loadOriginalNarutoAirJ}=await import("./original-naruto-air-j.mjs"),
        {createLocalNarutoGroundBisha}=await import("./local-naruto-ground-bisha.mjs"),
        {createLocalNarutoAirJ}=await import("./local-naruto-air-j.mjs"),
        {createLocalStockActor,makeLocalStockStep}=await import("./local-duel-actors.mjs"),
        {markStockStaminaRecovery}=await import("./stock-naruto-zhao3-counter.mjs"),
        {createBattleCamera}=await import("./game-camera.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const bp=await loadOriginalNarutoGroundBisha(),ap=await loadOriginalNarutoAirJ();
  if(!bp||!ap)throw Error("signed original source assets required");
  const bisha=createLocalNarutoGroundBisha(bp),air=createLocalNarutoAirJ(ap,()=>{});
  const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
  const ctx=(animation=true,actionEnabled=true)=>({mode:22,animation,actionEnabled,camera,stage});
  const p1=createLocalStockActor("ichigo",{x:360,y:570,facing:1,slot:"p1"});
  const p2=createLocalStockActor("naruto",{x:510,y:570,facing:-1,slot:"p2"});
  // Explicit component fixture: the existing signed dash/steel marker and
  // stamina values, not an assertion of natural AI input or a live match.
  const spent=(a,energy=80,energyCooldown=24,energyOverLoad=false)=>markStockStaminaRecovery({...a,energy,energyMax:100,energyCooldown,energyOverLoad});
  const view=a=>[a.frame,a.energyCooldown,a.energy,a.energyOverLoad];
  let a=spent({...p2,qi:100});
  const superRows=[];
  for(let i=0;i<=100;i++){
   const old=a;a=bisha.step(a,p1,i===0?{bisha:true}:{},ctx(i%2===0,!a.bishaState?.casterOnly));
   if(!a)throw Error("signed ground Bisha did not advance");
   superRows.push({i,before:old.bishaState?.casterOnly===true,after:a.bishaState?.casterOnly===true,v:view(a)});
   if(a.frame===1)break;
  }
  // The ground Bisha clock must also use the original overload recharge rule
  // even if its caster enters with no cooldown remaining.
  const overloaded=spent({...p2,qi:100},29.9,0,true);
  let over=bisha.step(overloaded,p1,{bisha:true},ctx());
  const overRows=[view(over)];over=bisha.step(over,p1,{},ctx());overRows.push(view(over));
  // Generate a real original jump controller state, then start the signed
  // Air J lane. No invented animation frames.
  const ordinary=makeLocalStockStep({capabilities:{p2:["walk","jump"]}});
  let jumping=p2;
  for(let i=1;i<30;i++){
   jumping=ordinary(jumping,p1,{jump:i===1},{...ctx(i%2===0),tick:i,outerTick:i,narutoAirJump:true,cpuP2CatchVerified:true});
   if(jumping.inAir&&[59,64].includes(jumping.frame)&&jumping.move?.jumpState?.frame===jumping.frame)break;
  }
  if(!jumping.inAir)throw Error("source jump controller did not launch");
  let j=spent(jumping,50,2,false);const airRows=[];
  for(let i=0;i<12;i++){
   j=air.step(j,p1,i===0?{airJ:true}:{},ctx(i%2===0));if(!j)throw Error("signed air J did not advance");airRows.push(view(j));
  }
  bp.dispose();ap.dispose();return {superRows,overRows,airRows};
 });
 console.log(JSON.stringify({superPrefix:result.superRows.slice(0,6),casterEnd:result.superRows.filter(r=>r.before).slice(-4),overRows:result.overRows,airRows:result.airRows}));
 const {superRows,overRows,airRows}=result;
 assert.deepEqual(superRows.slice(0,6).map(r=>r.v.slice(1,3)),[[23,80],[23,80],[22,80],[22,80],[21,80],[21,80]]);
 assert.equal(superRows.filter(r=>r.after&&r.i%2===0).length,23);
 assert(superRows.some(r=>r.before&&r.i%2===0&&r.v[1]===0));
 assert.equal(superRows.find(r=>r.i===48).v[2],81.1);
 assert.equal(superRows.find(r=>r.i===49).v[2],81.1);
 assert.equal(superRows.at(-1).v[0],1);
 assert.deepEqual(overRows.map(r=>r.slice(1)),[[0,30.5,false],[0,31.6,false]]);
 assert.deepEqual(airRows.slice(0,8).map(r=>[r[1],Math.round(r[2]*10)/10]),[[1,50],[1,50],[0,50],[0,50],[0,51.1],[0,51.1],[0,52.2],[0,52.2]]);
}finally{await b.close();}
