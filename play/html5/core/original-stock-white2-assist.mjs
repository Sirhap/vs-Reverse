// Source fz/ichigo_white2 only. Root #41 is a live multiply layer over the stage.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-white2-assist/",import.meta.url),pin="63ca7862b7d57725d62a15680a5f40df07ce650079c8de30c7c26fef56a9ce7f",own=new WeakSet(),F=Object.freeze;
export const isOriginalWhite2Assist=p=>own.has(p);
export async function loadOriginalWhite2Assist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,size,sha){const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});if(await winnerDigest(b)!==sha)throw Error(file);return b;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",24000,pin)));
  if(m.schema!=="white2-assist/v1"||m.source!=="8070ae929eba4f1376a3b8b6ad7b6ef23fe212f0c2f1d5004b3fbdc671d9a2fe"||m.sourceFrames!==97||m.branch!==69||m.missFinish!==55||m.endAct!==93||m.remove!==96||m.atlas.width!==545||m.atlas.height!==4172||Object.keys(m.cells).length!==19)throw Error("White2 source identity");
  for(const [role,r] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(r.path,"image/png",200000,r.sha256)],{type:"image/png"}));images.set(role,im);if(im.width!==r.width||im.height!==r.height)throw Error(role);
  }
  for(const [id,r] of Object.entries(m.audio)){
   const b=await new OfflineAudioContext(1,1,r.hz).decodeAudioData((await bytes(r.path,"audio/wav",44+2*r.count,r.sha256)).buffer);
   if(b.length!==r.count||b.sampleRate!==r.hz||b.numberOfChannels!==1)throw Error(id);sounds.set(+id,b);
  }
  signal?.throwIfAborted();
  const markers=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})]));
  const p=F({face:r=>r==="small"||r==="big"?images.get(r)??null:null,sound:f=>sounds.get(m.cues[f]?.[0])??null,marker:f=>own.has(p)?markers[f]??null:null,
   drawActor(ctx,f,x,y,dir){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![1,-1].includes(dir)||![x,y].every(Number.isFinite))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy],blend] of m.rows[f]){
      const [sx,sy,w,h,left,top]=m.cells[id];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);
       if(blend==="multiply")ctx.globalCompositeOperation="multiply";ctx.drawImage(images.get("actor"),sx,sy,w,h,left,top,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(p)){for(const i of images.values())i.close();images.clear();sounds.clear();}}
  });own.add(p);return p;
 }catch{for(const i of images.values())i.close();return null;}
}
