import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),u=await import("./stock-uryuu-ground.mjs"),rain=await import("./stock-uryuu-rain.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{stepSasukeXzJ4Hurt}=await import("./stock-sasuke-xz-j4-hurt.mjs");
  const entry=await loadOriginalArcadeSecondFighter({id:"uryuu",seat:2,training:true});if(!entry?.uryuuRainArrow)throw Error("full signed Uryuu package");
  const hooks=createTrainingCandidateHooks(entry),camera={zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:1000,height:600},targetRect:{x:0,y:0,width:1000,height:600}};
  const target=()=>({...createLocalStockActor("ichigo",{x:500,y:570,facing:1,slot:"p1"}),slot:"p1",hp:1000,hpMax:1000,qi:0,energy:100,grounded:true,inAir:false,alive:true,cachedBodyFrame:1});
  const actor=x=>({...createLocalStockActor("uryuu",{x,y:570,facing:-1,slot:"p2"}),slot:"p2",actorSymbol:387,hp:1000,hpMax:1000,energy:150,energyMax:150,qi:0,grounded:true,inAir:false,alive:true,actionState:0,pose:"idle",active:"move"});
  const rows=[];
  for(const [id,pack,enter,step,input,at,x,field] of [
   ["zh3",entry.uryuuUpU,u.enterUryuuUpU,u.stepUryuuUpU,{up:true,skill:true},303,550,"uryuuUpU"],
   ["kj2",entry.uryuuUpJ,u.enterUryuuUpJ,u.stepUryuuUpJ,{up:true,attack:true},366,550,"uryuuUpJ"],
   ["kj1",entry.uryuuDownJ,u.enterUryuuDownJ,u.stepUryuuDownJ,{down:true,attack:true},265,600,"uryuuDownJ"]
  ]){
   const p1=target(),seed=actor(x);let source=enter(pack,seed,input,{enabled:true}),qi=0;
   if(!source)throw Error("entry "+id);
   for(let n=0;source.frame<at&&n<100;n++){source=step(pack,source,{animation:n%2===1,stage,camera,target:p1});qi+=source.qiDelta;}
   const action=id==="zh3"?"uryuu-up-u":id==="kj2"?"uryuu-up-j":"uryuu-down-j",b={...seed,...source,slot:"p2",qi,active:action,[field]:source,cachedBodyFrame:source.frame};
   const result=hooks.resolveContacts(p1,b,{mode:40,animation:true,stage,camera});
   if(!result?.contacts?.some(h=>h.id===id))throw Error("authentic contact "+id+" "+JSON.stringify([source.x,source.y,source.frame]));
   rows.push({id,rootQi:qi,ownerQi:result.p2.qi,victimQi:result.p1.qi,energy:[result.p1.energy,result.p2.energy],hp:result.p1.hp,freeze:result.freeze});
  }
  const a=actor(600);let source=rain.enterUryuuDownU(entry.uryuuDownU,a,{down:true,skill:true},{enabled:true}),qi=0;
  while(!source.fire){source=rain.stepUryuuDownU(entry.uryuuDownU,source,{animation:true});qi+=source.qiDelta;}
  let p1=target(),pair={p1,p2:{...a,...source,slot:"p2",qi,active:"uryuu-down-u",uryuuDownU:source,cachedBodyFrame:source.frame},contacts:[],freeze:0},hits=[];
  for(let n=0;n<240;n++){
   if(pair.freeze){pair={...pair,freeze:pair.freeze-1,contacts:[]};continue;}
   if(pair.p1.xzAirHurt){const v=stepSasukeXzJ4Hurt(pair.p1,{stage,camera,animation:n%2===0});pair={...pair,p1:{...v,isAllowBeHit:v.canBeHit!==false}};}
   pair=hooks.resolveContacts(pair.p1,pair.p2,{mode:40,stage,camera,animation:n%2===0});
   for(const h of pair.contacts)hits.push({id:h.id,hp:h.hpAfter,ownerQi:pair.p2.qi,victimQi:pair.p1.qi});
   if(n>20&&!pair.p2.uryuuRain.length)break;
  }
  entry.dispose();return {rows,hits,rootQi:qi,energy:[pair.p1.energy,pair.p2.energy]};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.rows,[{id:"zh3",rootQi:10,ownerQi:25,victimQi:12,energy:[100,150],hp:850,freeze:24},{id:"kj2",rootQi:10,ownerQi:23.6,victimQi:6.4,energy:[100,150],hp:920,freeze:24},{id:"kj1",rootQi:0,ownerQi:15,victimQi:10.4,energy:[100,150],hp:870,freeze:24}]);
 assert.deepEqual(proof.hits,[{id:"zh21",hp:950,ownerQi:11.5,victimQi:4},{id:"zh2",hp:850,ownerQi:24.5,victimQi:12}]);assert.equal(proof.rootQi,5);assert.deepEqual(proof.energy,[100,150]);
}finally{await b.close();}
