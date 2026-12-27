// FighterMcCtrler checks the JK chord before normal ground/air controls. Failed qi still consumes
// this poll; the two original movie clips share one FighterMain and its HP, qi and stamina.
const F=Object.freeze,tag=(type,more={})=>F({type,...more}),damp=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.9);
export function createIchigoTransformClock({valid,down,first,advance}){
 const own=new WeakMap();
function state(pack,data,events){const s=F({...data,events:F(events)});own.set(s,pack);return s;}
const is=(s,p)=>own.has(s)&&own.get(s)===p&&valid(p);
function poll(pack,a,held={}, {enabled=false,worldRan=true,paused=false,animation=false,constrainedX=a?.x}={}){
 if(!valid(pack)||!enabled||!worldRan||paused||held.attack!==true||held.jump!==true||Boolean(held.down)!==down||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||a.actorSymbol!=null&&a.actorSymbol!==642||
    ![1,-1].includes(a.facing)||![constrainedX,a.y,a.qi,a.vecX??0,a.vec2X??0].every(Number.isFinite)||a.qi<0||a.qi>300)return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0;
 const early=a.active==="attack"&&a.actionState===10&&a.actionLabel==="砍1"&&(a.frame===127||a.frame===128);
 if(!stand&&!early)return null;
 if(held.up)return !down&&early?F({consumed:true,state:null,reason:"missing-label"}):null;
 if(a.qi!==300)return F({consumed:true,state:null,reason:"insufficient-qi"});
 const v=a.vec2X??0,from=early?"early-j1":"stand",s={actor:642,outer:2,frame:first,pose:"wankai",allowBeHit:false,actionState:50,qi:0,x:constrainedX+((a.vecX??0)+v)*.5,y:a.y,facing:a.facing,vecX:0,vec2X:damp(v),casterOnly:false};
 const ev=[tag("request",{from,grantFrame:a.frame,cost:300})];if(animation)advance(pack,s,ev,tag);
 return F({consumed:true,state:state(pack,s,ev)});
}
function step(pack,prior,{animation=false,worldRan=true,paused=false,constrainedX=prior?.x}={}){
 if(!is(prior,pack)||prior.pose==="idle"||!Number.isFinite(constrainedX))return null;
 if(paused||!worldRan&&!prior.casterOnly)return prior;
 const s={...prior},ev=[];if(!s.casterOnly){s.x=constrainedX+s.vec2X*.5;s.vec2X=damp(s.vec2X);}
 if(animation)advance(pack,s,ev,tag);return state(pack,s,ev);
}
 return F({is,poll,step});
}
