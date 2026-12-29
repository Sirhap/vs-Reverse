// SasukeZy F3 #966. Preserve signed source affine registration, envelope gains and original simultaneous opening cues and isolated custom dash voice.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"super-bisha":"a870cfab6a7b4636b89f9ab42724b0eab4e7c750ff86dbc626ef0c9efbdd3167","upper-bisha":"e150598594d5a8c9035cc10c0de662fff2858a4a9590d8faaaac3cc93629b9ef","ground-bisha":"f113fe3c7dd722cd155f246f02104970f213bc4e24f29c22e7b76fcb06d5ab25","throws":"7149cf4d1e81dd2421f9022dba629994b7ff94384b6c27c7ae609be7178f30eb","motion":"ba770bd1bbb049af242c45a790eae3bcdd89ddd6dc8abcfe12a7e5e721cf3126","reactions":"f2175d9af0fd888bbd63d4305962822b0ca5d2b1ba4a098ad1772de527cc06e9","dash":"0fad346b718be34817d9d7bf42c08c4e25034f81545258585c41bc0e6e3cc226","j1":"52427786630769bb77f2911e8164a31db09a290f1223bd70d1e0e74d3bedc376","chain":"71da925b07ce6821463508e3161d32d355fd275af4c10c98b4b415fd1f496860","downj":"0eca3e284007b24f488e48ac8f0ae1cc66a7d5fad64041a605efbb1a44ff2eb6","upj":"b3f074f12b49a6799eddca694b1d7869748c156dbdd829403a3168a6240f00ab","downu":"606c2170f641d6bae2ce2035bab49ee4a51fb30e95f4c47fb54881190275c683","groundu":"3a05e875df543541143bf97b0bae45b4504b19d873450b1484e79ecd96e5aee8","upu":"e6146b444d88e381d355eefdd0353b001064815ad29b4df358317c840fd22aa6"});
const own=new WeakMap();
export const loadOriginalSasukeZySuperBisha=o=>load("super-bisha",o),isOriginalSasukeZySuperBisha=p=>own.get(p)==="super-bisha";
export const loadOriginalSasukeZyUpperBisha=o=>load("upper-bisha",o),isOriginalSasukeZyUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalSasukeZyGroundBisha=o=>load("ground-bisha",o),isOriginalSasukeZyGroundBisha=p=>own.get(p)==="ground-bisha";
export const loadOriginalSasukeZyThrows=o=>load("throws",o),isOriginalSasukeZyThrows=p=>own.get(p)==="throws";
export const loadOriginalSasukeZyUpU=o=>load("upu",o),isOriginalSasukeZyUpU=p=>own.get(p)==="upu";
export const loadOriginalSasukeZyGroundU=o=>load("groundu",o),isOriginalSasukeZyGroundU=p=>own.get(p)==="groundu";
export const loadOriginalSasukeZyDownU=o=>load("downu",o),isOriginalSasukeZyDownU=p=>own.get(p)==="downu";
export const loadOriginalSasukeZyUpJ=o=>load("upj",o),isOriginalSasukeZyUpJ=p=>own.get(p)==="upj";
export const loadOriginalSasukeZyDownJ=o=>load("downj",o),isOriginalSasukeZyDownJ=p=>own.get(p)==="downj";
export const loadOriginalSasukeZyChain=o=>load("chain",o),isOriginalSasukeZyChain=p=>own.get(p)==="chain";
export const loadOriginalSasukeZyDash=o=>load("dash",o),isOriginalSasukeZyDash=p=>own.get(p)==="dash";
export const loadOriginalSasukeZyMotion=o=>load("motion",o),loadOriginalSasukeZyFirstJ=o=>load("j1",o),loadOriginalSasukeZyReactions=o=>load("reactions",o);
export const isOriginalSasukeZyMotion=p=>own.get(p)==="motion",isOriginalSasukeZyFirstJ=p=>own.get(p)==="j1",isOriginalSasukeZyReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-sasuke-zy-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("SasukeZy source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="sasuke-zy-"+group+"/v1"||m.actor!==966||m.source!=="381e2c4555b64aba45d3b3bfe2074e3f6799ec984c4eba0a9ac6144f5d23a105"||m.outer.join()!=="63817,0,0,63817,-46,-459")throw Error("SasukeZy identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",group==="super-bisha"&&key==="actor"?546283:150000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("SasukeZy image dimensions");
  }
  async function decode(info){
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256),pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("SasukeZy PCM dimensions");
   if(info.envelope){
    // Original F534/F551 put two indexed gain points on the 44.1kHz clock.
    const [[start,l,r],[end,l2,r2]]=info.envelope;
    if(start!==0||end<=start||pcm.numberOfChannels!==1)throw Error("SasukeZy native sound envelope");
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2}),raw=pcm.getChannelData(0);
    for(let c=0;c<2;c++){const out=stereo.getChannelData(c),a=c?r:l,b=c?r2:l2;for(let i=0;i<out.length;i++)out[i]=raw[i]*(a+(b-a)*Math.min(1,i*44100/info.hz/end))/32768;}
    return stereo;
   }
   if(!info.levels)return pcm;
   const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
   info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
   return stereo;
  }
  for(const [f,items] of Object.entries(m.audio))audio.set(+f,Object.freeze(await Promise.all(items.map(decode))));
  for(const [key,info] of Object.entries(m.voices))voices.set(key,await decode(info));
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function box(idx,f,x,y,face){
   const mark=row(f)?.[idx];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const shot=m.shot;
  let shotInfo=null;
  if(group==="super-bisha"){
   if(shot?.symbol!==883||shot.stop!==37||shot.soundFrame!==10||shot.spawn.join()!=="65536,0,0,65536,4998,524")throw Error("Native #883 Kirin identity");
   shotInfo=Object.freeze({symbol:883,stop:37,soundFrame:10,spawn:Object.freeze(shot.spawn.slice())});
  }
  if(group==="groundu"){
   if(shot?.symbol!==615||shot.spawn.join()!=="65536,0,0,65536,309,-76"||shot.main.join()!=="40481,0,0,71972,-426,-432"||shot.rect.join()!=="0,1319,0,810"||shot.loop!==16||shot.hit!==17||shot.remove!==24)throw Error("Native #615 shot identity");
   const [l,r,t,b]=shot.rect,cc=[[l/20,t/20],[r/20,t/20],[l/20,b/20],[r/20,b/20]].map(p=>point(m.outer,...point(shot.spawn,...point(shot.main,...p))));
   const xs=cc.map(p=>p[0]),ys=cc.map(p=>p[1]),x=shot.spawn[4]/20,ox=m.outer[4]/20,y=shot.spawn[5]/20+m.outer[5]/20;
   shotInfo=Object.freeze({symbol:615,x,outerX:ox,y,rect:Object.freeze({x:Math.min(...xs)-x-ox,y:Math.min(...ys)-y,width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)})});
  }
  if(group==="upu"){
   if(shot?.symbol!==764||shot.spawn.join()!=="-52428,0,0,52428,2456,483"||shot.main.join()!=="98660,0,0,184132,-748,-2248"||shot.rect.join()!=="0,1319,0,810"||shot.hit.join()!=="6,7"||shot.remove!==13)throw Error("Native #764 attacker identity");
   const [l,r,t,b]=shot.rect,cc=[[l/20,t/20],[r/20,t/20],[l/20,b/20],[r/20,b/20]].map(p=>point(shot.main,...p));
   const xs=cc.map(p=>p[0]),ys=cc.map(p=>p[1]);
   shotInfo=Object.freeze({symbol:764,y:shot.spawn[5]/20+m.outer[5]/20,scaleY:shot.spawn[3]/65536,rect:Object.freeze({x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)})});
  }
  const pack=Object.freeze({
   bullet:()=>image.size?shotInfo:null,
   // Detached #883 has its own local marker space; caller supplies its stage anchor.
   bulletArea(f,x,y,face){
    if(group!=="super-bisha"||!image.size||!valid(x,y,face)||!Number.isInteger(f))return null;
    const a=shot.hit[f];if(!a)return null;const [label,mat]=a;
    const [x1,y1]=point(mat,0,0),[x2,y2]=point(mat,1319/20,810/20);
    return {label,x:x+Math.min(face*x1,face*x2),y:y+Math.min(y1,y2),width:Math.abs(x2-x1),height:Math.abs(y2-y1)};
   },
   drawBullet(ctx,f,x,y,face){const layers=shot?.frames[f],im=image.get("actor");if(!shotInfo||!layers||!im||!valid(x,y,face))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(face,shotInfo.scaleY??1);for(const [sym,mat] of layers){const [sx,sy,w,h,ox,oy]=m.cells[sym];ctx.save();try{transform(ctx,mat);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}}}finally{ctx.restore();}return true;},
   face:role=>image.get(role)??null,sound:f=>audio.get(f)?.[0]??null,sounds:f=>audio.get(f)??Object.freeze([]),voice:key=>voices.get(key)??null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get("actor");

    if(shadow)return false;
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[childTick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
