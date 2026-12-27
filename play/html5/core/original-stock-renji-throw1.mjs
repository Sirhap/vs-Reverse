// The two original #696 throws share the sh2 catch and original waveforms,
// not the hit windows, end markers, pose sources or cue timing.
import {isOriginalRenjiJ23,isOriginalRenjiDirectionJ} from "./original-stock-renji.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const owned=new WeakMap(),F=Object.freeze,none=F([]),hits=F({
 sh2:F({id:"sh2",power:0,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true}),
 sh12:F({id:"sh12",power:50,hitType:3,hitx:7,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false}),
 sh22:F({id:"sh22",power:150,hitType:6,hitx:5,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false})
});
const specs=[null,
 {bytes:568,pin:"7f348a32f37563eb7f69805cf841ea43b40828844ccfc25c3138a02cac5d1067",validator:isOriginalRenjiJ23},
 {bytes:651,pin:"24b4165a0cd037f942e55d8541e5c900310c88c2805c79bd25c2e07f1ab281f5",validator:isOriginalRenjiDirectionJ}
];
function live(p,kind){const s=owned.get(p);return !!s&&s.kind===kind&&isOriginalRenjiJ23(s.j23)&&specs[kind].validator(s.art);}
export const isOriginalRenjiThrow1=p=>live(p,1),isOriginalRenjiThrow2=p=>live(p,2);
export const loadOriginalRenjiThrow1=({j23,signal}={})=>load(1,j23,j23,signal);
export const loadOriginalRenjiThrow2=({j23,direction,signal}={})=>load(2,j23,direction,signal);
async function load(kind,j23,art,signal){
 const spec=specs[kind],url=new URL("../assets/stock-renji-throw"+kind+"/manifest.json",import.meta.url);
 if(!isOriginalRenjiJ23(j23)||!spec.validator(art)||url.origin!==globalThis.location?.origin||signal?.aborted)return null;
 try{
  const raw=await readWinnerAssetBytes(url,"application/json",spec.bytes,{signal});if(await winnerDigest(raw)!==spec.pin||signal?.aborted)return null;
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),cues={};
  for(const [f,ids] of Object.entries(m.cues)){const pair=ids.map(n=>j23.sound(n));if(pair.some(c=>!c))return null;cues[f]=F(pair);}
  const row=f=>live(pack,kind)&&Number.isInteger(f)&&f>=m.start&&f<=m.returnFrame?m.rows[f-m.start]:null;
  const pack=F({
   draw(ctx,f,x,y,face){const r=row(f);return !!r&&art.draw(ctx,r[0],x,y,face);},
   bodyArea(f,x,y,face){const r=row(f);return r?art.bodyArea(r[0],x,y,face):null;},
   attack(f,x,y,facing){const marker=row(f)?.[1];if(!marker)return null;const [id,dx,dy,width,height]=marker;
    const rect=stockSecondJWorldRect({x:dx,y:dy,width,height},{x,y,facing});return rect?F({hitVO:hits[id],rect:F(rect)}):null;},
   cues(f){return Number.isInteger(f)&&live(pack,kind)?cues[f]??none:none;},dispose(){owned.delete(pack);}
  });owned.set(pack,{kind,j23,art});return pack;
 }catch{return null;}
}
