import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs"),J=await import("./jump-preview-state.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),out=[];
  const mk=(d,x=500)=>({...createLocalStockActor("konan",{slot:"p2",x,y:570,facing:d}),actorSymbol:561,qi:0,energy:50,energyMax:100,energyCooldown:24,energyOverLoad:false});
  for(const d of [-1,1])for(const kind of ["near75","far77","early73","early74","up","down","K","U","L","priority","late","afterJ","afterU"]){
   let a=mk(d),b={...createLocalStockActor("ichigo",{slot:"p1",x:500+d*(kind==="near75"?30:250),y:570,facing:-d}),actorSymbol:642,qi:0},i=0,tick=0,freeze=0,started=false,pressed=false,rows=[],contacts=[],fake=null,source=null,spent=null,stale77=null;
   const target=kind==="far77"?77:kind==="early73"?73:kind==="early74"?74:kind==="late"?1:75,legal=["near75","far77","priority","afterJ","afterU","late"].includes(kind);
   const ctx=()=>({stage,mode:40,tick,outerTick:i,actionEnabled:true,animation:i%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),record=()=>({f:a.frame,x:a.x,y:a.y,grant:J.hasJumpLandingAttack(a.move),jumps:a.move?.jumpState?.jumpTimes,air:a.move?.jumpState?.airHitTimes,active:a.active,from:a.candidateJ?.landingFrom,ev:a.move?.evidence.event,qi:a.qi,energy:a.energy,p1hp:b.hp,p1qi:b.qi});
   for(i=1;i<280;i++){
    if(freeze>1){freeze--;continue;}tick++;const c=ctx();let input=tick===1?{jump:true}:{};
    if(!started&&a.inAir&&a.frame===58&&["afterJ","afterU"].includes(kind)){started=true;input=kind==="afterJ"?{attack:true}:{skill:true};}
    if(a.frame===77&&J.hasJumpLandingAttack(a.move))stale77=a.move;
    if(!pressed&&i>8&&((target===1&&a.pose==="idle")||target!==1&&a.active==="move"&&a.frame===target)){
     pressed=true;source={frame:a.frame,grant:J.hasJumpLandingAttack(a.move),jumps:a.move?.jumpState?.jumpTimes,air:a.move?.jumpState?.airHitTimes};
     input=kind==="up"?{up:true,attack:true}:kind==="down"?{down:true,attack:true}:kind==="K"?{jump:true,attack:true}:kind==="U"?{skill:true}:kind==="L"?{dash:true}:kind==="priority"?{attack:true,skill:true,dash:true,[d===1?"left":"right"]:true}:{attack:true};
     if(source.grant){const opts={fromLanding:true,mode:40,roleEntry:e,actorSnapshot:a,alive:true,grounded:true};fake=[K.enterKonanFirstJ(a,{attack:true},{...opts,actorSnapshot:{...a,move:{...a.move}}}),K.enterKonanFirstJ({...a,actorSymbol:539},{attack:true},opts),K.enterKonanFirstJ(a,{attack:true},{...opts,enabled:false})].every(x=>x===null);spent=a.move;}
    }
    b=h.stepActor(b,a,{},c);a=h.stepActor(a,b,input,c);({p1:b,p2:a}=h.pushBodies(b,a,c));const pair=h.resolveContacts(b,a,c);({p1:b,p2:a}=pair);freeze=pair.freeze;contacts.push(...pair.contacts.map(h=>({...h,freeze:pair.freeze})));rows.push(record());
    if(pressed&&a.active==="move"&&a.pose==="idle"&&b.pose==="idle"&&(kind!=="late"||source.frame===1))break;
   }
   const attacks=rows.filter(r=>r.active==="candidate-j");out.push({d,kind,legal,source,fake,spent:spent?J.hasJumpLandingAttack(spent):null,stale77:stale77?J.hasJumpLandingAttack(stale77):null,first:attacks[0],frames:[...new Set(attacks.map(r=>r.f))],windows:[73,74,75,77].map(f=>[f,rows.find(r=>r.f===f&&r.active==="move")?.grant]),end:rows.at(-1),contacts,visited:[...new Set(rows.map(r=>r.f))]});
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  assert(r.source);assert.equal(r.source.grant,r.source.frame>=75&&r.source.frame<=77);
  if(r.source.grant){assert(r.fake);assert.equal(r.spent,false);}if(r.kind==="late")assert.equal(r.stale77,false);
  if(r.legal){assert(r.first&&[161,162].includes(r.first.f));assert.equal(r.first.from,r.kind==="late"?undefined:r.source.frame);assert(r.frames.includes(163)&&r.frames.includes(177));if(r.kind!=="late")assert.equal(r.spent,false);}
  else assert(!r.first);
  if(r.kind==="near75"){assert.deepEqual(r.contacts.map(x=>[x.id,x.hpBefore-x.hpAfter,x.hitType]),[["k1",20,2]]);assert.equal(r.contacts[0].freeze,3);assert(Math.abs(r.end.qi-3.4)<1e-8);}
  else assert(!r.contacts.length);
  if(r.kind==="afterJ")assert(r.visited.some(f=>f===90||f===91)&&r.visited.includes(109));if(r.kind==="afterU")assert(r.visited.some(f=>f===122||f===123)&&r.visited.includes(150));
 }
}finally{await browser.close();}
