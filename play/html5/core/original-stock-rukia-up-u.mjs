// First-form Up+U complete visible depth composite. Its two StartSound
// records are byte-identical to neutral U; reuse those admitted PCM buffers.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-rukia-up-u/",import.meta.url);
const pin="cd78d970ced84acdd37931e7eb04dc71420381ad6247ea7f0b64d2c759312892";
const png="78d700f7db978374ca5ed2ac8e3f16d11048ce74fe7d1475fa860a88dbc97e96";
const source="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a",owned=new WeakSet();
export const isOriginalStockRukiaUpU=pack=>owned.has(pack);

export async function loadOriginalStockRukiaUpU({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",16000,{signal});
    if(await winnerDigest(bytes)!==pin)return null;
    const {schema,source:s,art,frames}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(schema!=="bvn33-stock-rukia-up-u/v1"||s.sha256!==source||s.actor!==499||s.outerFrame!==2||
       s.label!=="招3"||s.sourceFrames.join()!=="440,469"||s.idle!==470||frames.length!==30||
       art.file!=="rukia.png"||art.width!==184||art.height!==2753||art.sha256!==png)return null;
    const cells=new Map();
    for(const [i,r] of frames.entries()){
      const f=440+i,depths=f===446||f===447?"23,24":f===448||f===449?"24":"23";
      if(r.frame!==f||r.layers.map(l=>l[0]).join()!==depths||![r.sx,r.sy,r.sw,r.sh].every(Number.isSafeInteger)||
         ![r.x,r.y].every(Number.isFinite)||r.sw<1||r.sh<1||r.sx<0||r.sy<0||
         r.width!==r.sw||r.height!==r.sh||r.sx+r.sw>art.width||r.sy+r.sh>art.height)return null;
      cells.set(f,Object.freeze({...r,layers:Object.freeze(r.layers.map(l=>Object.freeze(l)))}));
    }
    const pixels=await readWinnerAssetBytes(new URL("rukia.png",root),"image/png",32768,{signal});
    if(await winnerDigest(pixels)!==png)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(image.width!==art.width||image.height!==art.height||signal?.aborted){image.close();return null;}
    const pack=Object.freeze({manifest:pin,image,find:f=>cells.get(f),
      dispose(){if(owned.delete(pack)){cells.clear();image.close();}}});
    owned.add(pack);return pack;
  }catch{image?.close();return null;}
}
