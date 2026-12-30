// Original #1302 air art and marker rows, distinct from base #737 and four-tail #1858.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {drawNarutoBishaLayers,narutoBishaAudio} from "./naruto-bisha-media.mjs";
const f=Object.freeze,owned=new WeakMap();
const j=f({id:"tk",manifest:[2020,"2c140d5ffb0563dfb9606799c2fc2ecb986749410c75db28ac5158a280283c53"],png:9231,height:77,cues:{92:58}}),
 u=f({id:"tz",manifest:[2984,"bb0a9b65a2dbe3f5f0a363862dd1e325aab0e34c82caacfc31379b511cabf297"],png:7667,height:80,cues:{108:84,109:75}});
export const isOriginalNarutoOneTailAirJ=p=>owned.get(p)===j,isOriginalNarutoOneTailAirU=p=>owned.get(p)===u;
export const loadOriginalNarutoOneTailAirJ=opts=>load(j,"j",opts),loadOriginalNarutoOneTailAirU=opts=>load(u,"u",opts);
async function load(profile,kind,{signal}={}){
 const root=new URL("../assets/naruto-one-tail-air-"+kind+"/",import.meta.url);let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("One-tail air source member");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",...profile.manifest)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",profile.png,m.atlas.sha256)]));if(image.width!==512||image.height!==profile.height)throw Error("One-tail air atlas");
  const audio=await narutoBishaAudio(m.audio,read),ox=m.outer[4]/20,oy=m.outer[5]/20,vo=f({id:profile.id,...m.vo});
  let red=null;if(profile===u){red=new OffscreenCanvas(image.width,image.height);const rc=red.getContext("2d",{willReadFrequently:true});rc.drawImage(image,0,0);const px=rc.getImageData(0,0,image.width,image.height);for(let i=0;i<px.data.length;i+=4)if(px.data[i+3])px.data[i]=255;rc.putImageData(px,0,0);}
  const local=v=>f({x:ox+v[4]/20,y:oy+v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536}),body=local(m.body);
  const rows=Object.fromEntries(Object.entries(m.rows).map(([n,v])=>[n,f({body,hit:v.hit?f({rect:local(v.hit),vo}):null})]));
  signal?.throwIfAborted();const pack=f({frame:n=>owned.get(pack)===profile&&Number.isInteger(n)?rows[n]??null:null,sound:n=>owned.get(pack)===profile?audio[profile.cues[n]]??null:null,
   draw(ctx,n,x,y,d,{shadowed=false}={}){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d)||shadowed&&!red)return false;return drawNarutoBishaLayers(ctx,shadowed?red:image,m.cells,m.rows[n].layers,x,y,d,ox,oy);},
   dispose(){if(owned.delete(pack))image.close();}});owned.set(pack,profile);return pack;
 }catch{image?.close();return null;}
}
