import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
// Construct a separate brand for every source form and media group.
export function makeIceFormSource({id,actor,source,outerY,pins}){
const own=new WeakMap();
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-"+id.replaceAll("_","-")+"-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Toushirou source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",group==="super-bisha"?30000:20000,pins[group])));
  if(m.schema!==id+"-"+group+"/v1"||m.actor!==actor||m.source!==source||m.outer.join()!=="65536,0,0,65582,-10,"+outerY)throw Error("Toushirou identity");
  const shadowed=group==="dash"||group==="u"||group==="up-u";
  if(shadowed&&m.shadow?.offset.join()!=="0,100,255")throw Error("Toushirou original shadow offset");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces,...(shadowed?{shadow:m.shadow}:{})})){
   const b=await bytes(info.path,"image/png",1000000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Toushirou image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   let pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Toushirou PCM dimensions");
   // Reuse original signed PCM at its exact StartSound sample bounds.
   if(info.playStart!==undefined||info.playCount!==undefined){
    const start=info.playStart??0,count=info.playCount??pcm.length-start;
    if(!Number.isInteger(start)||start<0||!Number.isInteger(count)||count<=0||start+count>pcm.length)throw Error("Toushirou PCM play range");
    const clipped=new AudioBuffer({length:count,sampleRate:info.hz,numberOfChannels:info.channels});
    for(let c=0;c<info.channels;c++)clipped.copyToChannel(pcm.getChannelData(c).subarray(start,start+count),c);
    pcm=clipped;
   }
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else map.set(f,pcm);
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function box(idx,f,x,y,face){
   const mark=row(f)?.[idx];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  // Original #101 uses a cached "main" marker, not its visible bitmap.
  // Bullet.setHitVO gets that rectangle in the owner display before detaching,
  // then removes the placement and source actor origin from its coordinates.
  function shotSpec(f){
   const spec=Number.isInteger(f)&&image.size&&m.shot?.placements[f];
   if(!spec)return null;
   return Object.freeze({...spec,matrix:Object.freeze([...spec.matrix]),velocity:Object.freeze([...spec.velocity]),
     symbol:m.shot.symbol,count:m.shot.count,loopStart:m.shot.loopStart,loopAt:m.shot.loopAt,hit:m.shot.hit});
  }
  function shotArea(f,x,y,face){
   const spec=shotSpec(f);if(!spec||!valid(x,y,face))return null;
   const a=spec.matrix,anchor=[(a[4]+m.outer[4])/20,(a[5]+m.outer[5])/20],mark=m.shot.rows[1][1];
   const points=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(a,...point(mark,...p))));
   const xx=points.map(p=>x+face*(p[0]-anchor[0])),yy=points.map(p=>y+p[1]-anchor[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  function drawShot(ctx,f,child,x,y,face){
   const spec=shotSpec(f),layers=m.shot?.rows[child]?.[0],im=image.get("actor");
   if(!spec||!Number.isInteger(child)||!layers?.length||!valid(x,y,face)||!im)return false;
   const [a,b,c,d]=spec.matrix;
   ctx.save();
   try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,[a,b,c,d,0,0]);
    for(const [leaf,mat,alpha] of layers){
     const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.save();
     try{transform(ctx,mat);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
    }
   }finally{ctx.restore();}
   return true;
  }
  // The detached attacker is a separately positioned display list. Its
  // local bounds are not multiplied by the owner's outer matrix.
  const attackFrame=f=>Number.isInteger(f)&&image.size?m.attacker?.rows[f]:null;
  function attackerArea(f,x,y,face){
   const hit=attackFrame(f)?.[1];if(!hit||!valid(x,y,face))return null;
   const [name,mark]=hit;
   const points=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(mark,...p));
   const xx=points.map(p=>x+face*p[0]),yy=points.map(p=>y+p[1]);
   return {name,x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  function drawAttacker(ctx,f,x,y,face){
   const layers=attackFrame(f)?.[0],im=image.get("actor");
   if(!layers||!valid(x,y,face)||!im)return false;
   ctx.save();
   try{ctx.translate(x,y);ctx.scale(face,1);
    for(const [leaf,mat,alpha] of layers){
     const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.save();
     try{transform(ctx,mat);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
    }
   }finally{ctx.restore();}
   return true;
  }
  const pack=Object.freeze({...(m.shot?{shotSpec,shotArea,drawShot}:{}),
   ...(m.attacker?{attackerSpec:()=>image.size?Object.freeze({symbol:m.attacker.symbol,spawn:m.attacker.spawn,
       placement:Object.freeze([...m.attacker.placement]),count:m.attacker.count,remove:m.attacker.remove}):null,attackerArea,drawAttacker}:{}),
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(["hurt","hurt1"].includes(key)?"hurt":["hurtFly","fly","die"].includes(key)?"fly":"")??null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");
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
return {load,is:(name,pack)=>own.get(pack)===name};
}
