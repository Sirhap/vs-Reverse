import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),J=await import("./stock-kenshin-first-j.mjs");
  const {createKenshinAirMedia}=await import("./stock-kenshin-air-media.mjs"),{loadOriginalNarutoJ1Fx}=await import("./original-naruto-j1-fx.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),fx=await loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"});
  const mk=(id,slot,x,facing,qi=0)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100});
  const traces=[],paintCounts={actor:0,magic:0,guard:0};const canvas=document.createElement("canvas");canvas.width=1000;canvas.height=600;const paint=canvas.getContext("2d");
  const native=paint.drawImage;paint.drawImage=function(im,...args){if(im.width===82&&im.height===2069)paintCounts.actor++;
   if(im.width===59&&im.height===185)paintCounts.magic++;if(im.width===90&&im.height===594)paintCounts.guard++;return native.call(this,im,...args);};
  const media=createKenshinAirMedia(e,{getSfxGain:()=>0,magicAudio:fx.audio.hit});
  for(const d of [-1,1])for(const gap of [30,110,220,330,440,550])for(const guard of [false,true]){
   let p1=mk("ichigo","p1",500+gap*d,-d),p2=mk("kenshin","p2",500,d),freeze=0,tick=0;
   const camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},rows=[],hits=[];
   for(let outer=1;outer<240;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const c={mode:40,stage:S.XIANSHI_STAGE,animation:outer%2===0,actionEnabled:true,tick,outerTick:outer,camera};
    p1=h.stepActor(p1,p2,{down:guard},c);p2=h.stepActor(p2,p1,{skill:tick===1},c);
    ({p1,p2}=h.pushBodies(p1,p2,c));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    media.step(c.animation,{worldRan:true,contacts:pair.contacts},{p1,p2});paint.clearRect(0,0,1000,600);H.drawTrainingCandidateActor(e,paint,p2);media.draw(paint);
    for(const z of pair.contacts)hits.push({id:z.id,frame:z.sourceFrame,kind:z.kind,damage:z.hpBefore-z.hpAfter,energy:z.energyAfter??null,hitType:z.hitType,velocity:z.hurtVelocity});
    rows.push([p2.frame,p2.qi,p2.energy,p2.candidateJ?.qiDelta??0,p2.candidateJ?.soundFrame??null,p2.vecX]);if(tick>10&&p2.frame===1&&!p2.candidateJ&&p1.active!=="hurt")break;
   }
   traces.push({d,gap,guard,hits,end:[p2.frame,p2.qi,p2.energy,p1.hp,p1.energy],gains:rows.filter(r=>r[3]),cues:rows.filter(r=>r[4]),first:rows[0]});
  }
  media.dispose();const u=e.kenshinGroundU,seed={id:"kenshin",actorSymbol:618,x:500,y:570,facing:1,vecX:0,vecY:0,frame:1,pose:"idle"},opt={alive:true,grounded:true,roleEntry:e,mode:40};
  const valid=J.enterKenshinFirstJ(seed,{skill:true},opt),deny=[J.enterKenshinFirstJ(seed,{skill:true,down:true},opt),J.enterKenshinFirstJ(seed,{skill:true,up:true},opt),J.enterKenshinFirstJ({...seed,actorSymbol:1411},{skill:true},opt),J.enterKenshinFirstJ(seed,{skill:true},{...opt,grounded:false}),J.enterKenshinFirstJ(seed,{skill:true},{...opt,mode:20}),J.enterKenshinFirstJ(seed,{skill:true},{...opt,roleEntry:{kenshinGroundU:{...u}}})].every(q=>q===null);
  const sameTick=J.stepKenshinFirstJ(valid,{animation:true,uPack:u}),nextTick=J.stepKenshinFirstJ(sameTick,{animation:false,uPack:u}),sameTickProof=[sameTick.frame,sameTick.soundFrame,sameTick.qiDelta,nextTick.soundFrame,nextTick.qiDelta];
  const ct={mode:40,stage:S.XIANSHI_STAGE,animation:true,actionEnabled:true,tick:1,outerTick:1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
  const cap=h.stepActor(mk("kenshin","p2",500,1,298),mk("ichigo","p1",900,-1,0),{skill:true},ct);
  const frames=[],positions=[];let s=valid;while(s.frame!==1){const vo=J.readKenshinFirstJHitVO(u,s),area=u.attackArea(s.frame,500,570,1);if(vo){frames.push(s.frame);positions.push(area.x);}u.draw(paint,s.frame,500,570,1);s=J.stepKenshinFirstJ(s,{animation:true,uPack:u});}
  const audio=u.sounds(316).map(a=>[a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)]),envelope=u.sounds(316)[1],tail=envelope.getChannelData(0).subarray(59354).every(v=>v===0)&&envelope.getChannelData(1).subarray(59354).every(v=>v===0);
  const cue=H.candidateJAudio(e).cues(316);const forged=J.readKenshinFirstJHitVO(u,{...valid,frame:324});fx.dispose();e.dispose();return {traces,paintCounts,frames,positions,audio,tail,cue,deny,forged,sameTickProof,cap:[cap.frame,cap.qi]};
 });
 console.log(JSON.stringify(proof));
 assert(proof.deny&&proof.tail&&proof.forged===null);assert.deepEqual(proof.sameTickProof,[317,316,5,null,0]);assert.deepEqual(proof.cap,[317,300]);
 assert.deepEqual(proof.audio,[[36864,44100,1,true],[66396,44100,2,true]]);
 assert.deepEqual(proof.cue,[316262,316263]);assert.deepEqual(proof.frames,Array.from({length:12},(_,i)=>324+i));
 assert(proof.positions[0]<proof.positions[3]&&proof.positions[3]<proof.positions[6]&&proof.positions[6]<proof.positions[9]);
 assert(Object.values(proof.paintCounts).every(n=>n>0));
 for(const d of [-1,1]){
  const own=proof.traces.filter(t=>t.d===d),get=(gap,guard)=>own.find(t=>t.gap===gap&&t.guard===guard);
  assert(own.some(t=>!t.guard&&t.hits.some(h=>h.id==="zh1"&&h.damage===40&&h.hitType===4)));
  assert(own.some(t=>t.guard&&t.hits.some(h=>h.id==="zh1"&&h.kind==="block"&&h.damage===2&&h.energy===92)));
  for(const t of own){assert.equal(t.end[0],1);assert.equal(t.end[2],100);assert.equal(t.gains.length,1);assert.equal(t.gains[0][3],5);assert.equal(t.cues.length,1);}
  assert.deepEqual(get(30,false).hits,[]);
  assert.deepEqual(get(110,false).hits.map(h=>[h.frame,h.damage]),[[324,40],[328,40]]);
  assert.deepEqual(get(220,false).hits.map(h=>[h.frame,h.damage]),[[330,40]]);
  assert.deepEqual(get(330,false).hits.map(h=>[h.frame,h.damage]),[[333,40]]);
  assert.deepEqual(get(330,true).hits.map(h=>[h.frame,h.damage,h.energy]),[[333,2,92]]);
  for(const gap of [440,550])assert.deepEqual(get(gap,false).hits,[]);
  for(const [gap,expected] of [[30,5],[110,18.6],[220,11.8],[330,11.8],[440,5],[550,5]])assert(Math.abs(get(gap,false).end[1]-expected)<1e-8);
  assert(own.some(t=>!t.guard&&!t.hits.length&&t.end[1]===5));
 }
}finally{await b.close();}
