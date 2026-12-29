// Original Uryuu F2 #387, nested source cel transforms and detached #72 arrow.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),owned=new WeakMap(),pins=Object.freeze({
 "throw-1":"9f757e9918c85fe65125148bfbec83f8baa85c13f398d00e423570f0c4709726",
 "throw-2":"e0009a1b8b9997ab3f2e1bf70c4418a0f483e3c7c9967b533c272f4d65708d6c",
 "super-bisha":"3fe477b174e6a11f2f10a687001b95f3ccd66c251c530f307a83ffb855318e1e",
 "ground-bisha":"8d522c6542f9191705f1d32f91a84a67d123199b6d52673c7782cae498d71b4d",
 "air-bisha":"7626f1fc42418d486943487d85cd0108f608ecae7eeaba6f4918bd2d222aca50",
 motion:"1ef6046e5e3c80bd70ea7fa9d242955ad7c7f5403102d856cc5e22ee2afadfc7",
 j1:"1f2dcdc1023c61d4d622f611a6d9b13b0b61911dd2dcc7d90551675414d4de95",
 j2:"dcc1609f93a34e6ac185916906ebca603c9521ce74ec8bb50a5808f06f188de4",
 j3:"d902a0dc6c9f35710375f3f10af25b6bcca75361ef23a6dd50842c13b32ebf15",
 "air-j":"db4ce724444e69d334e7df8a01e44a880a02167b32bfbe811e5ad8893d46241a",
 "air-u":"17822d1e009983322a5e7e6d068c3b15421bd799a342889318ccd3a28e7e748c",
 "down-u":"0914a997b97a774cec4fbcdbe45d3ef0dea8fdb46e18b1ff89356ccea0f4cb81",
 "rain-arrow":"ce124de53e300e0e4e212d2977fe23a5e46453a38f110e1a320da968dfa7d603",
 "down-j":"134c38120418c21bb37d4c91d4f97356926a03b04d2126f1d6a7371541ce2643",
 "up-j":"0e5f68cfdb90bea45eadb1edce3cbf86fa77b2942f1db225c285a39555ed8061",
 "up-u":"305e5de1bb43b5f0468b363d5242304518e86409679a418e08d3683ed4983eed",
 "ground-u":"d9eddc09c2bdf6f4b2089ad30da6c88a4ce5699950d0bed71fd1d827046eac7d",
 "arrow-u":"4fc1125a2339e7c469b8542ecd781a26ef7798900cef5060bf495de92b25cbad",
 arrow2:"718fa466bb0a3aa5cad2eae2d4af44a1a2059694b95a1dd9a7dc35d2a73e2830",
 encounter:"1c38925fdf04c3934da290884660a3a9758ef6171914548bf9e867fc81d2e87b",
 arrow:"9447623037c8d3ddaeb10c54398e8ed1e8445546b14c1c6ccf10971264803623",
});
const source="1224472145049519f8ac333304a8189fc440eb53ef2c78b5cc142dd1e4c2db2e";
const deepFreeze=v=>{if(v&&typeof v==="object"){for(const child of Object.values(v))deepFreeze(child);Object.freeze(v);}return v;};
async function load(group,{signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
    !globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 const dir="stock-uryuu-"+group+"/",images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 async function bytes(path,mime,hash,max=300000){
  const b=await readWinnerAssetBytes(new URL(dir+path,root),mime,max,{signal});
  if(await winnerDigest(b)!==hash)throw Error("Uryuu digest");return b;
 }
 try{
  const m=deepFreeze(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",pins[group],64000))));
  if(m.schema!=="uryuu-"+group+"/v1"||m.actor!==({arrow:72,arrow2:99,"arrow-u":88,"rain-arrow":207}[group]??387)||m.source!==source)throw Error("wrong original Uryuu form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces,...(m.sharedAtlas?{shared:m.sharedAtlas}:{})})){
   const i=await createImageBitmap(new Blob([await bytes(p.path,"image/png",p.sha256)],{type:"image/png"}));
   images.set(key,i);if(i.width!==p.width||i.height!==p.height)throw Error("source dimensions");
  }
  for(const [f,p] of Object.entries(m.audio)){
   const data=await bytes(p.path,"audio/wav",p.sha256,44+p.count*2),
    raw=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(data.buffer);
   if(raw.numberOfChannels!==1||raw.sampleRate!==p.hz||raw.length!==p.count)throw Error("source sound");
   const key=f.startsWith("voice")?f:+f;
   if(p.envelope){
    // Original F1049/F1059 StartSound each has one sample-position-zero point
    // with independent authored L/R gains. Retain both channels.
    const stereo=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.count}),input=raw.getChannelData(0);
    for(let chan=0;chan<2;chan++){
     const dest=stereo.getChannelData(chan),gain=p.envelope[chan]/32768;
     for(let n=0;n<dest.length;n++)dest[n]=input[n]*gain;
    }sounds.set(key,stereo);
   }else sounds.set(key,raw);
  }
  signal?.throwIfAborted();
  const [oa,,,od,ox,oy]=m.outer,valid=(x,y,facing)=>[x,y].every(Number.isFinite)&&[1,-1].includes(facing);
  const row=f=>owned.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  const box=(field,f,x,y,facing)=>{
   const b=row(f)?.[field];if(!b||!valid(x,y,facing))return null;
   const left=(ox+oa*b[4]/65536)/20,top=(oy+od*b[5]/65536)/20,
    width=oa*b[0]*1319/(65536**2*20),height=od*b[3]*810/(65536**2*20);
   return {x:x+(facing===1?left:-left-width),y:y+top,width,height};
  };
  const pack=Object.freeze({row,face:r=>owned.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,
   sound:f=>owned.has(pack)?sounds.get(f)??null:null,
   voices:role=>owned.has(pack)?(role==="hurt"?["voice4","voice1"]:role==="hurtFly"?["voice3"]:role==="die"?["voice2"]:[]).map(k=>sounds.get(k)).filter(Boolean):[],
   bodyArea:(f,x,y,d)=>box("body",f,x,y,d),
   ...(["up-u","up-j","down-j","rain-arrow","throw-1","throw-2" ,"ground-bisha","air-bisha","super-bisha"].includes(group)?{attackArea:(f,x,y,d)=>box("hitMarker",f,x,y,d)}:{}),
   ...(["rain-arrow","throw-1","throw-2" ,"ground-bisha","air-bisha","super-bisha"].includes(group)?{attackLabel:f=>row(f)?.attackLabel??null}:{}),
   ...(["j1","j2"].includes(group)?{isArrowLaunch:f=>Boolean(row(f)?.arrowMarker&&f===(group==="j2"?180:149))}:{}),
   ...(group==="j3"?{arrowSeed:(name,x,y,d)=>{if(!owned.has(pack)||!valid(x,y,d))return null;const a=m.arrows[name];if(!a)return null;return {x:x+d*a.spawn[0]+a.spawn[2],y:y+a.spawn[1]+a.spawn[3],bounds:a.bounds,render:a.render};}}:{}),
   ...(["air-j","air-u"].includes(group)?{airArrowSeed:(f,x,y,d)=>{if(!owned.has(pack)||!valid(x,y,d)||!row(f)?.airMarker)return null;const a=m.airArrow;return {x:x+d*a.spawn[0]+a.spawn[2],y:y+a.spawn[1]+a.spawn[3],bounds:a.bounds,render:a.render};}}:{}),
   ...(group==="ground-u"?{groundArrowSeed:(x,y,d)=>{if(!owned.has(pack)||!valid(x,y,d))return null;const a=m.groundArrow;return {x:x+d*a.spawn[0]+a.spawn[2],y:y+a.spawn[1]+a.spawn[3],bounds:a.bounds,render:a.render};}}:{}),
   ...(["arrow","arrow2"].includes(group)?{
    spawn:(x,y,d)=>owned.has(pack)&&valid(x,y,d)?{x:x+d*m.spawn[0]+m.spawn[2],y:y+m.spawn[1]+m.spawn[3],hold:m.hold}:null,
    bulletArea:(x,y,d)=>{if(!owned.has(pack)||!valid(x,y,d))return null;const [l,t,width,height]=m.bulletBounds;return {x:x+(d===1?l:-l-width),y:y+t,width,height};}
   }:{}),
   draw(ctx,f,x,y,d,childTick=0){
    const r=row(f),image=images.get("actor");if(!r||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{
     ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox/20,oy/20);ctx.scale(oa/65536,od/65536);
     for(const [,id,sx,sy,dx,dy,alpha,rb=0,rc=0] of r.paint){
      const bank=m.children[id],layers=bank?bank[childTick%bank.length]:[[1,id,0,0]];
      ctx.save();try{
       ctx.translate(dx,dy);ctx.transform(sx,rb,rc,sy,0,0);ctx.globalAlpha*=alpha;
       // Root placement and authored nested translations are independent.
       for(const [,leaf,childX,childY] of layers){
        const cell=m.cells[leaf];if(!cell)throw Error("source leaf missing");
        const [cx,cy,w,h,l,t,,shared]=cell;ctx.drawImage(shared?images.get(shared):image,cx,cy,w,h,l+childX,t+childY,w,h);
       }
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(owned.delete(pack))close();}
  });owned.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalUryuuMotion=o=>load("motion",o),isOriginalUryuuMotion=p=>owned.get(p)==="motion";
export const loadOriginalUryuuFirstJ=o=>load("j1",o),isOriginalUryuuFirstJ=p=>owned.get(p)==="j1";
export const loadOriginalUryuuEncounter=o=>load("encounter",o),isOriginalUryuuEncounter=p=>owned.get(p)==="encounter";
export const loadOriginalUryuuArrow=o=>load("arrow",o),isOriginalUryuuArrow=p=>owned.get(p)==="arrow";

export const loadOriginalUryuuSecondJ=o=>load("j2",o),isOriginalUryuuSecondJ=p=>owned.get(p)==="j2";
export const loadOriginalUryuuSecondArrow=o=>load("arrow2",o),isOriginalUryuuSecondArrow=p=>owned.get(p)==="arrow2";
export const loadOriginalUryuuThirdJ=o=>load("j3",o),isOriginalUryuuThirdJ=p=>owned.get(p)==="j3";
export const loadOriginalUryuuUpU=o=>load("up-u",o),isOriginalUryuuUpU=p=>owned.get(p)==="up-u";
export const loadOriginalUryuuGroundU=o=>load("ground-u",o),isOriginalUryuuGroundU=p=>owned.get(p)==="ground-u";
export const loadOriginalUryuuGroundArrow=o=>load("arrow-u",o),isOriginalUryuuGroundArrow=p=>owned.get(p)==="arrow-u";

export const loadOriginalUryuuUpJ=o=>load("up-j",o),isOriginalUryuuUpJ=p=>owned.get(p)==="up-j";

export const loadOriginalUryuuDownJ=o=>load("down-j",o),isOriginalUryuuDownJ=p=>owned.get(p)==="down-j";

export const loadOriginalUryuuDownU=o=>load("down-u",o),isOriginalUryuuDownU=p=>owned.get(p)==="down-u";
export const loadOriginalUryuuRainArrow=o=>load("rain-arrow",o),isOriginalUryuuRainArrow=p=>owned.get(p)==="rain-arrow";

export const loadOriginalUryuuAirJ=o=>load("air-j",o),isOriginalUryuuAirJ=p=>owned.get(p)==="air-j";
export const loadOriginalUryuuAirU=o=>load("air-u",o),isOriginalUryuuAirU=p=>owned.get(p)==="air-u";
export const loadOriginalUryuuThrow=(kind,o)=>[1,2].includes(kind)?load(`throw-${kind}`,o):null,isOriginalUryuuThrow=(p,k)=>[1,2].includes(k)&&owned.get(p)===`throw-${k}`;

export const loadOriginalUryuuBisha=(kind,o)=>["ground","air","super"].includes(kind)?load(`${kind}-bisha`,o):null,isOriginalUryuuBisha=(p,kind)=>["ground","air","super"].includes(kind)&&owned.get(p)===`${kind}-bisha`;
