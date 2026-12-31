import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
// Ordinary Itachi F2 #566: exact outer scale and placement; hidden victory/dash/get-up rows stay blank.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from './original-stock-heavy-hit.mjs';
import {loadOriginalTentenType6,isOriginalTentenType6} from './original-tenten-type6.mjs';
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from './original-stock-ichigo-hurt-voice.mjs';
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalNarutoAirUFloor,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
const pins=Object.freeze({dash:"4a701f3331649d7ba57e8ba6abc897c6f81e9c73343213b903c624c40bbcb90a",motion:"c735c275fba9fd3bc08b47c1fc4af4b170d5aa86dad124e55c7d6ea4a0ea276e",
 j1:"72b62e7ac4d8905f4a31bbf7743f5876f7b4d635a51416e6fcc3e2b300779d48",
 "air-u":"843dcbba12d72a5d3272225ec853c42d453401b231ea3dc0d1abd2220bf60ad1",
 "air-j":"af32b5fe005922da27f32ae5d2b2e3c236f8b8bcb8f05f15a4e451713f007072",
 "down-u":"396a2b0a9b72c331cd35e54a18dd187a8ace6f96f6f412b17896d5e6b78ee983",
 "up-j":"4221c74cdd2c708c3f233485055f90f49340b6437e7fe9cc963a96de8c979038",
 "up-u-follow":"5855257ba15ed36f9924105713d4bf4bf42f56f9864c50974d5a57198ae9260e",
 "up-u":"f509039ac345b7c52f67465411671726326e9a791415f0bb4ed7b8e32c0ee873",
 "down-j":"d2c4303254b3b333035130de856626742b690641ce0ae2a230f93f249a96516f",
 "neutral-u":"866cc463cfbcba435b61a84e931894a72f0dec7ff36b19a1b422cdd8787fd1ac",
 chain:"baa49d7b0159afa530c3df9c291dab3705a0768a74d273db51126c6dc1ec0771",
 reactions:"41485e0f10a994031f925e512045bce99a24cc4dff889f88a291cf4338f9c37e"});
const own=new WeakMap();
export const loadOriginalItachiDash=o=>load("dash",o);
export const loadOriginalItachiMotion=o=>load("motion",o),loadOriginalItachiFirstJ=o=>load("j1",o),loadOriginalItachiReactions=o=>load("reactions",o);
export const loadOriginalItachiDownU=o=>load("down-u",o),isOriginalItachiDownU=p=>own.get(p)==="down-u";
export const loadOriginalItachiAirU=o=>load("air-u",o),isOriginalItachiAirU=p=>own.get(p)==="air-u";
export const loadOriginalItachiAirJ=o=>load("air-j",o),isOriginalItachiAirJ=p=>own.get(p)==="air-j";
export const loadOriginalItachiDownJ=o=>load("down-j",o),isOriginalItachiDownJ=p=>own.get(p)==="down-j";
export const loadOriginalItachiUpJ=o=>load("up-j",o),isOriginalItachiUpJ=p=>own.get(p)==="up-j";
export const loadOriginalItachiUpUFollow=o=>load("up-u-follow",o),isOriginalItachiUpUFollow=p=>own.get(p)==="up-u-follow";
export const loadOriginalItachiUpU=o=>load("up-u",o),isOriginalItachiUpU=p=>own.get(p)==="up-u";
export const loadOriginalItachiNeutralU=o=>load("neutral-u",o),isOriginalItachiNeutralU=p=>own.get(p)==="neutral-u";
export const loadOriginalItachiChain=o=>load("chain",o),isOriginalItachiChain=p=>own.get(p)==="chain";
export const isOriginalItachiMotion=p=>own.get(p)==="motion",isOriginalItachiDash=p=>own.get(p)==="dash",isOriginalItachiFirstJ=p=>own.get(p)==="j1",isOriginalItachiReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-itachi-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map(),cloneAudio=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Itachi source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="itachi-"+group+"/v1"||m.actor!==566||m.source!=="c172af9baefd97a3b98f8f84c0a786618cec0a369f6de79e89053f8a5264d49f"||m.outer.join()!=="65628,0,0,65628,8,-465")throw Error("Itachi identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Itachi image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(1,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Itachi PCM dimensions");
   if(info.envelope44){
    const [a,z]=info.envelope44;if(a.join()!=="0,0,0"||z.join()!=="16632,32768,32768"||info.hz!==11025)throw Error("Itachi envelope");
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2}),raw=pcm.getChannelData(0);
    for(let c=0;c<2;c++){const out=stereo.getChannelData(c);for(let i=0;i<out.length;i++)out[i]=raw[i]*Math.min(1,i*44100/info.hz/z[0]);}
    map.set(f,stereo);
   }else if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else map.set(f,pcm);
  }
  for(const [id,info] of Object.entries(m.clone?.audio??{})){
   const raw=await bytes(info.path,"audio/wav",info.bytes,info.sha256),pcm=await new OfflineAudioContext(1,1,info.hz).decodeAudioData(raw.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Itachi clone PCM dimensions");
   cloneAudio.set(+id,pcm);
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function box(idx,f,x,y,face){
   const mark=row(f)?.[idx];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  // Bullet.setHitVO reads main in owner space before detaching the child.
  // Only its local origin is mirrored. The outer MC offset is added afterwards.
  function fireMarker(f,fireAt){
   const mark=m.fire.frames[f]?.[1];
   if(!image.size||!Number.isInteger(f)||!mark)return null;
   if(group==="air-j"&&fireAt!==84&&fireAt!==87)return null;
   const mount=m.fire.mounts[group==="air-j"?fireAt:group==="up-u"?303:382],[x,y]=point(mount,0,0);
   // #178 has no named main; Bullet caches the whole original F1 bounds.
   const bounds=group==="up-u"?m.fire.bounds:[0,0,1319/20,810/20];
   const [l,t]=point(mount,...point(mark,bounds[0],bounds[1])),[r,b]=point(mount,...point(mark,bounds[2],bounds[3]));
   const sx=m.outer[0]/65536,sy=m.outer[3]/65536;
   return Object.freeze({localX:x,localY:y,outerX:m.outer[4]/20,outerY:m.outer[5]/20,
    rect:Object.freeze({x:l*sx-x,y:t*sy-y,width:(r-l)*sx,height:(b-t)*sy})});
  }
  function drawFire(ctx,f,x,y,face){
   const frame=m.fire.frames[f],im=image.get("actor");
   if(!im||!valid(x,y,face)||!Number.isInteger(f)||!frame)return false;
   if(!frame[0])return true;
   const [leaf,mat]=frame[0],[sx,sy,w,h,ox,oy]=m.cells[leaf];
   ctx.save();
   try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,mat);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}
   finally{ctx.restore();}
   return true;
  }
  function cloneMount(f,x,y,face){
   const mat=m.clone.mounts[f];if(!image.size||!mat||!valid(x,y,face))return null;
   return Object.freeze({x:x+face*mat[4]/20+m.outer[4]/20,y:y+mat[5]/20+m.outer[5]/20});
  }
  function cloneArea(f,x,y,face,name){
   const mark=m.clone.frames[f]?.[1]?.[name];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(mark,...p));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  function drawClone(ctx,f,x,y,face){
   const row=m.clone.frames[f],im=image.get("actor");if(!im||!row||!valid(x,y,face)||!Number.isInteger(f))return false;
   ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);
    for(const [sym,mat,rgb,phase] of row[0]){
     const [leaf,nested]=sym===(m.clone.nestedSymbol??150)?m.clone.nested[phase]:[sym,null],[sx,sy,w,h,ox,oy]=m.cells[leaf];
     ctx.save();try{transform(ctx,mat);if(nested)transform(ctx,nested);if(rgb!==256)ctx.filter=`brightness(${rgb/256})`;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
    }
   }finally{ctx.restore();}return true;
  }
  const pack=Object.freeze({
   ...(m.clone?{cloneMount,cloneArea,drawClone}:{}),
   ...(m.clone?.audio?{cloneCueIds:f=>own.has(pack)?Object.freeze([...(m.clone.cues[f]??[])]):Object.freeze([]),cloneSound:id=>cloneAudio.get(id)??null}:{}),
   ...(m.fire?{fireMarker,drawFire}:{}),
   ...(m.audio[331]?.outPoint44?{segment(f){
    const info=m.audio[f];if(!audio.has(f)||!info.outPoint44)return null;
    return Object.freeze({offset:info.inPoint44/44100,duration:(info.outPoint44-info.inPoint44)/44100});
   }}:{}),
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(key==="hurt"?"hurt1":key==="hurtFly"||key==="fly"?"hurt2":key)??null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha,rgb=256,mask] of layers){
      const chain=m.children[sym],[leaf,nested,second]=chain[childTick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{
       if(mask){
        const [l,r,t,b]=m.mask260,path=new Path2D(),parent=ctx.getTransform();
        transform(ctx,mask);path.rect(l/20,t/20,(r-l)/20,(b-t)/20);ctx.clip(path);ctx.setTransform(parent);
       }
       transform(ctx,mat);const base=second?ctx.getTransform():null;
       ctx.globalAlpha*=alpha/256;if(rgb!==256)ctx.filter=`brightness(${rgb/256})`;
       transform(ctx,nested);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
       if(second){ctx.setTransform(base);transform(ctx,second);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();cloneAudio.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}

async function loadTrainingExtras(signal){
 const [itachiChain,itachiHeavy,itachiType6,itachiVoice,itachiU,itachiLaunch,itachiDownJ,itachiFire,itachiDownU,itachiUpU,itachiFollow,itachiHeavyFloor,itachiUpJ,itachiAirJ,itachiAirU,itachiAirDashClip]=await Promise.all([loadOriginalItachiChain({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalTentenType6({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalItachiNeutralU({signal}),loadOriginalLaunchImpactMedia({signal}),loadOriginalItachiDownJ({signal}),loadOriginalStockFireImpact({signal}),loadOriginalItachiDownU({signal}),loadOriginalItachiUpU({signal}),loadOriginalItachiUpUFollow({signal}),loadOriginalNarutoAirUFloor({signal}),loadOriginalItachiUpJ({signal}),loadOriginalItachiAirJ({signal}),loadOriginalItachiAirU({signal}),loadOriginalAirDashClip({signal})]);
 const ready=isOriginalAirDashClip(itachiAirDashClip)&&isOriginalItachiAirU(itachiAirU)&&isOriginalItachiAirJ(itachiAirJ)&&isOriginalItachiUpJ(itachiUpJ)&&isOriginalItachiUpUFollow(itachiFollow)&&isOriginalNarutoAirUFloor(itachiHeavyFloor)&&isOriginalItachiUpU(itachiUpU)&&isOriginalItachiDownU(itachiDownU)&&isOriginalItachiDownJ(itachiDownJ)&&isOriginalStockFireImpact(itachiFire)&&isOriginalItachiNeutralU(itachiU)&&isOriginalLaunchImpactMedia(itachiLaunch)&&isOriginalItachiChain(itachiChain)&&isOriginalStockHeavyContact(itachiHeavy)&&isOriginalTentenType6(itachiType6)&&isOriginalIchigoHurtVoice(itachiVoice);
 return {ready,fields:ready?{itachiChain,itachiHeavy,itachiType6,itachiVoice,itachiU,itachiLaunch,itachiDownJ,itachiFire,itachiDownU,itachiUpU,itachiFollow,itachiHeavyFloor,itachiUpJ,itachiAirJ,itachiAirU,itachiAirDashClip}:{},dispose(){for(const pack of [itachiChain,itachiHeavy,itachiType6,itachiVoice,itachiU,itachiLaunch,itachiDownJ,itachiFire,itachiDownU,itachiUpU,itachiFollow,itachiHeavyFloor,itachiUpJ,itachiAirJ,itachiAirU,itachiAirDashClip])pack?.dispose();}};
}
export const itachiStageTwo=Object.freeze([1060,1100,8,loadOriginalItachiMotion,loadOriginalItachiFirstJ,isOriginalItachiMotion,isOriginalItachiFirstJ,loadOriginalItachiReactions,isOriginalItachiReactions,loadTrainingExtras]);
