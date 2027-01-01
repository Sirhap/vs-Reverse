// Source component only: use existing signed factories for the original
// corridor stage's three possible opponents. No battle, result or R4 ownership.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),external=[];
 await page.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await page.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const [{loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter},{isOriginalArcadeCandidateDash},K,I,T,KJ,IJ,TJ,M,Y,B,C,S,N]=await Promise.all([
   import("./original-arcade-second-stage.mjs"),import("./original-arcade-candidate-dash.mjs"),
   import("./original-stock-kenpachi.mjs"),import("./original-stock-ikkaku.mjs"),import("./original-stock-toushirou.mjs"),
   import("./stock-kenpachi-first-j.mjs"),import("./stock-ikkaku-first-j.mjs"),import("./stock-toushirou-first-j.mjs"),
   import("./original-mode40-zoulang-resources.mjs"),import("./original-training-yachiru-assist-resources.mjs"),
   import("./original-stock-fight-bgm.mjs"),import("./original-loading-catalog.mjs"),import("./stock-initial-loading-state.mjs"),
   import("./original-mode21-kon-resources.mjs")
  ]);
  const ok=(v,s)=>{if(!v)throw Error(s);};
  const equals=(a,b,s)=>ok(JSON.stringify(a)===JSON.stringify(b),s+" "+JSON.stringify(a));
  const ctx=new OffscreenCanvas(400,350).getContext("2d");
  const ink=draw=>{ctx.clearRect(0,0,400,350);ok(draw()!==false,"source draw refused");return ctx.getImageData(0,0,400,350).data.some((n,i)=>i%4===3&&n>0);};
  function pcm(buffer){
   ok(buffer,"missing signed PCM");
   return [buffer.length,buffer.sampleRate,buffer.numberOfChannels,Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i).some(x=>Math.abs(x)>.001)).every(Boolean)];
  }
  const catalog=await C.loadOriginalLoadingCatalog();ok(catalog,"signed loading catalog");
  const map=await M.loadOriginalMode40ZoulangPack({id:"zoulang"});
  ok(M.isVerifiedOriginalMode40ZoulangPack(map)&&!M.isVerifiedOriginalMode40ZoulangPack({...map}),"original map identity");
  const g=map.stage;equals([g.id,g.stageWidth,g.playerBottom,g.p1pos.x,g.p1pos.y,g.p2pos.x,g.p2pos.y,g.floors.length],["zoulang",1307,554,494.1,553.85,757.1,553.85,0],"corridor geometry");
  for(const image of Object.values(map.images))ok(ink(()=>ctx.drawImage(image,0,0,Math.min(image.width,300),Math.min(image.height,260))),"signed map layer ink");
  const kon=await N.loadOriginalMode21KonPacks({id:"kon",seat:1}),y=await Y.loadTrainingYachiruAssistResources({id:"yachiru",seat:1});
  ok(kon?.actor&&Y.isTrainingYachiruAssistResources(y)&&!Y.isTrainingYachiruAssistResources({...y})&&kon!==y&&kon.actor!==y.actor,"fresh independent original assist packs");
  ok(await Y.loadTrainingYachiruAssistResources({id:"yachiru",seat:2})===null,"canonical asset factory seats are not combat admission");
  ok(y.actor.check(37)?.width>0&&y.actor.check(51)?.width>0&&!y.actor.check(52),"original Yachiru check marker");
  ok(y.actor.hit(67)?.width>0&&y.actor.hit(69)?.width>0&&!y.actor.hit(66)&&!y.actor.hit(70),"original Yachiru strike window");
  ok(ink(()=>y.actor.drawActor(ctx,67,200,240,1))&&ink(()=>y.actor.drawActor(ctx,69,200,240,-1)),"source Yachiru both directions");
  equals(pcm(y.actor.sound(65)),[4130,11025,1,true],"original Yachiru PCM");
  const source={
   kenpachi:{actor:503,start:1145,idle:1190,poses:[1060,1073,1080,1089,1096,1202,1220],jump:43,hit:[137,138],jcue:138,icue:[1151],wcue:[1206],hp:40,hitx:3,hurt:200,api:K,attack:KJ,name:"Kenpachi"},
   ikkaku:{actor:437,start:944,idle:990,poses:[859,872,879,888,895,1009,1031],jump:50,hit:[155,156],jcue:155,icue:[954,965],wcue:[1011],hp:50,hitx:2,hurt:300,api:I,attack:IJ,name:"Ikkaku"},
   toushirou:{actor:612,start:957,idle:1019,poses:[873,886,891,901,910,1037,1061],jump:53,hit:[151,152],jcue:152,icue:[968],wcue:[1042,1044],hp:30,hitx:2,hurt:300,api:T,attack:TJ,name:"Toushirou"}
  };
  const expects={
   kenpachi:[[8064,44100,1,true],[11846,11025,1,true],[21888,11025,1,true]],
   ikkaku:[[2778,44100,1,true],[7270,22050,1,true],[10259,22050,1,true],[31552,22050,1,true]],
   toushirou:[[8064,44100,1,true],[3699,11025,1,true],[66816,22050,2,true],[3699,11025,1,true]]
  };
  const rows=[];
  for(const [id,s] of Object.entries(source)){
   const entry=await loadOriginalArcadeSecondFighter({id,seat:2});
   ok(isOriginalArcadeSecondFighter(entry,id)&&isOriginalArcadeCandidateDash(entry.dash,id)&&!isOriginalArcadeSecondFighter({...entry},id),"signed reusable fighter "+id);
   ok(s.api["isOriginal"+s.name+"Motion"](entry.movement)&&s.api["isOriginal"+s.name+"FirstJ"](entry.firstJ)&&s.api["isOriginal"+s.name+"Reactions"](entry.reactions),"independent signed native role packs "+id);
   equals([entry.start,entry.idle],[s.start,s.idle],"source intro profile "+id);
   const frames=[];
   for(const f of [1,10,s.jump,s.start,s.idle-1]){ok(ink(()=>entry.movement.draw(ctx,f,200,240,1)),id+" motion "+f);frames.push(f);}
   for(const f of s.hit){ok(ink(()=>entry.firstJ.draw(ctx,f,200,240,1)),id+" J "+f);ok(entry.firstJ.attackArea(f,200,240,1)?.width>0,id+" source attack marker");frames.push(f);}
   ok(!entry.firstJ.attackArea(s.hit[0]-1,200,240,1)&&!entry.firstJ.attackArea(s.hit[1]+1,200,240,1),id+" original closed hit window");
   for(const f of s.poses){ok(ink(()=>entry.reactions.draw(ctx,f,200,240,-1)),id+" reaction "+f);frames.push(f);}
   ok(entry.movement.bodyArea(1,200,240,1)?.width>0,id+" source idle body");
   const pose=s.attack["enter"+s.name+"FirstJ"]({id,actorSymbol:s.actor,pose:"idle",frame:1,vecX:0,vecY:0,x:200,y:240,facing:1},{attack:true},{alive:true,grounded:true});
   const reader=s.attack["read"+s.name+"FirstJHitVO"],vo=reader(entry.firstJ,pose);
   equals([vo.id,vo.power,vo.hitType,vo.hitx,vo.hity,vo.hurtTime,vo.hurtType,vo.isBreakDef],["k1",s.hp,1,s.hitx,0,s.hurt,0,false],"source K1 "+id);
   ok(reader(entry.firstJ,{...pose})===null,id+" copied actor no grant");
   const sound=[pcm(entry.firstJ.sound(s.jcue)),...s.icue.map(f=>pcm(entry.movement.sound(f))),...s.wcue.map(f=>pcm(entry.reactions.sound(f)))];equals(sound,expects[id],id+" actual PCM");
   const plan=S.createStockInitialLoading({fighters:["naruto",id],assists:["kon","yachiru"],mapId:"zoulang",fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{mode:20});
   const tracks=[];for(const spec of [...plan.bgmTracks,{id:"map",url:plan.mapBgm,rate:1}]){
    const p=await B.loadOriginalFightBgmTrack({...spec,mapPack:map});ok(B.isVerifiedOriginalFightBgmTrack(p),"original catalog BGM "+spec.id);
    tracks.push([p.id,p.url,p.rate,p.frames,p.sampleRate]);p.dispose();
   }
   equals(tracks,[["naruto","assets/bgm/minren.mp3",1,770688,16000],[id,"assets/bgm/bleach.mp3",id==="kenpachi"?.8:.7,658368,22050],["map","assets/bgm/village.mp3",1,661248,22050]],id+" original track plan");
   entry.dispose();ok(!isOriginalArcadeSecondFighter(entry,id),id+" disposed fighter");
   rows.push({id,actor:s.actor,frames,sourceHit:vo,sound,tracks});
  }
  kon.actor.dispose?.();ok(Y.isTrainingYachiruAssistResources(y),"disposing independent Kon actor cannot invalidate Yachiru");
  for(const p of Object.values(kon))p?.dispose?.();
  y.dispose();map.dispose();ok(!Y.isTrainingYachiruAssistResources(y)&&!M.isVerifiedOriginalMode40ZoulangPack(map),"closed resources cannot stay signed");
  return {rows,map:{id:g.id,width:g.stageWidth,ground:g.playerBottom,spawn:[g.p1pos,g.p2pos],floors:g.floors.length},yachiru:{check:[37,51],strike:[67,69],sourcePcm:[4130,11025,1]}};
 });
 assert.equal(result.rows.length,3);console.log(JSON.stringify(result));
 for(const [path,kind,id] of [["stock-kenpachi-reactions/actor.png","fighter","kenpachi"],["stock-ikkaku-j1/sound-48.wav","fighter","ikkaku"],["stock-toushirou-motion/sound-538.wav","fighter","toushirou"],["stock-yachiru-assist/sound-26.wav","assist","yachiru"],["zoulang/bg.png","map","zoulang"]]){
  const cold=await browser.newPage({serviceWorkers:"block"});let requests=0;
  await cold.route("**/assets/"+path,r=>{requests++;return r.abort();});
  await cold.goto(new URL("core/original-arcade-second-stage.mjs",url).href);
  const rejected=await cold.evaluate(async({kind,id})=>{
   if(kind==="fighter")return (await (await import("./original-arcade-second-stage.mjs")).loadOriginalArcadeSecondFighter({id,seat:2}))===null;
   if(kind==="assist")return (await (await import("./original-training-yachiru-assist-resources.mjs")).loadTrainingYachiruAssistResources({id,seat:1}))===null;
   return (await (await import("./original-mode40-zoulang-resources.mjs")).loadOriginalMode40ZoulangPack({id}))===null;
  },{kind,id});
  assert(rejected&&requests>0,path);await cold.close();console.log(JSON.stringify({cold:path,rejected,requests}));
 }
 assert.deepEqual(external,[]);
}finally{await browser.close();}
