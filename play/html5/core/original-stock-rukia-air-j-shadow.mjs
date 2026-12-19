import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/stock-rukia-air-j-shadow/",import.meta.url);
const pin="46ee074c95fa8b281b71faa9c7ee8446ec01778c0acde54b3dbf57ab7948cc82";
const imagePin="5e8394d24b7f92d170181aabffa2da5e1500317eea6b155c3b90efb7f210c85d";

export async function loadOriginalStockRukiaAirJShadow(air){
  if(!air||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  let image;
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",56000);
    if(await winnerDigest(raw)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.asset;
    const rows=m.layout?.airAttackShadow;
    if(m.source.actorId!==499||m.source.outerFrame!==2||m.source.slashSpriteId!==70||
       m.source.referenceManifestSha256!==air.manifest||m.source.preservedReferenceAlpha!==true||
       m.source.parentColorTransform.add.join(",")!=="0,100,255,0"||
       a.width!==165||a.height!==1850||a.sha256!==imagePin||
       !Array.isArray(rows)||rows.length!==104)return null;
    const cells=new Map();
    for(const [i,r] of rows.entries()){
      const frame=87+Math.floor(i/8),child=1+i%8,base=air.find(frame,child);
      if(!base||r.frame!==frame||r.child!==child||!["x","y","width","height","sw","sh"].every(k=>r[k]===base[k])||
         ![r.sx,r.sy,r.sw,r.sh].every(Number.isInteger)||r.sx<0||r.sy<0||r.sw<=0||r.sh<=0||
         r.sx+r.sw>a.width||r.sy+r.sh>a.height)return null;
      cells.set(frame+":"+child,Object.freeze({...r}));
    }
    const pixels=await readWinnerAssetBytes(new URL("rukia.png",root),"image/png",1600000);
    if(await winnerDigest(pixels)!==imagePin)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height){image.close();return null;}
    return Object.freeze({image,manifest:pin,find(frame,child){return cells.get(frame+":"+child);},dispose(){image.close();}});
  }catch{image?.close();return null;}
}
