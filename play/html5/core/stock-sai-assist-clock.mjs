// sai_fla.MainTimeline: actor F2..54; independent FighterAttacker #29 F1..27.
const freeze=Object.freeze,events=(...xs)=>freeze(xs),none=events();
const make=(type,frame,p={})=>freeze({type,frame,...p}),spawns=new WeakSet();
const portal=(frame,x,y)=>make("portal",frame,{symbol:776,sound:10,x,y});
export function createSai({ownerId,x,y,direct}){
 if(typeof ownerId!=="string"||!ownerId||![x,y].every(Number.isFinite)||![1,-1].includes(direct))throw TypeError("Sai owner");
 x-=30*direct;return freeze({ownerId,x,y,direct,frame:2,cinematic:false,active:true,events:events(portal(2,x,y))});
}
export function stepSai(a,{animation=false,source="world",target=null}={}){
 if(!animation||!a.active||source!==(a.cinematic?"effect":"world"))return a.events.length?freeze({...a,events:none}):a;
 const frame=a.frame+1,{x,y,direct,ownerId}=a;let emitted=none;
 if(frame===15)emitted=events(make("bisha",frame,{symbol:842,sound:8,x,y:y-50}),make("speed",frame,{ownerId,delta:5,seconds:5}));
 else if(frame===30)emitted=events(make("restore",frame));
 else if(frame===32){
  const e=make("ink",frame,{symbol:29,x:Number.isFinite(target?.x)?target.x:x,y:y+5,direct,ownerId});spawns.add(e);emitted=events(e);
 }else if(frame===33)emitted=events(make("shine",frame,{color:0}),make("sound",frame,{sound:30}));
 else if(frame===54)emitted=events(portal(frame,x,y),make("remove",frame,{parkedFrame:1}));
 return freeze({...a,frame,active:frame<54,cinematic:frame>=15&&frame<30,events:emitted});
}
export function createSaiInk(e){
 if(!spawns.has(e))throw TypeError("Authentic Sai spawn required");
 return freeze({ownerId:e.ownerId,x:e.x,y:e.y,direct:e.direct,frame:1,visible:true,active:true,hitActive:false});
}
export function stepSaiInk(ink,animation){
 if(!ink.active||animation!==true)return ink;
 const frame=ink.frame+1;return freeze({...ink,frame,active:frame<27,visible:frame<=22,hitActive:frame>=5&&frame<=20});
}
export function grantSaiSpeed(prior,ownerId,speed){
 if(!ownerId||!Number.isFinite(speed)||prior&&prior.remaining>0&&prior.ownerId!==ownerId)throw TypeError("Sai speed owner");
 const base=prior?.remaining>0?prior.base:speed;return freeze({ownerId,base,value:base+5,remaining:300});
}
export function stepSaiSpeed(prior,ownerId,ownerRendered){
 if(!prior||prior.remaining===0||prior.ownerId!==ownerId||ownerRendered!==true)return prior;
 const remaining=prior.remaining-1;return freeze({...prior,remaining,value:remaining===0?prior.base:prior.value});
}
