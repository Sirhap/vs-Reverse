// Signed Mode12 active Qi and energy bars. Only canonical original exported
// layers; standby faces, assist Ready, caption flash and full-Qi animation
// are not silently replaced with invented art.
import {isVerifiedOriginalBattleHud} from "./original-battle-hud.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
const f=Object.freeze,clamp=n=>Math.max(0,Math.min(1,n));
const blend=(old,next)=>Math.abs(next-old)<.01?next:old+(next-old)*.4;
export const createTeamActiveGauge=()=>f({qiProcess:0,energyProcess:1,fillFrame:1,flashTick:0,flashNext:2,flash:false,overload:false});
export function stepTeamActiveGauge(prev,actor,comicType){
 if(!prev||![0,1].includes(comicType)||!Number.isFinite(actor?.qi)||actor.qi<0||actor.qi>300||
    !Number.isFinite(actor.energy)||!Number.isFinite(actor.energyMax??100)||(actor.energyMax??100)<=0||actor.energy<0||actor.energy>(actor.energyMax??100))return null;
 const energyRate=actor.energy/(actor.energyMax??100),qiRate=Math.min(3,actor.qi/100);
 const qiProcess=blend(prev.qiProcess,qiRate),energyProcess=blend(prev.energyProcess,energyRate);
 const overload=actor.energyOverLoad===true,flash=!overload&&energyRate<.3;
 let {fillFrame,flashTick,flashNext}=prev;
 if(overload){fillFrame=2;flashTick=0;flashNext=2;}
 else if(flash){
   if(!prev.flash){flashTick=0;flashNext=2;}
   if(++flashTick>2){flashTick=0;fillFrame=flashNext;flashNext=flashNext===2?1:2;}
 }else if(prev.flash||prev.overload){fillFrame=1;flashTick=0;flashNext=2;}
 return f({qi:actor.qi,qiRate,qiProcess,qiCaptionFrame:Math.trunc(qiProcess)+1,qiSegments:f([clamp(qiProcess),clamp(qiProcess-1),clamp(qiProcess-2)]),
   qiFull:qiProcess>=3,energy:actor.energy,energyMax:actor.energyMax??100,energyRate,energyProcess,fillFrame,flashTick,flashNext,flash,overload,comicType});
}
const compose=(a,b)=>({x:a.x+(a.scaleX??1)*b.x,y:a.y+b.y,scaleX:(a.scaleX??1)*(b.scaleX??1)});
export function createStockTeamActiveGaugeHud(pack,resources){
 if(!isVerifiedOriginalBattleHud(pack)||!ownsStockTeamReadyReceipt(resources,resources?.receipt))return null;
 const {layout}=pack.manifest,qi=layout.qi,energy=layout.energy,assets=new Map(pack.manifest.assets.map(a=>[a.id,a]));
 const required=["qi-track","qi-border","qi-segment-1","qi-segment-2","qi-segment-3","qi-label-1","qi-label-2","qi-label-3","qi-label-4",
  "energy-track","energy-border","energy-fill-1","energy-fill-2","energy-caption-1","energy-caption-2"];
 if(qi.stableFrame!==15||layout.stableHpbarFrame!==25||layout.qiBarModeDefault!==0||required.some(id=>!assets.has(id)||!pack.images[id]))return null;
 let seats=[createTeamActiveGauge(),createTeamActiveGauge()],actorKeys=null,tick=0,valid=false;
 return f({step(battle,roster){
   if(!ownsStockTeamReadyReceipt(resources,resources.receipt)||battle?.mode!==12||roster?.groups?.length!==2){valid=false;return null;}
   const actors=[battle.p1,battle.p2],members=roster.groups.map((g,i)=>resources.teams[i][g.active]);
   if(members.some((m,i)=>!m||m.cacheKey!==actors[i]?.teamActorKey||m.id!==actors[i].id)){valid=false;return null;}
   const next=seats.map((g,i)=>stepTeamActiveGauge(g,actors[i],members[i].comicType));
   if(next.some(x=>!x)){valid=false;return null;}
   seats=next;actorKeys=f(members.map(m=>m.cacheKey));tick++;valid=true;return f([...seats]);
  },
  draw(ctx){
   if(!valid||!ctx||!ownsStockTeamReadyReceipt(resources,resources.receipt))return null;
   const draws=[];
   function draw(id,p,seat){
    const a=assets.get(id),im=pack.images[id],s=p.scaleX??1;
    if(s===0)return;
    ctx.save();
    try{ctx.translate(p.x,p.y);ctx.scale(s,1);ctx.drawImage(im,0,0,a.width,a.height,a.origin.x,a.origin.y,a.width,a.height);}
    finally{ctx.restore();}
    draws.push(f({id,seat,symbol:a.symbol,frame:a.frame??null,x:p.x,y:p.y,scaleX:s,width:a.width,height:a.height}));
   }
   for(const [i,g] of seats.entries()){
    const seat=i+1,root=energy.anchors[i],bar=compose(root,energy.barOffset);
    draw("energy-track",bar,seat);
    draw("energy-fill-"+g.fillFrame,compose(bar,{...energy.fillOffset,scaleX:g.energyProcess}),seat);
    draw("energy-border",bar,seat);
    draw("energy-caption-"+(g.comicType+1),compose(root,{...energy.captionOffset,scaleX:i===0?1:-1}),seat);
    const anchor=compose(qi.anchors[i],qi.barOffset);
    draw("qi-track",anchor,seat);
    for(const [j,fraction] of g.qiSegments.entries())if(fraction>0)draw("qi-segment-"+(j+1),compose(anchor,{...qi.fillOffset,scaleX:fraction}),seat);
    draw("qi-label-"+g.qiCaptionFrame,compose(anchor,{...qi.captionOffset,scaleX:i===0?1:-1}),seat);
    draw("qi-border",compose(anchor,qi.barBorderOffset),seat);
   }
   return f({mode:12,verified:true,scope:"original-active-team-qi-energy",tick,actorKeys,seats:f([...seats]),draws:f(draws),
    omitted:f(["reserve-portraits","assist-ready","energy-caption-flash","qi-full-overlay"])});
  }});
}
