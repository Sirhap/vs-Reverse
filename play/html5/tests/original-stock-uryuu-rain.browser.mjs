import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),u=await import("./stock-uryuu-rain.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [root,pack]=await Promise.all([m.loadOriginalUryuuDownU(),m.loadOriginalUryuuRainArrow()]);
  if(!m.isOriginalUryuuDownU(root)||!m.isOriginalUryuuRainArrow(pack))throw Error("original independent rain");
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),draw=ctx.drawImage;
  let glow=0;ctx.drawImage=function(img,...args){if(args[2]===44&&args[3]===13)glow++;return draw.apply(this,[img,...args]);};
  const rows=[];
  for(const [d,tx,ty] of [[-1,500,570],[1,500,570],[-1,120,493.2],[1,850,492.2]]){
   const seed={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:true,inAir:false,x:600,y:570,facing:d,pose:"idle",frame:1,active:"move",actionState:0,vecX:0,vecY:0},target={x:tx,y:ty},box={x:tx-10,y:ty-44,width:20,height:44};
   const input={down:true,skill:true},opts={enabled:true};
   if(u.enterUryuuDownU(root,{...seed,pose:"walk",frame:16,vecX:10*d},input,opts)||u.enterUryuuDownU({...root},seed,input,opts)||u.enterUryuuDownU(root,seed,{...input,attack:true},opts))throw Error("original down U standing-only/source/priority refusal");
   let a=u.enterUryuuDownU(root,seed,input,opts),frames=0,qi=0,cues=[],rain=null;
   while(a.pose!=="idle"){
    root.draw(ctx,a.frame,300,500,d);
    frames++;a=u.stepUryuuDownU(root,a,{animation:true});qi+=a.qiDelta;if(a.soundFrame)cues.push(a.soundFrame);
    if(a.fire){rain=u.spawnUryuuRain(root,pack,a,target);if(!rain||u.spawnUryuuRain(root,pack,a,target))throw Error("detached source once");}
   }
   const start=[rain.x,rain.y,rain.facing],hits={},ceils=[],floor=[],rainCues=[],stopped=[],end=[];
   for(let n=0;n<180&&rain;n++){
    pack.draw(ctx,rain.frame,400,400,rain.facing);
    ceils.push(rain.frame);
    if(rain.frame===6)stopped.push(rain.y);
    if(rain.event)floor.push([rain.event,rain.frame,rain.y]);
    if(rain.soundFrame)rainCues.push(rain.soundFrame);
    const hit=u.sampleUryuuRain(pack,rain,box);if(hit)hits[hit.hitVO.id]={frame:rain.frame,vo:hit.hitVO,rect:hit.rect};
    if(!rain.attacking)end.push(rain.frame);
    rain=u.stepUryuuRain(pack,rain,{animation:n%2===0,stage});
   }
   rows.push({d,tx,ty,frames,qi,cues,start,hits,stopped,floor,rainCues,end,last:ceils.at(-1),removed:rain===null});
  }
  const pcm=[...([403,409,428].map(f=>root.sound(f))),pack.sound(8)].map(a=>[a.sampleRate,a.numberOfChannels,a.length]);root.dispose();pack.dispose();return {rows,pcm,glow};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof.pcm,[[22050,1,21168],[22050,1,14576],[22050,1,18897],[22050,1,24768]]);assert(proof.glow>0);
 for(const q of proof.rows){assert.equal(q.frames,44);assert.equal(q.qi,5);assert.deepEqual(q.cues,[403,409,428]);assert.deepEqual(q.start,[q.tx,q.ty-500,q.d]);assert(q.stopped.length>9&&q.stopped.at(-1)>q.stopped[0]);assert.equal(q.floor.length,1);assert.deepEqual(q.rainCues,[8]);assert.equal(q.last,30);assert.equal(q.removed,true);assert.equal(q.hits.zh21?.vo.power,50);if(q.ty===570){assert.equal(q.hits.zh2?.vo.power,100);assert.equal(q.hits.zh2.vo.isBreakDef,true);}else assert(!q.hits.zh2);}
 for(const [group,file,loader] of [["down-u","actor.png","loadOriginalUryuuDownU"],["down-u","sound-161.wav","loadOriginalUryuuDownU"],["rain-arrow","actor.png","loadOriginalUryuuRainArrow"],["rain-arrow","sound-186.wav","loadOriginalUryuuRainArrow"],["rain-arrow","manifest.json","loadOriginalUryuuRainArrow"]]){const p=await b.newPage({serviceWorkers:"block"});await p.route("**/stock-uryuu-"+group+"/"+file,r=>r.abort());await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await p.evaluate(async key=>await(await import("./original-stock-uryuu.mjs"))[key]()===null,loader),true);await p.close();}
}finally{await b.close();}
