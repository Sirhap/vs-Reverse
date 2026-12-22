// Original subpanel, capture dialog and bitmap words. No input or remap decisions.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-keyset/",import.meta.url);
const manifestPin="486aa217ed555d50281a8e16706e182ecaccacde661bac9d6864715e7cb8c24f";
const verified=new WeakSet();
export const isVerifiedOriginalStockKeyset=pack=>verified.has(pack);

export async function loadOriginalStockKeyset({signal}={}){
  const images=[];
  function close(){for(const image of images.splice(0))image.close();}
  async function read(name,type,bytes,pin){
    const raw=await readWinnerAssetBytes(new URL(name,dir),type,bytes,{signal});
    if(await winnerDigest(raw)!==pin)throw Error("Original keyset asset mismatch");
    return raw;
  }
  try{
    const raw=await read("manifest.json","application/json",12000,manifestPin);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    const art={};
    for(const [name,s] of Object.entries(m.media)){
      const b=await read(s.file,"image/png",s.bytes,s.sha256);
      const image=await createImageBitmap(new Blob([b],{type:"image/png"}));
      images.push(image);
      if(image.width!==s.width||image.height!==s.height)throw Error("Original keyset dimensions");
      art[name]=Object.freeze({image,x:s.x??0,y:s.y??0});
    }
    const cells=group=>Object.freeze(Object.fromEntries(Object.entries(group).map(([name,s])=>[
      name,Object.freeze({...s,image:art.font.image})])));
    const words=cells(m.words),keyNames=cells(m.keyNames);
    const anchors=Object.freeze({man:Object.freeze(m.anchors.man.map(Object.freeze)),keys:Object.freeze(m.anchors.keys.map(Object.freeze)),
      dialog:Object.freeze(Object.fromEntries(Object.entries(m.anchors.dialog).map(([k,p])=>[k,Object.freeze(p)])))});
    signal?.throwIfAborted();
    const pack=Object.freeze({keyset:art.keyset,dialog:art.dialog,words,keyNames,anchors,codes:Object.freeze(m.codes),
      paintMan(ctx,frame){
        if(!verified.has(pack)||!Number.isInteger(frame)||frame<1||frame>35)return false;
        const pos=anchors.man[frame-1];ctx.drawImage(art.man.image,pos.x,pos.y);return true;
      },
      word(name,{key=false}={}){
        const group=key?keyNames:words;
        return verified.has(pack)&&Object.hasOwn(group,name)?group[name]:null;
      },
      drawWord(ctx,name,x,y,{key=false}={}){
        const cell=pack.word(name,{key});if(!cell)return false;
        ctx.drawImage(cell.image,cell.sx,cell.sy,cell.width,cell.height,x,y,cell.width,cell.height);return true;
      },
      dispose(){if(verified.delete(pack))close();}});
    verified.add(pack);return pack;
  }catch{close();return null;}
}
