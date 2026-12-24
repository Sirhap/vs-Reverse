// Only original #642 F405–422 and the signed common Type11/Type3 effects.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),dir="stock-ichigo-throw/",owned=new WeakSet();
export const isOriginalStockIchigoThrow=p=>owned.has(p);
export async function loadOriginalStockIchigoThrow({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
  const images=[];
  async function bytes(path,mime,pin){
    const b=await readWinnerAssetBytes(new URL(path,root),mime,600000,{signal});
    if(await winnerDigest(b)!==pin)throw Error("throw asset signature");
    return b;
  }
  async function manifest(path,pin){return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes(path,"application/json",pin)));}
  async function bitmap(path,row){
    const b=await bytes(path,"image/png",row.sha256),image=await createImageBitmap(new Blob([b],{type:"image/png"}));images.push(image);
    if(image.width!==row.width||image.height!==row.height)throw Error("throw art dimensions");return image;
  }
  async function sound(path,row){
    const b=await bytes(path,"audio/wav",row.sha256),a=await new OfflineAudioContext(row.channels,1,row.rate).decodeAudioData(b.buffer);
    if(a.sampleRate!==row.rate||a.numberOfChannels!==row.channels||a.length!==row.pcmFrames)throw Error("throw PCM");return a;
  }
  try{
    const m=await manifest(dir+"manifest.json","9d7ed3cb230afec704c769a7611b8ce6d16c28a4058932b51fd7621e00f6f9ad"),
      c=await manifest("stock-catch-hit/manifest.json","ae6ef37d60dddb03beaa3f654a4d5f492715ced264824e9b1a56c3a412e223ce"),
      h=await manifest("zhao3-contact-fx/manifest.json","1e5a591d954a8f2fbf7d0ef2cf94f7526e157ed08004b605c3c96b9ed393b586");
    if(m.actor!==642||m.frames.length!==18||m.cells.length!==2||c.symbol!==397||m.cues.length!==2)throw Error("wrong throw source");
    const image=await bitmap(dir+m.art.file,m.art);
    const caught=await bitmap("stock-catch-hit/"+c.art.file,c.art),heavy=await bitmap("zhao3-contact-fx/"+h.art[651].file,h.art[651]);
    const audio={};
    for(const row of m.cues)audio[row.id]=await sound(dir+row.file,row);
    audio[25]=await sound("stock-catch-hit/"+c.sound.file,c.sound);
    audio[9]=await sound("zhao3-contact-fx/"+h.sound[9].file,{...h.sound[9],pcmFrames:h.sound[9].samples,channels:1});
    audio[1]=await sound("stock-rukia-j3-impact-audio/naruto-hurt.wav",{sha256:"672a664bbc2f5aee68f125f5ba14b686a6fa0114c4f0baf820934a3cef00ea72",channels:1,rate:22050,pcmFrames:10944});
    signal?.throwIfAborted();
    const pack=Object.freeze({image,audio:Object.freeze(audio),find:f=>owned.has(pack)?m.cells[m.frames[f-405]]??null:null,
      impact(id,age){
        if(!owned.has(pack)||age<0)return null;
        const frame=Math.max(1,age);
        if(id===397&&age<10)return {image:caught,cell:c.cells[Math.floor((frame-1)/2)],frame};
        if(id===651&&age<15){const cell=h.art[651].cells.findLast(x=>x.sourceFrame<=frame);return {image:heavy,cell:{...cell,sw:cell.width,sh:cell.height},frame};}
        return null;
      },dispose(){if(owned.delete(pack))images.forEach(im=>im.close());}});
    owned.add(pack);return pack;
  }catch{images.forEach(im=>im.close());return null;}
}
