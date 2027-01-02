import {isOriginalByakuyaAirBisha} from "./original-stock-byakuya.mjs";
import {isOriginalToushirouNeutralBisha,isOriginalToushirouUpperBisha,isOriginalToushirouSuperBisha} from "./original-stock-toushirou.mjs";
import {isOriginalYinBisha} from "./original-stock-yin.mjs";
import {isOriginalIkkakuGroundBisha,isOriginalIkkakuUpperBisha,isOriginalIkkakuSuperBisha} from "./original-stock-ikkaku.mjs";
import {isOriginalIchigoNeixuBisha,isOriginalIchigoNeixuSuperBisha} from "./original-stock-ichigo-neixu.mjs";
import {isOriginalSasukeZySuperBisha,isOriginalSasukeZyGroundBisha,isOriginalSasukeZyUpperBisha} from "./original-stock-sasuke-zy.mjs";
import {isOriginalNarutoOneTailSI} from "./original-naruto-one-tail-si.mjs";
import {isOriginalNarutoOneTailWI} from "./original-naruto-one-tail-wi.mjs";
import {isOriginalNarutoOneTailI} from "./original-naruto-one-tail-i.mjs";
import {isOriginalKenpachiSuper,isOriginalKenpachiBisha} from './original-stock-kenpachi.mjs';
import {isOriginalUryuuBisha} from "./original-stock-uryuu.mjs";
import {isOriginalSasukeXzGroundBisha,isOriginalSasukeXzSuperBisha,isOriginalSasukeXzUpperBisha} from "./original-stock-sasuke-xz.mjs";
import {isOriginalIchigoZeroUpperBisha,isOriginalIchigoZeroGroundBisha} from "./original-stock-ichigo-zero.mjs";
import {isOriginalUlquiorraNeutralBisha,isOriginalUlquiorraUpperBisha,isOriginalUlquiorraAirBisha,isOriginalUlquiorraSuperBisha} from "./original-stock-ulquiorra.mjs";
import {isOriginalNarutoFourTailSI} from "./original-naruto-four-tail-si.mjs";
import {isOriginalNarutoFourTailI} from "./original-naruto-four-tail-i.mjs";
import {isOriginalNarutoFourTailWI} from "./original-naruto-four-tail-wi.mjs";
import {isOriginalChadSuperBisha,isOriginalChadNeutralBisha,isOriginalChadUpperBisha} from "./original-stock-chad.mjs";
import {isOriginalIchigoWanjieGroundBisha,isOriginalIchigoWanjieUpperBisha,isOriginalIchigoWanjieSuperBisha} from "./original-stock-ichigo-wanjie.mjs";
import {isOriginalNarutoFourTailWankai} from "./original-naruto-four-tail-wankai.mjs";
import {isOriginalNarutoWankai} from "./original-naruto-wankai.mjs";
import {isOriginalNarutoUpBisha} from "./original-naruto-up-bisha.mjs";
import {isOriginalStockIchigoHalfTransform} from "./original-stock-ichigo-half-transform.mjs";
import {isOriginalStockIchigoBankaiTransform} from "./original-stock-ichigo-bankai-transform.mjs";
// BlackBackView and bisha_face_mc (#926) are stage children, not cached EffectVOs.
// The authored SWF is not loaded or executed. All transforms refer to the signed trace.
import {isOriginalSasukeGroundBisha} from "./original-stock-sasuke-ground-bisha.mjs";
import {isOriginalSasukeBishaFace1} from "./original-stock-sasuke-bisha-face1.mjs";
import {isOriginalSakuraBishaFace1} from "./original-stock-sakura-bisha-face1.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isOriginalStockRukiaGroundBisha} from "./original-stock-rukia-ground-bisha.mjs";
import {isOriginalStockRukiaSuperBisha} from "./original-stock-rukia-super-bisha.mjs";
import {isOriginalNarutoGroundBisha} from "./original-naruto-ground-bisha.mjs";
import {isOriginalRenjiBishaFace} from "./original-stock-renji-bisha-faces.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {isOriginalIchigoSuperBisha} from "./original-stock-ichigo-super-bisha.mjs";
import {isOriginalKarinNeutralBisha,isOriginalKarinUpperBisha,isOriginalKarinSuperBisha} from "./original-stock-karin.mjs";
import {isOriginalDidalaBisha} from "./original-stock-didala.mjs";

const isKenpachiFace=p=>isOriginalKenpachiSuper(p,"super-opening")||isOriginalKenpachiBisha(p,'neutral-bisha')||isOriginalKenpachiBisha(p,'upper-bisha');
const toushirouFace=p=>isOriginalToushirouNeutralBisha(p)||isOriginalToushirouUpperBisha(p)||isOriginalToushirouSuperBisha(p);
import {isOriginalKonanBisha,isOriginalKonanAirBisha} from "./original-stock-konan.mjs";
const validFace=media=>isOriginalKonanAirBisha(media)||isOriginalKonanBisha(media)||isOriginalByakuyaAirBisha(media)||toushirouFace(media)||isOriginalYinBisha(media)||isOriginalIkkakuSuperBisha(media)||isOriginalIkkakuGroundBisha(media)||isOriginalIkkakuUpperBisha(media)||isOriginalIchigoNeixuSuperBisha(media)||isOriginalIchigoNeixuBisha(media)||isOriginalSasukeZySuperBisha(media)||isOriginalSasukeZyGroundBisha(media)||isOriginalSasukeZyUpperBisha(media)||isOriginalNarutoOneTailSI(media)||isKenpachiFace(media)||isOriginalNarutoOneTailWI(media)||isOriginalNarutoOneTailI(media)||isOriginalUryuuBisha(media,"super")||isOriginalUryuuBisha(media,"ground")||isOriginalUryuuBisha(media,"air")||isOriginalSasukeXzGroundBisha(media)||isOriginalSasukeXzUpperBisha(media)||isOriginalSasukeXzSuperBisha(media)||isOriginalIchigoZeroUpperBisha(media)||isOriginalIchigoZeroGroundBisha(media)||isOriginalUlquiorraNeutralBisha(media)||isOriginalUlquiorraUpperBisha(media)||isOriginalUlquiorraAirBisha(media)||isOriginalUlquiorraSuperBisha(media)||isOriginalNarutoFourTailSI(media)||isOriginalNarutoFourTailI(media)||isOriginalNarutoFourTailWI(media)||isOriginalChadSuperBisha(media)||isOriginalChadUpperBisha(media)||isOriginalChadNeutralBisha(media)||isOriginalIchigoWanjieSuperBisha(media)||isOriginalIchigoWanjieUpperBisha(media)||isOriginalIchigoWanjieGroundBisha(media)||isOriginalNarutoFourTailWankai(media)||isOriginalSasukeBishaFace1(media)||isOriginalSakuraBishaFace1(media)||isOriginalRenjiBishaFace(media)||isOriginalNarutoWankai(media)||isOriginalSasukeGroundBisha(media)||isOriginalNarutoUpBisha(media)||isOriginalNarutoGroundBisha(media)||isOriginalStockRukiaGroundBisha(media)||isOriginalStockRukiaSuperBisha(media)||isOriginalIchigoGroundBisha(media)||isOriginalIchigoSuperBisha(media)||isOriginalStockIchigoBankaiTransform(media)||isOriginalStockIchigoHalfTransform(media)||isOriginalDidalaBisha(media)||isOriginalKarinNeutralBisha(media)||isOriginalKarinUpperBisha(media)||isOriginalKarinSuperBisha(media);
const dir=new URL("../assets/stock-bisha-cut-in/",import.meta.url);
const manifestPin="88175024c36a35c8346f2743e07202a090cade2b4a092253e5f0029c8bef1ace";
const assets=new WeakMap(),states=new WeakSet(),freeze=Object.freeze;
export const isOriginalStockBishaCutIn=p=>assets.has(p);
// Borrow an already verified strip for the original Didala upper media; pack retains disposal ownership.
export function readStockBishaCutInStrip(pack){const a=assets.get(pack);return a?freeze({image:a.image,rows:freeze(a.rows.map(r=>freeze([...r])))}):null;}
export async function loadOriginalStockBishaCutIn({signal}={}){
  if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
  let image;
  try{
    const read=(path,mime,max)=>readWinnerAssetBytes(new URL(path,dir),mime,max,{signal});
    const raw=await read("manifest.json","application/json",6000);
    if(await winnerDigest(raw)!==manifestPin)throw Error("cut-in trace");
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-bisha-face/v1"||m.symbol!==926||m.first!==2||m.stop!==71||m.rows.length!==70||
       !m.rows.every(r=>r.length===14&&r.every(Number.isSafeInteger))||m.atlas.width!==800||m.atlas.height!==669)throw Error("cut-in source");
    const png=await read("strip.png","image/png",100000);
    if(await winnerDigest(png)!==m.atlas.sha256)throw Error("cut-in bitmap digest");
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==800||image.height!==669||signal?.aborted)throw Error("cut-in bitmap");
    const pack=freeze({dispose(){if(assets.delete(pack))image.close();}});
    assets.set(pack,{image,rows:m.rows});return pack;
  }catch{image?.close();return null;}
}
function state(s){states.add(s);return freeze(s);}
export function startStockBishaCutIn(casterX,targetX,zoom){
  if(!Number.isFinite(casterX)||(targetX!=null&&!Number.isFinite(targetX))||!Number.isFinite(zoom)||zoom<=0)throw new RangeError("Invalid display anchors");
  // #923 is empty until setFace inserts a 254x180 Bitmap. Right uses a negative scaleX.
  return state({stageAge:0,frame:2,childFrame:1,slot:targetX!=null&&casterX>targetX?2:1,y:100+100/zoom});
}
export function advanceStockBishaCutIn(s){
  if(!states.has(s))throw new TypeError("Expected a live cut-in");
  if(s.frame===71)return s;
  const age=s.stageAge+1;
  return state({...s,stageAge:age,frame:Math.min(71,age+2),childFrame:age+2===71?null:age%5+1});
}
function canvas(w,h){const c=new OffscreenCanvas(w,h);return c.getContext("2d",{willReadFrequently:true});}
// Black on its own is intentional from terminal face frame 71 until endBisha.
export function createStockBishaCutInPainter(pack,media,role){
  if(!assets.has(pack)||!validFace(media))return null;
   if(isOriginalUryuuBisha(media,"super")&&!["first","second"].includes(role))return null;
  const originalFace=isOriginalKonanAirBisha(media)||isOriginalKonanBisha(media)||isOriginalByakuyaAirBisha(media)?media.face("bisha"):toushirouFace(media)?media.face("bisha"):isOriginalYinBisha(media)?media.face("cutin"):isOriginalIkkakuSuperBisha(media)?media.face("bisha2"):(isOriginalIkkakuGroundBisha(media)||isOriginalIkkakuUpperBisha(media))?media.face("bisha1"):(isOriginalIchigoNeixuBisha(media)||isOriginalIchigoNeixuSuperBisha(media))?media.face(role):(isOriginalDidalaBisha(media)||isOriginalKarinNeutralBisha(media)||isOriginalKarinUpperBisha(media)||isOriginalKarinSuperBisha(media))?media.face("bisha"):(isOriginalSasukeZySuperBisha(media)||isOriginalSasukeZyGroundBisha(media)||isOriginalSasukeZyUpperBisha(media))?media.face("bisha"):isOriginalUryuuBisha(media,"super")?media.face(role):(isKenpachiFace(media)||isOriginalUryuuBisha(media,"ground")||isOriginalUryuuBisha(media,"air"))?media.face("bisha"):isOriginalSasukeXzGroundBisha(media)?media.face("face1"):(isOriginalSasukeXzUpperBisha(media)||isOriginalSasukeXzSuperBisha(media))?media.face("face2"):(isOriginalIchigoZeroUpperBisha(media)||isOriginalIchigoZeroGroundBisha(media)||isOriginalUlquiorraNeutralBisha(media)||isOriginalUlquiorraUpperBisha(media)||isOriginalUlquiorraAirBisha(media)||isOriginalUlquiorraSuperBisha(media)||isOriginalChadSuperBisha(media)||isOriginalChadNeutralBisha(media)||isOriginalChadUpperBisha(media))?media.face("bisha"):media.face;
  if(!originalFace)return null;
  const {width,height}=originalFace,raw=canvas(width,height),tint=canvas(width,height);raw.drawImage(originalFace,0,0);
  const pixels=raw.getImageData(0,0,width,height),scratch=tint.createImageData(width,height);
  let key;
  function face(r,g,b){
    if(!(r||g||b))return originalFace;
    const next=(r<<16)|(g<<8)|b;
    if(key!==next){
      const src=pixels.data,d=scratch.data;
      for(let i=0;i<d.length;i+=4){d[i]=src[i]+r;d[i+1]=src[i+1]+g;d[i+2]=src[i+2]+b;d[i+3]=src[i+3];}
      tint.putImageData(scratch,0,0);key=next;
    }
    return tint.canvas;
  }
  return freeze({draw(ctx,s){
    const a=assets.get(pack);if(!a||!validFace(media)||!states.has(s))return false;
    ctx.save();try{
      ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.fillStyle="black";ctx.fillRect(0,0,800,600);
      if(s.frame===71)return true;
      const [scale,bx,by,ex,ey,sy,lx,ly,rx,ry,alpha,r,g,b]=a.rows[s.frame-1];
      ctx.translate(0,s.y);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alpha/256;
      ctx.drawImage(a.image,0,(s.childFrame-1)*92,400,92,bx/20,by/20,800,184*scale/65536);
      ctx.save();try{
        ctx.translate((s.slot===1?lx:rx)/20,(s.slot===1?ly:ry)/20);
        ctx.scale(s.slot===1?1:-1,sy/65536);
        ctx.drawImage(face(r,g,b),0,0,254,180);
      }finally{ctx.restore();}
      ctx.drawImage(a.image,0,460,800,209,ex/20,(ey-241*scale/65536)/20,800,209*scale/65536);
      return true;
    }finally{ctx.restore();}
  }});
}
