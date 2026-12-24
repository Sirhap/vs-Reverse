// Original Shikamaru root movie and the distinct detached shadow attacker.
// The invisible atm0 check and atm1 hit geometry are never painted.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-shikamaru/",import.meta.url),hitBase=new URL("../assets/stock-catch-hit/",import.meta.url);
const pin="05334cad8b6344a4640c0f5fe998509d120710ed3acb7f5e9b122150935a631c";
const catchPin="ae6ef37d60dddb03beaa3f654a4d5f492715ced264824e9b1a56c3a412e223ce";
const owners=new WeakSet(),F=Object.freeze;
export const isOriginalShikamaru=p=>owners.has(p);
export async function loadOriginalShikamaru({signal}={}){
  const images=new Map(),sounds=new Map();
  async function bytes(url,path,mime,max,hash){
    const raw=await readWinnerAssetBytes(new URL(path,url),mime,max,{signal});
    if(await winnerDigest(raw)!==hash)throw Error("Shikamaru source pin "+path);
    return raw;
  }
  async function picture(k,url,row){
    const im=await createImageBitmap(new Blob([await bytes(url,row.path??row.file,"image/png",150000,row.sha256)],{type:"image/png"}));
    images.set(k,im);if(im.width!==row.width||im.height!==row.height)throw Error("Shikamaru atlas");
  }
  async function wave(k,url,row){
    const count=row.count??row.pcmFrames,rate=row.hz??row.rate;
    const b=await new OfflineAudioContext(1,1,rate).decodeAudioData((await bytes(url,row.path??row.file,"audio/wav",44+count*2,row.sha256)).buffer);
    if(b.sampleRate!==rate||b.length!==count||b.numberOfChannels!==1)throw Error("Shikamaru cue");
    sounds.set(k,b);
  }
  try{
    const decode=b=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
    const m=decode(await bytes(base,"manifest.json","application/json",32768,pin));
    const e=decode(await bytes(hitBase,"manifest.json","application/json",8192,catchPin));
    if(m.schema!=="shikamaru/v1"||m.source!=="c6892c137aebfbea492ee2f263543e2a2d7fc3dff9a0e993b3c636c6956f292c"||
      m.branch.entry!==80||m.branch.spawn!==81||m.branch.missRemove!==75||m.branch.hitRemove!==149||m.branch.childRemove!==65||
      Object.keys(m.actor).length!==148||Object.keys(m.attacker).length!==65||Object.keys(m.cells).length!==19||
      Object.keys(m.check).length!==13||Object.keys(m.hit).join()!=="4,5,6"||m.atlas.width!==267||m.atlas.height!==844||
      e.schema!=="bvn33-stock-catch-hit/v1"||e.symbol!==397||e.freezeMs!==400||e.removeAtCallback!==10||e.sound.id!==25||
      e.sound.pcmFrames!==5344||e.sound.rate!==22050||e.cells.length!==5)throw Error("Shikamaru source table");
    for(const row of Object.values(m.cells)){
      const [sx,sy,w,h,l,t]=row;
      if(![sx,sy,w,h].every(Number.isInteger)||sx<0||sy<0||w<1||h<1||sx+w>267||sy+h>844||![l,t].every(Number.isFinite))
        throw Error("Shikamaru render bounds");
    }
    for(const [k,row] of Object.entries({actor:m.atlas,...m.faces}))await picture(k,base,row);
    await picture("hit",hitBase,e.art);
    for(const [id,row] of Object.entries(m.audio))await wave(+id,base,row);
    await wave(25,hitBase,e.sound);
    if(signal?.aborted)throw Error("Cancelled");
    const checks=Object.fromEntries(Object.entries(m.check).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
    const hits=Object.fromEntries(Object.entries(m.hit).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
    const cells=e.cells.map(c=>F({...c,width:c.sw,height:c.sh}));
    function draw(ctx,rows,x,y,direct){
      if(!images.size||!rows||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
      ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
        for(const [id,dx,dy,sx,sy] of rows){
          const [u,v,w,h,l,t]=m.cells[id];
          ctx.save();ctx.translate(dx,dy);ctx.scale(sx,sy);ctx.drawImage(images.get("actor"),u,v,w,h,l,t,w,h);ctx.restore();
        }
      }finally{ctx.restore();}
      return true;
    }
    const pack=F({
      face:role=>images.get(role)??null,sound:frame=>sounds.get(m.cues[frame])??null,hitSound:()=>sounds.get(25)??null,
      check:frame=>checks[frame]??null,hit:frame=>hits[frame]??null,
      drawActor:(ctx,f,x,y,d)=>draw(ctx,m.actor[f],x,y,d),drawAttacker:(ctx,f,x,y,d)=>draw(ctx,m.attacker[f],x,y,d),
      readImpact(age){if(!owners.has(pack)||!Number.isInteger(age)||age<0||age>=10)return null;
        const frame=Math.max(1,age);return {source:397,frame,image:images.get("hit"),cell:cells[Math.floor((frame-1)/2)]};},
      dispose(){if(owners.delete(pack)){for(const image of images.values())image.close();images.clear();sounds.clear();}}
    });owners.add(pack);return pack;
  }catch{for(const image of images.values())image.close();return null;}
}
