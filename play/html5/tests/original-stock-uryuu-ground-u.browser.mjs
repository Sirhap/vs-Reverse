import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),k=await import("./stock-uryuu-first-j.mjs"),u=await import("./stock-uryuu-ground.mjs"),lane=await import("./stock-uryuu-training-arrow.mjs"),combat=await import("./original-uryuu-arrow-combat.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [j1,j2,pack,arrow,arrowCombat]=await Promise.all([m.loadOriginalUryuuFirstJ(),m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuGroundU(),m.loadOriginalUryuuGroundArrow(),combat.loadOriginalUryuuArrowCombat()]);
  if(!m.isOriginalUryuuGroundU(pack)||!m.isOriginalUryuuGroundArrow(arrow))throw Error("signed original neutral U");
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),draw=ctx.drawImage,images=new WeakMap(),draws=[];let next=0;
  ctx.drawImage=function(img,...args){if(!images.has(img))images.set(img,++next);const q=this.getTransform();draws.push({img:images.get(img),a:q.a,b:q.b,c:q.c,d:q.d});return draw.apply(this,[img,...args]);};
  const entry={id:"uryuu",firstJ:j1,arrowCombat,uryuuGroundU:pack,uryuuGroundArrow:arrow},sides=[];
  for(const d of [-1,1]){
   const seed={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:true,inAir:false,x:500,y:570,facing:d,pose:"idle",frame:1,active:"move",actionState:0,vecX:0,vecY:0};
   const i={skill:true},o={enabled:true};
   if(u.enterUryuuGroundU(pack,seed,{skill:true,attack:true},o)||u.enterUryuuGroundU({...pack},seed,i,o)||u.enterUryuuGroundU(pack,seed,{skill:true,up:true},o))throw Error("neutral source priority");
   let j=k.enterUryuuFirstJ(seed,{attack:true},{alive:true,grounded:true});while(j.frame<155)j=k.stepUryuuFirstJ(j,{animation:true});
   let actor={...seed,...j,active:"candidate-j",candidateJ:j};
   if(!u.enterUryuuGroundU(pack,actor,i,o)||u.enterUryuuGroundU(pack,{...actor,candidateJ:{...j}},i,o))throw Error("genuine F155 grant");
   j=k.stepUryuuFirstJ(j,{chainPack:j2,input:{attack:true}});while(j.frame<185)j=k.stepUryuuFirstJ(j,{animation:true});
   if(!u.enterUryuuGroundU(pack,{...seed,...j,active:"candidate-j",candidateJ:j},i,o))throw Error("genuine F185 grant");
   let a=u.enterUryuuGroundU(pack,seed,i,o),qi=0,cues=[],frames=[],shot=null,fire=null;
   while(a.pose!=="idle"){
    ctx.clearRect(0,0,800,600);if(!pack.draw(ctx,a.frame,400,500,d,a.childTick))throw Error("original actor");
    frames.push(a.frame);a=u.stepUryuuGroundU(pack,a,{animation:true});qi+=a.qiDelta;if(a.soundFrame)cues.push(a.soundFrame);
    if(a.fire){fire=a;shot=k.spawnUryuuGroundArrow(pack,arrow,a);if(!shot||k.spawnUryuuGroundArrow(pack,arrow,a))throw Error("independent #88 exactly once");}
   }
   const drawArrow=(q,f)=>{const at=draws.length;ctx.save();ctx.translate(400,400);ctx.scale(d,1);ctx.rotate(q.render[2]*Math.PI/180);ctx.scale(q.render[0],q.render[1]);arrow.draw(ctx,f,0,0,1);ctx.restore();return draws.slice(at);};
   const fly=drawArrow(shot,1),fade=drawArrow(shot,5);if(fly[0].img===fade[0].img)throw Error("shared source fade leaf not reused");
   const [l,t,w,h]=shot.bounds,box={x:shot.x+(d===1?l:-l-w),y:shot.y+t,width:w,height:h},hit=k.sampleUryuuFirstArrow(arrow,shot,box,{animationTick:true,opposingPair:true});
   const victim={...createLocalStockActor("ichigo",{x:fire.x+65*d,y:570,facing:-d,slot:"p1"}),cachedBodyFrame:1,hp:1000,hpMax:1000,qi:0};
   let source=u.enterUryuuGroundU(pack,seed,i,o);while(!source.fire)source=u.stepUryuuGroundU(pack,source,{animation:true});
   let pair={p1:victim,p2:{...seed,...source,uryuuGroundU:source,qi:0},contacts:[],freeze:0};
   for(let n=0;n<60;n++){pair=lane.advanceUryuuTrainingArrows(entry,{...pair,contacts:[],freeze:0},{animation:true,stage,mode:40},{sourceOwner:n===0?pair.p2:null});if(pair.contacts.length)break;}
   sides.push({d,frames:frames.length,qi,cues,shot:{kind:shot.kind,hold:shot.hold,hp:shot.hp,vel:shot.vecX,bounds:shot.bounds,angle:shot.render[2]},hit:[hit.sourceFrame,hit.hitVO.power,hit.hitVO.hitType],fly,fade,credit:{hp:pair.p1.hp,qi:[pair.p1.qi,pair.p2.qi],action:pair.p1.actionState,freeze:pair.freeze,type:pair.contacts[0]?.hitType}});
  }
  const pcm=[pack.sound(330),pack.sound(339)].map(q=>[q.sampleRate,q.numberOfChannels,q.length]);j1.dispose();j2.dispose();pack.dispose();arrow.dispose();arrowCombat.dispose();return {sides,pcm};
 });
 assert.deepEqual(proof.pcm,[[22050,1,16934],[22050,1,27078]]);
 for(const q of proof.sides){assert.equal(q.frames,21);assert.equal(q.qi,5);assert.deepEqual(q.cues,[330,339]);assert.deepEqual([q.shot.kind,q.shot.hold,q.shot.hp,q.shot.vel,q.shot.angle],["zh1",60,100,30*q.d,-17]);assert.deepEqual(q.hit,[336,130,5]);assert.deepEqual(q.credit,{hp:870,qi:[10.4,13],action:22,freeze:24,type:5});}
 for(const [path,loader] of [["stock-uryuu-ground-u/actor.png","loadOriginalUryuuGroundU"],["stock-uryuu-ground-u/sound-141.wav","loadOriginalUryuuGroundU"],["stock-uryuu-up-u/sound-113.wav","loadOriginalUryuuGroundU"],["stock-uryuu-arrow-u/manifest.json","loadOriginalUryuuGroundArrow"],["stock-uryuu-arrow-u/actor.png","loadOriginalUryuuGroundArrow"],["stock-uryuu-arrow/actor.png","loadOriginalUryuuGroundArrow"]]){
  const p=await b.newPage({serviceWorkers:"block"});await p.route("**/"+path,r=>r.abort());await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await p.evaluate(async key=>await(await import("./original-stock-uryuu.mjs"))[key]()===null,loader),true);await p.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
