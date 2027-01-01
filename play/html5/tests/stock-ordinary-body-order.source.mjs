import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL,fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const source=resolve(process.argv[2]??fileURLToPath(new URL("../",import.meta.url))),assets=resolve(process.argv[3]??source);
const imp=f=>import(new URL(f,pathToFileURL(source+"/core/")));
globalThis.location={origin:"null"};
// Source-only test adapter. The real loaders still hash and authenticate every
// local byte. Images are represented by their real header dimensions, WAV by
// PCM data, footsteps by the existing source-pinned metadata. No real media
// playback, browser admission, or original runtime execution claimed here.
const missing=[];
globalThis.fetch=async input=>{
 const u=new URL(input),p=fileURLToPath(u),idx=p.lastIndexOf("/assets/");
 assert(idx>=0,"non-asset route");const rel=p.slice(idx+1);
 assert(!/bgm|music|soundtrack/i.test(rel)&&!rel.includes(".."),"no music requested");
 try{
  let b;try{b=await readFile(resolve(assets,rel));}catch{b=await readFile(resolve(source,rel));}
  const mime=p.endsWith(".png")?"image/png":p.endsWith(".wav")?"audio/wav":p.endsWith(".mp3")?"audio/mpeg":p.endsWith(".webp")?"image/webp":"application/json";
  const r=new Response(b,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:u.href});return r;
 }catch(err){missing.push(rel);throw err;}
};
globalThis.createImageBitmap=async blob=>{
 const b=Buffer.from(await blob.arrayBuffer());assert.equal(b.toString("hex",0,8),"89504e470d0a1a0a");
 return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};
};
globalThis.AudioBuffer=class {
 constructor({length,sampleRate,numberOfChannels}){Object.assign(this,{length,sampleRate,numberOfChannels});this.channels=Array.from({length:numberOfChannels},()=>new Float32Array(length));}
 getChannelData(c){return this.channels[c];}
 copyToChannel(a,c,offset=0){this.channels[c].set(a,offset);}
};
const steps={
 "7b5abb446ebd3f6b70f3165fb39509bf270f6f0aa5b721893524bddc1c4757da":[6167,16128],
 "23ac0d55182c48c1d18dad7ef815111500f7802af5d877e1c54220eea89a31e2":[5332,13824],
 "d1191cc03302d5cd0f82b82821e6dabb44228e2f555899663694cfab546060b8":[5332,13824]
};
globalThis.OfflineAudioContext=class {
 async decodeAudioData(buffer){
  const b=Buffer.from(buffer);
  if(b.toString("ascii",0,4)!=="RIFF"){
   const pin=steps[createHash("sha256").update(b).digest("hex")];assert(pin&&pin[0]===b.length,"unexpected non-WAV");
   return new AudioBuffer({numberOfChannels:2,sampleRate:44100,length:pin[1]});
  }
  assert.equal(b.toString("ascii",8,12),"WAVE");
  let fmt,data;
  for(let at=12;at+8<=b.length;){
   const id=b.toString("ascii",at,at+4),len=b.readUInt32LE(at+4),start=at+8;
   if(id==="fmt ")fmt={codec:b.readUInt16LE(start),numberOfChannels:b.readUInt16LE(start+2),sampleRate:b.readUInt32LE(start+4),align:b.readUInt16LE(start+12),bits:b.readUInt16LE(start+14)};
   if(id==="data")data=b.subarray(start,start+len);at=start+len+(len%2);
  }
  assert(fmt&&data&&fmt.codec===1&&fmt.bits===16,"unsupported WAV metadata");
  const pcm=new AudioBuffer({...fmt,length:data.length/fmt.align});
  for(let c=0;c<fmt.numberOfChannels;c++)for(let i=0;i<pcm.length;i++)pcm.getChannelData(c)[i]=data.readInt16LE(i*fmt.align+2*c)/32768;
  return pcm;
 }
};
const [R,H,A,J,K,S,D]=await Promise.all(["original-arcade-second-stage.mjs","stock-training-candidate-lane.mjs","local-duel-actors.mjs","stock-j-action.mjs","stock-renji-direction-j.mjs","xianshi-stage.mjs","stock-renji-down-u.mjs"].map(imp));
const entry=await R.loadOriginalArcadeSecondFighter({id:"renji",seat:2,training:true});
if(!entry){console.error("unavailable signed entry", [...new Set(missing)]);throw Error("signed Renji candidate rejected");}
assert(R.isOriginalArcadeSecondFighter(entry,"renji"));
const hooks=H.createTrainingCandidateHooks(entry);assert(hooks);
function init(id,x,face,slot){return {...A.createLocalStockActor(id,{x,y:570,facing:face,slot}),hp:1000,hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100};}
function sample(face,gap,renjiFrame=217,detached=false){
 const b0=init("renji",500,-face,"p2");
 let move=K.enterRenjiDirectionJ(entry.renjiDirection,b0,{attack:true,down:true},{alive:b0.alive,grounded:b0.grounded});assert(move);
 while(move.frame<renjiFrame)move=K.stepRenjiDirectionJ(entry.renjiDirection,move,{animation:true});
 assert.equal(move.steelBody,renjiFrame>=207&&renjiFrame<216);
 const b={...b0,...move,active:"renji-direction-j",renjiDirectionJ:move,cachedBodyFrame:move.frame};
 let a=J.enterStockJAction(init("ichigo",b.x-gap*face,face,"p1"));
 while(a.frame<131)a=J.advanceStockJAction(a,{animation:true});
 a={...a,active:"attack",cachedBodyFrame:a.frame};
 if(detached){
  let u=D.enterRenjiDownU(entry.renjiDownU,b0,{skill:true,down:true},{alive:true,grounded:true});assert(u);
  while(u.frame<336)u=D.stepRenjiDownU(entry.renjiDownU,u,{animation:true});
  const target=init("ichigo",150,face,"p1");
  const shots=D.stepRenjiDownUAttackers(entry.renjiDownU,b0,{...b0,...u,renjiDownU:u},target,{animation:true,stage:S.XIANSHI_STAGE});
  assert.equal(shots.length,1);assert.equal(shots[0].frame,2);
  b.renjiDownUShots=shots;
 }
 const pair=hooks.resolveContacts(a,b,{mode:40,animation:true,tick:88,stage:S.XIANSHI_STAGE});
 return {face,gap,detached,sourceFrames:[a.frame,b.frame],order:pair.contacts.map(c=>[c.attacker,c.target,c.kind,c.hitType]),hp:[pair.p1.hp,pair.p2.hp],freeze:pair.freeze};
}
const rows=[];
for(const face of [-1,1]){for(const gap of [24,60,88])rows.push(sample(face,gap));rows.push(sample(face,24,215));rows.push(sample(face,24,217,true));}
console.log(JSON.stringify(rows,null,2));
for(const r of rows){
 const expected=r.detached?{order:[["p2","p1","hit",5],["p1","p2","hit",1]],hp:[850,960],freeze:24}:r.sourceFrames[1]===215?{order:[["p1","p2","steel",1]],hp:[1000,974],freeze:24}:r.gap===24?{order:[["p1","p2","hit",1],["p2","p1","hit",5]],hp:[850,960],freeze:24}:r.gap===60?{order:[["p2","p1","hit",5]],hp:[850,1000],freeze:24}:{order:[],hp:[1000,1000],freeze:0};
 assert.deepEqual({order:r.order,hp:r.hp,freeze:r.freeze},expected,"original P1 then P2 body sample, face="+r.face+", gap="+r.gap);
}
entry.dispose();

// Real sourceFrame receipt from the signed Karin owner, not a detached child.
const [KS,KG,FX]=await Promise.all(["original-stock-karin.mjs","stock-karin-ground.mjs","stock-hit-effect-freeze.mjs"].map(imp));
const pack=await KS.loadOriginalKarinDirection("up-j");assert(KS.isOriginalKarinDirection(pack,"up-j"));
for(const face of [-1,1]){
 const actor={...init("karin",400,face,"p2"),actorSymbol:425};
 let state=KG.enterKarinGround({"up-j":pack},actor,{up:true,attack:true});
 assert(state);
 let h;
 while(state.pose==="attack"&&state.frame<383){
  const stageActor={...actor,...state},m=pack.attackArea(state.frame,state.x,state.y,face);
  if(m&&m.width>0&&m.height>0)h=KG.sampleKarinGround(pack,state,stageActor,{x:m.x+m.width/2-.25,y:m.y+m.height/2-.25,width:.5,height:.5});
  if(h)break;
  state=KG.stepKarinGround(pack,state,{animation:true});
 }
 assert(h&&h.sourceFrame===state.frame);
 console.log(JSON.stringify({karinOwnerFrame:state.frame,face,keys:Object.keys(h),hitType:h.hitVO.hitType,accepted:FX.stockOrdinaryBodyEffectSample(h,state.frame)}));
 assert(FX.stockOrdinaryBodyEffectSample(h,state.frame));
 assert.equal(FX.stockOrdinaryBodyEffectSample(h,state.frame+1),false);
 assert.equal(FX.stockOrdinaryBodyEffectSample(h),false);
 assert.equal(FX.stockOrdinaryBodyEffectSample({...h,detachedSymbol:68},state.frame),false);
}
pack.dispose();
