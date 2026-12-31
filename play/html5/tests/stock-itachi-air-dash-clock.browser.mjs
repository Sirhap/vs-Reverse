import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.goto(new URL("core/stock-ground-dash.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateDash}=await import("./original-arcade-candidate-dash.mjs"),{loadOriginalAirDashClip}=await import("./stock-ground-dash-fx.mjs");
  const {stepItachiAirDash:dash,isItachiAirDashReceipt:owns}=await import("./stock-ground-dash.mjs"),{createStockWalk}=await import("./stock-walk.mjs"),{createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),e={dash:await loadOriginalArcadeCandidateDash({id:"itachi"}),itachiAirDashClip:await loadOriginalAirDashClip()},out=[];
  const cam={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},config=(t,face)=>({mode:40,stage,camera:cam,tick:t,world:t,animation:t%2===0,worldRan:true,airJumpEnabled:true,targetX:face===1?950:0});
  const input={dash:true},canvas=document.createElement("canvas");canvas.width=canvas.height=200;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  for(const face of [-1,1]){
   let m=createJumpPreviewState(createStockWalk("itachi",{facing:face,x:520,y:570})),t=0;const a=()=>({...m.actor,actorSymbol:566,id:"itachi",slot:"p2",move:m,active:"move",alive:true,energy:100,energyOverLoad:false,energyCooldown:0});
   if(dash(e,a(),null,input,config(1,face)))throw Error("ground dash accepted");
   while(++t<90){m=stepJumpPreview(m,{jump:t===2},config(t,face));if(m.actor.y<485)break;}
   const c=config(++t,face);if(dash(e,{...a(),move:{...m}},null,input,c)||dash({...e,dash:{...e.dash}},a(),null,input,c)||dash(e,a(),null,{dash:true,up:true},c)||dash(e,{...a(),energy:0,energyOverLoad:true},null,input,c))throw Error("foreign/grant/ghost/overload accepted");
   const dry=dash(e,{...a(),energy:11},null,input,c),exact=dash(e,{...a(),energy:30},null,input,c);
   if(dry?.energy!==0||!dry.energyOverLoad||exact?.energy!==0||exact.energyOverLoad||dash({...e,itachiAirDashClip:null},a(),null,input,c))throw Error("real overdraft, exact balance or missing FX gate");
   let n=dash(e,a(),null,input,c);if(!n)throw Error("live air refused");const rows=[];
   for(let i=0;i<50;i++){const r=n.itachiDash;if(!owns(e.dash,r))throw Error("receipt");if(owns(e.dash,{...r}))throw Error("cloned receipt");
    ctx.clearRect(0,0,200,200);e.dash.draw(ctx,{frame:r.frame,x:100,y:100,facing:face});
    const alpha=ctx.getImageData(0,0,200,200).data.filter((v,i)=>i%4===3&&v>0).length;
    rows.push({f:r.frame,root:n.frame,vx:n.vecX,dx:n.dampingX,cross:n.isCross,hurt:n.isAllowBeHit,energy:n.energy,jumps:n.move.jumpState?.jumpTimes??null,alpha,body:!!e.dash.body({frame:r.frame,x:100,y:100,facing:face}),phase:r.phase,events:r.events.map(q=>q.type)});
    if(r.phase==="idle")break;
    if(dash(e,{...n,itachiDash:{...r}},null,{},config(t+1,face)))throw Error("forged continuation");
    n=dash(e,n,null,{},config(++t,face));if(!n)throw Error("lost dash");
   }out.push({face,rows});
  }e.dash.dispose();e.itachiAirDashClip.dispose();return out;
 });
 for(const {face,rows} of out){
  const at=f=>rows.find(r=>r.f===f);assert.equal(rows[0].energy,70);assert(rows.every(r=>r.jumps===0));assert.deepEqual(rows.flatMap(r=>r.events),["dash-enter","dash-launch","dash-stop","dash-idle"]);
  assert.equal(at(27).vx,30*face);assert(at(27).cross&&!at(27).hurt&&at(27).alpha>0&&!at(27).body);
  for(let f=29;f<=33;f++){assert.equal(at(f).alpha,0);assert.equal(at(f).body,false);}
  assert(at(34).hurt&&!at(34).cross&&at(34).body&&at(34).alpha>0);assert.equal(at(34).vx,0);assert.equal(at(34).dx,0);
  assert.equal(at(36).root,56);console.log(JSON.stringify({face,roots:rows.filter((q,i)=>!i||rows[i-1].f!==q.f).map(q=>[q.f,q.root,q.vx,q.alpha,q.body])}));
 }
}finally{await b.close();}
