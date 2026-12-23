// Two floor throws on original Gigai #499. F522 has the exact same two
// StartSound records as J3 F211; its verified PCM is not duplicated here.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-rukia-throws/",import.meta.url),owners=new WeakSet();
export const isOriginalStockRukiaThrows=asset=>owners.has(asset);
export async function loadOriginalStockRukiaThrows({signal}={}){
  if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
  let image,shadowImage;
  try{
    const read=(path,mime,bytes)=>readWinnerAssetBytes(new URL(path,dir),mime,bytes,{signal});
    const raw=await read("manifest.json","application/json",4800);
    if(await winnerDigest(raw)!=="3df8f0d3a01f5c34e60b84f41753657272b84272f67615b4f7fbd0d29655f197")throw Error("throw trace");
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-stock-rukia-throws/v1"||m.form!==2||m.actor!==499||m.frames.length!==40||m.cells.length!==14)throw Error("wrong throws");
    const png=await read("rukia.png","image/png",23196);
    if(await winnerDigest(png)!==m.art.sha256)throw Error("throw art");
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==505||image.height!==96||signal?.aborted)throw Error("throw bitmap");
    const shadow=await read("shadow.png","image/png",21755);
    if(await winnerDigest(shadow)!=="5f187570e2ed1ba235d255bc6e3c7c1d49df5ec5f3e242a2e90443e15ea3806e")throw Error("throw shadow");
    shadowImage=await createImageBitmap(new Blob([shadow],{type:"image/png"}));
    if(shadowImage.width!==505||shadowImage.height!==96||signal?.aborted)throw Error("wrong shadow atlas");
    const cells=m.cells.map(c=>Object.freeze({...c,width:c.sw,height:c.sh}));
    const result=Object.freeze({image,shadowImage,find(f){
      if(!owners.has(result)||!Number.isInteger(f))return null;
      const i=f>=480&&f<=494?f-480:f>=510&&f<=534?15+f-510:-1;
      return i<0?null:cells[m.frames[i]];
    },dispose(){if(owners.delete(result)){image.close();shadowImage.close();}}});
    owners.add(result);return result;
  }catch{image?.close();shadowImage?.close();return null;}
}
