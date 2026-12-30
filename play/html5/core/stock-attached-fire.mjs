// Original EffectModel fire_ing (#73): follow struck fighter, loop 1–11,
// then play the native exit frames 13–22 on floor/stand/death.
export const startStockAttachedFire=(victim,center)=>({display:0,next:0,finished:false,x:victim?.x??center.x,y:victim?.y??center.y});
export function stepStockAttachedFire(state,animation,victim){
 if(!state)return null;
 const n={...state};
 if(victim){
  if(!n.finished&&[0,23,24].includes(victim.actionState)){n.finished=true;n.next=13;}
  if(!n.finished){n.x=victim.x;n.y=victim.y;}
 }
 if(animation){
  if(!n.finished&&n.next===12)n.next=1;
  if(n.next>=23)return null;
  n.display=n.next++;
 }
 return n;
}
export function drawStockAttachedFire(ctx,fire,state){
 if(!fire||!state)return false;
 const q=fire.read(73,state.display),c=q?.cell;if(!c)return false;
 ctx.save();try{
  ctx.globalCompositeOperation="lighter";ctx.translate(state.x,state.y);
  ctx.drawImage(q.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);
 }finally{ctx.restore();}
 return true;
}
