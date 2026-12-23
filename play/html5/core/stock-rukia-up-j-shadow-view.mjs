// ShadowEffectView.as: EffectCtrl samples the completed actor BEFORE this
// wall's actions. addChildAt(bitmap,0) paints newest first, underneath actors.
import {isOriginalStockRukiaUpJ} from "./original-stock-rukia-up-j.mjs";
import {isStockRukiaNarutoPracticeReceipt} from "./stock-rukia-naruto-practice.mjs";
export function createRukiaUpJShadowView(pack){
  if(!isOriginalStockRukiaUpJ(pack))throw new TypeError("Signed Up+J shadow media required");
  return createRukiaShadowView({image:pack.shadow.image,find:pack.shadow.find,
    start:e=>e.type==="up-j-shadow-start"&&e.frame===306,end:e=>e.type==="up-j-shadow-end"&&e.frame===317});
}
// Caller authenticates its own display package; all triggers must come
// from a real two-seat receipt. All three actions share ShadowEffectView.
export function createRukiaShadowView({image,find,start,end}){
  let active=false,retained=false,addCounter=0,tick=0,serial=0;
  const cels=[];
  return Object.freeze({
    advance(pulse,actor){
      if(!pulse)return;
      tick++;
      if(!retained)return;
      if(!active&&!cels.length){retained=false;return;}
      if(active&&addCounter++>1){
        addCounter=0;
        const {frame,childFrame,x,y,facing}=actor;
        if(!find(frame,childFrame)||![1,-1].includes(facing)||![x,y].every(Number.isFinite))
          throw new Error("Missing signed Rukia afterimage sample");
        cels.push({id:++serial,sourceFrame:frame,childFrame,x,y,facing,capturedAtFx:tick,alpha:.8});
      }
      for(let i=0;i<cels.length;i++){
        cels[i].alpha-=.1;
        if(cels[i].alpha<=0)cels.splice(i,1); // source skips shifted successor
      }
    },
    consume(receipt){
      if(!isStockRukiaNarutoPracticeReceipt(receipt))throw new TypeError("Owned training receipt required");
      for(const e of receipt.events){
        if(start(e)){if(!retained)addCounter=0;active=retained=true;}
        else if(end(e))active=false;
      }
    },
    read(){return Object.freeze({active,retained,fxTick:tick,paintOrder:Object.freeze(cels.slice().reverse().map(r=>Object.freeze({...r})))});},
    draw(ctx){
      for(let i=cels.length-1;i>=0;i--){
        const r=cels[i],c=find(r.sourceFrame,r.childFrame);
        ctx.save();
        try{ctx.globalAlpha=r.alpha;ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;
          ctx.translate(r.x,r.y);ctx.scale(r.facing,1);
          ctx.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{ctx.restore();}
      }
    },
  });
}
