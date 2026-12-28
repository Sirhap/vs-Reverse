import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),k=await import("./stock-uryuu-first-j.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [j2,j3,arrow]=await Promise.all([m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuThirdJ(),m.loadOriginalUryuuArrow()]);
  if(!m.isOriginalUryuuThirdJ(j3)||!m.isOriginalUryuuSecondJ(j2)||!m.isOriginalUryuuArrow(arrow))throw Error("original signed packs");
  const cv=document.createElement("canvas");cv.width=500;cv.height=240;const ctx=cv.getContext("2d"),draw=ctx.drawImage,transforms=[];
  ctx.drawImage=function(...args){const q=this.getTransform();transforms.push([q.a,q.b,q.c,q.d]);return draw.apply(this,args);};
  const sides=[];
  for(const d of [-1,1])for(const parity of [0,1]){
   const seed={id:"uryuu",actorSymbol:387,x:500,y:570,facing:d,pose:"idle",frame:1,vecX:0,vecY:0};
   let a=k.enterUryuuFirstJ(seed,{attack:true},{alive:true,grounded:true});while(a.frame<155)a=k.stepUryuuFirstJ(a,{animation:true});
   a=k.stepUryuuFirstJ(a,{chainPack:j2,input:{attack:true}});while(a.frame<185)a=k.stepUryuuFirstJ(a,{animation:true});
   if(k.stepUryuuFirstJ(a,{thirdPack:{...j3},input:{attack:true}}).frame===204)throw Error("copied J3 resource");
   a=k.stepUryuuFirstJ(a,{thirdPack:j3,input:{attack:true}});const x0=a.x;
   if(a.frame!==204||a.vecX!==-5*d||a.vecY!==-8)throw Error("source launch");
   let rows=[],shots=[],sounds=[],floor=null,rotated=0;
   for(let n=0;n<90&&a.pose!=="idle";n++){
    const before=transforms.length;ctx.clearRect(0,0,500,240);if(!j3.draw(ctx,a.frame,250,150,d,a.childTick))throw Error("missing source J3 frame");
    rotated+=transforms.slice(before).filter(v=>Math.abs(v[1])>.1||Math.abs(v[2])>.1).length;
    a=k.stepUryuuFirstJ(a,{animation:n%2===parity,stage});rows.push([a.frame,a.x,a.y,a.vecX,a.vecY,a.inAir]);
    if(a.soundFrame)sounds.push(a.soundFrame);
    if(a.fire){const q=k.spawnUryuuThirdArrows(j3,arrow,a);if(q.length!==3||k.spawnUryuuThirdArrows(j3,arrow,a).length)throw Error("one actual three-arrow launch");shots.push(...q);}
    if(k.isUryuuJ3FloorReceipt(a))floor=[a.frame,a.x,a.y,a.grounded];
   }
   const contacts=shots.map(q=>{
    const [l,t,w,h]=q.bounds,area={x:q.x+(d===1?l:-l-w),y:q.y+t,width:w,height:h};
    const hit=k.sampleUryuuFirstArrow(arrow,q,area,{animationTick:true,opposingPair:true});if(!hit)throw Error("genuine source triangle rectangle");
    const moved=k.stepUryuuFirstArrow(arrow,q,{animation:false,stage});
    return {kind:q.kind,rot:q.render[2],hp:q.hp,hold:q.hold,vel:[q.vecX,q.vecY],actual:[moved.x-q.x,moved.y-q.y],hit:[hit.sourceFrame,hit.hitVO.power,hit.hitVO.hitx],bounds:q.bounds};
   });
   sides.push({d,parity,dx:a.x-x0,ymin:Math.min(...rows.map(r=>r[2])),floor,sounds,rotated,contacts,end:a.frame,fireY:rows.find(r=>r[0]===214)[2],frames:rows.map(r=>r[0])});
  }
  const pcm=[j3.sound(209),j3.sound(214)].map(a=>[a.sampleRate,a.numberOfChannels,a.length]);j2.dispose();j3.dispose();arrow.dispose();return {sides,pcm};
 });
 assert.deepEqual(proof.pcm,[[22050,1,14288],[22050,1,9868]]);
 for(const a of proof.sides){assert(Math.abs(a.dx+32.5*a.d)<1e-7);assert.equal(a.ymin,536);assert.equal(a.fireY,a.parity===0?537.8:539);assert.deepEqual([a.floor[0],a.floor[2],a.floor[3]],[229,570,true]);assert(!a.frames.includes(219));assert.equal(a.end,1);assert.deepEqual(a.sounds,[209,214]);assert(a.rotated>10);assert.deepEqual(a.contacts.map(s=>[s.kind,s.rot,s.vel[0]*a.d,s.vel[1],s.hp,s.hold,s.hit]),[["k3",25,15,5,50,30,[214,30,7]],["k31",7,18,2,50,30,[214,30,7]],["k32",46,12,8,50,30,[214,30,7]]]);}
 for(const path of ["stock-uryuu-j3/actor.png","stock-uryuu-j3/sound-100.wav","stock-uryuu-j1/sound-73.wav"]){const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+path,r=>r.abort());await q.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await q.evaluate(async()=>await(await import("./original-stock-uryuu.mjs")).loadOriginalUryuuThirdJ()===null),true);await q.close();}
 console.log(JSON.stringify(proof));
}finally{await b.close();}
