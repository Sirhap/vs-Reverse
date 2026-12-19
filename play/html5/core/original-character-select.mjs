// Original mode-21 SelectFighterStage chrome only. The genuine roster,
// portrait masks, transition timing and audio are admitted separately.
import { readWinnerAssetBytes, winnerDigest } from "./original-winner-actors.mjs";
const root=new URL("../original-assets/character-select/",import.meta.url);
const pin="6a4a06f89f2006b39fe80399ff60242e95740b51a959f0face9b207f2b5dc459";
const expected=Object.freeze({
  background:[800,600],header:[465,96],"tile-outline":[60,60],"cursor-p1":[95,111],
  "cursor-p2":[101,111],"panel-p1":[253,70],"panel-p2":[253,70],
});
const valid=new WeakSet(), unavailable=()=>Object.freeze({state:"unavailable"});
function freeze(value) {
  if(value&&typeof value==="object"&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
}
export function isVerifiedOriginalCharacterSelect(pack){return valid.has(pack);}
export async function loadOriginalCharacterSelect(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return unavailable();
  const images=Object.create(null);
  try {
    const fetch=(name,mime,max)=>readWinnerAssetBytes(new URL(name,root),mime,max);
    const raw=await fetch("manifest.json","application/json",32000);
    if(await winnerDigest(raw)!==pin)return unavailable();
    const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(data.schema!=="bvn33-stock-character-select-chrome/v1"||data.view.width!==800||data.view.height!==600||
        Object.keys(data.assets).length!==Object.keys(expected).length)return unavailable();
    for(const [id,[w,h]] of Object.entries(expected)){
      const e=data.assets[id];
      if(!e||e.path!==id+".png"||e.width!==w||e.height!==h)throw new Error("Authentic selection asset identity mismatch");
      const bytes=await fetch(e.path,"image/png",256000);
      if(await winnerDigest(bytes)!==e.sha256)throw new Error("Authentic selection asset altered");
      const image=images[id]=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(image.width!==w||image.height!==h)throw new Error("Authentic selection asset dimensions changed");
    }
    const pack=Object.freeze({state:"verified",manifest:freeze(data),images:Object.freeze(images)});
    valid.add(pack);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return unavailable();
  }
}
