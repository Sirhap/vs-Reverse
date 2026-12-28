import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),k=await import("./stock-uryuu-first-j.mjs"),u=await import("./stock-uryuu-ground.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [j2,j3,pack]=await Promise.all([m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuThirdJ(),m.loadOriginalUryuuUpU()]);
  if(!m.isOriginalUryuuUpU(pack))throw Error("authentic upper U");
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),draw=ctx.drawImage,transforms=[];
  ctx.drawImage=function(...a){const m=this.getTransform();transforms.push([m.a,m.b,m.c,m.d]);return draw.apply(this,a);};
  const input={up:true,skill:true},opts={enabled:true},sides=[];
  for(const d of [-1,1]){
   const seed={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:true,inAir:false,x:400,y:570,facing:d,pose:"idle",active:"move",actionState:0,vecX:0,vecY:0};
   const wrong=u.enterUryuuUpU(pack,seed,{...input,attack:true},opts),falsePack=u.enterUryuuUpU({...pack},seed,input,opts);
   if(wrong||falsePack||u.enterUryuuUpU(pack,seed,{skill:true},opts))throw Error("upper U priority");
   let j=k.enterUryuuFirstJ({...seed,frame:1},{attack:true},{alive:true,grounded:true});while(j.frame<155)j=k.stepUryuuFirstJ(j,{animation:true});j=k.stepUryuuFirstJ(j,{chainPack:j2,input:{attack:true}});while(j.frame<185)j=k.stepUryuuFirstJ(j,{animation:true});
   const jOwner={...seed,...j,active:"candidate-j",candidateJ:j};
   if(!u.enterUryuuUpU(pack,jOwner,input,opts)||u.enterUryuuUpU(pack,{...jOwner,candidateJ:{...j}},input,opts))throw Error("source J2 grant ownership");
   j=k.stepUryuuFirstJ(j,{thirdPack:j3,input:{attack:true}});
   while(j.frame!==229)j=k.stepUryuuFirstJ(j,{animation:true,stage});
   const floor={...seed,...j,active:"candidate-j",candidateJ:j};
   if(u.enterUryuuUpU(pack,floor,input,opts))throw Error("source F229 is not F230 grant");
   j=k.stepUryuuFirstJ(j,{animation:true,stage});
   if(j.frame!==230||!u.enterUryuuUpU(pack,{...seed,...j,active:"candidate-j",candidateJ:j},input,opts))throw Error("source true F230 grant");
   let a=u.enterUryuuUpU(pack,seed,input,opts),qi=0,draws=0,rotated=0,cues=[],shine=[],hits=[],area=null,from=a.from,end=null;
   while(a.pose!=="idle"){
    const before=transforms.length;ctx.clearRect(0,0,800,600);if(!pack.draw(ctx,a.frame,a.x,a.y,d))throw Error("real original actor cel");
    draws++;rotated+=transforms.slice(before).filter(v=>Math.abs(v[1])>.01||Math.abs(v[2])>.01).length;
    const box=pack.attackArea(a.frame,a.x,a.y,d);
    if(box){const hit=u.sampleUryuuUpU(pack,a,a,box);hits.push([a.frame,hit.hitVO.power,hit.hitVO.hitx,hit.hitVO.hity]);area=box;}
    a=u.stepUryuuUpU(pack,a,{animation:true});qi+=a.qiDelta;if(a.soundFrame)cues.push(a.soundFrame);if(a.shine)shine.push(a.shine);if(a.frame===311)end=a.actionState;
   }
   sides.push({d,draws,rotated,qi,cues,shine,hits,area,from,end,walk:u.enterUryuuUpU(pack,{...seed,pose:"walk"},input,opts)?.from});
  }
  const pcm=[pack.sound(294),pack.sound(299)].map(q=>[q.sampleRate,q.numberOfChannels,q.length]);j2.dispose();j3.dispose();pack.dispose();return {sides,pcm};
 });
 assert.deepEqual(proof.pcm,[[22050,1,14818],[22050,1,27078]]);
 for(const q of proof.sides){assert.equal(q.draws,35);assert(q.rotated>=10);assert.equal(q.qi,10);assert.deepEqual(q.cues,[294,299]);assert.deepEqual(q.shine,[11382189]);assert.deepEqual(q.hits,[[303,150,10,-10],[304,150,10,-10]]);assert.equal(q.from,"idle");assert.equal(q.walk,"walk");assert.equal(q.end,40);}
 for(const path of ["stock-uryuu-up-u/actor.png","stock-uryuu-up-u/sound-136.wav","stock-uryuu-up-u/sound-113.wav"]){const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+path,r=>r.abort());await q.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await q.evaluate(async()=>await(await import("./original-stock-uryuu.mjs")).loadOriginalUryuuUpU()===null),true);await q.close();}
 console.log(JSON.stringify(proof));
}finally{await b.close();}
