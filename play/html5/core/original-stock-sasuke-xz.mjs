// Original sasuke_xz #602; separate layered source, not base Sasuke #548 or old form.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),owned=new WeakMap(),pins=Object.freeze({
 "air-bisha":"f98499581d0b647d30729ab3b0aada5de87fd90d16131b81882b4da9b4f3f1db",
 "air-u":"261455b2352d81ab50f10c38f333d213cfe34e684b3efee10965f5acfb00a1cd",
 "air-j":"21fea191001d08fc0315f6138aca2418ac96070155d78fc102d1a392fb9d5392",
 motion:"8f31aef3ecfc632f558fd8dbb831ce0ae4d481b47a0e960d397e0964ca79ff7b",
 j1:"ff3c39d839ad6e164257fa93a13ff8f402739778e393406408475a0e5d5cba59",
 chain:"72a5eb6e8c4f3033b30bed5b6ea207139eb4c323cfe899f710abdd93d609a016",
 j5:"fa70b3365ac0e0aeac5404f00071f2fb12b4acfbb6895e30e876ea2a9ebab085",
 j4:"2c74154893f509d84327ac4bbbd165e71bc3a944f5bbf1125f884a20be220dce",
 encounter:"2cc4fb6ee4d7a58b76d2ff39bdf93f7237b23e018f6b7b5669f94d195753394b"});
const deepFreeze=v=>{if(v&&typeof v==="object"){for(const child of Object.values(v))deepFreeze(child);Object.freeze(v);}return v;};
async function load(group,{signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 const dir="stock-sasuke-xz-"+group+"/",images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 async function bytes(path,mime,hash,max=300000){const b=await readWinnerAssetBytes(new URL(dir+path,root),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Susanoo digest");return b;}
 try{
  const m=deepFreeze(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",pins[group],64000))));
  if(m.schema!=="sasuke_xz-"+group+"/v1"||m.actor!==602||m.source!=="3ef0a63e67b47b1ed8bfe469c06ecd6959fab589795fc7a99a7d53d502cebb94")throw Error("wrong Susanoo form");
  if(group==="j5"&&(m.birth?.join()!=="320,166,327,-672"||m.removeAt!==18||Object.keys(m.rows).length!==24||Object.keys(m.detached).length!==19))throw Error("wrong J5 authoring");
  if(group==="air-bisha"&&(Object.keys(m.rows).length!==56||m.rows[1065]?.label!=="空中必杀"||m.rows[1087]?.body==null||m.rows[1089]?.hit==null||m.rows[1097]?.hit!=null||m.rows[1086]?.body!=null||Object.keys(m.faces).length!==0))throw Error("wrong air bisha source");
  if(group==="air-u"&&(Object.keys(m.rows).length!==51||m.rows[98]?.label!=="跳招"||m.rows[112]?.label!=="跳招loop"||m.rows[139]?.label!=="跳招2"||m.children[101]?.length!==17||m.children[101][16]!==null))throw Error("wrong air U source");
  if(group==="air-j"&&(Object.keys(m.rows).length!==16||m.audio[75]?.in44!==2800))throw Error("wrong source air J authoring");
  if(group==="j4"&&(m.sharedSounds?.[277]!==73||Object.keys(m.rows).length!==27))throw Error("wrong J4 authoring");
  if(group==="chain"&&(m.sharedSounds?.[207]!==105||Object.keys(m.rows).length!==43))throw Error("wrong source chain authoring");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const i=await createImageBitmap(new Blob([await bytes(p.path,"image/png",p.sha256)],{type:"image/png"}));images.set(key,i);
   if(i.width!==p.width||i.height!==p.height)throw Error("source dimensions");
  }
  if(group==="air-u"||group==="air-bisha"){
   // Source #101 has zero RGB multipliers and unchanged alpha. Keep its raw
   // signed leaves, derive the tint from them (never another effect sprite).
   const image=images.get("actor"),canvas=new OffscreenCanvas(image.width,image.height),ctx=canvas.getContext("2d");
   ctx.drawImage(image,0,0);ctx.globalCompositeOperation="source-in";ctx.fillStyle="#000";ctx.fillRect(0,0,image.width,image.height);
   images.set("black",await createImageBitmap(canvas));
  }
  for(const [f,p] of Object.entries(m.audio)){
   const data=await bytes(p.path,"audio/wav",p.sha256,44+p.count*2),b=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(data.buffer);
   if(b.numberOfChannels!==1||b.sampleRate!==p.hz||b.length!==p.count)throw Error("source sound");
   const key=f==="voice"?f:Number(f);
   if(p.in44!==undefined){
    const skip=p.in44*p.hz/44100;if(!Number.isInteger(skip)||skip<=0||skip>=p.count||p.envelope)throw Error("source start-sound in point");
    const trimmed=new AudioBuffer({numberOfChannels:1,sampleRate:p.hz,length:p.count-skip});trimmed.copyToChannel(b.getChannelData(0).subarray(skip),0);sounds.set(key,trimmed);
   }else if(p.envelope){
    const stereo=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.out44===undefined?p.count:p.out44*p.hz/44100}),input=b.getChannelData(0);
    for(const [i,level] of p.envelope.entries()){const dest=stereo.getChannelData(i);for(let n=0;n<dest.length;n++)dest[n]=input[n]*level/32768;}
    sounds.set(key,stereo);
   }else sounds.set(key,b);
  }
  signal?.throwIfAborted();
  const [oa,,,od,ox,oy]=m.outer,valid=(x,y,facing)=>[x,y].every(Number.isFinite)&&[1,-1].includes(facing);
  const row=f=>owned.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  const box=(field,f,x,y,facing)=>{
   const b=row(f)?.[field];if(!b||!valid(x,y,facing))return null;
   // Flash getBounds() encloses all four transformed #5 corners, including
   // the almost-quarter-turn tzatm source matrices. Do not swap axes or use
   // the visual sprite dimensions as its hit region.
   const [a,skewY,skewX,d,dx,dy]=b;
   const xs=[0,a*1319,skewX*810,a*1319+skewX*810],ys=[0,skewY*1319,d*810,skewY*1319+d*810];
   const left=(ox+oa*(dx+Math.min(...xs)/65536)/65536)/20,top=(oy+od*(dy+Math.min(...ys)/65536)/65536)/20;
   const width=oa*(Math.max(...xs)-Math.min(...xs))/(65536**2*20),height=od*(Math.max(...ys)-Math.min(...ys))/(65536**2*20);
   return {x:x+(facing===1?left:-left-width),y:y+top,width,height};
  };
  const pack=Object.freeze({row,face:r=>owned.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,
   sound:f=>owned.has(pack)?sounds.get(f)??null:null,
   voice:role=>owned.has(pack)&&["hurt","hurtFly","die"].includes(role)?sounds.get("voice")??null:null,
   bodyArea:(f,x,y,d)=>box("body",f,x,y,d),attackArea:(f,x,y,d)=>box("hit",f,x,y,d),
   detachedAttackArea(f,x,y,d){
    const mtx=owned.has(pack)&&m.detached?.[f]?.hit;if(!mtx||!valid(x,y,d))return null;
    const left=mtx[4]/20,top=mtx[5]/20,width=mtx[0]*1319/(65536*20),height=mtx[3]*810/(65536*20);
    return {x:x+(d===1?left:-left-width),y:y+top,width,height};
   },
   drawDetached(ctx,f,x,y,d){
    const row=owned.has(pack)&&m.detached?.[f],image=images.get("actor");if(!row||f>=m.removeAt||!image||!valid(x,y,d))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);
    for(const [id,a,b,c,dd,dx,dy] of row.paint){const [sx,sy,w,h,l,t]=m.cells[id];
     ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,dd/65536,dx/20,dy/20);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}
    }}finally{ctx.restore();}
    return true;
   },
   draw(ctx,f,x,y,d,childTick=0){
    const r=row(f),image=images.get("actor");if(!r||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox/20,oy/20);ctx.scale(oa/65536,od/65536);
     for(const [depth,id,sx,sy,dx,dy,alpha,tint,skewY=0,skewX=0] of r.paint){
      const bank=m.children[id],leaf=bank?bank[id===101?Math.min(childTick,bank.length-1):childTick%bank.length]:[id,0,0];
      if(leaf===null)continue; // original #101 F17 terminal empty
      const cell=m.cells[leaf[0]];
      if(!cell)throw Error("source leaf missing");
      const [cx,cy,w,h,l,t]=cell;ctx.save();try{ctx.transform(sx,skewY,skewX,sy,dx,dy);ctx.globalAlpha*=alpha;
       ctx.drawImage(tint==="black"?images.get("black"):image,cx,cy,w,h,l+leaf[1],t+leaf[2],w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(owned.delete(pack))close();}
  });owned.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalSasukeXzMotion=o=>load("motion",o),isOriginalSasukeXzMotion=p=>owned.get(p)==="motion";
export const loadOriginalSasukeXzFirstJ=o=>load("j1",o),isOriginalSasukeXzFirstJ=p=>owned.get(p)==="j1";
export const loadOriginalSasukeXzEncounter=o=>load("encounter",o),isOriginalSasukeXzEncounter=p=>owned.get(p)==="encounter";
export const loadOriginalSasukeXzChain=o=>load("chain",o),isOriginalSasukeXzChain=p=>owned.get(p)==="chain";
export const loadOriginalSasukeXzJ4=o=>load("j4",o),isOriginalSasukeXzJ4=p=>owned.get(p)==="j4";
export const loadOriginalSasukeXzJ5=o=>load("j5",o),isOriginalSasukeXzJ5=p=>owned.get(p)==="j5";
export const loadOriginalSasukeXzAirJ=o=>load("air-j",o),isOriginalSasukeXzAirJ=p=>owned.get(p)==="air-j";
export const loadOriginalSasukeXzAirU=o=>load("air-u",o),isOriginalSasukeXzAirU=p=>owned.get(p)==="air-u";

export const loadOriginalSasukeXzAirBisha=o=>load("air-bisha",o),isOriginalSasukeXzAirBisha=p=>owned.get(p)==="air-bisha";
