// Original inner-hollow Ichigo, ichigo_zero.swf outer F3 #729, fighter.xml startFrame=2.
// Excludes same SWF F2 #270 and F4 #1055, and all ichigo.swf forms.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"super-bisha":"784d285c620cc6edac81ecf8779449a6add0690ba3c4f3d90c3997b19e0be1d2",bisha:"d0a59df2029e193848cef3700a2ff4e9130fc0ef3541e86bc79bc54e38e76747",throws:"15f40ae205fb0d79736345234db47dc7d4ae70c308cb052d27bf73e74ad0ffb4",air:"206615fd9201b05ddd44c32f73fc02c38c48a248e800d98405e16f2abb1a7566",motion:"c95ab2b83ad101458047eeb302e9e338e6ab0b5b535ecea4830591aa27434716",
 dash:"533501ff16fc38ca4822493df1b45e3a545ee3357759ab4c7b265d5b9a700b0e",
 j1:"7d0278db8c9ab43a9aad654e4f330aac014da6c443526fd8b5350475e775b98f",
 encounter:"2c650d7565d3302d6f076d859dec6c1dfba1518efac14f62e1665cf6451ef214",chain:"3d0860cf520b5dc363e09b0bfc52069763753532c12f4d6c6d2f10c48126e675","direction-j":"157e0cce32d36fad4aec67432e6c58892937c9134839e34bccd1c494f7f38e8a","down-u":"a7df9ce4bb760affdf75a632931da45f6b9eea9b84dc200f09e8d6edcdb37611","ground-projectiles":"873d00b8452d00aa559e544fa1a9d58d6fb4641d3b54436c3b075545f09e5dad"});
const own=new WeakMap(),F=Object.freeze;
export const ICHIGO_NEIXU_SOURCE=F({id:"ichigo_neixu",actor:729,outerFrame:3,speed:9,jumpPower:15,heavy:3,bgm:F({id:"ichigo_neixu",url:"assets/bgm/ichigo.mp3",rate:1}),
 idleChildren:12,walk:F({first:10,last:25,loop:26,footsteps:F([12,20])}),
 jump:F({windup:48,launch:52,midair:58,fall:63,land:68,idle:73}),dash:F({start:28,launch:29,brake:38,idle:42,multiplier:2.5,shadow:F([255,-100,-100])}),
 opening:F({start:1121,idle:1186,shakeStart:1121,shakeEnd:1161}),hurt:F({guard:1014,guardRecover:1020,first:1038,fly:1051,flyChildren:8,land:1056,bounce:1066,down:1075,getup:1084,idle:1092}),
 breakfall:F({start:1101,idle:1112}),win:F({start:1201,stop:1223}),lose:F({start:1231,stop:1251})});
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(d);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-ichigo-neixu-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 const bytes=async(path,type,max,pin)=>{
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==pin)throw Error("Inner-Hollow source digest");return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="ichigo-neixu-"+group+"/v1"||m.actor!==729||m.source!=="1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9"||
   m.outer.join()!=="65536,0,0,65536,20,-479")throw Error("Wrong Ichigo form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",131072,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Inner-Hollow dimensions");
  }
  if(group==="dash"||group==="ground-projectiles"||group==="air"){
   // ShadowEffectView applies RGB offsets (+255,-100,-100) to the
   // original actor's bitmap; its transparency and source cels remain intact.
   const actor=images.get("actor"),canvas=new OffscreenCanvas(actor.width,actor.height),c=canvas.getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const pixels=c.getImageData(0,0,actor.width,actor.height),v=pixels.data;
   for(let i=0;i<v.length;i+=4){v[i]=Math.min(255,v[i]+255);for(let j=1;j<3;j++)v[i+j]=Math.max(0,v[i+j]-100);}
   c.putImageData(pixels,0,0);images.set("shadow",await createImageBitmap(canvas));
  }
  for(const [f,p] of Object.entries(m.audio)){
   const channels=p.channels??1,raw=await bytes(p.path,"audio/wav",44+2*channels*p.count,p.sha256);
   const pcm=await new OfflineAudioContext(channels,1,p.hz).decodeAudioData(raw.buffer);
   if(pcm.sampleRate!==p.hz||pcm.numberOfChannels!==channels||pcm.length!==p.count)throw Error("Inner-Hollow original PCM");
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
  const bulletSpec=(kind,air)=>{
   if(group!=="ground-projectiles"||!own.has(pack)||!(['zh12','zh3'].includes(kind)||kind==='tk'&&isOriginalIchigoNeixuAir(air)||['cbs1','cbs2'].includes(kind)&&isOriginalIchigoNeixuSuperBisha(air)))return null;
   const mat=kind==="tk"?air.airShotPlacement():kind.startsWith("cbs")?air.superShotPlacement(kind):m.placements[kind+"atm"],marker=m.bulletMarker,art=m.bulletRows[1][0][1],points=[];
   // Bullet.setHitVO checks "main"; #340 actually names its marker "mian".
   // The cached body is the union of the frame-1 artist and transparent marker,
   // each transformed separately, not the guessed marker alone.
   for(const [id,local] of [[14,marker],[329,art]]){
    const [l,r,t,b]=m.bulletInitialBounds[id];for(const [u,v] of [[l,t],[r,t],[l,b],[r,b]]){
     const [px,py]=point(mat,...point(local,u/20,v/20));points.push([px-mat[4]/20,py-mat[5]/20]);
    }
   }
   const xx=points.map(p=>p[0]),yy=points.map(p=>p[1]),x=Math.min(...xx),y=Math.min(...yy);
   const sx=Math.hypot(mat[0],mat[1])/65536,sy=(mat[0]*mat[3]-mat[1]*mat[2])/(65536*65536*sx),rotation=Math.trunc(Math.atan2(mat[1],mat[0])*180/Math.PI);
   return F({symbol:340,x:mat[4]/20,y:mat[5]/20,sx,sy,rotation,rect:F({x,y,width:Math.max(...xx)-x,height:Math.max(...yy)-y})});
  };
  function drawBullet(ctx,s){
   const q=bulletSpec(s?.kind,s?.air),row=q&&m.bulletRows[s.frame];if(!q||!row||!valid(s.x,s.y,s.facing))return false;
   const image=images.get("actor");ctx.save();try{ctx.translate(s.x,s.y);ctx.rotate(q.rotation*s.facing*Math.PI/180);ctx.scale(q.sx*s.facing,q.sy);
    for(const [key,mat] of row){const leaf=key==="loop"?m.bulletLoop[s.child]:key,c=m.cells[leaf];if(!c)continue;const [sx,sy,w,h,l,t]=c;ctx.save();try{transform(ctx,mat);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}}
   }finally{ctx.restore();}return true;
  }
  // #496/#518 are detached FighterAttacker sprites, not owner-frame attacks.
  function attackerPlacement(symbol){
   const mtx=own.get(pack)==="bisha"&&m.placements[symbol];if(!mtx)return null;
   return F({x:mtx[4]/20,y:mtx[5]/20+ m.outer[5]/20,ownerOffset:m.outer[4]/20});
  }
  function attackerArea(symbol,frame,x,y,d){
   const mark=own.get(pack)==="bisha"&&m.attackers[symbol]?.[frame-1]?.[1];if(!mark||!valid(x,y,d))return null;
   const q=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(([u,v])=>point(mark,u,v));
   const xx=q.map(p=>x+d*p[0]),yy=q.map(p=>y+p[1]);return F({x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)});
  }
  function drawAttacker(ctx,symbol,frame,x,y,d){
   const layers=own.get(pack)==="bisha"&&m.attackers[symbol]?.[frame-1]?.[0];if(!layers||!valid(x,y,d))return false;
   ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);for(const [leaf,matrices,alpha] of layers){const [sx,sy,w,h,l,t]=m.cells[leaf];ctx.save();try{ctx.globalAlpha*=alpha/256;for(const mat of matrices)transform(ctx,mat);ctx.drawImage(images.get("actor"),sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}}}finally{ctx.restore();}return layers.length>0;
  }
  const pack=F({superShotPlacement:kind=>own.get(pack)==="super-bisha"&&Object.hasOwn(m.placements,kind+"atm")?F([...m.placements[kind+"atm"]]):null,attackerPlacement,attackerArea,drawAttacker,airShotPlacement:()=>own.get(pack)==="air"?F([...m.placement]):null,face:r=>own.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,sound:f=>own.has(pack)&&Number.isInteger(f)?sounds.get(f)??null:null,
   sounds:f=>own.has(pack)&&Number.isInteger(f)?(f===90&&group==="air"?[sounds.get(90),sounds.get(1090)].filter(Boolean):f===1132?[sounds.get(1132),sounds.get("1132-ordinary")].filter(Boolean):[sounds.get(f)].filter(Boolean)):[],
   voice(role,{busy=false,rate=1,random=Math.random}={}){
    if(!own.has(pack)||!m.voiceRoles||busy||!Object.hasOwn(m.voiceRoles,role)||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
    const chance=random(),choices=m.voiceRoles[role];if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
    const pick=choices.length===1?0:random();return Number.isFinite(pick)&&pick>=0&&pick<1?sounds.get(choices[Math.floor(pick*choices.length)])??null:null;
   },
   bodyArea:(f,x,y,d)=>box(1,f,x,y,d),attackArea:(f,x,y,d)=>box(2,f,x,y,d),checkArea:(f,x,y,d)=>box(3,f,x,y,d),projectile:bulletSpec,drawBullet,
   draw(ctx,f,x,y,d,childTick=0,shadow=false){
    const layers=row(f)?.[0],image=images.get(shadow?"shadow":"actor");if(!layers||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);transform(ctx,m.outer);
     for(const [sym,mat] of layers){
      const tick=childTick;
      const bank=m.children[sym],cell=sym===709?bank[Math.min(bank.length-1,Math.max(0,f-1132))]:bank[tick%bank.length];
      if(!cell)continue;const [leaf,child]=cell,[sx,sy,w,h,l,t]=m.cells[leaf];
      ctx.save();try{if(sym===709)ctx.globalCompositeOperation="screen";transform(ctx,mat);transform(ctx,child);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(pack))close();}
  });own.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalIchigoNeixuMotion=o=>load("motion",o),isOriginalIchigoNeixuMotion=p=>own.get(p)==="motion";
export const loadOriginalIchigoNeixuDash=o=>load("dash",o),isOriginalIchigoNeixuDash=p=>own.get(p)==="dash";
export const loadOriginalIchigoNeixuFirstJ=o=>load("j1",o),isOriginalIchigoNeixuFirstJ=p=>own.get(p)==="j1";
export const loadOriginalIchigoNeixuEncounter=o=>load("encounter",o),isOriginalIchigoNeixuEncounter=p=>own.get(p)==="encounter";

export const loadOriginalIchigoNeixuChain=o=>load("chain",o),isOriginalIchigoNeixuChain=p=>own.get(p)==="chain";

export const loadOriginalIchigoNeixuDirectionJ=o=>load("direction-j",o),isOriginalIchigoNeixuDirectionJ=p=>own.get(p)==="direction-j";

export const loadOriginalIchigoNeixuDownU=o=>load("down-u",o),isOriginalIchigoNeixuDownU=p=>own.get(p)==="down-u";

export const loadOriginalIchigoNeixuGroundProjectiles=o=>load("ground-projectiles",o),isOriginalIchigoNeixuGroundProjectiles=p=>own.get(p)==="ground-projectiles";

export const loadOriginalIchigoNeixuAir=o=>load("air",o),isOriginalIchigoNeixuAir=p=>own.get(p)==="air";

export const loadOriginalIchigoNeixuThrows=o=>load("throws",o),isOriginalIchigoNeixuThrows=p=>own.get(p)==="throws";

export const loadOriginalIchigoNeixuBisha=o=>load("bisha",o),isOriginalIchigoNeixuBisha=p=>own.get(p)==="bisha";

export const loadOriginalIchigoNeixuSuperBisha=o=>load("super-bisha",o),isOriginalIchigoNeixuSuperBisha=p=>own.get(p)==="super-bisha";
