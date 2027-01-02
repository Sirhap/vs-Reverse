import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),C=await import("./game-camera.mjs"),J=await import("./stock-kenshin-first-j.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,qi=0,energy=100)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy,energyMax:100,fzqi:100});
  const {createKenshinAirMedia}=await import("./stock-kenshin-air-media.mjs");
  const traces=[],guardPaints={poses:0,heavy:0,fist:0,break:0};
  const canvas=document.createElement("canvas");canvas.width=1000;canvas.height=600;const paint=canvas.getContext("2d",{willReadFrequently:true});
  const native=paint.drawImage;paint.drawImage=function(im,...args){if(im.width===64&&im.height===119)guardPaints.poses++;
   if(im.width===263&&im.height===2192)guardPaints.heavy++;
   if(im.width===220&&im.height===1051)guardPaints.fist++;
   if(im.width===756&&im.height===756)guardPaints.break++;
   return native.call(this,im,...args);};

  for(const d of [-1,1])for(const gap of [17.25,28,40,52,75,180])for(const guard of [false,true]){
   let p1=mk("ichigo","p1",500+gap*d,-d),p2=mk("kenshin","p2",500,d),freeze=0,tick=0;
   const camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},rows=[],hits=[],media=d===-1&&gap===28&&guard?createKenshinAirMedia(e,{getSfxGain:()=>0}):null;
   for(let outer=1;outer<240;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const c={mode:40,stage:S.XIANSHI_STAGE,animation:outer%2===0,actionEnabled:true,tick,outerTick:outer,camera};
    p1=h.stepActor(p1,p2,{down:guard},c);p2=h.stepActor(p2,p1,{up:tick===1,attack:tick===1},c);
    ({p1,p2}=h.pushBodies(p1,p2,c));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(media){media.step(c.animation,{worldRan:true,contacts:pair.contacts},{p1,p2});paint.clearRect(0,0,1000,600);media.drawReaction(paint,p1);media.draw(paint);}
    for(const z of pair.contacts)hits.push({id:z.id,frame:z.sourceFrame,kind:z.kind,damage:z.hpBefore-z.hpAfter,energy:z.energyAfter??null,hitType:z.hitType,velocity:z.hurtVelocity});
    rows.push([p2.frame,p2.qi,p2.energy,p2.candidateJ?.qiDelta??0,p1.frame,p1.energy]);if(tick>10&&p2.frame===1&&!p2.candidateJ&&p1.active!=="hurt")break;
   }
   media?.dispose();traces.push({d,gap,guard,hits,end:[p2.frame,p2.qi,p2.energy,p1.hp,p1.energy],gains:rows.filter(r=>r[3]),first:rows[0]});
  }
  // Existing signed attack families share the newly admitted #642 guard.
  // Normal J1/J2/J3, derived down J and airborne J/U remain legitimate;
  // no forged state or direct damage application is used.
  const priorGuards=[];
  for(const d of [-1,1])for(const kind of ["triple","down","airJ","airU"])for(const gap of [17.25,28,40]){
   let p1=mk("ichigo","p1",500+gap*d,-d),p2=mk("kenshin","p2",500,d),freeze=0,tick=0;
   const camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},hits=[];
   for(let outer=1;outer<240;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const c={mode:40,stage:S.XIANSHI_STAGE,animation:outer%2===0,actionEnabled:true,tick,outerTick:outer,camera};
    const ground=kind==="triple"||kind==="down",air=kind==="airJ"||kind==="airU";
    const i=ground?{attack:tick===1||p2.frame===164||p2.frame===180||kind==="down"&&p2.frame===245,down:kind==="down"&&p2.frame===180}:
     {jump:tick===1,attack:kind==="airJ"&&p2.frame===48,skill:kind==="airU"&&p2.frame===53};
    p1=h.stepActor(p1,p2,{down:true},c);p2=h.stepActor(p2,p1,i,c);
    ({p1,p2}=h.pushBodies(p1,p2,c));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    for(const z of pair.contacts)hits.push([z.id,z.kind,z.sourceFrame]);
    if(tick>25&&p2.frame===1&&!p2.candidateJ&&!p2.kenshinAir)break;
   }
   priorGuards.push({d,kind,gap,hits});
  }
  const up=e.kenshinUpJ;
  const seed={id:"kenshin",actorSymbol:618,x:500,y:570,facing:1,vecX:0,vecY:0,frame:1,pose:"idle"};
  const opt={alive:true,grounded:true,roleEntry:e,mode:40};
  const valid=J.enterKenshinFirstJ(seed,{attack:true,up:true},opt),fake=J.enterKenshinFirstJ({...seed,actorSymbol:1411},{attack:true,up:true},opt);
  let u=valid;const timeline=[u];while(u.frame!==1){u=J.stepKenshinFirstJ(u,{animation:true,upPack:up});timeline.push(u);}
  const sample=timeline.filter(z=>J.readKenshinFirstJHitVO(up,z)).map(z=>[z.frame,J.readKenshinFirstJHitVO(up,z).power,J.readKenshinFirstJHitVO(up,z).isBreakDef]);
  const audio=[287,289,298].map(f=>{const a=up.sound(f);return [a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)];});
  const m=await(await fetch("../assets/stock-kenshin-up-j/manifest.json")).json(),im=await createImageBitmap(await(await fetch("../assets/stock-kenshin-up-j/actor.png")).blob());
  const whiteCanvas=document.createElement("canvas");whiteCanvas.width=im.width;whiteCanvas.height=im.height;const g=whiteCanvas.getContext("2d");g.drawImage(im,0,0);
  const white=[239,243].every(id=>{const cell=m.cells[id],pixels=g.getImageData(cell[0],cell[1],cell[2],cell[3]).data;let count=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255){count++;if(pixels[i]!==255||pixels[i+1]!==255||pixels[i+2]!==255)return false;}return count>0;});im.close();
  e.dispose();return {traces,priorGuards,guardPaints,valid:valid?.frame,fake:!fake,sample,audio,white};
 });
 console.log(JSON.stringify(proof));
 assert(Object.values(proof.guardPaints).every(n=>n>0));assert.equal(proof.valid,274);assert(proof.fake&&proof.white);
 assert.deepEqual(proof.sample,[[289,100,false],[290,100,false],[298,80,true],[299,80,true]]);
 assert.deepEqual(proof.audio,[[4335,11025,1,true],[8064,44100,1,true],[4130,11025,2,true]]);
 for(const d of [-1,1]){
  const own=proof.traces.filter(t=>t.d===d);
  assert(own.some(t=>!t.guard&&t.hits.some(h=>h.id==="kj21"&&h.damage===100)));
  assert(own.some(t=>!t.guard&&t.hits.some(h=>h.id==="kj2"&&h.damage===80)));
  assert(own.some(t=>t.guard&&t.hits.some(h=>h.id==="kj21"&&h.kind==="block")));
  assert(own.some(t=>t.guard&&t.hits.some(h=>h.id==="kj2"&&h.kind==="break")));
  assert(own.some(t=>t.gap===180&&!t.guard&&t.end[1]===10&&t.hits.length===0));
  const exact=(gap,guard)=>own.find(t=>t.gap===gap&&t.guard===guard);
  assert.deepEqual(exact(28,false).hits.map(h=>[h.id,h.damage]),[["kj21",100],["kj2",80]]);
  assert.deepEqual(exact(17.25,true).hits.map(h=>[h.id,h.kind,h.damage,h.energy]),[["kj2","block",4,10]]);
  assert.deepEqual(exact(28,true).hits.map(h=>[h.id,h.kind,h.damage,h.energy]),[["kj21","block",5,80],["kj2","break",12,0]]);
  assert.deepEqual(exact(75,false).hits.map(h=>h.id),["kj21"]);
  const old=proof.priorGuards.filter(t=>t.d===d);
  for(const id of ["k1","k2","k3","kj1","tk","tz"])assert(old.some(t=>t.hits.some(h=>h[0]===id&&["block","break"].includes(h[1]))),id+" shares actual prior guard");
 }
}finally{await b.close();}
