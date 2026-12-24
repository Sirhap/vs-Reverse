import {startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {isOriginalStockRukiaSuperBisha} from "./original-stock-rukia-super-bisha.mjs";
import {isOriginalStockRukiaSuperBishaAudio} from "./original-stock-rukia-super-bisha-audio.mjs";
import {isOriginalStockRukiaSuperEffects} from "./original-stock-rukia-super-effects.mjs";
import {isStockRukiaSuperBishaHit} from "./stock-rukia-super-bisha-hit.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {loadStockQuality,stockQualityProfile} from "./stock-effect-quality.mjs";
const freeze=Object.freeze;
function canvas(w,h){return new OffscreenCanvas(w,h).getContext("2d",{willReadFrequently:true});}
// FighterEffectCtrl uses a knockout yellow GlowFilter (20 × 20, strength 2,
// quality 1). Apply one separable box pass to the signed pose's actual alpha.
function glow(bitmap,c,color){
  const pad=10,W=c.sw+2*pad,H=c.sh+2*pad,g=canvas(W,H);g.drawImage(bitmap,c.sx,c.sy,c.sw,c.sh,pad,pad,c.sw,c.sh);
  const p=g.getImageData(0,0,W,H),a=p.data,tmp=new Uint16Array(W*H);
  for(let y=0;y<H;y++){let sum=0;for(let x=-pad;x<W;x++){
    if(x+pad<W)sum+=a[(y*W+x+pad)*4+3];if(x-pad>=0)sum-=a[(y*W+x-pad)*4+3];if(x>=0)tmp[y*W+x]=sum;}}
  for(let x=0;x<W;x++){let sum=0;for(let y=-pad;y<H;y++){
    if(y+pad<H)sum+=tmp[(y+pad)*W+x];if(y-pad>=0)sum-=tmp[(y-pad)*W+x];if(y<0)continue;
    const i=(y*W+x)*4;a[i]=a[i+1]=255;a[i+2]=color===0xffffff?255:0;a[i+3]=Math.min(255,sum/200)*(1-a[i+3]/255);}}
  g.putImageData(p,0,0);return g.canvas;
}
function blue(bitmap,c){
  const g=canvas(c.sw,c.sh);g.drawImage(bitmap,c.sx,c.sy,c.sw,c.sh,0,0,c.sw,c.sh);
  const p=g.getImageData(0,0,c.sw,c.sh);for(let i=2;i<p.data.length;i+=4)p.data[i]=255;
  g.putImageData(p,0,0);return g.canvas;
}
export function createStockRukiaSuperPlayback({art,audio,effects,cutIn,upJ,groundU}){
  if(!isOriginalStockRukiaSuperBisha(art)||!isOriginalStockRukiaSuperBishaAudio(audio)||!isOriginalStockRukiaSuperEffects(effects)||!upJ||!groundU)return null;
  const painter=createStockBishaCutInPainter(cutIn,art);if(!painter)return null;
  const fx=createStockHitEffectTrack(e=>e.source===690?upJ.readImpact(e.age):e.source===679?groundU.readImpact(e.age):effects.sample(e.source,e.age));
  const buffers={13:effects.sounds[13],26:effects.sounds[26]},segments={};
  for(const f of [726,729,785]){const id="super"+f,c=audio.cue(f);buffers[id]=c.buffer;segments[id]=c;}
  let face=null,ice=null;const glows=new Map(),blues=new WeakMap();
  const worldSmooth=stockQualityProfile(loadStockQuality()).smooth;
  return freeze({buffers,segments,ids:[13,26,"super726","super729","super785"],active:()=>!!face,drawBack(g){return painter.draw(g,face);},
    advance(anim,target){
      if(face)face=advanceStockBishaCutIn(face);fx.advance(anim);
      if(!ice)return;
      if(!ice.finished){
        if([23,24,0].includes(target.actionState)){ice.finished=true;ice.index=6;}else{ice.x=target.x;ice.y=target.y;}
      }
      if(anim){if(ice.index===24){ice=null;return;}if(ice.index===5)ice.index=1;ice.frame=1+ice.index++;}
    },
    consume(e,s,cam,play,shine){
      if(e.type==="super-bisha-start"&&(e.frame===729||e.chain==="shikai-super-bisha"&&e.frame===801)||e.type==="wankai-start"&&e.frame===1080){
        face=startStockBishaCutIn(s.p1.x,s.p2.x,cam.zoom);fx.mark({source:841,x:s.p1.x,y:s.p1.y-50,age:0,add:true});if(e.type==="super-bisha-start")play("super729");
      }else if(e.type==="super-bisha-end"&&(e.frame===767||e.chain==="shikai-super-bisha"&&e.frame===868)||e.type==="wankai-end"&&e.frame===1085)face=null;
      else if(e.type==="super-swing"&&(e.frame===726||e.frame===785||e.chain==="shikai-super-bisha"&&[798,870].includes(e.frame)))play("super"+(e.frame===798?726:e.frame===870?785:e.frame));
      else if(e.type==="super-shine")shine(e.frame,e.color,e.alpha);
    },
    contact(c,s,play,shine){
      if(!isStockRukiaSuperBishaHit(c))throw Error("Unsigned super hit");
      const e=c.effect,mark=(source,opt={})=>fx.mark({source,...c.hitCenter,age:0,add:true,...opt});
      mark(e.symbolId,e.randomRotation?{rotation:Math.random()*360}:{facing:c.effectFacing??1});play(e.soundId);
      if(e.shake)fx.startShake(e.shake.y,e.freezeMs);if(e.shine)shine(c.sourceFrame,e.shine.color,e.shine.alpha);
      if(e.special===48)ice={x:s.p2.x,y:s.p2.y,facing:s.p2.facing,index:0,frame:1,finished:false};
      if(c.breakFx){mark(679,{facing:c.breakFx.facing});play(6);fx.startShakeX(c.breakFx.shakeX,c.breakFx.shakeMs);}
    },
    glowBefore(g,a,c,image=art.image){if(!a.steel&&!a.superSteel||!c)return;let im=glows.get(c);if(!im){im=glow(image,c,a.superSteel?0xffff00:0xffffff);glows.set(c,im);}
      g.save();try{g.translate(a.x,a.y);g.scale(a.facing,1);g.drawImage(im,c.x-10,c.y-10);}finally{g.restore();}},
    victim(row){if(!row||!ice||ice.finished)return row;
      let cache=blues.get(row.image);if(!cache){cache=new Map();blues.set(row.image,cache);}
      const c=row.cell,key=[c.sx,c.sy,c.sw,c.sh].join("/");let im=cache.get(key);if(!im){im=blue(row.image,c);cache.set(key,im);}
      return {image:im,cell:{...c,sx:0,sy:0}};},
    draw(g){fx.draw(g);if(!ice)return;const row=effects.frame(48,ice.frame),c=row?.cell;if(!c)return;
      g.save();try{g.globalCompositeOperation="lighter";g.imageSmoothingEnabled=worldSmooth;g.translate(ice.x,ice.y);g.scale(ice.facing,1);
        g.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{g.restore();}},
    shiftX:fx.shiftX,shiftY:fx.shiftY,read:()=>freeze({face,ice:ice?freeze({...ice}):null,effects:fx.witness().effects})
  });
}
