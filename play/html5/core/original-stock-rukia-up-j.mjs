// The #499 F306 composite uses different geometry and a different slash color
// transform from Air J. Never borrow that sheet or recolor browser pixels.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";

const root=new URL("../assets/",import.meta.url),owned=new WeakSet();
const source="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const pins=["26d68dd53610ee28812fa09915a45ff343c6e35f3b7ce63ec79ed67973581377",
  "c68e816b630e5118e0c19b0d93e1fefc63c6b8e95282607ab0bc72417ea6d150"];
export const isOriginalStockRukiaUpJ=pack=>owned.has(pack);
async function sheet(blue,signal){
  const pin=pins[+blue],dir="stock-rukia-up-j"+(blue?"-shadow/":"/");
  const bytes=await readWinnerAssetBytes(new URL(dir+"manifest.json",root),"application/json",20000,{signal});
  if(await winnerDigest(bytes)!==pin)throw new Error("Wrong Up+J manifest");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes)),{art}=m;
  if(m.sourceSha256!==source||m.actor!==499||m.form!==2||m.slashSymbol!==70||m.idleCallback!==329||
     m.visibleFrom!==(blue?306:302)||m.last!==(blue?316:328)||art.file!=="rukia.png"||
     art.width!==261||art.height!==3541||(blue?m.parentOffset.join()!=="0,100,255,0":m.parentOffset!==null))
    throw new Error("Wrong Up+J source");
  const cells=new Map();let i=0;
  for(let frame=m.visibleFrom;frame<=m.last;frame++){
    const slash=frame>=306&&frame<=310;
    for(let child=slash?1:0;child<=(slash?8:0);child++){
      const r=m.frames[i++];
      if(r?.frame!==frame||r.child!==child||![r.sx,r.sy,r.sw,r.sh].every(Number.isSafeInteger)||
         ![r.x,r.y].every(Number.isFinite)||r.sw<1||r.sh<1||r.sx<0||r.sy<0||
         r.sw!==r.width||r.sh!==r.height||r.sx+r.sw>art.width||r.sy+r.sh>art.height)
        throw new Error("Missing or invalid Up+J source cell");
      cells.set(frame*10+child,Object.freeze(r));
    }
  }
  if(m.frames.length!==i)throw new Error("Unexpected Up+J source cells");
  const raw=await readWinnerAssetBytes(new URL(dir+art.file,root),"image/png",60000,{signal});
  if(await winnerDigest(raw)!==art.sha256)throw new Error("Wrong Up+J pixels");
  const image=await createImageBitmap(new Blob([raw],{type:"image/png"}));
  if(image.width!==art.width||image.height!==art.height){image.close();throw new Error("Invalid Up+J bitmap");}
  return Object.freeze({manifest:pin,image,find:(f,c)=>Number.isInteger(f)&&Number.isInteger(c)&&c>=0&&c<=8?cells.get(f*10+c):undefined,
    dispose(){image.close();cells.clear();}});
}
export async function loadOriginalStockRukiaUpJ({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
  // Each loader owns its own allocations. Wait for siblings before releasing
  // on rejection so a late-resolving bitmap cannot outlive its cancelled job.
  const results=await Promise.allSettled([sheet(false,signal),sheet(true,signal),loadOriginalStockLightMagicHit()]);
  const [actor,shadow,impact]=results.map(r=>r.value);
  const close=()=>{for(const p of [actor,shadow,impact])p?.dispose();};
  if(signal?.aborted||!actor||!shadow||!impact){close();return null;}
  const pack=Object.freeze({actor,shadow,impact,readImpact(age){
    if(!Number.isInteger(age)||age<0||age>10)return null;
    return {image:impact.image,cell:impact.frames[Math.max(0,age-1)]};
  },dispose(){if(owned.delete(pack))close();}});
  owned.add(pack);return pack;
}
