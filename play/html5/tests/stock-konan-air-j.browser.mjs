import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-air-j.mjs"),R=await import("./original-stock-konan.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),p=e.konanAirJ,out=[];
  if(!R.isOriginalKonanAirJ(p))throw Error("missing original air J");
  const art={markers:[],body:[],sounds:[],draw:[]};
  const cv=new OffscreenCanvas(400,200),g=cv.getContext("2d");
  for(let f=90;f<110;f++){
   const r=p.row(f);if(r.hitId)art.markers.push([f,r.hitId,r.hit]);
   art.body.push(p.bodyArea(f,200,100,1));if(p.sound(f))art.sounds.push(f);
   for(const d of [-1,1]){g.clearRect(0,0,400,200);if(!p.draw(g,f,200,100,d))throw Error("missing actual source shape");art.draw.push([f,d,g.getImageData(0,0,400,200).data.filter((x,i)=>i%4===3&&x>0).length]);}
  }
  for(const d of [-1,1])for(const mode of ["near","far","high","direction"]){
   let a={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:d}),actorSymbol:561,qi:0,energy:50,energyMax:100,energyCooldown:24,energyOverLoad:false},b={...createLocalStockActor("ichigo",{slot:"p1",x:500+d*(mode==="near"?30:200),y:570,facing:-d}),actorSymbol:642,qi:0},i=0,tick=0,freeze=0,entered=false,held=false,seen=[],contacts=[],fake=null;
   const ctx=()=>({stage,mode:40,tick,outerTick:i,actionEnabled:true,animation:i%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),record=()=>({f:a.frame,x:a.x,y:a.y,d:a.facing,v:a.vecY,jump:a.konanAirJ?.jumpTimes??a.move?.evidence.jumpTimes,air:a.konanAirJ?.airHitTimes??a.move?.jumpState?.airHitTimes,grant:K.hasKonanAirUSkillGrant(p,a.konanAirJ),airMove:a.konanAirJ?.horizontalAirGrant,active:a.active,state:a.actionState,ev:a.move?.evidence.event,qi:a.qi,energy:a.energy,p1hp:b.hp,p1y:b.y,p1vy:b.vecY,p1qi:b.qi});
   for(i=1;i<220;i++){
    if(freeze>1){freeze--;continue;}tick++;
    const c=ctx();let input=tick===1?{jump:true}:{};
    if(!entered&&a.inAir&&((mode==="high"||mode==="direction")?a.frame===58:a.frame===63&&a.vecY>=0&&a.y>545)){
     entered=true;input={attack:true};
     fake=[K.enterKonanAirJ(p,{...a,move:{...a.move}},input,c),K.enterKonanAirJ(p,{...a,actorSymbol:539},input,c),K.enterKonanAirJ(p,a,input,{...c,actionEnabled:false})].every(x=>x===null);
    }
    if(mode==="direction"&&a.konanAirJ)input={...input,right:true};
    if(a.konanAirJ?.frame===104&&!held){input={...input,jump:true,attack:true};held=true;}
    b=h.stepActor(b,a,{},c);a=h.stepActor(a,b,input,c);({p1:b,p2:a}=h.pushBodies(b,a,c));const pair=h.resolveContacts(b,a,c);({p1:b,p2:a}=pair);freeze=pair.freeze;
    for(const z of pair.contacts)contacts.push({...z,freeze:pair.freeze});
    seen.push(record());
    if(entered&&a.active==="move"&&a.pose==="idle")break;
   }
   const rows=seen.filter(r=>r.active==="konan-air-j"),windows=[101,102,107,108].map(f=>[f,rows.find(r=>r.f===f)?.grant,rows.find(r=>r.f===f)?.airMove,rows.find(r=>r.f===f)?.state]);
   out.push({d,mode,fake,contacts,initial:rows[0],windows,end:seen.at(-1),events:seen.filter(r=>r.ev&&r.active==="move").map(r=>[r.ev,r.f,r.jump,r.air]),frames:[...new Set(rows.map(r=>r.f))],endX:rows.at(-1)?.x,moveX:rows[0]?.x,held});
  }
  e.dispose();return {art,out};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.art.markers.map(r=>r.slice(0,2)),[[91,"tk1"],[92,"tk1"],[97,"tk"],[98,"tk"],[99,"tk"]]);
 assert(proof.art.body.every(v=>v&&v.width>0)&&proof.art.draw.every(r=>r[2]>0)&&!proof.art.sounds.length);
 for(const r of proof.out){
  assert(r.fake&&r.held);assert([90,91].includes(r.initial.f));assert.equal(r.initial.jump,0);assert.equal(r.initial.air,0);
  assert.deepEqual(r.windows,[[101,false,true,10],[102,true,true,10],[107,true,true,10],[108,false,false,40]]);
  assert(r.frames.includes(91)&&r.frames.includes(99)&&r.frames.includes(109));assert.equal(r.end.y,570);
  assert(r.events.some(x=>x[0]==="land"&&x[2]===2&&x[3]===1)&&r.events.some(x=>x[0]==="idle"));assert(!r.events.some(x=>x[0]==="air-launch"));
  if(r.mode==="near"){
   assert.deepEqual(r.contacts.map(x=>[x.id,x.hitType,x.hpBefore,x.hpAfter]),[["tk1",2,1000,980],["tk",1,980,940]]);assert(r.contacts.every(x=>x.freeze===3));assert.equal(r.contacts[1].hurtVelocity.y,8);assert(Math.abs(r.end.qi-10.2)<1e-8);assert(Math.abs(r.end.p1qi-4.8)<1e-8);
  }else if(r.mode!=="direction")assert(!r.contacts.length);
  if(r.mode==="direction")assert(r.endX-r.moveX>100);
 }
 // Failure is local to this new pack: loaded movement and original ground J remain signed.
 for(const path of ["actor.png","manifest.json"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-konan-air-j/"+path+"*",r=>r.abort());await bad.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
  const x=await bad.evaluate(async()=>{
   const E=await import("./original-arcade-second-stage.mjs"),H=await import(location.href),A=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");const p=await E.loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=H.createTrainingCandidateHooks(p),a=A.createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:1}),b=A.createLocalStockActor("ichigo",{slot:"p1",x:650,y:570,facing:-1}),c={mode:40,stage,animation:false,tick:1,outerTick:1,actionEnabled:true,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const out=[!!p.konanAirJ,h.stepActor(a,b,{attack:true},c).frame,h.stepActor(a,b,{jump:true},c).frame];p.dispose();return out;
  });assert.deepEqual(x,[false,161,53]);await bad.close();
 }
 console.log(JSON.stringify({missingAirPack:2,ordinaryPreserved:true}));
}finally{await browser.close();}
