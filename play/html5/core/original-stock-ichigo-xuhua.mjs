// Original full-hollow Ichigo Boss: outer F5 #2310, fighter.xml startFrame=4.
// Excludes normal F2 #642, Bankai F3 #1168, half-hollow F4 #1855 and ichigo_zero.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({motion:"a3d5ca63cfecef754e95c0553a2cb7a9649719a9227149a31439b96147166d59",
 dash:"450d728f5526f0f1308b1692dcfc9ddc0972e2a1911f137c8961b792df05b7a8",
 j1:"ef38be7153a7abe807a27f29f5b3e98e32ad8548316b09db2728cb3d8285241c",
 encounter:"b6f24c6faf102bb0a02d36ad9a5855a80fa487d0b247f6721afe2509dc3319b4"});
const own=new WeakMap(),F=Object.freeze;
export const ICHIGO_XUHUA_SOURCE=F({id:"ichigo_xuhua",actor:2310,outerFrame:5,speed:14,jumpPower:19,heavy:4,bgm:F({id:"ichigo_xuhua",url:"assets/bgm/ichigo.mp3",rate:1}),
 idleChildren:12,walk:F({first:10,last:17,loop:18,footsteps:F([11,15])}),
 jump:F({windup:44,launch:49,midair:54,fall:60,land:66,idle:70}),dash:F({start:30,launch:31,brake:36,idle:39,multiplier:4,shadow:F([-200,-200,-200])}),
 opening:F({start:982,idle:1040,shake:989}),hurt:F({guard:865,guardRecover:874,first:897,fly:910,flyChildren:10,land:915,bounce:925,down:934,getup:943,idle:950}),
 breakfall:F({start:958,idle:969}),win:F({start:1059,stop:1081}),lose:F({start:1099,stop:1125})});
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(d);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-ichigo-xuhua-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 const bytes=async(path,type,max,pin)=>{
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==pin)throw Error("Full-Hollow source digest");return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="ichigo-xuhua-"+group+"/v1"||m.actor!==2310||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||
   m.outer.join()!=="65536,0,0,65536,-10,-485")throw Error("Wrong Ichigo form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",262144,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Full-Hollow dimensions");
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
   if(pcm.sampleRate!==p.hz||pcm.numberOfChannels!==1||pcm.length!==p.count)throw Error("Full-Hollow original PCM");
   const key=f.includes("-")?f:Number(f);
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
  const pack=F({face:r=>own.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,sound:f=>own.has(pack)&&Number.isInteger(f)?sounds.get(f)??(f===990?sounds.get("990-1028"):null)??null:null,
   sounds:f=>own.has(pack)&&Number.isInteger(f)?(f===990?[sounds.get("990-1028"),sounds.get("990-2213")].filter(Boolean):[sounds.get(f)].filter(Boolean)):[],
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
export const loadOriginalIchigoXuhuaMotion=o=>load("motion",o),isOriginalIchigoXuhuaMotion=p=>own.get(p)==="motion";
export const loadOriginalIchigoXuhuaDash=o=>load("dash",o),isOriginalIchigoXuhuaDash=p=>own.get(p)==="dash";
export const loadOriginalIchigoXuhuaFirstJ=o=>load("j1",o),isOriginalIchigoXuhuaFirstJ=p=>own.get(p)==="j1";
export const loadOriginalIchigoXuhuaEncounter=o=>load("encounter",o),isOriginalIchigoXuhuaEncounter=p=>own.get(p)==="encounter";
