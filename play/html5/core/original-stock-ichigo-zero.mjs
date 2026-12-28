// Strictly the supplied ichigo_zero F2 #270; not normal #642, inner hollow
// #729, or the F4 bankai #1055. The authored stock victory portrait is shared
// by fighter.xml, not a substitute for the distinct normal display actor.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({motion:"dae611ce32d94da6a387a420a607f81243e3adc4bf2757d1640bad4a3572d83d",
 dash:"bdf8b308d42eec33e6383d820e2db520aefe0100c506f82fc1e9040f807e3a41",
 j1:"77fb4e0471618e231232553d85c3bd4bba0fd5f9899a420018ed709f786e69dc",
 chain:"4b2d32943013e4819e1d7386b93ec1f0bee63d6f446ca452472be0c0cc635c50",
 "direction-j":"71f951e02cd4b82ab5c5eaf6a96d07cc96cb57913e94bc22cd47e9f4711caed3",
 "ground-projectiles":"9fb29421a8edebe6939a56f468df749f5bf60eaaf59eb65697526f968c84cfb2",
 "down-u":"5f9c4908859670fa8cdcf0d69f22ca36ad23070b01efec7732afc346596c3086",
 "air-j":"c48e48479681ea92d33be0571cf65dcaa2c8adc85fe1ce55f0fd42d08c7082c3",
 throws:"bf8a5c593e5c5a70127bb84de717b2a7f8cb48c8f1bfade2d6f76e2c8ba48f7e",
 "upper-bisha":"80723b89cac7da7c7c5d17a4038c3106773a7a6c1d70921fed4761b909ba1cf9",
 "ground-bisha":"efd13ec82808da40deb018d5cfe9b2831e60c917f3001353c3069fcc134a2e2a",
 encounter:"2f08e437c1b5510980745c90885a82b2ba1115ae7b331f3f00a7b9abbdc81074"});
const own=new WeakMap(),F=Object.freeze;
export const ICHIGO_ZERO_SOURCE=F({id:"ichigo_zero",actor:270,outerFrame:2,speed:7,jumpPower:15,heavy:3,bgm:F({id:"ichigo_zero",url:"assets/bgm/ichigo.mp3",rate:1}),
 idleChildren:12,walk:F({first:10,last:25,loop:26,footsteps:F([12,20])}),
 jump:F({windup:48,launch:53,midair:58,fall:63,land:68,idle:73}),dash:F({start:28,launch:29,brake:38,idle:43,multiplier:2.5,shadow:F([-200,-200,-200])}),
 opening:F({start:687,idle:730}),hurt:F({guard:580,guardRecover:586,first:604,fly:617,flyChildren:10,land:622,bounce:632,down:641,getup:650,idle:658}),
 breakfall:F({start:667,idle:678}),win:F({start:767,stop:789}),lose:F({start:797,stop:817})});
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(d);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-ichigo-zero-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 const bytes=async(path,type,max,pin)=>{
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==pin)throw Error("Zero form digest");return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="ichigo-zero-"+group+"/v1"||m.actor!==270||m.source!=="1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9"||
   m.outer.join()!=="65536,0,0,65536,20,-479")throw Error("Wrong Ichigo form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",group==="upper-bisha"?131072:65536,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Zero image dimensions");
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
   const channels=p.channels??1,raw=await bytes(p.path,"audio/wav",44+2*channels*p.count,p.sha256);
   const pcm=await new OfflineAudioContext(channels,1,p.hz).decodeAudioData(raw.buffer);
   if(pcm.sampleRate!==p.hz||pcm.numberOfChannels!==channels||pcm.length!==p.count)throw Error("Zero original PCM");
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
  const projectile=kind=>{
   if(!own.has(pack)||!m.bullets||!Object.hasOwn(m.bullets,kind))return null;
   const b=m.bullets[kind],[a,c1,c2,d,x,y]=b.placement,[l,r,t,bt]=b.markerRect,
    pts=[[l,t],[r,t],[l,bt],[r,bt]].map(([u,v])=>point([a,c1,c2,d,0,0],...point(b.marker,u/20,v/20))),
    xx=pts.map(q=>q[0]),yy=pts.map(q=>q[1]),sx=Math.hypot(a,c1)/65536;
   return F({symbol:b.symbol,x:x/20,y:y/20,rotation:Math.trunc(Math.atan2(c1,a)*180/Math.PI),scaleX:sx,scaleY:Math.sign(a*d-c1*c2)*Math.hypot(c2,d)/65536,
    rect:F({x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)})});
  };
  const pack=F({projectile,drawBullet(ctx,shot){
   const spec=projectile(shot?.kind),layers=spec&&m.bullets[shot.kind].rows[shot.frame],image=images.get("actor");if(!layers||!valid(shot.x,shot.y,shot.facing)||shot.symbol!==spec.symbol)return false;
   ctx.save();try{ctx.translate(shot.x,shot.y);ctx.scale(shot.facing,1);ctx.rotate(spec.rotation*Math.PI/180);ctx.scale(spec.scaleX,spec.scaleY);
    for(const [leaf,mat] of layers){const [sx,sy,w,h,l,t]=m.cells[leaf];ctx.save();try{transform(ctx,mat);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}}
   }finally{ctx.restore();}return true;
  },face:r=>own.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,sound:f=>own.has(pack)&&Number.isInteger(f)?sounds.get(f)??null:null,
   voice(role,{busy=false,rate=1,random=Math.random}={}){
    if(!own.has(pack)||!m.voiceRoles||busy||!Object.hasOwn(m.voiceRoles,role)||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
    const chance=random(),choices=m.voiceRoles[role];if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
    const pick=choices.length===1?0:random();return Number.isFinite(pick)&&pick>=0&&pick<1?sounds.get(choices[Math.floor(pick*choices.length)])??null:null;
   },
   bodyArea:(f,x,y,d)=>box(1,f,x,y,d),attackArea:(f,x,y,d)=>box(2,f,x,y,d),checkerArea:(f,x,y,d)=>box(3,f,x,y,d),
   draw(ctx,f,x,y,d,childTick=0,shadow=false){
    const layers=row(f)?.[0],image=images.get(shadow?"shadow":"actor");if(!layers||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);transform(ctx,m.outer);
     for(const [sym,mat,blend] of layers){
      const bank=m.children[sym],[leaf,child]=bank[childTick%bank.length],[sx,sy,w,h,l,t]=m.cells[leaf];
      ctx.save();try{if(blend==="screen")ctx.globalCompositeOperation="screen";transform(ctx,mat);transform(ctx,child);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(pack))close();}
  });own.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalIchigoZeroMotion=o=>load("motion",o),isOriginalIchigoZeroMotion=p=>own.get(p)==="motion";
export const loadOriginalIchigoZeroDash=o=>load("dash",o),isOriginalIchigoZeroDash=p=>own.get(p)==="dash";
export const loadOriginalIchigoZeroFirstJ=o=>load("j1",o),isOriginalIchigoZeroFirstJ=p=>own.get(p)==="j1";
export const loadOriginalIchigoZeroEncounter=o=>load("encounter",o),isOriginalIchigoZeroEncounter=p=>own.get(p)==="encounter";

export const loadOriginalIchigoZeroChain=o=>load("chain",o),isOriginalIchigoZeroChain=p=>own.get(p)==="chain";
export const loadOriginalIchigoZeroDirectionJ=o=>load("direction-j",o),isOriginalIchigoZeroDirectionJ=p=>own.get(p)==="direction-j";

export const loadOriginalIchigoZeroGroundProjectiles=o=>load("ground-projectiles",o),isOriginalIchigoZeroGroundProjectiles=p=>own.get(p)==="ground-projectiles";

export const loadOriginalIchigoZeroDownU=o=>load("down-u",o),isOriginalIchigoZeroDownU=p=>own.get(p)==="down-u";

export const loadOriginalIchigoZeroAirJ=o=>load("air-j",o),isOriginalIchigoZeroAirJ=p=>own.get(p)==="air-j";

export const loadOriginalIchigoZeroThrows=o=>load("throws",o),isOriginalIchigoZeroThrows=p=>own.get(p)==="throws";

export const loadOriginalIchigoZeroUpperBisha=o=>load("upper-bisha",o),isOriginalIchigoZeroUpperBisha=p=>own.get(p)==="upper-bisha";

export const loadOriginalIchigoZeroGroundBisha=o=>load("ground-bisha",o),isOriginalIchigoZeroGroundBisha=p=>own.get(p)==="ground-bisha";
