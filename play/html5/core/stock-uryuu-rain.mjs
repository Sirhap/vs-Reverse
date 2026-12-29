import {uryuuGuard} from "./stock-uryuu-defense.mjs";
// Original #387 standing S+U spawns independent #207 at F434. Its F6
// stop is a movie pause only, not a velocity stop; real floor triggers F7.
import {isOriginalUryuuDownU,isOriginalUryuuRainArrow} from "./original-stock-uryuu.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
const F=Object.freeze,owns=new WeakMap(),spawned=new WeakSet(),seal=(p,s)=>(owns.set(s,p),F(s));
const vo=F({zh21:F({id:"zh21",power:50,hitType:6,hitx:0,hity:20,hurtTime:500,hurtType:0,isBreakDef:false}),zh2:F({id:"zh2",power:100,hitType:5,hitx:0,hity:-8,hurtTime:1000,hurtType:0,isBreakDef:true})});
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function enterUryuuDownU(pack,a,input,{enabled=false}={}){
 if(!enabled||!isOriginalUryuuDownU(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
    ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.down||!input.skill||input.up||input.attack||input.super||input.left||input.right||
     !(a.active==="move"&&a.pose==="idle"&&a.actionState===0||uryuuGuard.hasGrant(a)))return null;
 return seal(pack,{frame:400,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionState:11,actionLabel:"招2",vecX:0,vecY:0,dampingX:0,dampingY:0,qiDelta:0,soundFrame:null,fire:false});
}
export function stepUryuuDownU(pack,a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!isOriginalUryuuDownU(pack)||owns.get(a)!==pack)throw TypeError("authentic original down U required");
 if(!worldRan)return a;
 const frame=a.frame+Number(animation),s={...a,x:constrainedX,frame,qiDelta:animation&&frame===401?5:0,soundFrame:animation&&[403,409,428].includes(frame)?frame:null,fire:animation&&frame===434};
 if(frame===444)return F({...s,frame:1,pose:"idle",actionState:0,actionLabel:"站立"});
 return seal(pack,s);
}
export function spawnUryuuRain(root,pack,a,target){
 if(!isOriginalUryuuDownU(root)||!isOriginalUryuuRainArrow(pack)||owns.get(a)!==root||a.frame!==434||!a.fire||spawned.has(a)||
    ![target?.x,target?.y].every(Number.isFinite))return null;
 spawned.add(a);
 return seal(pack,{symbolId:207,sourceFrame:434,frame:1,phase:"fall",x:target.x,y:target.y-500,facing:a.facing,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,isAlive:true,inAir:true,platformContact:null,armed:false,attacking:true,spent:F([]),soundFrame:null,event:null});
}
export function stepUryuuRain(pack,a,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!isOriginalUryuuRainArrow(pack)||owns.get(a)!==pack)throw TypeError("authentic original rainfall state required");
 if(!worldRan)return a;
 let q={...stepStockJumpPhysics(a,{stage,speedPlus,actorSpeedPlus:speedPlus}),event:null,soundFrame:null};
 // FighterAttackerCtrler.render observes real floor after velocity; does
 // gotoAndPlay("击地") before renderAnimate on the same world callback.
 if(a.armed&&!q.inAir){Object.assign(q,{armed:false,phase:"land",frame:7,event:"land-shake"});}
 if(!animation||q.phase==="fall"&&q.frame===6)return seal(pack,q);
 q.frame++;
 if(q.frame===2)q.vecY=30;
 if(q.frame===3)q.armed=true;
 if(q.frame===8)q.soundFrame=8;
 if(q.frame===13)q.attacking=false;
 if(q.frame===31)return null;
 return seal(pack,q);
}
export function sampleUryuuRain(pack,a,target){
 if(!isOriginalUryuuRainArrow(pack)||owns.get(a)!==pack||!a.attacking||!target)return null;
 const hitVO=vo[pack.attackLabel(a.frame)],m=rect(pack.attackArea(a.frame,a.x,a.y,a.facing));if(!hitVO||!m||a.spent.includes(hitVO.id))return null;
 const r=stockSecondJIntersection(m,rect(target));return r?{hitVO,rect:r}:null;
}
export function advanceUryuuRainPair(entry,pair,world,{sourceOwner=pair?.p2,body}={}){
 if(entry?.id!=="uryuu"||world?.mode!==40||!isOriginalUryuuRainArrow(entry.uryuuRainArrow)||!isOriginalUryuuDownU(entry.uryuuDownU)||typeof body!=="function")return pair;
 const pack=entry.uryuuRainArrow,root=entry.uryuuDownU,owner=pair.p2,list=[...(owner.uryuuRain??[])],spawn=spawnUryuuRain(root,pack,sourceOwner?.uryuuDownU,pair.p1);
 if(spawn)list.push(spawn);
 const moved=list.map(a=>stepUryuuRain(pack,a,{animation:world.animation,stage:world.stage,speedPlus:world.speedPlus??.5})).filter(Boolean);
 let p1=pair.p1,p2=owner,contacts=[...(pair.contacts??[])],freeze=pair.freeze??0;
 if(world.animation&&!contacts.some(c=>c.target==="p1")&&p1.alive&&p1.cachedBodyFrame===p1.frame&&(p1.hitGap??0)===0&&p1.canBeHit!==false&&p1.isAllowBeHit!==false){
  for(let i=0;i<moved.length;i++){
   const a=moved[i],h=sampleUryuuRain(pack,a,body(p1));if(!h||p1.hp<=h.hitVO.power)continue;
   const z=h.hitVO.hity,vY=p1.inAir&&z<=0?z-3:!p1.inAir&&z<0?z-6:z;
   const hit=F({id:h.hitVO.id,kind:"hit",attacker:"p2",target:"p1",sourceFrame:434,detachedSymbol:207,childFrame:a.frame,hitVO:h.hitVO,hitType:h.hitVO.hitType,hpBefore:p1.hp,hpAfter:p1.hp-h.hitVO.power,hitRect:h.rect,hitCenter:F({x:h.rect.x+h.rect.width/2,y:h.rect.y+h.rect.height/2}),hurtVelocity:F({x:0,y:vY})});
   contacts.push(hit);moved[i]=seal(pack,{...a,spent:F([...a.spent,h.hitVO.id])});
   p1={...beginSasukeXzJ4Hurt(p1,hit),isAllowBeHit:false,qi:Math.min(300,p1.qi+h.hitVO.power*.08)};
   p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};freeze=Math.max(freeze,24);break;
  }
 }
 return {...pair,p1,p2:{...p2,uryuuRain:F(moved)},contacts:F(contacts),freeze};
}
