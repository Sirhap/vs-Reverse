// Original half-hollow Ichigo: outer F4 #1855, fighter.xml startFrame=3.
// Excludes normal F2 #642, Bankai F3 #1168, complete-hollow F5 #2310 and ichigo_zero.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({motion:"49b97e862c347510e58193f739f1837e84b80ae506057a7c99727c1b8f220869",
 dash:"7ea944b47f2ff95ee3f91ca1a23fbcfe906ef55118a67231f9a066847cb996d1",
 j1:"6665be2a7efeebb560c4917e867c4a5f6714664e41d430afe9bae5da5f9f6aa2",
 encounter:"9678c90f92187fb639c601c644bda3ed09aee6b160110dc4ea32c36d9093c4da"});
const own=new WeakMap(),F=Object.freeze;
export const ICHIGO_XUHUA_HALF_SOURCE=F({id:"ichigo_xuhua_half",actor:1855,outerFrame:4,speed:12,jumpPower:16,heavy:3,bgm:F({id:"ichigo_xuhua_half",url:"assets/bgm/ichigo.mp3",rate:1}),
 idleChildren:12,walk:F({first:10,last:17,loop:18,footsteps:F([11,15])}),
 jump:F({windup:42,launch:47,midair:52,fall:57,land:62,idle:67}),dash:F({start:26,launch:27,brake:34,idle:37,multiplier:2.5,shadow:F([-200,-200,-200])}),
 opening:F({start:1048,idle:1101,shakeStart:1049,shakeEnd:1074}),hurt:F({guard:940,guardRecover:946,first:964,fly:977,flyChildren:10,land:982,bounce:992,down:1001,getup:1010,idle:1019}),
 breakfall:F({start:1028,idle:1040}),win:F({start:1120,stop:1142}),lose:F({start:1150,stop:1170})});
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(d);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-ichigo-xuhua-half-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 const bytes=async(path,type,max,pin)=>{
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==pin)throw Error("Half-Hollow source digest");return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="ichigo-xuhua-half-"+group+"/v1"||m.actor!==1855||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||
   m.outer.join()!=="65536,0,0,65536,20,-479")throw Error("Wrong Ichigo form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",131072,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Half-Hollow dimensions");
  }
  if(group==="dash"){
   // ShadowEffectView applies RGB offsets (-200,-200,-200) to the
   // original actor's bitmap; its transparency and source cels remain intact.
   const actor=images.get("actor"),canvas=new OffscreenCanvas(actor.width,actor.height),c=canvas.getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const pixels=c.getImageData(0,0,actor.width,actor.height),v=pixels.data;
   for(let i=0;i<v.length;i+=4)for(let j=0;j<3;j++)v[i+j]=Math.max(0,v[i+j]-200);
   c.putImageData(pixels,0,0);images.set("shadow",await createImageBitmap(canvas));
  }
  for(const [f,p] of Object.entries(m.audio)){
   const raw=await bytes(p.path,"audio/wav",44+2*p.count,p.sha256);
   const pcm=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(raw.buffer);
   if(pcm.sampleRate!==p.hz||pcm.numberOfChannels!==1||pcm.length!==p.count)throw Error("Half-Hollow original PCM");
   const key=f.startsWith("voice-")?f:Number(f);
   if(p.envelope){
    const b=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.out44===undefined?p.count:p.out44*p.hz/44100});
    p.envelope.forEach((level,i)=>{const out=b.getChannelData(i),data=pcm.getChannelData(0);for(let n=0;n<out.length;n++)out[n]=data[n]*level/32768;});sounds.set(key,b);
   }else sounds.set(key,pcm);
  }
  signal?.throwIfAborted();
  const row=f=>own.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  function box(i,f,x,y,d){
   const mark=row(f)?.[i];if(!mark||!valid(x,y,d))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+d*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=F({face:r=>own.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,sound:f=>own.has(pack)&&Number.isInteger(f)?sounds.get(f)??null:null,
   voice(role,{busy=false,rate=1,random=Math.random}={}){
    if(!own.has(pack)||!m.voiceRoles||busy||!Object.hasOwn(m.voiceRoles,role)||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
    const chance=random(),choices=m.voiceRoles[role];if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
    const pick=choices.length===1?0:random();return Number.isFinite(pick)&&pick>=0&&pick<1?sounds.get(choices[Math.floor(pick*choices.length)])??null:null;
   },
   bodyArea:(f,x,y,d)=>box(1,f,x,y,d),attackArea:(f,x,y,d)=>box(2,f,x,y,d),
   draw(ctx,f,x,y,d,childTick=0,shadow=false){
    const layers=row(f)?.[0],image=images.get(shadow?"shadow":"actor");if(!layers||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);transform(ctx,m.outer);
     for(const [sym,mat] of layers){
      const tick=childTick;
      const bank=m.children[sym],[leaf,child]=bank[tick%bank.length],[sx,sy,w,h,l,t]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,child);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(pack))close();}
  });own.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalIchigoXuhuaHalfMotion=o=>load("motion",o),isOriginalIchigoXuhuaHalfMotion=p=>own.get(p)==="motion";
export const loadOriginalIchigoXuhuaHalfDash=o=>load("dash",o),isOriginalIchigoXuhuaHalfDash=p=>own.get(p)==="dash";
export const loadOriginalIchigoXuhuaHalfFirstJ=o=>load("j1",o),isOriginalIchigoXuhuaHalfFirstJ=p=>own.get(p)==="j1";
export const loadOriginalIchigoXuhuaHalfEncounter=o=>load("encounter",o),isOriginalIchigoXuhuaHalfEncounter=p=>own.get(p)==="encounter";
