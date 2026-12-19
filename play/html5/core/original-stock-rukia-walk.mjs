import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

// Set only to the independently verified offline export of original form F2.
const SWF_PIN="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const basePreset=Object.freeze({dir:"stock-rukia-walk",pin:"c91fc60faf82b2199ccd032532aa8808675a39b703e31828811fa3c325935401",
  groups:Object.freeze([["stand",1,16],["walk",10,15]])});
const firstJPreset=Object.freeze({dir:"stock-rukia-first-j",pin:"61a89b03731aa8deeb0ff629ecde6dfc20c14e1b1b8c75e1475c94654ea41766",
  groups:Object.freeze([["attack",149,20]])});
const jumpPreset=Object.freeze({dir:"stock-rukia-jump",pin:"58b8336ab2e3b9ff045df882c46d66373c2d798338cb6da852432013bafd7fe4",
  groups:Object.freeze([["jump",48,28]])});
const hurtPreset=Object.freeze({dir:"stock-rukia-hurt",pin:"0af21dc4fe41bc91c10e14879e20080673e4c716955b651c61826f96beca9695",
  groups:Object.freeze([["hurt",854,13]])});
const guardPreset=Object.freeze({dir:"stock-rukia-guard",pin:"7de47f80579b3faa2e9b3b967491cdb4b159f7ca25afa1ae0d1ada77f0457a99",
  groups:Object.freeze([["guard",[830,831,832,833,836],5]])});
const j2Preset=Object.freeze({dir:"stock-rukia-second-j",pin:"be1f834217bebcd064434aa12af7847dff917af961a4f955710e54750579622e",
  groups:Object.freeze([["chain",178,22]])});
const j3Preset=Object.freeze({dir:"stock-rukia-third-j",pin:"8d619c5944911f216a3d0d398e16ae7eec4c9c74d11b8b07aef2b7d7255ca04f",
  groups:Object.freeze([["finish",204,36]])});
const root=new URL("../original-assets/",import.meta.url);
export const loadOriginalStockRukiaWalk=()=>load(basePreset);
export const loadOriginalStockRukiaJ1=()=>load(firstJPreset);
export const loadOriginalStockRukiaJump=()=>load(jumpPreset);
export const loadOriginalStockRukiaHurt=()=>load(hurtPreset);
export const loadOriginalStockRukiaGuard=()=>load(guardPreset);
export const loadOriginalStockRukiaJ2=()=>load(j2Preset);
export const loadOriginalStockRukiaJ3=()=>load(j3Preset);
async function load(preset){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  let image;
  try{
    const meta=await readWinnerAssetBytes(new URL(preset.dir+"/manifest.json",root),"application/json",65536);
    if(await winnerDigest(meta)!==preset.pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(meta));
    const a=m.asset;
    if(a.path!==preset.dir+"/rukia.png"||m.source.sha256!==SWF_PIN||m.source.actorId!==499||m.source.outerFrame!==2||
       (preset===basePreset&&m.source.standingInitialChildFrame!==2)||
       !Number.isSafeInteger(a.width)||!Number.isSafeInteger(a.height)||a.width<1||a.height<1||
       !/^[0-9a-f]{64}$/.test(a.sha256))return null;
    const cells={};
    for(const [kind,first,count] of preset.groups){
      const rows=m.layout[kind];
      if(!Array.isArray(rows)||rows.length!==count)return null;
      cells[kind]=new Map();
      rows.forEach((r,i)=>{
        if(r.frame!==(Array.isArray(first)?first[i]:first+i)||((kind==="jump"||kind==="hurt"||kind==="guard")&&r.child!==0)||![r.x,r.y,r.width,r.height].every(Number.isFinite)||
           ![r.sx,r.sy,r.sw,r.sh].every(Number.isInteger)||r.sw<=0||r.sh<=0||
           r.width!==r.sw||r.height!==r.sh||r.sx<0||r.sy<0||r.sx+r.sw>a.width||r.sy+r.sh>a.height)
          throw new Error("Invalid Rukia frame bounds");
        cells[kind].set(r.frame,Object.freeze({...r}));
      });
    }
    const raw=await readWinnerAssetBytes(new URL(a.path,root),"image/png",2000000);
    if(await winnerDigest(raw)!==a.sha256)return null;
    image=await createImageBitmap(new Blob([raw],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height){image.close();return null;}
    return Object.freeze({image,manifest:preset.pin,initialChildFrame:2,find(kind,frame){return cells[kind]?.get(frame);},dispose(){image.close();}});
  }catch{image?.close();return null;}
}
