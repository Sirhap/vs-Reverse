import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-ground-dash.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const D=await import("./stock-ground-dash.mjs"),M=await import("./original-arcade-candidate-dash.mjs"),F=await import("./stock-ground-dash-fx.mjs"),J=await import("./jump-preview-state.mjs"),W=await import("./stock-walk.mjs"),X=await import("./xianshi-stage.mjs");
  const dash=await M.loadOriginalArcadeCandidateDash({id:"ichigo_zero"}),clip=await F.loadOriginalAirDashClip(),entry={id:"ichigo_zero",dash,zeroAirDashClip:clip};
  const c={mode:40,stage:X.XIANSHI_STAGE,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},animation:false,actionEnabled:true,tick:100},result=[];
  for(const facing of [-1,1]){
   let move=J.createJumpPreviewState(W.createStockWalk("ichigo_zero",{x:500,y:570,facing})),i=0;
   for(;i<80&&!J.hasZeroAirDashGrant(move);i++)move=J.stepJumpPreview(move,{jump:i<5},{world:i+1,animation:i%2===1});
   if(!J.hasZeroAirDashGrant(move))throw Error("genuine jump missing");
   const a={...move.actor,slot:"p2",id:"ichigo_zero",actorSymbol:270,active:"move",alive:true,grounded:false,energy:100,energyMax:100,energyCooldown:0,energyOverLoad:false,move};
   if(D.stepZeroAirDash(entry,{...a,move:{...move}},null,{dash:true},c)||D.stepZeroAirDash({...entry,dash:{...dash}},a,null,{dash:true},c)||D.stepZeroAirDash(entry,{...a,zeroAirSpent:true},null,{dash:true},c))throw Error("forged grant");
   if(D.stepZeroAirDash(entry,{...a,energy:0,energyOverLoad:true},null,{dash:true},c))throw Error("overload accepted");
   const overdraft=D.stepZeroAirDash(entry,{...a,energy:5},null,{dash:true},c);if(overdraft?.energy!==0||!overdraft.energyOverLoad)throw Error("native overdraw");
   let n=D.stepZeroAirDash(entry,a,null,{dash:true,left:facing===1,right:facing===-1},c);if(n.frame!==28||n.facing!==facing||n.energy!==70||n.move.jumpState.jumpTimes!==0||!D.isZeroAirDashReceipt(n.zeroAirDash))throw Error("admission");
   const y=n.y,rows=[];
   for(let j=0;j<80&&n.active==="dash";j++){n=D.stepZeroAirDash(entry,n,null,{}, {...c,tick:c.tick+j+1,animation:j%2===1});if(!n)throw Error("lost source dash");rows.push({frame:n.zeroAirDash.frame,actual:n.frame,x:n.x,y:n.y,raw:n.vecX,damp:n.dampingX,air:n.airDash,hit:n.canBeHit,gravity:n.isApplyG,energy:n.energy});}
   const launch=rows.find(x=>x.frame===29),stop=rows.find(x=>x.frame===38),last=rows.at(-1);
   if(launch.raw!==17.5*facing||launch.hit||launch.gravity||stop.damp!==8.75||!stop.hit||last.frame!==43||last.actual!==63||!last.gravity||!rows.filter(x=>x.air).every(x=>x.y===y))throw Error("authored native dash clock");
   result.push({facing,launch,stop,last,dx:stop.x-launch.x});
  }
  dash.dispose();clip.dispose();return result;
 });assert.equal(result.length,2);console.log(JSON.stringify(result));
}finally{await b.close();}
