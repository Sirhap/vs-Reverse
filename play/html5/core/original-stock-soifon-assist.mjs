// Exact original fz/soifon cels and rocket and nested original impact cels from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-soifon-assist/",import.meta.url),pin="05c69f1d5264e9b101e3eed325edc387e98f5ffd52ec1a9b7bc8f0d930e01ac4",own=new WeakSet(),F=Object.freeze;
export const isOriginalSoifonAssist=p=>own.has(p);
export async function loadOriginalSoifonAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Soifon original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="soifon-assist/v1"||m.source!=="cae0dae3004e863dbcf621db3fa349c78a0a74a4d2bd6f71b582caae375112a4"||
   m.cues[23]?.join()!=="9"||m.cues[47]?.join()!=="34"||Object.keys(m.cues).length!==2||m.sourceFrames!==85||m.remove!==76||m.atlas.width!==636||m.atlas.height!==8499||Object.keys(m.cells).length!==32||
   m.bullet?.symbol!==73||m.bullet.sourceFrames!==12||m.bullet.remove!==11||m.bullet.spawnFrame!==49||m.bullet.start!==0||m.bullet.rawAdd!==4||m.bullet.max!==50||m.bullet.hits!==1||m.bullet.hp!==300||m.bullet.hold!==150||m.bullet.children[71].length!==60)throw Error("Soifon original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",4000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Soifon image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Soifon PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const bullet=F({...m.bullet,box:F(m.bullet.box),children:F(Object.fromEntries(Object.entries(m.bullet.children).map(([id,frames])=>[id,F(frames)]))),placements:F(Object.fromEntries(Object.entries(m.bullet.placements).map(([id,row])=>[id,F(row)])))});
  const [x,y,width,height]=bullet.box,marker=F({x,y,width,height});
  const p=F({
   face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),bullet:()=>own.has(p)?bullet:null,hit:f=>own.has(p)&&f>=1&&f<=3?marker:null,bulletSound:f=>f===6?sounds.get(72):null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const [sx,sy,w,h,ox,oy]=m.cells[id];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   drawBullet(ctx,f,x,y,direct,childAge=0){
    if(!own.has(p)||!Number.isInteger(f)||f<1||f>=bullet.remove||![x,y].every(Number.isFinite)||![1,-1].includes(direct)||!Number.isInteger(childAge)||childAge<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const id of f<bullet.hit?[39,44]:[71]){
      const [dx,dy,alpha,blend]=bullet.placements[id],frames=bullet.children[id],i=frames[id===71?childAge:childAge%frames.length];
      if(i==null)continue;
      const [sx,sy,w,h,ox,oy]=m.cells[i];ctx.save();try{
       ctx.translate(dx/20,dy/20);ctx.globalAlpha*=alpha/256;
       if(blend==="add")ctx.globalCompositeOperation="lighter";else if(blend==="lighten")ctx.globalCompositeOperation="lighten";
       ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
