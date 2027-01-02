import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),D=await import("./stock-ground-dash.mjs"),J=await import("./jump-preview-state.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,energy=100)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),actorSymbol:id==="konan"?561:642,energy,energyMax:100,energyOverLoad:false,energyCooldown:24}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,animation:w%2===0,actionEnabled:true,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),L={dash:true};
  const jump=(x,d,energy=100)=>{let a=mk("konan","p2",x,d,energy),b=mk("ichigo","p1",x+300*d,-d),w=1;for(;w<60;w++){a=h.stepActor(a,b,w===1?{jump:true}:{},ctx(w));if(a.frame===63&&a.move.jumpState.jumpGranted)break;}return {a,b,w};};
  const {a,b,w}=jump(500,1),step=(a,input=L,c=ctx(w+1),entry=e)=>D.stepKonanGroundDash(entry,a,b,input,c);
  const reject=[step({...a,move:{...a.move}}),step({...a,actorSymbol:539}),step({...a,slot:"p1"}),step({...a,energy:10,energyOverLoad:true}),step(a,{...L,down:true}),step(a,{...L,up:true}),step(a,{...L,attack:true}),step(a,{...L,skill:true}),step(a,{...L,jump:true}),step(a,L,{...ctx(w+1),actionEnabled:false}),step(a,L,ctx(w+1),{...e,dash:null})].every(x=>x===null);
  const admitted=[100,30,10].map(energy=>{const x=jump(500,1,energy),n=D.stepKonanGroundDash(e,x.a,x.b,L,{...ctx(x.w+1),animation:false});return [energy,n?.energy,n?.energyOverLoad,n?.energyCooldown,n?.move.jumpState.jumpTimes,n?.move.jumpState.airHitTimes,J.hasKonanAirDashGrant(x.a.move),J.hasStockAirStrikeGrant(x.a.move,"konan")];});
  const priorities=[];for(const [name,input] of [["J+L",{attack:true,dash:true}],["U+L",{skill:true,dash:true}],["K+L",{jump:true,dash:true}]]){const x=jump(500,1),n=h.stepActor(x.a,x.b,input,ctx(x.w+1));let later=n;if(name==="K+L")for(let i=2;i<12&&later.move?.jumpState?.jumpTimes!==0;i++)later=h.stepActor(later,x.b,{},ctx(x.w+i));priorities.push([name,n.active,n.move?.jumpState?.jumpTimes,n.konanAirJ?.frame,n.konanAirU?.frame,n.konanDash?.frame,later.move?.jumpState?.jumpTimes]);}
  const paths=[];
  for(const d of [-1,1])for(const kind of ["far","opposite","followJ","followU","roof"]){
   const startX=kind==="roof"?(d===1?650:350):500;
   let x=jump(startX,d),a=x.a,b=x.b,w=x.w,rows=[],events=[],initial=null,followed=false,injected=false,contacts=[];
   for(;w<220;w++){
    const had=a.konanDash,after=a.move?.evidence.event==="dash-end"||a.active==="move"&&a.frame===68&&a.move?.jumpState?.jumpTimes===0;
    let input=initial?{}:{dash:true,...(kind==="opposite"?(d===1?{left:true}:{right:true}):{})};
    if(after&&!followed&&(kind==="followJ"||kind==="followU")){followed=true;input=kind==="followJ"?{attack:true}:{skill:true};}
    if(after&&!injected&&!followed){injected=true;input={dash:true,jump:true};}
    b=h.stepActor(b,a,{},ctx(w+1));a=h.stepActor(a,b,input,ctx(w+1));({p1:b,p2:a}=h.pushBodies(b,a,ctx(w+1)));const pair=h.resolveContacts(b,a,ctx(w+1));({p1:b,p2:a}=pair);contacts.push(...pair.contacts);
    if(!initial&&a.active==="dash")initial={energy:a.energy,cool:a.energyCooldown,air:a.airDash,jump:a.move.jumpState.jumpTimes,hits:a.move.jumpState.airHitTimes,x:a.x,y:a.y};
    if(a.konanDash&&a.konanDash!==had)events.push(...a.konanDash.events.map(e=>[e.type,e.frame]));
    rows.push({f:a.konanDash?.frame??a.frame,x:a.x,y:a.y,d:a.facing,v:a.vecX,dy:a.vecY,damper:a.dampingX,energy:a.energy,active:a.active,cross:a.isCross,hit:a.isAllowBeHit,gravity:a.isApplyG,grant:a.konanDash?.bishaGrants??[],body:a.active==="dash"?e.dash.body(a):null,jump:a.move?.jumpState?.jumpTimes,hits:a.move?.jumpState?.airHitTimes,event:a.move?.evidence.event,j:a.konanAirJ?.frame,u:a.konanAirU?.frame});
    if(initial&&a.active==="move"&&a.pose==="idle")break;
   }
   const dash=rows.filter(r=>r.active==="dash");paths.push({d,kind,initial,events,frames:[...new Set(dash.map(r=>r.f))],bodyFrames:[...new Set(dash.filter(r=>r.body).map(r=>r.f))],grantFrames:[...new Set(dash.filter(r=>r.grant.length).map(r=>r.f))],noHit:dash.filter(r=>r.f<36).every(r=>!r.hit&&!r.gravity),brake:dash.filter(r=>r.f>=36).every(r=>r.hit&&!r.cross&&!r.body&&!r.gravity),launch:dash.find(r=>r.f===30),stop:dash.find(r=>r.f===36),last:rows.find(r=>r.f===40),end:rows.at(-1),dashY:[...new Set(dash.map(r=>r.y))],land:rows.find(r=>r.event==="land"),follow:rows.find(r=>r.j||r.u),duplicate:events.filter(r=>r[0]==="dash-enter").length});
  }
  e.dispose();return {reject,admitted,priorities,paths};
 });
 console.log(JSON.stringify(proof));
 assert(proof.reject);assert.deepEqual(proof.admitted,[[100,70,false,24,0,1,false,false],[30,0,false,24,0,1,false,false],[10,0,true,24,0,1,false,false]]);
 assert.equal(proof.priorities[0][1],"konan-air-j");assert.equal(proof.priorities[1][1],"konan-air-u");assert.equal(proof.priorities[2][1],"move");assert(proof.priorities[2][5]==null);assert.equal(proof.priorities[2][6],0);
 for(const r of proof.paths){
  assert.equal(r.initial.energy,70);assert.equal(r.initial.jump,0);assert.equal(r.initial.hits,1);assert(r.initial.air&&r.noHit&&r.brake);assert.equal(r.duplicate,1);
  assert.deepEqual(r.frames,Array.from({length:14},(_,i)=>i+26));assert.deepEqual(r.bodyFrames,[26]);assert.deepEqual(r.grantFrames,[30,31,32,33,34,35]);assert.deepEqual(r.events,[["dash-enter",26],["dash-effect",27],["dash-launch",30],["dash-stop",36],["dash-idle",40]]);
  assert.equal(r.launch.v,30*r.d);assert.equal(r.launch.d,r.d);assert.equal(r.stop.damper,15);assert.equal(r.stop.v,30*r.d);assert.equal(r.last.jump,0);assert.equal(r.last.hits,1);assert.equal(r.dashY.length,1);assert.equal(r.last.x-r.initial.x,202.5*r.d);assert(r.land&&r.land.jump===2&&r.land.hits===1);if(r.kind==="roof")assert(r.land.y<500&&r.end.y===r.land.y);else assert.equal(r.land.y,570);
  if(r.kind==="followJ")assert(r.follow?.j===90||r.follow?.j===91);if(r.kind==="followU")assert(r.follow?.u===122||r.follow?.u===123);if(r.follow)assert.equal(r.follow.f,r.follow.j??r.follow.u);
 }
}finally{await browser.close();}
