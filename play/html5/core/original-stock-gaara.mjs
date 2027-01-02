// User-uploaded original ordinary Gaara, fighter.xml startFrame 1, outer F2/#500.
// Sand is an authored separate depth-25/27 ColorTransform, not a recolor of the fighter.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadGaaraAirUImpact,isOriginalGaaraAirUImpact} from "./stock-gaara-air-u-media.mjs";
import {isOriginalAirDashClip,loadOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
const pins=Object.freeze({motion:"a5f12a1b77ed428827f1e1b1a07af2a251c639e30eaf41b42075bdec02344595",
 j1:"72fc56d42f07bdbaf1e96d1ca055313b17037fd090f72932bb1e8b9ff0666857",
 reactions:"a6cb31797f095684fea2bdb0d68b64f9888d47fd0369cf627ba458e6692cccaa",air:"51a300c4ac6a66f68db870e2356429dd30779e59393fa61a3f350959d619248d"});
const owned=new WeakMap(),source="135efe01dae37992def9ced356a3c5154cfeb7c01d638e13a0adffd0e20133c1";
export const isOriginalGaaraMotion=p=>owned.get(p)==="motion";
export const isOriginalGaaraFirstJ=p=>owned.get(p)==="j1";
export const isOriginalGaaraReactions=p=>owned.get(p)==="reactions";
export const isOriginalGaaraAir=p=>owned.get(p)==="air";
export const loadOriginalGaaraMotion=opts=>load("motion",opts);
export const loadOriginalGaaraFirstJ=opts=>load("j1",opts);
export const loadOriginalGaaraReactions=opts=>load("reactions",opts);
export const loadOriginalGaaraAir=opts=>load("air",opts);
export async function loadGaaraTrainingExtras(signal){
 const [gaaraAirDashClip,gaaraAir,gaaraAirUImpact]=await Promise.all([loadOriginalAirDashClip({signal}),loadOriginalGaaraAir({signal}),loadGaaraAirUImpact({signal})]),
  ready=isOriginalAirDashClip(gaaraAirDashClip)&&isOriginalGaaraAir(gaaraAir)&&isOriginalGaaraAirUImpact(gaaraAirUImpact);
 return {ready,fields:ready?{gaaraAirDashClip,gaaraAir,gaaraAirUImpact}:{},dispose(){gaaraAirDashClip?.dispose();gaaraAir?.dispose();gaaraAirUImpact?.dispose();}};
}
const freezeTree=x=>{if(x&&typeof x==="object"){for(const v of Object.values(x))freezeTree(v);Object.freeze(x);}return x;};

function reactionPose(action,age){
 if(!Number.isSafeInteger(age)||age<0)return null;
 const p=(frame,child=0)=>({frame,child}),idle=t=>p(1,(t+2)%18+1);
 switch(action){
 case "guard":return p(981+Math.min(age,3));
 case "guard-recovery":return p(988);
 case "hit":return p(1005+Math.min(age,7));
 case "fly":return p(1018);
 case "fall":return age<9?p(1025+age):null;
 case "bounce":return p(1034);
 case "down":return p(1041);
 case "rise":return age<6?p(1049+age):idle(age-6);
 case "getup":return age<11?p(1064+age):idle(age-11);
 case "win":return p(Math.min(1214,1192+age),(age+1)%6+1);
 case "lose":return p(Math.min(1242,1222+age));
 default:return null;
 }
}
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-gaara-"+group+"/",import.meta.url),images=new Map(),sounds=new Map(),startSounds=new Map();
 async function bytes(path,type,max,hash){
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==hash)throw Error("Original Gaara asset pin");
  return raw;
 }
 try{
  const m=freezeTree(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",100000,pins[group]))));
  if(m.schema!=="gaara-"+group+"/v1"||m.actor!==500||m.source!==source||m.outer.join()!=="65536,0,0,65582,-10,-455")throw Error("Original Gaara identity");
  for(const [key,c] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(c.path,"image/png",65536,c.sha256)],{type:"image/png"}));
   images.set(key,im);if(im.width!==c.width||im.height!==c.height)throw Error("Original Gaara image size");
  }
  for(const c of Object.values(m.audio)){
   const raw=await bytes(c.path,"audio/wav",44+c.count*2,c.sha256),buffer=await new OfflineAudioContext(1,1,c.hz).decodeAudioData(raw.buffer);
   if(buffer.sampleRate!==c.hz||buffer.numberOfChannels!==1||buffer.length!==c.count)throw Error("Gaara original sound dimensions");
   sounds.set(c.id,buffer);
  }
  for(const [frame,e] of Object.entries(m.envelopes??{})){
   const original=sounds.get(m.cues[frame][0]),length=e.outPoint44===null?original.length:e.outPoint44*original.sampleRate/44100;
   const buffer=new AudioBuffer({length,numberOfChannels:2,sampleRate:original.sampleRate}),raw=original.getChannelData(0);
   for(const [c,level] of e.level.entries()){
    const dst=buffer.getChannelData(c);for(let i=0;i<length;i++)dst[i]=raw[i]*level/32768;
   }
   startSounds.set(+frame,buffer);
  }
  // The ordinary #500 air timeline has one mono outPoint and one stereo
  // StartSound envelope; the already signed full #58 WAV remains reusable.
  if(group==="air")for(const [frame,c] of Object.entries(m.startSounds)){
   const original=sounds.get(c.id);if(!original||m.cues[frame]?.[0]!==c.id)throw Error("Gaara original air cue");
   if(c.outPoint44===undefined&&!c.level)continue;
   const length=c.outPoint44===undefined?original.length:c.outPoint44*original.sampleRate/44100,
    channels=c.level?2:1;
   if(!Number.isInteger(length)||length<=0||length>original.length||c.level&&c.envelopePos44!==0)throw Error("Gaara original air sound control");
   const buffer=new AudioBuffer({length,numberOfChannels:channels,sampleRate:original.sampleRate}),raw=original.getChannelData(0);
   if(c.level)for(const [i,level] of c.level.entries()){const dst=buffer.getChannelData(i);for(let j=0;j<length;j++)dst[j]=raw[j]*level/32768;}
   else buffer.copyToChannel(raw.subarray(0,length),0);
   startSounds.set(+frame,buffer);
  }
  if(signal?.aborted)throw Error("cancelled Gaara load");
  const [a,,,d,tx,ty]=m.outer,ax=a/65536,ay=d/65536;
  const get=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  const valid=(x,y,facing)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(facing);
  const transform=(ctx,m)=>ctx.transform(m[0]/65536,m[1]/65536,m[2]/65536,m[3]/65536,m[4]/20,m[5]/20);
  const box=(key,f,x,y,facing)=>{
   const mark=get(f)?.[key];if(!images.size||!mark||!valid(x,y,facing))return null;
   const left=tx/20+ax*mark[4]/20,top=ty/20+ay*mark[5]/20,w=ax*mark[0]/65536*1319/20,h=ay*mark[3]/65536*810/20;
   return {x:x+(facing===1?left:-left-w),y:y+top,width:w,height:h};
  };
  const pack=Object.freeze({
   row:f=>owned.has(pack)?get(f):null,
   face:role=>owned.has(pack)&&Object.hasOwn(m.faces,role)?images.get(role)??null:null,
   sounds(frame){
    if(!owned.has(pack)||!Number.isInteger(frame))return [];
    return startSounds.has(frame)?[startSounds.get(frame)]:(m.cues[frame]??[]).map(id=>sounds.get(id));
   },
   sound(idOrFrame){return owned.has(pack)?startSounds.get(idOrFrame)??sounds.get(idOrFrame)??sounds.get(m.cues[idOrFrame]?.[0])??null:null;},
   ...(group==="motion"?{introPose(age){
    if(!owned.has(pack)||!Number.isSafeInteger(age)||age<0)return null;
    if(age>=89)return {frame:1,child:(age-89+2)%18+1};
    return age<30?{frame:1084+age,child:(age+1)%6+1}:{frame:1084+age,child:(age-30+1)%18+1};
   }}:{}),
   ...(group==="reactions"?{
    pose:(action,age)=>owned.has(pack)?reactionPose(action,age):null,
    voice(role,{busy=false,rate=1,random=Math.random}={}){
     if(!owned.has(pack)||!Object.hasOwn(m.voices,role)||busy||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
     const chance=random(),ids=m.voices[role];if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
     // FighterVoiceCtrler only draws an index for multiple registered classes.
     // Gaara's three roles each register the exact same single #1.
     return ids.length===1?sounds.get(ids[0])??null:null;
    },
   }:{}),
   bodyArea:(f,x,y,face)=>box("body",f,x,y,face),
   attackArea:(f,x,y,face)=>box("attack",f,x,y,face),
   ...(group==="air"?{attackId:f=>owned.has(pack)?m.attackIds[f]??null:null}:{}),
   draw(ctx,f,x,y,face,child=0){
    const row=get(f),im=images.get("actor");
    if(!row||!im||!valid(x,y,face)||!Number.isSafeInteger(child)||
      row.layers.some(l=>l.cells.length>1&&(child<1||child>l.cells.length))||
      (row.layers.every(l=>l.cells.length===1)&&child!==0))return false;
    ctx.save();
    try{
     ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const l of row.layers){
      const [key,nested]=l.cells[l.cells.length===1?0:child-1],[sx,sy,w,h,ox,oy]=m.cells[key];
      ctx.save();try{transform(ctx,l.matrix);transform(ctx,nested);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(owned.delete(pack)){for(const im of images.values())im.close();images.clear();sounds.clear();startSounds.clear();}}
  });
  owned.set(pack,group);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
