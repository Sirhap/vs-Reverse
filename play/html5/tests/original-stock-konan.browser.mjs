import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-konan.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-konan.mjs"),j=await import("./stock-konan-first-j.mjs"),
   {readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const [motion,j1,encounter]=await Promise.all([m.loadOriginalKonanMotion(),m.loadOriginalKonanFirstJ(),m.loadOriginalKonanEncounter()]);
  if(!m.isOriginalKonanMotion(motion)||!m.isOriginalKonanFirstJ(j1)||!m.isOriginalKonanEncounter(encounter)||
     m.isOriginalKonanMotion({...motion})||m.isOriginalKonanMotion(j1))throw Error("source signatures");
  const c=document.createElement("canvas");c.width=360;c.height=260;document.body.append(c);
  const ctx=c.getContext("2d"),original=ctx.drawImage;let calls=[];
  ctx.drawImage=function(im,...a){const t=this.getTransform();calls.push({cell:a.slice(0,4),matrix:[t.a,t.d,t.e,t.f],alpha:this.globalAlpha});return original.apply(this,[im,...a]);};
  const draw=(pack,f,d=1,tick=0)=>{
   ctx.clearRect(0,0,c.width,c.height);calls=[];
   if(!pack.draw(ctx,f,160,190,d,tick))throw Error("missing original pose "+f);
   const rgba=ctx.getImageData(0,0,c.width,c.height).data;let pixels=0;
   for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++;
   if(!pixels&&![1217,1218].includes(f))throw Error("unexpected blank frame "+f);
   return {f,pixels,calls:calls.slice()};
  };
  const idle=[0,3,6,9].map(i=>draw(motion,1,1,i)),
   walking=[10,11,15,19,22].map(f=>draw(motion,f)),
   air=[53,58,63,68,73,77].map(f=>draw(motion,f)),
   opening=[1037,1041,1055,1056,1081].map(f=>draw(motion,f,1,f>=1056?(f-1056+1)%12:0)),
   attack=[161,162,163,164,165,166,177].map(f=>draw(j1,f)),
   reverse=draw(j1,165,-1),
   reactions=[928,930,934,946,948,950,959,964,974,983,992,998,1012,1018,1117,1120,1148,1167,1168,1169,1170,1171,1172,1186,1194,1216,1217,1218].map(f=>draw(encounter,f));
  const a0={id:"konan",actorSymbol:561,x:180,y:190,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  let a=j.enterKonanFirstJ(a0,{attack:true},{alive:true,grounded:true});a=j.stepKonanFirstJ(a,{animation:true});a=j.stepKonanFirstJ(a,{animation:true});
  const box=j1.attackArea(a.frame,a.x,a.y,a.facing),mirrored=j1.attackArea(a.frame,a.x,a.y,-1),local=readStockFirstJFrame("ichigo",1).body,
   t={fighterId:"ichigo",actorSymbol:642,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",x:box.x+box.width-local.x,y:a.y,facing:1},
   opt={animationTick:true,opposingPair:true},hit=j.sampleKonanFirstJContact(j1,a,{...t,x:t.x-.125},opt),miss=j.sampleKonanFirstJContact(j1,a,{...t,x:t.x+.001},opt);
  const voice=encounter.voice("hurt"),speaksSame=voice===encounter.voice("hurtFly")&&voice===encounter.voice("die")&&!encounter.voice("unknown");
  const sounds=[j1.sound(163),motion.sound(1041),motion.sound(1060),encounter.sound(1012),encounter.sound(1120),voice];
  const raw=await (await fetch("../assets/stock-konan-encounter/sound-526.wav")).arrayBuffer(),
   mono=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw);
  for(let ch=0;ch<2;ch++){
   const source=mono.getChannelData(0),dest=sounds[3].getChannelData(ch),g=(ch===0?13284:12989)/32768;
   for(let i=0;i<source.length;i++)if(Math.abs(dest[i]-source[i]*g)>1e-7)throw Error("original envelope mismatch");
  }
  const audio=new AudioContext();await audio.resume();const played=[];
  for(const buffer of sounds){const node=audio.createBufferSource();node.buffer=buffer;node.connect(audio.destination);node.start();played.push(buffer.length);}
  await audio.close();
  const out={idle,walking,air,opening,attack,reverse,reactions,hit,miss,box,mirrored,speaksSame,
   bodies:[928,946,959,1012].map(f=>encounter.bodyArea(f,180,190,1)),
   markers:[161,162,163,164,165,166,177].map(f=>[f,j1.attackArea(f,180,190,1)]),
   faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
   pcm:sounds.map(b=>[b.sampleRate,b.length,b.numberOfChannels]),played,
   absent:!j1.draw(ctx,178,160,190,1)&&!motion.draw(ctx,1082,160,190,1)&&!encounter.draw(ctx,1219,160,190,1)};
  draw(j1,165,1);motion.dispose();j1.dispose();encounter.dispose();
  if(m.isOriginalKonanMotion(motion)||motion.draw(ctx,1,160,190,1))throw Error("stale source");
  return out;
 });
 assert.equal(result.hit.hitVO.power,20);assert.equal(result.hit.hitVO.hitType,2);assert.equal(result.hit.sourceFrame,163);
 assert.equal(result.miss,null);assert(Math.abs(result.hit.rect.width-.125)<1e-7);
 assert(Math.abs(result.mirrored.x+result.box.x+result.box.width-360)<1e-6);
 assert.deepEqual(result.markers.filter(([,a])=>a).map(([f])=>f),[163,164,165]);
 assert(result.bodies[0]&&result.bodies[1]);assert.equal(result.bodies[2],null);assert.equal(result.bodies[3],null);
 assert.deepEqual(result.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert(result.walking.every(r=>r.calls.length===2));
 assert.notDeepEqual(result.walking[0].calls[1].cell,result.walking[1].calls[1].cell);
 assert.equal(result.attack.find(r=>r.f===165).calls.length,2);assert(result.reverse.calls[0].matrix[0]<0);
 assert.deepEqual(result.reactions.filter(r=>r.f>=1167&&r.f<=1172).map(r=>r.calls[1].alpha),[213,171,128,85,43,0].map(n=>n/256));
 assert(result.reactions.find(r=>r.f===1194).calls[0].matrix[0]<0);assert.deepEqual(result.reactions.slice(-2).map(r=>[r.f,r.pixels,r.calls.length]),[[1217,0,0],[1218,0,0]]);
 assert.deepEqual(result.pcm,[[22050,5088,1],[22050,17897,1],[22050,20553,1],[11025,8064,2],[22050,51260,1],[22050,13717,1]]);
 assert(result.speaksSame&&result.absent);
 const edge=await page.evaluate(async()=>{
  const M=await import("./original-stock-konan.mjs"),K=await import("./stock-konan-first-j.mjs");
  const first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first),pack=extra.fields.konanJ2;
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const go=(f,opts={})=>{
   let a=K.enterKonanFirstJ(seed,{attack:true},{alive:true,grounded:true});
   while(a.frame<f)a=K.stepKonanFirstJ(a,{animation:true});
   return K.stepKonanFirstJ(a,{chainPack:pack,input:{attack:true},...opts});
  };
  const shared=pack.sound(191)===first.sound(163),j2=go(169),grants=[168,169,174,175].map(f=>go(f).frame);
  const blocks=[{worldRan:false},{input:{attack:true,up:true}},{input:{attack:true,down:true}},{input:{attack:true,jump:true}},{chainPack:first}].map(o=>go(169,o).frame);
  const markers=[191,192,193,194,195].filter(f=>pack.attackArea(f,0,0,1));
  const distinct=K.readKonanFirstJHitVO(first,j2)===null&&K.readKonanSecondJHitVO(pack,j2).id==="k2"&&K.readKonanSecondJHitVO(pack,{...j2})===null;
  extra.dispose();const expired=!M.isOriginalKonanSecondJ(pack)&&go(169).frame===169&&!K.readKonanSecondJHitVO(pack,j2);
  first.dispose();return {shared,grants,blocks,markers,distinct,expired};
 });
 assert.deepEqual(edge,{shared:true,grants:[168,187,187,175],blocks:[169,169,169,169,169],markers:[192,193,194],distinct:true,expired:true});
 const damaged=await browser.newPage({serviceWorkers:"block"});await damaged.route("**/stock-konan-j2/actor.png*",r=>r.abort());
 await damaged.goto(new URL("core/original-stock-konan.mjs",url).href);
 assert(await damaged.evaluate(async()=>{
  const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first);
  const onlyFirst=M.isOriginalKonanFirstJ(first)&&first.sound(163)?.length===5088&&!extra.fields.konanJ2;
  extra.dispose();first.dispose();return onlyFirst;
 }));await damaged.close();console.log(JSON.stringify({j2Boundaries:edge,j2BadAtlasKeepsJ1:true}));
 const third=await page.evaluate(async()=>{
  const M=await import("./original-stock-konan.mjs"),K=await import("./stock-konan-first-j.mjs");
  const first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first),{konanJ2,konanJ3}=extra.fields;
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const go=(f,opts={})=>{
   let a=K.enterKonanFirstJ(seed,{attack:true},{alive:true,grounded:true});
   while(a.frame<169)a=K.stepKonanFirstJ(a,{animation:true});
   a=K.stepKonanFirstJ(a,{chainPack:konanJ2,input:{attack:true}});
   while(a.frame<f)a=K.stepKonanFirstJ(a,{animation:true});
   return K.stepKonanFirstJ(a,{chainPack:konanJ2,thirdPack:konanJ3,input:{attack:true},...opts});
  };
  const boundaries=[198,199,206,207].map(f=>go(f).frame);
  const blocks=[{worldRan:false},{input:{attack:true,up:true}},{input:{attack:true,down:true}},{input:{attack:true,jump:true}},{thirdPack:konanJ2}].map(o=>go(199,o).frame);
  const j3=go(199),markers=[232,233,234,235,236].filter(f=>konanJ3.attackArea(f,0,0,1));
  const distinct=K.readKonanSecondJHitVO(konanJ2,j3)===null&&K.readKonanThirdJHitVO(konanJ3,j3).id==="k3"&&K.readKonanThirdJHitVO(konanJ3,{...j3})===null;
  const four=konanJ3.row(233).paint.map(r=>[r[0],r[1],r[2],r[4],r[5]]);
  const pcm=[227,231].map(f=>{const b=konanJ3.sound(f);return [b.sampleRate,b.numberOfChannels,b.length];});
  extra.dispose();first.dispose();return {boundaries,blocks,markers,distinct,four,pcm};
 });
 assert.deepEqual(third.boundaries,[198,225,225,207]);assert.deepEqual(third.blocks,[199,199,199,199,199]);assert.deepEqual(third.markers,[233,234,235]);assert(third.distinct);
 assert.deepEqual(third.four,[[23,140,1,-21.25,-68.35],[24,142,1.447509765625,111.15,-22],[25,142,1.447509765625,88.2,-38.85],[26,142,1.447509765625,81.8,-8.5]]);
 assert.deepEqual(third.pcm,[[22050,1,7267],[22050,1,8261]]);console.log(JSON.stringify({j3:third}));
 for(const missing of ["stock-konan-j3/sound-89.wav","stock-konan-j3/actor.png","stock-type6-impact/manifest.json"]){
  const broken=await browser.newPage({serviceWorkers:"block"});await broken.route("**/"+missing+"*",r=>r.abort());
  await broken.goto(new URL("core/original-stock-konan.mjs",url).href);
  assert(await broken.evaluate(async()=>{
   const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first);
   const usable=M.isOriginalKonanFirstJ(first)&&M.isOriginalKonanSecondJ(extra.fields.konanJ2)&&!extra.fields.konanJ3;
   extra.dispose();first.dispose();return usable;
  }));await broken.close();
 }
 if(process.env.BVN_KONAN_SCREENSHOT)await page.locator("canvas").screenshot({path:process.env.BVN_KONAN_SCREENSHOT});
 for(const [path,group] of [["motion/actor.png","Motion"],["j1/sound-113.wav","FirstJ"],["encounter/sound-1.wav","Encounter"]]){
  const broken=await browser.newPage({serviceWorkers:"block"});await broken.route("**/stock-konan-"+path+"*",r=>r.abort());
  await broken.goto(new URL("core/original-stock-konan.mjs",url).href);
  assert.equal(await broken.evaluate(async g=>{const m=await import("./original-stock-konan.mjs");return await m["loadOriginalKonan"+g]()===null;},group),true);
  await broken.close();
 }
 console.log(JSON.stringify({faces:result.faces,hit:result.hit,miss:result.miss,bodies:result.bodies,walkLayers:result.walking.map(r=>r.calls.length),
   j165Layers:result.attack.find(r=>r.f===165).calls.length,victoryFade:result.reactions.filter(r=>r.f>=1167&&r.f<=1172).map(r=>r.calls[1].alpha),
   defeatedTerminal:result.reactions.slice(-2).map(r=>[r.f,r.pixels]),pcm:result.pcm,played:result.played,voiceSingle:result.speaksSame,missing3:true}));
}finally{await browser.close();}
