import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const url=new URL("../original-assets/loading-model/catalog.json",import.meta.url);
const sha="f1cb81a354b18f1c2bbe7749f211e29e181277e2b79751ad537e5158ba320b78";
const owned=new WeakSet();
export function isVerifiedOriginalLoadingCatalog(catalog){return owned.has(catalog);}
export async function loadOriginalLoadingCatalog(){
  try{
    const bytes=await readWinnerAssetBytes(url,"application/json",32768);
    if(await winnerDigest(bytes)!==sha)return null;
    const catalog=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(catalog.schema!=="bvn33-stock-loading-catalog/v1")return null;
    for(const table of [catalog.fighterModel,catalog.mapModel]){
      Object.values(table).forEach(Object.freeze);Object.freeze(table);
    }
    Object.freeze(catalog);owned.add(catalog);return catalog;
  }catch{return null;}
}
