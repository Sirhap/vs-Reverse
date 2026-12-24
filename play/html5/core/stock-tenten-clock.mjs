// Source Tenten root SWF and independent FighterBullet callbacks.
export const TENTEN_HITS=Object.freeze({
 atm1:Object.freeze({id:"atm1",power:10,hitType:1,hitx:2,hity:0,hurtTime:800,hurtType:0,isBreakDef:false}),
 atm2:Object.freeze({id:"atm2",power:50,hitType:6,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false}),
});
export function advanceTentenActor(a,media,emit,fire,retire){
 a.frame++;
 if(media.sound(a.frame))emit("sound",a,{frame:a.frame});
 if(a.frame===16){a.cinematic=true;emit("bisha",a,{symbol:842,sound:8,y:a.y-50});}
 if(a.frame===38){a.cinematic=false;emit("restore",a);}
 const spawn=media.spawn(a.frame);
 if(spawn)fire(spawn,a);
 if(a.frame===114){a.isAttacking=false;emit("end-act",a);}
 if(a.frame===117){emit("portal",a,{symbol:776,sound:10});emit("retire",a,{frame:117,parked:1});retire();}
}
export function advanceTentenBullet(s,b,stage,animation,emit){
 if(s.hittable){
  s.x+=(s.kind==="atm1"?20:30)*.5*s.direct;
  if(s.y>stage.playerBottom){s.hittable=false;s.frame=b.hit;emit("floor",s,{id:s.id});}
  else if(s.x>stage.right+20||s.x<stage.left-20||s.y>stage.bottom+20){emit("miss",s,{id:s.id});return false;}
 }
 if(animation){
  s.frame++;if(s.frame===b.loop)s.frame=1;
  else if(s.frame===b.remove){emit("bullet-retire",s,{id:s.id,frame:b.remove});return false;}
 }
 return true;
}
