import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks}=await import(location.href);
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{createBattleCamera}=await import("./game-camera.mjs");
  const e=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true}),h=createTrainingCandidateHooks(e),rows=[];
  const camera={...createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570}),zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  for(const f of [-1,1])for(const route of [168,169,174,175,232,233,239,240,"walk","upper-walk"]){
   const mk=(id,x,d,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:d}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100});
   const enemy=mk("ichigo",500+f*200,-f,"p1");let a=mk("sasuke",500,f,"p2"),world=0;
   const step=keys=>h.stepActor(a,enemy,keys,{stage,mode:40,tick:++world,outerTick:world,actionEnabled:true,animation:world%2===0,camera});
   const walking=typeof route==="string";
   for(let i=0;i<140;i++){
    a=step(walking?(f===1?{right:true}:{left:true}):{attack:route>=232||a.active!=="candidate-j"});
    if(walking?a.pose==="walk"&&a.vecX===8*f:a.frame===route)break;
   }
   if(walking?a.pose!=="walk":a.frame!==route)throw Error("failed actual host setup "+route);
   const before=a;
   const n=step({super:true,...(route==="upper-walk"?{up:true}:{})}),admit=n.active==="sasuke-bisha";
   if(admit!==(![168,175,232,240].includes(route)))throw Error("wrong original grant "+JSON.stringify({route,frame:before.frame,admit}));
   if(admit&&(n.qi!==200||Math.abs(n.x-before.x-before.vecX*.5)>1e-7))throw Error("host did not pay old motion "+JSON.stringify({route,f,expected:before.vecX*.5,actual:n.x-before.x,qi:n.qi}));
   rows.push({f,route,admit,raw:before.vecX,dx:n.x-before.x,qi:n.qi});
  }
  e.dispose();return rows;
 });
 assert.equal(out.length,20);console.log(JSON.stringify(out));
}finally{await b.close();}
