import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs"),C=await import("./stock-konan-down-u-child.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),DU={down:true,skill:true};
  const proofs=[];
  for(const d of [-1,1])for(const qi of [0,295]){
   const target=mk("ichigo","p1",500+200*d,-d,0);let a=mk("konan","p2",500,d,qi);let rows=[];
   for(let world=1;world<100;world++){
    a=h.stepActor(a,target,world===1?DU:{},ctx(world));rows.push({frame:a.frame,qi:a.qi,delta:a.candidateJ?.qiDelta??0,child:a.konanDownUChildren?.[0]??null});
   }
   const child=rows.filter(r=>r.child),first=child[0].child;
   proofs.push({d,qi,end:a.qi,gains:rows.filter(r=>r.delta).map(r=>[r.frame,r.qi,r.delta]),first:[first.frame,first.x,first.y,first.facing],frames:[...new Set(child.map(r=>r.child.frame))],stable:child.every(r=>r.child.id===first.id&&r.child.x===first.x&&r.child.y===first.y&&!r.child.isApplyG&&!r.child.vecX&&!r.child.vecY),afterIdle:child.filter(r=>r.frame===1).map(r=>r.child.frame),endChildren:a.konanDownUChildren.length});
  }
  const contacts=[];
  for(const d of [-1,1]){
   let p1=mk("ichigo","p1",500+200*d,-d,0),p2=mk("konan","p2",500,d,0);
   for(let world=1;world<76;world++){
    const c=ctx(world);p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,world===1?DU:{},c);const moved=h.pushBodies(p1,p2,c),r=h.resolveContacts(moved.p1,moved.p2,c);p1=r.p1;p2=r.p2;
    if(r.contacts.length){contacts.push({d,hit:r.contacts[0],freeze:r.freeze,hp:p1.hp,qi:[p1.qi,p2.qi],state:p1.actionState,child:p2.konanDownUChildren[0]});break;}
   }
  }
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const {konanDownU:downUPack,konanDownJ:downPack,konanJ2:chainPack,konanJ3:thirdPack}=e,opt={alive:true,grounded:true,downUPack,downPack},opts={chainPack,thirdPack,downUPack},J={attack:true},advance=(s,f)=>{while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return s;};
  const third=()=>K.stepKonanFirstJ(advance(K.stepKonanFirstJ(advance(K.enterKonanFirstJ(seed,J,opt),169),{...opts,input:J}),199),{...opts,input:J});
  const windows=[238,239,246,247].map(f=>K.stepKonanFirstJ(advance(third(),f),{...opts,input:DU}).frame);
  const deny=[K.enterKonanFirstJ(seed,DU,{...opt,downUPack:downPack}),K.enterKonanFirstJ(seed,DU,{...opt,grounded:false}),K.enterKonanFirstJ({...seed,pose:"walk",frame:16,vecX:10},DU,{...opt,fromWalk:true}),K.enterKonanFirstJ(seed,{...DU,up:true},opt)].every(q=>q===null);
  const fire=advance(K.enterKonanFirstJ(seed,DU,opt),450),holder={...fire,alive:true,slot:"p2"},victim={...mk("ichigo","p1",300,-1,0),cachedBodyFrame:1},comp=C.fireKonanDownU(downUPack,fire,holder,victim,20),twice=C.fireKonanDownU(downUPack,fire,holder,victim,20),child3=C.stepKonanDownUChild(downUPack,C.stepKonanDownUChild(downUPack,comp,{animation:true}),{animation:true}),area=downUPack.attackerArea(3,child3.x,child3.y,child3.facing);
  const valid=C.sampleKonanDownUChild(downUPack,child3,victim,area,{animation:true}),consumed=C.hitKonanDownUChild(downUPack,child3,valid),reject=[C.sampleKonanDownUChild(downUPack,{...child3},victim,area,{animation:true}),C.sampleKonanDownUChild(downUPack,child3,victim,area,{animation:false}),C.sampleKonanDownUChild(downUPack,child3,{...victim,slot:"p2"},area,{animation:true}),C.sampleKonanDownUChild(downUPack,child3,victim,{...area,x:area.x+200},{animation:true}),C.sampleKonanDownUChild(downUPack,consumed,victim,area,{animation:true}),C.hitKonanDownUChild(downUPack,child3,valid)].every(q=>q===null);
  const spec=downUPack.attacker(),img=await createImageBitmap(await(await fetch("../assets/stock-konan-down-u/attacker.png")).blob()),canvas=document.createElement("canvas");canvas.width=img.width;canvas.height=img.height;const draw=canvas.getContext("2d");draw.drawImage(img,0,0);
  const groups=Object.entries(spec.variants).filter(([,v])=>v[0]===275),plain=groups.find(([,v])=>v[1]===256)[0],pixels=k=>{const [x,y,w,h]=spec.cells[k];return draw.getImageData(x,y,w,h).data;},normal=pixels(plain);let opaque=0;
  const colors=groups.every(([k,[,mul,add]])=>{const data=pixels(k);for(let n=0;n<data.length;n+=4)if(normal[n+3]===255){opaque++;for(let c=0;c<3;c++)if(data[n+c]!==Math.min(255,Math.floor(normal[n+c]*mul/256)+add)||data[n+3]!==255)return false;}return true;})&&opaque>0;img.close();
  const pins={windows,deny,reject,duplicate:twice===null,colors,variants:groups.length,pcm:[444,450].map(f=>downUPack.sound(f).length),shared:downUPack.sound(444)===thirdPack.sound(227),markers:Object.keys(spec.rows).filter(f=>spec.rows[f].hit).map(Number),remove:spec.removeFrame,fade:spec.rows[29].paint[0][6],bodyAfter:spec.rows[30].paint.length,freeze:C.stepKonanDownUChild(downUPack,child3,{worldRan:false,animation:true})===child3};e.dispose();return {proofs,contacts,pins};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.pins,{windows:[238,442,442,247],deny:true,reject:true,duplicate:true,colors:true,variants:9,pcm:[7267,21629],shared:true,markers:[3,4],remove:30,fade:0,bodyAfter:0,freeze:true});
 for(const a of proof.proofs){assert.deepEqual(a.gains,[[443,Math.min(300,a.qi+10),10]]);assert.equal(a.end,Math.min(300,a.qi+10));assert.deepEqual(a.first,[2,500+200*a.d,527.95,a.d]);assert.deepEqual(a.frames,Array.from({length:28},(_,i)=>i+2));assert(a.stable&&a.afterIdle.includes(29));assert.equal(a.endChildren,0);}
 assert.equal(proof.contacts.length,2);for(const r of proof.contacts){assert.equal(r.hp,930);assert.equal(r.freeze,24);assert.equal(r.state,21);assert.deepEqual(r.qi,[5.6000000000000005,19.1]);assert.equal(r.hit.detachedSymbol,282);assert.equal(r.hit.sourceFrame,3);assert.equal(Math.abs(r.hit.hurtVelocity.x),0);assert.equal(r.hit.hurtVelocity.y,-14);assert(r.child.hit);}
 for(const missing of ["stock-konan-down-u/actor.png","stock-konan-down-u/attacker.png","stock-konan-down-u/sound-283.wav"]){const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+missing+"*",r=>r.abort());await bad.goto(new URL("core/original-stock-konan.mjs",url).href);
  assert(await bad.evaluate(async()=>{const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first);const ok=M.isOriginalKonanGroundU(extra.fields.konanGroundU)&&M.isOriginalKonanDownJ(extra.fields.konanDownJ)&&M.isOriginalKonanUpJ(extra.fields.konanUpJ)&&!extra.fields.konanDownU;extra.dispose();first.dispose();return ok;}));await bad.close();}
}finally{await browser.close();}
