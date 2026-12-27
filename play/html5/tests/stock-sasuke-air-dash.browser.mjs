import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-ground-dash.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {stepSasukeAirDash,isSasukeAirDashReceipt,hasSasukeGroundDashBishaGrant,stopSasukeGroundDashForBisha}=await import(location.href),{loadOriginalArcadeCandidateDash}=await import("./original-arcade-candidate-dash.mjs");
  const {loadOriginalAirDashClip}=await import("./stock-ground-dash-fx.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),{createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs");
  const [dash,airDashFx]=await Promise.all([loadOriginalArcadeCandidateDash({id:"sasuke"}),loadOriginalAirDashClip()]);if(!dash||!airDashFx)throw Error("source packs");
  const proof=[];
  for(const dir of [1,-1]){
   let m=createJumpPreviewState(createStockWalk("sasuke",{x:500,y:570,facing:dir})),t=0;while(t<45&&!(m.jumpState?.horizontalAirGrant&&m.actor.y<474)){
    t++;m=stepJumpPreview(m,{jump:t<5},{world:t,animation:t%2===0,targetX:500+dir*100});}
   const a={...m.actor,slot:"p2",actorSymbol:548,move:m,active:"move",alive:true,energy:25,energyMax:100,energyCooldown:0,energyOverLoad:false};
   const ctx={mode:40,stage,camera:{zoom:1,targetRect:{x:70,y:0,width:800,height:600}},animation:false,tick:t},entry={dash,airDashFx},input={dash:true,right:dir===-1,left:dir===1};
   for(const [e,body,c] of [[entry,{...a,energyOverLoad:true},ctx],[entry,{...a,move:{...m}},ctx],[{...entry,dash:{...dash}},a,ctx],[{...entry,airDashFx:{...airDashFx}},a,ctx],[entry,{...a,actorSymbol:966},ctx],[entry,a,{...ctx,mode:12}],[entry,a,{...ctx,actionEnabled:false}]]){
    if(stepSasukeAirDash(e,body,{},input,c))throw Error("negative gate");
   }
   let n=stepSasukeAirDash(entry,a,{},input,ctx);if(!n||n.frame!==32||n.energy!==0||!n.energyOverLoad||n.facing!==dir)throw Error("entry");
   const events=[...n.sasukeDash.events];let launch,brake;while(n.active==="dash"){
    const prior=n;n=stepSasukeAirDash(entry,n,{},input,{...ctx,animation:(++t)%2===0,tick:t});
    if(!n||hasSasukeGroundDashBishaGrant(n)||!isSasukeAirDashReceipt(n.sasukeDash)||isSasukeAirDashReceipt({...n.sasukeDash}))throw Error("clock");
    if(n.sasukeDash.events.some(e=>e.type==="dash-launch"))launch=n;
    if(n.sasukeDash.events.some(e=>e.type==="dash-stop"))brake=n;
    events.push(...n.sasukeDash.events);if(t>100)throw Error("loop");
   }
   proof.push({dir,y:launch.y,dy:brake.y-launch.y,dx:brake.x-launch.x,launch:launch.vecX,brake:brake.dampingX,events:events.map(e=>[e.type,e.frame]),end:n.frame,jumps:n.move.jumpState.jumpTimes,pcm:dash.audio.length,clip:airDashFx.read(20).frame,cleared:airDashFx.read(21)});
  }
  const G=await import("./stock-sasuke-ground-bisha.mjs"),U=await import("./stock-sasuke-up-bisha.mjs"),S=await import("./stock-sasuke-super-branch.mjs");
  const [bisha,upper,superEntry,superSuccess,superHuo]=await Promise.all([
   import("./original-stock-sasuke-ground-bisha.mjs").then(m=>m.loadOriginalSasukeGroundBisha()),
   import("./original-stock-sasuke-up-bisha.mjs").then(m=>m.loadOriginalSasukeUpBisha()),
   import("./original-stock-sasuke-super-entry.mjs").then(m=>m.loadOriginalSasukeSuperEntry()),
   import("./original-stock-sasuke-super-success.mjs").then(m=>m.loadOriginalSasukeSuperSuccess()),
   import("./original-stock-sasuke-super-huo.mjs").then(m=>m.loadOriginalSasukeSuperHuo())]);
  for(const dir of [-1,1]){
   const move=createJumpPreviewState(createStockWalk("sasuke",{x:500,y:570,facing:dir})),a={...move.actor,slot:"p2",actorSymbol:548,move,active:"move",alive:true,grounded:true,inAir:false,actionState:0,qi:300,energy:100,energyMax:100,energyOverLoad:false};
   const c={mode:40,stage,camera:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},animation:true},e={dash,airDashFx,superEntry,superSuccess,superHuo},grants=[];
   let n=stepSasukeAirDash(e,a,{}, {dash:true},c);if(n.energy!==80)throw Error("ground energy");
   while(n.active==="dash"){
    const cast=[G.enterSasukeGroundBisha(bisha,n,{super:true}),U.enterSasukeUpBisha(upper,n,{super:true,up:true}),S.enterSasukeSuper(e,n,{super:true,down:true})];
    if(cast.some(Boolean)){
     if(cast.some(v=>!v)||!hasSasukeGroundDashBishaGrant(n))throw Error("F33 all three");
     grants.push(n.frame);const stopped=stopSasukeGroundDashForBisha(n);if(!isSasukeAirDashReceipt(stopped.sasukeDash)||stopped.isCross||!stopped.isApplyG||!stopped.canBeHit||hasSasukeGroundDashBishaGrant({...n,sasukeDash:{...n.sasukeDash}})||hasSasukeGroundDashBishaGrant({...n,inAir:true}))throw Error("invalid cancel receipt");
     if(cast[0].qi!==200||cast[1].qi!==200||cast[2].qi!==0)throw Error("costs");
    }
    n=stepSasukeAirDash(e,n,{}, {},c);
   }
   if(grants.join(",")!=="33,34,35,36,37,38,39,40,41,42,43")throw Error("ground grants "+grants);
  }
  dash.dispose();airDashFx.dispose();return proof;
 });
 for(const r of proof){assert(Math.abs(r.dx-r.dir*202.4)<1e-8);assert.equal(r.dy,0);assert.equal(r.launch,r.dir*18.4);assert.equal(r.brake,9.2);assert.equal(r.end,67);assert.equal(r.jumps,0);assert.equal(r.pcm,17952);assert.equal(r.clip,20);assert.equal(r.cleared,null);assert.deepEqual(r.events,[["dash-enter",32],["dash-launch",33],["dash-stop",44],["dash-idle",47]]);}
 console.log(JSON.stringify(proof));}finally{await b.close();}
