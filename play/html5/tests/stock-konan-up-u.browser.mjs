import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs"),C=await import("./stock-konan-up-u-child.mjs"),M=await import("./original-stock-konan.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),UU={up:true,skill:true};
  const {konanUpU:upUPack,konanDownU:downUPack,konanJ3:thirdPack}=e;
  if(!M.isOriginalKonanUpU(upUPack))throw Error("missing original upper U");
  const cases=[];
  for(const d of [-1,1])for(const qi of [0,295]){
   let p1=mk("ichigo","p1",500+200*d,-d,0),p2=mk("konan","p2",500,d,qi);let rows=[],contacts=[];
   for(let world=1;world<180;world++){
    const c=ctx(world);p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,world===1?UU:{},c);const moved=h.pushBodies(p1,p2,c),r=h.resolveContacts(moved.p1,moved.p2,c);p1=r.p1;p2=r.p2;
    rows.push({f:p2.frame,qi:p2.qi,delta:p2.candidateJ?.qiDelta??0,child:p2.konanUpUChildren?.[0],victim:[p1.frame,p1.actionState,p1.konanCatchHold,p1.x,p1.y,p1.hitGap,p1.qi]});
    for(const hit of r.contacts)contacts.push({hit,freeze:r.freeze,victim:[p1.frame,p1.actionState,p1.konanCatchHold,p1.qi],ownerQi:p2.qi});
   }
   const child=rows.filter(r=>r.child),first=child[0].child;
   cases.push({d,qi,end:p2.qi,gains:rows.filter(r=>r.delta).map(r=>[r.f,r.qi,r.delta]),first:[first.frame,first.x,first.y,first.facing],frames:[...new Set(child.map(r=>r.child.frame))],stable:child.every(r=>r.child.id===first.id&&r.child.x===first.x&&r.child.y===first.y&&!r.child.isApplyG&&!r.child.vecX&&!r.child.vecY),retire:rows.find((r,i)=>i>0&&rows[i-1].child&&!r.child)?.f,contacts,held:rows.filter(r=>r.victim[2]===15).map(r=>r.victim.slice(0,3)),endChildren:p2.konanUpUChildren.length});
  }
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},opt={alive:true,grounded:true,upUPack},advance=(s,f)=>{while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return s;};
  const fire=advance(K.enterKonanFirstJ(seed,UU,opt),501),target={...mk("ichigo","p1",300,-1,0),y:490,cachedBodyFrame:1},holder={...fire,alive:true,slot:"p2"},child=C.fireKonanUpU(upUPack,fire,holder,target,22),duplicate=C.fireKonanUpU(upUPack,fire,holder,target,22);
  const stepTo=(s,f)=>{while(s.frame<f)s=C.stepKonanUpUChild(upUPack,s,{animation:true});return s;};
  const first=stepTo(child,11),area=upUPack.attackerArea(11,first.x,first.y,first.facing),sample=C.sampleKonanUpUChild(upUPack,first,target,area,{animation:true}),used=C.hitKonanUpUChild(upUPack,first,sample),later=stepTo(used,20),laterRaw=stepTo(first,20),area2=upUPack.attackerArea(20,later.x,later.y,later.facing),second=C.sampleKonanUpUChild(upUPack,later,target,area2,{animation:true}),withoutFirst=C.sampleKonanUpUChild(upUPack,laterRaw,target,area2,{animation:true});
  const bad=[K.enterKonanFirstJ(seed,UU,{...opt,upUPack:downUPack}),K.enterKonanFirstJ(seed,UU,{...opt,grounded:false}),K.enterKonanFirstJ(seed,{...UU,down:true},opt),C.sampleKonanUpUChild(upUPack,{...first},target,area,{animation:true}),C.sampleKonanUpUChild(upUPack,first,target,area,{animation:false}),C.sampleKonanUpUChild(upUPack,first,{...target,slot:"p2"},area,{animation:true}),C.sampleKonanUpUChild(upUPack,used,target,area,{animation:true}),C.hitKonanUpUChild(upUPack,first,sample),duplicate].every(x=>x===null);
  const spec=upUPack.attacker(),canvas=document.createElement("canvas"),draw=canvas.getContext("2d");let transform=null;
  const orig=draw.drawImage;draw.drawImage=function(...args){transform=this.getTransform().toJSON();return orig.apply(this,args);};
  upUPack.drawAttacker(draw,10,100,200,-1);
  const pins={jumpPriority:K.enterKonanFirstJ(seed,{...UU,jump:true},opt).frame,attackPriority:K.enterKonanFirstJ(seed,{...UU,attack:true},{...opt,upPack:e.konanUpJ}).frame,stand:K.enterKonanFirstJ(seed,UU,opt).frame,walk:K.enterKonanFirstJ({...seed,pose:"walk",frame:16,vecX:10},UU,{...opt,fromWalk:true}).frame,bad,first:sample.hitVO.id,second:second.hitVO.id,withoutFirst:withoutFirst.hitVO.id,child:[child.x,child.y],freeze:C.stepKonanUpUChild(upUPack,first,{worldRan:false,animation:true})===first,markers:Object.entries(spec.rows).filter(([,r])=>r.hit).map(([f,r])=>[+f,r.hitId]),matrices:[spec.rows[11].hit,spec.rows[20].hit],remove:spec.removeFrame,pcm:[upUPack.sound(500).length,upUPack.sound("child20").length],shared:upUPack.sound(500)===thirdPack.sound(227),scale:[transform.a,transform.d],rect:area};
  e.dispose();return {cases,pins};
 });
 console.log(JSON.stringify(proof));
 assert.equal(proof.pins.jumpPriority,497);assert.equal(proof.pins.attackPriority,329);assert.equal(proof.pins.stand,497);assert.equal(proof.pins.walk,497);assert(proof.pins.bad&&proof.pins.freeze&&proof.pins.shared);
 assert.deepEqual(proof.pins.child,[300,470]);assert.deepEqual([proof.pins.first,proof.pins.second,proof.pins.withoutFirst],["zh31","zh3","zh3"]);
 assert.deepEqual(proof.pins.markers,[[11,"zh31"],[12,"zh31"],[13,"zh31"],[20,"zh3"],[21,"zh3"],[22,"zh3"]]);assert.equal(proof.pins.remove,45);assert.deepEqual(proof.pins.pcm,[7267,31936]);
 assert(Math.abs(proof.pins.scale[0]+88692/65536)<1e-6&&Math.abs(proof.pins.scale[1]-88692/65536*107568/65536)<1e-6);
 for(const r of proof.cases){
  assert.deepEqual(r.gains,[[498,Math.min(300,r.qi+10),10]]);assert.equal(r.end,Math.min(300,r.qi+10+2.6+10.4));
  assert.deepEqual(r.first,[2,500+200*r.d,550,r.d]);assert.deepEqual(r.frames,Array.from({length:43},(_,i)=>i+2));assert(r.stable&&r.retire===544&&r.endChildren===0);
  assert.deepEqual(r.contacts.map(x=>[x.hit.id,x.hit.sourceFrame,x.hit.hpBefore,x.hit.hpAfter,x.hit.hitType,x.freeze]),[["zh31",11,1000,980,11,24],["zh3",20,980,900,7,24]]);
  assert.deepEqual(r.contacts.map(x=>x.victim.slice(0,3)),[[777,21,15],[777,22,null]]);assert.equal(r.contacts[1].hit.hurtVelocity.x,10*r.d);assert.equal(r.contacts[1].hit.hurtVelocity.y,0);
 }
 for(const missing of ["stock-konan-up-u/actor.png","stock-konan-up-u/attacker.png","stock-konan-up-u/sound-293.wav","stock-catch-hit/manifest.json","stock-rukia-fire/manifest.json"]){const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+missing+"*",r=>r.abort());await bad.goto(new URL("core/original-stock-konan.mjs",url).href);assert(await bad.evaluate(async()=>{const M=await import("./original-stock-konan.mjs"),f=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,f);const ok=M.isOriginalKonanDownU(e.fields.konanDownU)&&M.isOriginalKonanGroundU(e.fields.konanGroundU)&&!e.fields.konanUpU;e.dispose();f.dispose();return ok;}));await bad.close();}
}finally{await browser.close();}
