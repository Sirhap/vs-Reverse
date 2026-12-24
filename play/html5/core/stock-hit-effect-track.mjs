import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
// EffectView at 30Hz and source-quality shine, independent of
// fighter hitstop. The stage X and Y oscillators keep independent phases.
function drawSlice(ctx,image,c,marker,smooth) {
  const sw=c.sw??c.width,sh=c.sh??c.height;
  ctx.save();
  try {
    ctx.globalCompositeOperation=marker.add?"lighter":marker.blendMode==="lighten"?"lighten":marker.blendMode==="hard-light"?"hard-light":"source-over";
    ctx.imageSmoothingEnabled=smooth;
    ctx.translate(marker.x,marker.y);
    if(marker.facing===-1)ctx.scale(-1,1);
    if(marker.rotation)ctx.rotate(marker.rotation*Math.PI/180);
    ctx.drawImage(image,c.sx,c.sy,sw,sh,c.x,c.y,c.width??sw,c.height??sh);
  } finally { ctx.restore(); }
}

function shakeAxis(){
  let power=0, offset=0, frame=0, direction=1, decay=0;
  function reset(){power=offset=frame=decay=0;direction=1;}
  return {
    reset,
    add(value){
      if(!value)return;
      if(!power){direction=Math.sign(value);power=Math.trunc(Math.abs(value));}
      else power+=Math.trunc(Math.abs(value)/2);
    },
    retime(duration){decay=Math.max(1,Math.ceil(power/((duration>0?duration:500)/1000*30)));},
    advance(){
      if(power<=0)return;
      offset=power*direction;
      if(frame%2===0){
        power-=decay;
        if(power<decay){reset();return;}
      }
      direction=-direction;
      frame++;
    },
    shift:()=>offset,
  };
}

export function createStockHitEffectTrack(sample,{spliceOnExpiry=false,stackShine=false,quality=loadStockQuality()}={}){
  const profile=stockQualityProfile(quality);
  let effects=[],white=[],cueIds=[];
  const x=shakeAxis(),y=shakeAxis();
  function reset(){effects=[];white=[];cueIds=[];x.reset();y.reset();}
  function startShake(xPower,yPower,duration){
    x.add(xPower);y.add(yPower);
    // Source EffectCtrl.shake recalculates decay for each axis on either cue.
    x.retime(duration);y.retime(duration);
  }
  return Object.freeze({
    reset,startShake:(power,duration)=>startShake(0,power,duration),
    startShakeX:(power,duration)=>startShake(power,0,duration),
    mark:marker=>effects.push(marker),
    flash:(alpha=.2)=>{
      if(!stackShine)white=[];
      if(white.length>3)white.shift();
      white.push(Math.round(alpha*100));
    },
    cue:id=>{cueIds.push(id);if(cueIds.length>32)cueIds.shift();},
    advance(animation){
      const loss=stockShineLoss(profile,animation);
      if(loss)for(let i=0;i<white.length;i++){
        white[i]-=loss;
        if(white[i]<=5)white.splice(i,1);
      }
      if(animation!==true)return;
      if(spliceOnExpiry){
        // EffectCtrl walks forward; removeEffect splices synchronously.
        // The newly shifted neighbor is not visited on this callback.
        for(let i=0;i<effects.length;i++){
          const effect=effects[i];
          effect.age++;
          if(sample(effect)==null)effects.splice(i,1);
        }
      }else effects=effects.filter(e=>{e.age++;return sample(e)!=null;});
      x.advance();y.advance();
    },
    draw(ctx){for(const e of effects){const row=sample(e);if(row?.cell)drawSlice(ctx,row.image,row.cell,e,profile.smooth);}},
    shine(ctx,offsetY=y.shift()){
      if(!white.length)return;
      ctx.save();
      try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#fff";
        for(const alpha of white){
          ctx.globalAlpha=alpha/100;ctx.fillRect(0,offsetY,800,600);
        }}
      finally{ctx.restore();}
    },
    shiftX:x.shift,shiftY:y.shift,
    witness:()=>Object.freeze({effects:Object.freeze(effects.map(e=>Object.freeze({
      source:e.source,frame:Math.max(1,e.age),x:e.x,y:e.y,rotation:e.rotation,...(e.owner?{owner:e.owner}:{}),
    }))),shine:(white[0]??0)/100,shakeY:y.shift(),cues:Object.freeze(cueIds.slice())}),
  });
}
