import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright"),root=process.env.BVN_PREVIEW_URL??"http://127.0.0.1:8080/html5/";
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-kenshin-floor-ghost.mjs",root).href);const r=await p.evaluate(async()=>{
 const {stepKenshinGhost}=await import(location.href),{loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
 const e=await loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=createTrainingCandidateHooks(e),camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
 const start=(x=500,d=1,qi=300,energy=100,extra={})=>({...createLocalStockActor("kenshin",{slot:"p2",x,y:570,facing:d}),actorSymbol:618,qi,energy,energyMax:100,...extra});
 const target=(x=600,y=570)=>createLocalStockActor("ichigo",{slot:"p1",x,y,facing:-1});
 const c=(t=1,animation=false,extra={})=>({mode:40,stage,camera,animation,actionEnabled:true,canStart:true,tick:t,outerTick:t,world:t,...extra});
 const S={down:true,dash:true},W={up:true,dash:true},SW={up:true,down:true,dash:true},routes=[];
 function cast(a,v,input,label){
  const before=a;let n=stepKenshinGhost(a,v,input,c(),e);if(!n){routes.push({label,missing:true});return;}
  const first=n,rows=[n];for(let t=2;t<60&&n.ghostStep.phase==="active";t++){n=stepKenshinGhost(n,v,{},c(t,t%2===0),e);if(!n)throw Error(label+" lost exclusive receipt");rows.push(n);}
  routes.push({label,first:[first.frame,first.qi,first.energy,first.actionState,first.ghostStep.type,first.ghostStep.dashCost,first.ghostStep.ghostCount,first.ghostStep.fromFrame,first.ghostStep.jumpTimes,first.vecX,first.vecY,first.isApplyG],end:[n.frame,n.pose,n.x,n.y,n.ghostStep.steps,n.qi,n.energy,n.isCross,n.isAllowBeHit,n.ghostStep.phase,n.move?.jumpState?.fighter],frames:[...new Set(rows.map(q=>q.frame))],stable:rows.slice(0,-1).every(q=>q.isCross&&!q.isAllowBeHit&&q.cachedBodyFrame===null),dx:n.x-before.x,dy:n.y-before.y,children:[...new Set(rows.map(q=>q.ghostChildFrame))]});
 }
 cast(start(),target(),S,"right");cast(start(600,-1),target(500),S,"left");cast(start(),target(),W,"up");cast(start(),target(),SW,"both");cast(start(500,1,100),target(),SW,"both insufficient second");cast(start(500,1,300,79,{energyOverLoad:false}),target(),SW,"both overload first");
 const floor=stage.floors[0],rx=(floor.xFrom+floor.xTo)/2;
 cast(start(rx,1,300,100,{y:floor.y,platformContact:floor,isTouchBottom:false}),target(rx+80,floor.y),S,"roof");cast(start(rx,1,300,100,{y:floor.y,platformContact:floor,isTouchBottom:false}),target(rx+80,floor.y),W,"roof up");
 const a=start(),v=target(),j=h.stepActor(a,v,{attack:true},c()),u=h.stepActor(a,v,{skill:true},c()),guard=h.stepActor(a,v,{down:true},c());
 cast(j,v,S,"cancel J");cast(u,v,W,"cancel U");cast(guard,v,S,"guard");
 let chain=j,t=10;const advanceTo=f=>{for(let i=0;i<60&&chain.frame!==f;i++)chain=h.stepActor(chain,v,{},c(++t,true));if(chain.frame!==f)throw Error("actual J chain cannot reach "+f+":"+chain.frame);};
 advanceTo(164);chain=h.stepActor(chain,v,{attack:true},c(++t));advanceTo(180);chain=h.stepActor(chain,v,{attack:true},c(++t));advanceTo(202);cast(chain,v,W,"J3 before L grant");advanceTo(203);cast(chain,v,W,"J3 actual L grant");advanceTo(211);cast(chain,v,W,"J3 after L grant");
 const near=target(520),throw1=h.stepActor(a,near,{attack:true,right:true},c()),throw2=h.stepActor(a,near,{skill:true,right:true},c());
 if(throw1.active==="kenshin-throw")cast(throw1,near,S,"cancel throw1");if(throw2.active==="kenshin-throw")cast(throw2,near,W,"cancel throw2");
 const ordinaryL=h.stepActor(a,v,{dash:true},c());cast(ordinaryL,v,W,"cancel existing floor L");
 const fallback=(qi,energy,overload)=>{const a=start(500,1,qi,energy,{energyOverLoad:overload}),n=stepKenshinGhost(a,v,W,c(),e)??h.stepActor(a,v,W,c());return [n.frame,n.active,n.qi,n.energy,n.energyOverLoad,n.ghostStep?.type??null];};
 const rejects={lowS:!stepKenshinGhost(start(500,1,59),v,S,c(),e),lowW:fallback(59,100,false),lowStamina:fallback(300,79,true),wrongMode:!stepKenshinGhost(a,v,S,c(1,false,{mode:12}),e),disabled:!stepKenshinGhost(a,v,S,c(1,false,{actionEnabled:false}),e),wrongId:!stepKenshinGhost({...a,id:"kenshin_bdz",actorSymbol:1411},v,S,c(),e),wrongSlot:!stepKenshinGhost({...a,slot:"p1"},v,S,c(),e),hurt:!stepKenshinGhost({...a,active:"hurt",actionState:21,hitGap:4},v,S,c(),e),guardHit:!stepKenshinGhost({...guard,defenseHiting:true},v,S,c(),e),fakeJ:!stepKenshinGhost({...j,candidateJ:{...j.candidateJ}},v,S,c(),e),super:!stepKenshinGhost({...a,active:"kenshin-bisha",actionState:13},v,S,c(),e),fakePack:!stepKenshinGhost(a,v,S,c(),{...e,movement:{...e.movement}})};
 e.dispose();return {routes,rejects};
 });console.log(JSON.stringify(r));assert(r.routes.every(x=>!x.missing&&x.stable&&x.end[4]===13&&x.end[9]==="ended"));
 const by=k=>r.routes.find(x=>x.label===k),right=by("right"),left=by("left"),up=by("up"),both=by("both");
 assert.deepEqual(right.frames,[10,11,12,13,14,15,16,17,18,19,20,1]);assert.equal(right.first[1],240);assert.equal(right.first[2],20);assert.equal(right.first[9],8);assert.equal(left.first[9],-8);assert.equal(right.dx,-left.dx);assert(right.dx>90);
 assert.equal(up.first[0],48);assert.equal(up.first[1],240);assert.equal(up.first[2],0);assert.equal(up.first[5],20);assert.equal(up.first[10],-12);assert.equal(up.first[11],false);assert.equal(up.end[10],"kenshin");assert(up.dy<-90);
 assert.equal(both.first[4],"up");assert.equal(both.first[6],2);assert.equal(both.first[1],180);assert.equal(both.first[2],0);assert.equal(both.first[5],0);
 assert.equal(by("both insufficient second").first[4],"ground");assert.equal(by("both overload first").first[4],"ground");assert.equal(by("cancel J").first[7],156);assert.equal(by("cancel J").first[3],10);assert.equal(by("cancel U").first[7],316);assert.equal(by("cancel U").first[5],0);assert.equal(by("cancel U").first[3],11);
 assert.equal(by("J3 before L grant").first[5],0);assert.equal(by("J3 actual L grant").first[5],20);assert.equal(by("J3 after L grant").first[5],0);
 assert.equal(by("J3 actual L grant").first[7],203);assert.equal(by("cancel existing floor L").first[7],27);assert.equal(by("cancel existing floor L").first[5],0);
 assert.deepEqual(r.rejects.lowW,[27,"dash",59,80,false,null]);assert.deepEqual(r.rejects.lowStamina,[27,"dash",300,59,true,null]);assert(Object.entries(r.rejects).filter(([k])=>!["lowW","lowStamina"].includes(k)).every(([,v])=>v===true));
}finally{await b.close()}
