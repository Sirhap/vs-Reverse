import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-uryuu-training-arrow.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),combat=await import("./original-uryuu-arrow-combat.mjs"),
   lane=await import("./stock-uryuu-training-arrow.mjs"),paint=await import("./stock-uryuu-training-arrow-media.mjs"),
   k=await import("./stock-uryuu-first-j.mjs"),fx=await import("./original-naruto-j1-fx.mjs"),
   {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [firstJ,arrowCombat,narutoFx]=await Promise.all([m.loadOriginalUryuuFirstJ(),combat.loadOriginalUryuuArrowCombat(),
    fx.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"})]);
  if(!m.isOriginalUryuuFirstJ(firstJ)||!combat.isOriginalUryuuArrowCombat(arrowCombat)||!fx.isVerifiedOriginalNarutoJ1Fx(narutoFx))throw Error("original media missing");
  const entry={id:"uryuu",firstJ,arrowCombat},media=paint.createUryuuTrainingArrowMedia(entry,narutoFx,{random:()=>.25});
  if(!media||paint.createUryuuTrainingArrowMedia({...entry,arrowCombat:{...arrowCombat}},narutoFx)!==null)throw Error("original media boundary");
  let starts=[];const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...a){starts.push([this.buffer.sampleRate,this.buffer.length,this.buffer.numberOfChannels]);return start.apply(this,a);};
  media.unlock();
  const cv=document.createElement("canvas");cv.width=800;cv.height=650;document.body.append(cv);const ctx=cv.getContext("2d"),orig=ctx.drawImage;
  let draws=[];ctx.drawImage=function(im,...args){draws.push({image:[im.width,im.height],blend:this.globalCompositeOperation,matrix:[this.getTransform().a,this.getTransform().b],dest:args.slice(4)});return orig.apply(this,[im,...args]);};
  const victim={...createLocalStockActor("ichigo",{x:490,y:570,facing:1,slot:"p1"}),cachedBodyFrame:1,hp:1000,hpMax:1000,qi:0};
  const neutral={id:"uryuu",actorSymbol:387,slot:"p2",x:600,y:570,facing:-1,pose:"idle",frame:1,vecX:0,vecY:0,hp:1000,hpMax:1000,qi:0};
  let j=k.enterUryuuFirstJ(neutral,{attack:true},{alive:true,grounded:true}),pair={p1:victim,p2:neutral,contacts:[],freeze:0},records=[],contact=[];
  for(let n=1;n<=60;n++){
   const animation=n%2===0;
   if(j.pose!=="idle")j=k.stepUryuuFirstJ(j,{animation});
   pair=lane.advanceUryuuTrainingArrows(entry,{...pair,p2:{...pair.p2,...j,candidateJ:j},contacts:[],freeze:0},{animation,stage});
   if(!pair)throw Error("source arrow lane");
   media.step(animation,pair.contacts);
   const rec={n,j:j.frame,arrows:pair.p2.uryuuArrows.map(a=>[a.frame,a.x,a.hold,a.phase]),hp:pair.p1.hp,qi:[pair.p1.qi,pair.p2.qi],freeze:pair.freeze,witness:media.witness()};
   if(pair.contacts.length){contact.push(...pair.contacts);ctx.clearRect(0,0,cv.width,cv.height);media.drawArrows(ctx,{p2:pair.p2});media.drawImpact(ctx);}
   records.push(rec);
  }
  let cut=k.enterUryuuFirstJ(neutral,{attack:true},{alive:true,grounded:true});
  for(let i=0;i<5;i++)cut=k.stepUryuuFirstJ(cut,{animation:true});
  const pre={...neutral,...cut,candidateJ:cut},hurt={...neutral,active:"candidate-hurt",pose:"hurt",frame:985,candidateJ:null};
  let interrupted=lane.advanceUryuuTrainingArrows(entry,{p1:victim,p2:hurt,contacts:[],freeze:0},{animation:true,stage},{sourceOwner:pre});
  const preserved=interrupted.p2.uryuuArrows.length===1&&interrupted.p2.pose==="hurt";
  interrupted=lane.advanceUryuuTrainingArrows(entry,{...interrupted,contacts:[],freeze:0},{animation:false,stage},{sourceOwner:pre});
  const noDuplicate=interrupted.p2.uryuuArrows.length===1;
  // At the real authored projectile intersection, only the signed team
  // caller may report an unsupported lethal boundary. Do not fake a KO,
  // decrement HP, add Qi, consume the shot or settle an unverified death.
  const lethalTrial=(mode,teamBoundary)=>{
   let source=k.enterUryuuFirstJ(neutral,{attack:true},{alive:true,grounded:true}),b={p1:{...victim,hp:20},p2:neutral,contacts:[],freeze:0};
   for(let n=1;n<=60;n++){
    const animation=n%2===0;if(source.pose!=="idle")source=k.stepUryuuFirstJ(source,{animation});
    b=lane.advanceUryuuTrainingArrows(entry,{...b,p2:{...b.p2,...source,candidateJ:source},contacts:[],freeze:0},{animation,stage,mode},{teamBoundary});
    if(b.teamArrowLethalBoundary)break;
   }
   return {boundary:Boolean(b.teamArrowLethalBoundary),hp:b.p1.hp,qi:[b.p1.qi,b.p2.qi],contacts:b.contacts.length,freeze:b.freeze};
  };
  const lethal=[lethalTrial(12,true),lethalTrial(12,false),lethalTrial(40,true)];
  await new Promise(r=>setTimeout(r,150));media.dispose();
  arrowCombat.dispose();firstJ.dispose();narutoFx.dispose();
  return {records,contact,draws,starts,preserved,noDuplicate,lethal};
 });
 assert.equal(result.contact.length,1);const hit=result.contact[0];assert.equal(hit.hpBefore,1000);assert.equal(hit.hpAfter,980);assert.equal(hit.hurtVelocity.x,-4);assert.equal(hit.hitType,4);assert(hit.detachedArrow);
 const fired=result.records.find(r=>r.arrows.length);assert.equal(fired.j,149);assert.equal(fired.arrows[0][1],613);
 const hitRow=result.records.find(r=>r.hp===980);assert.deepEqual(hitRow.qi,[1.6,2]);assert.equal(hitRow.freeze,3);assert(hitRow.arrows[0][3]==="hit");
 assert.equal(hitRow.witness.effects[0].source,690);assert.equal(hitRow.witness.effects[0].rotation,90);assert.deepEqual(hitRow.witness.cues,[3]);
 assert(result.records.some(r=>r.arrows.some(a=>a[0]===8)));assert.equal(result.records.at(-1).arrows.length,0);assert.equal(result.records.at(-1).witness.effects.length,0);
 assert(result.draws.some(d=>d.image.join()==="512,22"&&d.matrix[0]<0));assert(result.draws.some(d=>d.image.join()==="59,185"&&d.blend==="lighter"&&Math.abs(d.matrix[1]-1)<1e-7));
 assert.deepEqual(result.lethal,[{boundary:true,hp:20,qi:[0,0],contacts:0,freeze:0},{boundary:false,hp:20,qi:[0,0],contacts:0,freeze:0},{boundary:false,hp:20,qi:[0,0],contacts:0,freeze:0}]);
 assert.deepEqual(result.starts,[[22050,16128,1]]);assert(result.preserved&&result.noDuplicate);
 if(process.env.BVN_URYUU_ARROW_SCREENSHOT)await page.locator("canvas").screenshot({path:process.env.BVN_URYUU_ARROW_SCREENSHOT});
 const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-light-magic-hit-effects/light-magic-hit.png",r=>r.abort());await bad.goto(new URL("core/stock-uryuu-training-arrow.mjs",url).href);
 assert(await bad.evaluate(async()=>await(await import("./original-uryuu-arrow-combat.mjs")).loadOriginalUryuuArrowCombat()===null));await bad.close();
 console.log(JSON.stringify({fired,hitRow,hit,draws:result.draws,pcm:result.starts,removed:true,missingType4:true,lethal:result.lethal}));
}finally{await browser.close();}
