// S+I original exported media. A nested MovieClip age is independent of the
// fighter frame when the floor detector jumps from the aerial loop to F989.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {narutoBishaAudio,drawNarutoBishaLayers} from "./naruto-bisha-media.mjs";
import {loadOriginalNarutoDownBishaContact} from "./original-naruto-down-bisha-contact.mjs";
const root=new URL("../assets/naruto-down-bisha/",import.meta.url),pin="fad7eeebb6aada9b9acf55e03434a17f768b2982a9d0caabd96cf139caa9281f",owners=new WeakSet();
export const isOriginalNarutoDownBisha=p=>owners.has(p);
export async function loadOriginalNarutoDownBisha({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,size,digest){const bytes=await readWinnerAssetBytes(new URL(file,root),mime,size,{signal});if(await winnerDigest(bytes)!==digest)throw Error("Wrong S+I source");return bytes;}
 let contact,image,face;
 try{
  contact=await loadOriginalNarutoDownBishaContact({signal});if(!contact)return null;
  const m=JSON.parse(new TextDecoder().decode(await read("media.json","application/json",30000,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",112000,m.atlas.sha256)],{type:"image/png"}));
  face=await createImageBitmap(new Blob([await read(m.face.file,"image/png",44000,m.face.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height||face.width!==169||face.height!==120)throw Error("Wrong S+I image extent");
  const audio=await narutoBishaAudio(m.audio,read);if(signal?.aborted)throw Error("Aborted");
  const pack=Object.freeze({face,contact,sound:(sym,n)=>owners.has(pack)&&sym===737&&Number.isInteger(n)?audio[m.frameSounds[n]]??null:null,
   draw(ctx,sym,n,x,y,d,subAge=null){if(!owners.has(pack)||!Number.isInteger(n)||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(d)||subAge!==null&&(!Number.isInteger(subAge)||subAge<0))return false;
    const list=m.rows[sym]?.[n];if(!list)return false;
    const paint=list.map(row=>{const sequence=m.nested[row[1]];if(!sequence)return row;
     const index=subAge??n-(row[1]===578?963:993);return [row[0],sequence[index%sequence.length],...row.slice(2)];});
    return drawNarutoBishaLayers(ctx,image,m.cells,paint,x,y,d,sym===737?-.65:0,sym===737?-23.9:0,sym===737?65582/65536:1);
   },dispose(){if(owners.delete(pack)){contact.dispose();image.close();face.close();}}
  });owners.add(pack);return pack;
 }catch{contact?.dispose();image?.close();face?.close();return null;}
}
