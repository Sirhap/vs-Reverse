import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-konan.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const M=await import("./original-stock-konan.mjs"),K=await import("./stock-konan-first-j.mjs");
  const first=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,first),{konanDownJ:downPack,konanDownFollow:followPack}=e.fields;
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const go=(f,opts={})=>{
   let a=K.enterKonanFirstJ(seed,{attack:true,down:true},{alive:true,grounded:true,downPack});
   while(a.frame<f)a=K.stepKonanFirstJ(a,{animation:true});
   return K.stepKonanFirstJ(a,{downPack,followPack,input:{attack:true},...opts});
  };
  const boundaries=[276,277,281,282].map(f=>go(f).frame);
  const blocks=[{worldRan:false},{input:{attack:true,down:true}},{input:{attack:true,up:true}},{input:{attack:true,jump:true}},{followPack:downPack}].map(o=>go(277,o).frame);
  const follow=go(277),markers=[291,292,293,294,295,296].filter(f=>followPack.attackArea(f,0,0,1));
  const distinct=K.readKonanDownJHitVO(downPack,follow)===null&&K.readKonanDownFollowHitVO(followPack,follow).id==="kj12"&&K.readKonanDownFollowHitVO(followPack,{...follow})===null;
  const shared=followPack.sound(293)===first.sound(163),launch=!!e.fields.konanLaunch;
  // Independent signed media boundary, not a mutation of the actual fight.
  // Force one authored light-random ordinary hurt voice into the shared
  // channel, then poll the fly cue immediately while that voice is queued.
  const {createKonanJ3Media}=await import("./stock-sasuke-xz-j4-media.mjs");
  const random=Math.random;Math.random=()=>.1;
  let busy,free;
  try{
   const media=createKonanJ3Media({id:"konan",...e.fields});media.unlock();
   media.step(false,[{attacker:"p2",id:"kj1",hitType:6,hitCenter:{x:10,y:20}}],{p1:{}},null,true);
   media.step(false,[],{p1:{zhao3Events:[{type:"victim-voice",soundId:2}]}},null,true);
   busy=media.witness().flyVoice;media.dispose();
   const fresh=createKonanJ3Media({id:"konan",...e.fields});fresh.unlock();
   fresh.step(false,[],{p1:{zhao3Events:[{type:"victim-voice",soundId:2}]}},null,true);
   free=fresh.witness().flyVoice;fresh.dispose();
  }finally{Math.random=random;}
  e.dispose();const expired=!M.isOriginalKonanDownFollow(followPack);first.dispose();
  return {boundaries,blocks,markers,distinct,shared,launch,expired,busy,free};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof,{boundaries:[276,291,291,282],blocks:[277,277,277,277,277],markers:[291,292,293,294,295],distinct:true,shared:true,launch:true,expired:true,busy:false,free:true});
 for(const missing of ["stock-konan-down-follow/actor.png","ichigo-zhao3-hurt/manifest.json"]){
  const broken=await browser.newPage({serviceWorkers:"block"});let blocked=0;await broken.route("**/"+missing+"*",r=>{blocked++;return r.abort();});await broken.goto(new URL("core/original-stock-konan.mjs",url).href);
  assert(await broken.evaluate(async()=>{
   const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,first);
   const usable=M.isOriginalKonanDownJ(e.fields.konanDownJ)&&!e.fields.konanDownFollow;
   e.dispose();first.dispose();return usable;
  }),missing);assert(blocked>0,missing);await broken.close();
 }
}finally{await browser.close();}
