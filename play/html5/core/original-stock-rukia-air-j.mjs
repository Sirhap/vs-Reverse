import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../original-assets/stock-rukia-air-j/",import.meta.url);
const pin="0ad9b5df777ee99849a742f1c6a9ec585f49c933a07b51d93b6466a83d986237";
export async function loadOriginalStockRukiaAirJ(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  let image;
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",56000);
    if(await winnerDigest(raw)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.asset;
    const rows=m.layout?.airAttack;
    if(m.source.actorId!==499||m.source.outerFrame!==2||a.width!==165||a.height!==1953||
       !Array.isArray(rows)||rows.length!==105)return null;
    const cells=new Map();
    for(const [i,r] of rows.entries()){
      const f=i===0?86:87+Math.floor((i-1)/8), child=i===0?0:1+(i-1)%8;
      if(r.frame!==f||r.child!==child||![r.x,r.y].every(Number.isFinite)||r.sw!==r.width||r.sh!==r.height||
         ![r.sx,r.sy,r.sw,r.sh].every(Number.isInteger)||r.sx<0||r.sy<0||r.sw<=0||r.sh<=0||
         r.sx+r.sw>a.width||r.sy+r.sh>a.height)return null;
      cells.set(f+":"+child,Object.freeze({...r}));
    }
    const pixels=await readWinnerAssetBytes(new URL("rukia.png",root),"image/png",1600000);
    if(await winnerDigest(pixels)!==a.sha256)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height){image.close();return null;}
    return Object.freeze({image,manifest:pin,find(frame,child){return cells.get(frame+":"+child);},dispose(){image.close();}});
  }catch{image?.close();return null;}
}
