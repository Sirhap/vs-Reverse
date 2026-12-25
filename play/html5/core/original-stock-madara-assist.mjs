// Exact original fz/madara cels and two original raw PCM cues from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-madara-assist/",import.meta.url),pin="4186870d69169d3090a8ea9c74ad8411bf0c1872af77a79f424211615ccb5fb0",own=new WeakSet(),F=Object.freeze;
export const isOriginalMadaraAssist=p=>own.has(p);
export async function loadOriginalMadaraAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Madara original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="madara-assist/v1"||m.source!=="29140ae7c43ddd30196dcbfb4e50ecd1aff3a9717780bacaf03740ef3ac487b7"||
   m.cues[20]?.join()!=="12"||Object.keys(m.cues).length!==1||m.sourceFrames!==79||m.remove!==78||m.atlas.width!==120||m.atlas.height!==2705||Object.keys(m.cells).length!==24||
   m.attacker?.symbol!==45||m.attacker.sourceFrames!==52||m.attacker.remove!==51||m.attacker.successRemove!==35||m.attacker.spawnFrame!==36||m.attacker.targetOffsetX!==-20||m.attacker.placed.join()!=="109.95,-86"||m.attacker.applyG!==false||m.attacker.branchFrame!==12||m.attacker.missBranch!==39||Object.keys(m.attacker.hits).length!==19||Object.keys(m.attacker.poses).length!==52)throw Error("Madara original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",300000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Madara image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Madara PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const spec=F({symbol:45,sourceFrames:52,remove:51,successRemove:35,spawnFrame:36,targetOffsetX:-20,placed:F([109.95,-86]),applyG:false,branchFrame:12,missBranch:39});
  const marks=Object.fromEntries(Object.entries(m.attacker.hits).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})]));
  function drawRows(ctx,rows,x,y,direct){
   ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
    for(const [id,[a,b,c,d,dx,dy]] of rows){
     const [sx,sy,w,h,ox,oy]=m.cells[id];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
    }
   }finally{ctx.restore();}return true;
  }
  const p=F({
   face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),attacker:()=>own.has(p)?spec:null,
   attackerSound:f=>sounds.get(m.attacker.cues[f])??null,hit:f=>own.has(p)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){return own.has(p)&&Object.hasOwn(m.rows,f)&&[x,y].every(Number.isFinite)&&[1,-1].includes(direct)?drawRows(ctx,m.rows[f],x,y,direct):false;},
   drawAttacker(ctx,f,x,y,direct){return own.has(p)&&Object.hasOwn(m.attacker.poses,f)&&[x,y].every(Number.isFinite)&&[1,-1].includes(direct)?drawRows(ctx,m.attacker.poses[f],x,y,direct):false;},
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
