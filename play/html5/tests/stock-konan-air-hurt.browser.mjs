import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJIntersection,stockSecondJWorldRect}=await import("./stock-second-j.mjs");
  const {sampleKonanAirCounter}=await import("./stock-gaara-air-dash-hurt.mjs"),{hasKonanAirMovementReceipt}=await import("./jump-preview-state.mjs"),{isKonanAirJ}=await import("./stock-konan-air-j.mjs"),{isKonanAirU}=await import("./stock-konan-air-u.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),out=[];
  for(const d of [-1,1])for(const [kind,at] of [["jump",1],["air-j",5],["air-j-ground",11],["air-u",3],["high",7],["high-double",10],["dash",17],["far",1]]){
   let a={...createLocalStockActor("ichigo",{slot:"p1",x:500+d*(kind==="far"?250:35),y:570,facing:-d}),qi:0},b={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:d}),qi:0,energy:100,energyMax:100},rows=[],freeze=0,tick=0,doubleAttacked=false;
   if(kind.startsWith("high")){a={...createLocalStockActor("ichigo",{slot:"p1",x:d===-1?278:722,y:d===-1?493.2:492.2,facing:-d}),qi:0};b={...createLocalStockActor("konan",{slot:"p2",x:d===-1?320:680,y:570,facing:d}),qi:0,energy:100,energyMax:100};}
   for(let i=1;i<=180;i++){
    if(freeze>1){freeze--;continue;}tick++;
    const c={stage,mode:40,tick,outerTick:i,actionEnabled:true,animation:tick%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    const secondHit=kind==="high-double"&&!doubleAttacked&&b.move?.jumpState?.jumpTimes===0&&b.y>=420&&b.move.jumpState.phase==="descent";if(secondHit)doubleAttacked=true;
    a=h.stepActor(a,b,{attack:kind==="high-double"?secondHit:tick===at},c);b=h.stepActor(b,a,{jump:tick===1||(kind==="high-double"&&b.move?.jumpState?.jumpTimes===1&&b.move.jumpState.jumpGranted&&b.inAir),attack:kind.startsWith("air-j")&&tick===7,skill:kind==="air-u"&&tick===7,dash:kind==="dash"&&tick===7},c);
    ({p1:a,p2:b}=h.pushBodies(a,b,c));
    const mark=a.active==="attack"&&a.cachedBodyFrame===a.frame&&readStockFirstJFrame("ichigo",a.frame)?.attack,body=b.cachedBodyFrame===b.frame&&(b.active==="konan-air-j"?e.konanAirJ.bodyArea(b.frame,b.x,b.y,b.facing):b.active==="konan-air-u"?e.konanAirU.bodyArea(b.frame,b.x,b.y,b.facing):b.active==="move"&&b.inAir?e.movement.bodyArea(b.frame,b.x,b.y,b.facing):null),intersection=mark&&body&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
    const sample=sampleKonanAirCounter(e,a,b,c),fake=sample&&[{...b,actorSymbol:539},{...b,isTouchSide:true},{...b,hp:40},{...b,cachedBodyFrame:b.frame-1},{...b,isAllowBeHit:false},{...b,move:{...b.move},konanAirJ:{...b.konanAirJ},konanAirU:{...b.konanAirU}}].every(wrong=>!sampleKonanAirCounter(e,a,wrong,c))&&!sampleKonanAirCounter(e,a,b,{...c,mode:20});
    const v=b,hit=h.resolveContacts(a,b,c);({p1:a,p2:b}=hit);freeze=hit.freeze;
    if(kind==="high-double"||intersection||hit.contacts.length||b.konanAirDashHurt||b.move?.evidence?.event==="konan-air-hurt-resume"||b.move?.jumpState?.phase==="landing")rows.push({tick,freeze:hit.freeze,cue:b.konanAirInterruptedCue??null,gap:b.hitGap,hittable:b.canBeHit!==false&&b.isAllowBeHit!==false,fake,retired:sample?(v.active==="move"?!hasKonanAirMovementReceipt(v.move):v.active==="konan-air-j"?!isKonanAirJ(e.konanAirJ,v.konanAirJ):!isKonanAirU(e.konanAirU,v.konanAirU)):null,f:v.frame,active:v.active,y:v.y,inAir:v.inAir,overlap:intersection||null,hits:hit.contacts.map(x=>[x.attacker,x.target,x.hitVO.power,x.hurtVelocity]),post:[b.frame,b.active,b.hp,b.qi,b.y,b.inAir,b.hurtAge,b.hurtHold,b.jumpTimes,b.airHitTimes,b.konanAirDashHurt??null,b.move?.evidence?.event],owner:[a.x,a.y,a.frame]});
   }
   out.push({d,kind,at,rows,end:[b.frame,b.x,b.y,b.hp,b.qi,b.jumpTimes,b.airHitTimes]});
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  const hits=r.rows.filter(q=>q.hits.some(h=>h[0]==="p1"));
  if(["dash","far"].includes(r.kind)){assert(!hits.length);continue;}
  assert.equal(hits.length,1,r.kind+" "+r.d);const q=hits[0],h=q.hits.find(h=>h[0]==="p1"),s=q.post[10];
  assert(q.fake&&q.retired&&q.overlap);assert.equal(q.freeze,3);assert.equal(q.cue,r.kind==="air-u"?124:null);assert.equal(q.gap,4);assert(!q.hittable);assert.deepEqual(h,["p1","p2",40,{x:-3*r.d,y:r.kind==="air-j-ground"?0:-3}]);
  assert.deepEqual([q.post[0],q.post[1],q.post[2],q.post[3],q.post[7]],[946,"candidate-hurt",960,3.2,12]);
  assert.deepEqual([s.jumpTimes,s.airHitTimes],r.kind==="high-double"?[0,1]:r.kind.startsWith("air-")?[0,0]:[1,1]);
  const hurt=r.rows.filter(z=>z.post[1]==="candidate-hurt");assert(hurt.some(z=>z.post[0]===953)&&hurt.some(z=>z.gap===0&&z.hittable));
  const resumed=r.rows.find(z=>z.post.at(-1)==="konan-air-hurt-resume");assert.equal(Boolean(resumed),r.kind.startsWith("high"));
  if(resumed)assert.deepEqual([resumed.post[0],resumed.post[8],resumed.post[9]],[68,s.jumpTimes,s.airHitTimes]);
  assert.deepEqual([r.end[0],r.end[2],r.end[3],r.end[5],r.end[6]],[1,570,960,2,1]);
 }

}finally{await browser.close();}
