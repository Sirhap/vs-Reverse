import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs"),D=await import("./stock-ground-dash.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,energy=100)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),actorSymbol:id==="konan"?561:642,energy,energyMax:100,energyOverLoad:false,energyCooldown:0}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),L={dash:true};
  const b=mk("ichigo","p1",500,1),a=mk("konan","p2",650,-1);
  const step=(a,i=L,c=ctx(1),pack=e)=>D.stepKonanGroundDash(pack,a,b,i,c);
  const jf=f=>{let s=K.enterKonanFirstJ(a,{attack:true},{alive:true,grounded:true});while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return {...a,active:"candidate-j",pose:"attack",frame:s.frame,candidateJ:s,actionState:10};};
  const windows=[168,169,174,175].map(f=>[f,step(jf(f))?.frame??null]);
  const no=[step(a,{...L,down:true}),step(a,{...L,attack:true}),step(a,{...L,skill:true}),step({...a,inAir:true,grounded:false}),step({...a,move:{...a.move,jumpState:{frame:53}}}),step({...a,energy:10,energyOverLoad:true}),step({...a,slot:"p1"}),step({...a,actorSymbol:642}),step(a,L,{...ctx(1),mode:20}),step(a,L,{...ctx(1),actionEnabled:false}),step(a,L,ctx(1),{...e,dash:{...e.dash}}),step(a,L,ctx(1),{...e,dash:null})].every(x=>x===null);
  const priority=[step(a,{...L,up:true,jump:true})?.frame,step(a,{...L,attack:true,jump:true})?.frame,step(jf(169),{...L,attack:true})?.frame??null,step(jf(169),{...L,up:true,attack:true})?.frame,step(jf(169),{...L,skill:true})?.frame];
  const balances=[100,20,10].map(energy=>{const n=step({...a,energy});return [energy,n.energy,n.energyOverLoad,n.energyCooldown];});
  const paths=[];
  for(const d of [-1,1])for(const energy of [100,10]){
   let a=mk("konan","p2",500,d,energy),target=mk("ichigo","p1",500+35*d,-d),rows=[],events=[];
   for(let w=1;w<=100;w++){
    a=h.stepActor(a,target,w<=35?L:{},ctx(w));
    if(a.konanDash)events.push(...a.konanDash.events.map(e=>[e.type,e.frame]));
    rows.push({f:a.konanDash?.frame??a.frame,x:a.x,d:a.facing,v:a.vecX,damper:a.dampingX,energy:a.energy,cool:a.energyCooldown,over:a.energyOverLoad===true,active:a.active,cross:a.isCross===true,hit:a.isAllowBeHit!==false,gravity:a.isApplyG,grant:a.konanDash?.bishaGrants??[],body:a.active==="dash"?e.dash.body(a):null});
   }
   const first=rows[0],sourceFrames=rows.filter(r=>r.active==="dash"),launch=sourceFrames.find(r=>r.f===30),stop=sourceFrames.find(r=>r.f===36),last=rows.find(r=>r.f===40),regen=rows.findIndex(r=>r.energy>first.energy);
   paths.push({d,energy,first,launch,stop,last,regen,after:rows[regen],frames:[...new Set(sourceFrames.map(r=>r.f))],bodyFrames:[...new Set(sourceFrames.filter(r=>r.body).map(r=>r.f))],grantFrames:[...new Set(sourceFrames.filter(r=>r.grant.length).map(r=>r.f))],noHit:sourceFrames.filter(r=>r.f<36).every(r=>!r.hit&&!r.gravity),brake:sourceFrames.filter(r=>r.f>=36).every(r=>r.hit&&!r.cross&&!r.body),events});
  }
  const first=step(a);const spoof=step({...first,konanDash:{...first.konanDash}}, {},ctx(2))===null;
  e.dispose();return {windows,no,priority,balances,paths,spoof};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.windows,[[168,null],[169,26],[174,26],[175,null]]);
 assert(proof.no&&proof.spoof);assert.deepEqual(proof.priority,[26,26,null,26,26]);
 assert.deepEqual(proof.balances,[[100,80,false,24],[20,0,false,24],[10,0,true,24]]);
 for(const r of proof.paths){
  assert.deepEqual(r.frames,Array.from({length:14},(_,i)=>i+26));assert.deepEqual(r.bodyFrames,[26]);assert.deepEqual(r.grantFrames,[30,31,32,33,34,35]);
  assert(r.noHit&&r.brake);assert.equal(r.launch.v,30*r.d);assert.equal(r.stop.damper,15);assert.equal(r.stop.v,30*r.d);assert.equal(r.first.cool,24);
  assert.deepEqual(r.events,[["dash-enter",26],["dash-effect",27],["dash-launch",30],["dash-stop",36],["dash-idle",40]]);
  assert.equal(r.last.v,0);assert.equal(r.last.x,500+202.5*r.d);assert.equal(r.regen,49);assert.equal(r.after.energy,r.energy===100?82:.6);
 }
}finally{await browser.close();}
