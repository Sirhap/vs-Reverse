import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),G=await import("./stock-konan-defense.mjs"),D=await import("./stock-konan-diving-bisha.mjs"),{createBattleCamera}=await import("./game-camera.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),camera=createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570});
  const S={down:true},SI={down:true,super:true},ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera}),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),actorSymbol:id==="konan"?561:642,qi,energy:100,energyMax:100,fzqi:100}),row=a=>[a.frame,a.active,a.qi,a.konanBisha?.from??null,!!a.defenseHiting,G.hasKonanDefenseGrant(a),a.konanBishaButton?.left??0,a.defenseActive??false];
  const paths=[];
  for(const face of [-1,1]){
   const target=mk("ichigo","p1",500+200*face,-face,0),dir=face===1?{right:true}:{left:true};
   for(const route of ["guard","recovery","low","walk-fresh","walk-expired","walk-release","forged"]){
    let a=mk("konan","p2",500,face,route==="low"?299:300),w=0,steps=[];const step=input=>{a=h.stepActor(a,target,input,ctx(++w));steps.push(row(a));return a;};
    if(route.startsWith("walk")){for(let i=0;i<5;i++)step(dir);const source=row(a);step({...dir,...SI});
     if(route==="walk-fresh")step({...dir,...SI});
     else if(route==="walk-release")step({super:true});
     else {for(let i=0;i<8;i++)step({super:true});for(let i=0;i<7;i++)step(SI);}
     paths.push({face,route,source,steps,end:row(a)});continue;
    }
    for(let i=0;i<12;i++)step(S);
    if(route==="recovery")while(a.frame!==934&&w<50)step({});
    if(route==="forged")a={...a,konanDefenseGrant:{...a.konanDefenseGrant}};
    const prior=a,source=row(a);step(SI);const duplicate=D.ownsKonanDiveBisha(e,a)?D.enterKonanSuperBisha(e,prior,SI,ctx(w+1)):null;
    if(route==="forged")step(SI);
    paths.push({face,route,source,steps,end:row(a),duplicate:!!duplicate,owned:D.ownsKonanDiveBisha(e,a),cleared:!a.konanDefenseGrant&&!a.guardProfile&&!a.isDefensing&&!a.defenseActive&&!a.defenseHiting});
   }
  }
  // Original setMoveAction includes normal and upper I but no SUPER.
  // Exercise both real source walking frames through the same candidate host.
  const walkingI=[];
  for(const face of [-1,1])for(const kind of ["normal","upper"]){
   const target=mk("ichigo","p1",500+200*face,-face,0),dir=face===1?{right:true}:{left:true};let a=mk("konan","p2",500,face,100);
   for(let w=1;w<=5;w++)a=h.stepActor(a,target,dir,ctx(w));const source=row(a);
   a=h.stepActor(a,target,{...dir,super:true,up:kind==="upper"},ctx(6));walkingI.push({face,kind,source,end:row(a),actual:a.konanBisha?.kind});
  }
  const contacts=[];
  for(const face of [-1,1]){
   let a=mk("ichigo","p1",500+28*face,-face,0),b=mk("konan","p2",500,face,300),freeze=0,w=0,hit=null,held=null,recovered=null,oldToken=null,rows=[],end=null;
   for(let outer=1;outer<220;outer++){
    if(freeze>1){freeze--;continue;}w++;const c={...ctx(outer),tick:w};
    a=h.stepActor(a,b,{attack:w===14},c);const during=hit!==null&&w===hit+1,after=hit!==null&&w>hit+1&&!b.defenseHiting&&b.frame===934&&!recovered;
    if(after)recovered=row(b);b=h.stepActor(b,a,hit===null?S:during||after?SI:{},c);
    if(during){held=row(b);oldToken=b.konanBishaWanted?.token;}if(after){end=row(b);break;}
    const m=h.pushBodies(a,b,c),r=h.resolveContacts(m.p1,m.p2,c);a=r.p1;b=r.p2;freeze=r.freeze;
    for(const z of r.contacts)if(z.attacker==="p1")hit=w;
    rows.push(row(b));
   }
   contacts.push({face,hit,held,recovered,end,oldToken,rows});
  }
  e.dispose();return {paths,contacts,walkingI};
 });
 console.log(JSON.stringify(proof));
 for(const r of proof.paths){
  if(r.route==="walk-fresh"){assert.equal(r.source[1],"move");assert(r.steps.some(x=>x[1]==="konan-guard"&&x[5]));assert.deepEqual(r.end.slice(1,4),["konan-bisha",0,"防御"]);continue;}
  if(r.route==="walk-expired"||r.route==="walk-release"){assert.equal(r.source[1],"move");assert(r.steps.some(x=>x[1]==="konan-guard"&&x[5]));assert(!r.steps.some(x=>x[1]==="konan-bisha"));assert.equal(r.end[2],300);continue;}
  if(r.route==="low"||r.route==="forged"){assert(!r.steps.some(x=>x[1]==="konan-bisha"));assert.equal(r.end[2],r.route==="low"?299:300);continue;}
  assert.equal(r.source[1],"konan-guard");assert(r.source[5]);if(r.route==="recovery")assert.equal(r.source[0],934);
  assert.deepEqual(r.end.slice(1,4),["konan-bisha",0,"防御"]);assert(r.owned&&r.cleared&&!r.duplicate);
 }
 for(const r of proof.walkingI){assert(r.source[0]>=10&&r.source[0]<=22&&r.source[1]==="move");assert.deepEqual(r.end.slice(1,4),["konan-bisha",0,"walk"]);assert.equal(r.actual,r.kind);}
 for(const r of proof.contacts){assert(r.hit&&r.held?.[4]&&r.held[2]===300&&r.held[1]==="konan-guard");assert(r.recovered?.[0]===934&&r.recovered[5]&&r.recovered[6]===0);assert(!r.rows.some(x=>x[1]==="konan-bisha"));assert.deepEqual(r.end?.slice(1,4),["konan-bisha",0,"防御"]);}
}finally{await browser.close();}
