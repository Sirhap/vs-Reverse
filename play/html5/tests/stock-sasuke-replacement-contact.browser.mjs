import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href);
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{createBattleCamera}=await import("./game-camera.mjs");
  const e=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true,training:true}),h=createTrainingCandidateHooks(e),rows=[];
  const camera={...createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570}),zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  for(const f of [-1,1])for(const kind of ["ok","low-energy","low-qi"]){
   const mk=(id,x,d,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:d}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+f*32,-f,"p1"),s={...mk("sasuke",500,f,"p2"),...(kind==="low-energy"?{energy:20,energyCooldown:24}:kind==="low-qi"?{qi:5}:{})},wall=0,world=0,first=null;
   const ctx=()=>({stage,mode:40,tick:world+1,outerTick:wall+1,actionEnabled:true,animation:++wall%2===0,camera});
   for(let i=0;i<70&&!first;i++){const c=ctx();world++;const p1=h.stepActor(a,s,{attack:true},c),p2=h.stepActor(s,p1,{},c),pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;first=r.contacts.find(h=>h.attacker==="p1");}
   if(!first||first.hitVO.power!==40||s.hp!==960||s.active!=="candidate-hurt")throw Error("missing actual source hurt "+JSON.stringify({f,kind,first,hp:s.hp,frame:s.frame}));
   const before=s,after=h.stepActor(s,a,{assist:true},ctx()),r=after.narutoReplacement;
   if(kind!=="ok"){if(r||after.qi!==before.qi)throw Error("invalid source O accepted "+kind);rows.push({f,kind,energy:before.energy,qi:before.qi,denied:true});continue;}
   if(!r||after.hp!==960||after.qi!==200||after.energy!==0||after.energyCooldown!==23||after.fzqi!==100||Math.abs(after.x-r.x-125*f)>1e-7||after.facing!==-f||after.frame!==1||!after.isAllowBeHit||after.steelBody)throw Error("source replacement transition "+JSON.stringify({f,kind,before,after}));
   let battle={p1:a,p2:after,camera,outerTick:wall,contacts:[],tick:world},count=0;
   while(battle.p2.narutoReplacement.hold){battle=advanceTrainingSasukeCutIn(e,battle,{animation:++count%2===0});if(battle.tick!==world||battle.p1!==a)throw Error("source freeze moved opponent");}
   if(count!==61||battle.p2.narutoReplacement.resumeFrames!==30||battle.p2.energyCooldown!==23)throw Error("source freeze clock");
   rows.push({f,kind,hp:after.hp,qi:after.qi,energy:after.energy,cooldown:after.energyCooldown,old:[r.x,r.y],x:after.x,facing:after.facing,hold:count,timer:battle.p2.narutoReplacement.resumeFrames,canBeHit:after.isAllowBeHit});
  }
  e.dispose();return rows;
 });
 assert.equal(out.length,6);console.log(JSON.stringify(out));
}finally{await b.close();}
