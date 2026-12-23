// All hit definitions are data only. Loading the table doesn't activate a move.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const source=new URL("../assets/stock-rukia-shikai/definition.json",import.meta.url),signed=new WeakSet();
export const isOriginalStockRukiaShikaiDefinition=data=>signed.has(data);
export async function loadOriginalStockRukiaShikaiDefinition({signal}={}){
 if(signal?.aborted||source.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
 try{
   const bytes=await readWinnerAssetBytes(source,"application/json",3257,{signal});
   if(await winnerDigest(bytes)!=="ea8fe5385f5486895f528a8ce17f03ee862362269aba12ada1fdad3eab7d54d4"||signal?.aborted)return null;
   const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
   function readonly(data){for(const v of Object.values(data))if(v!==null&&typeof v==="object")readonly(v);return Object.freeze(data);}
   signed.add(readonly(m));return m;
 }catch{return null;}
}
