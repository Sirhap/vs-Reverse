import {isVerifiedOriginalGarraAssist,findOriginalGarraAssistCell} from "./original-garra-assist.mjs";
import {isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {createStockGarraAudio} from "./stock-garra-audio.mjs";
import {createStockGarraAssist,advanceStockGarraAssist,createStockGarraDetached,advanceStockGarraDetached} from "./stock-garra-assist-state.mjs";
import {resolveStockGarraStandingContact} from "./stock-garra-assist-contact.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";

export function createLocalStockGarraRuntime({art,audioPack,hitAudio,visual,getSfxGain,independent=false}){
  if(!isVerifiedOriginalGarraAssist(art)||!isVerifiedOriginalGarraAudio(audioPack)||
    typeof hitAudio?.playHit!=="function"||typeof visual?.read!=="function")throw new TypeError("Original Garra resources required");
  const audio=createStockGarraAudio(audioPack,{getSfxGain});
  let garra=null,child=null,fzqi=100,events=[],hit=null,effects=[],shines=[],shake=null,shiftY=0;
  function addEffect(kind,x,y,rotation=0){effects.push({kind,x,y,rotation,age:0});}
  function consume(next,target){
    garra=next;
    for(const e of next.events){
      events.push(e);audio.playEvent(e);
      if(e.type==="garra-portal")addEffect("portal",e.x,e.y);
      else if(e.type==="garra-cinematic-start")addEffect("flash",e.x,e.y);
      else if(e.type==="garra-shine")shines.push({color:"#906038",alpha:16,blend:"darken"});
      else if(e.type==="garra-detach")child=createStockGarraDetached(e);
    }
  }
  function beforeWorld(world,state){
    events=[];hit=null;
    for(const e of shines)e.alpha-=2;
    shines=shines.filter(s=>s.alpha>5);
    if(world.animation){
      effects=effects.filter(e=>visual.read(e.kind,++e.age)!==null);
      if(shake){
        shiftY=shake.power*shake.dir;
        if(shake.age%2===0&&--shake.power<1){shake=null;shiftY=0;}
        else{shake.age++;shake.dir*=-1;}
      }
      if(garra?.cinematic)consume(advanceStockGarraAssist(garra,{source:"effect",animation:true}),state.p1);
    }
    return !!garra?.cinematic;
  }
  // FighterMain.renderFzQi belongs to the owner, not the assistant actor.
  // Bisha can animate only that fighter while the rest of the world is stopped.
  function advanceOwnerMeter(animation){fzqi=Math.min(100,fzqi+(animation&&fzqi<100?.2:0));}
  function driveWorld(state,keys,actionEnabled){
    const owner=state.p2;
    const ready=actionEnabled&&owner.id==="naruto"&&owner.alive&&owner.active==="move"&&owner.actionState===0&&
      owner.grounded&&owner.y===570&&state.p1.id==="ichigo"&&!keys.up&&!keys.down&&!keys.attack&&!keys.jump&&!state.contacts?.length;
    if(!garra?.active&&fzqi>=100&&keys.assist&&ready){
      fzqi=0;
      events.push(Object.freeze({type:"garra-summon",fzqiBefore:100,fzqiAfter:0,owner:"p2"}));
      consume(createStockGarraAssist({ownerId:"p2",x:owner.x,y:owner.y,direct:owner.facing}),state.p1);
    }
    advanceOwnerMeter(state.animation);
    if(garra?.active&&!garra.cinematic&&state.animation)
      consume(advanceStockGarraAssist(garra,{source:"world",animation:true,target:state.p1}),state.p1);
    if(child?.active&&state.animation&&!garra?.cinematic)child=advanceStockGarraDetached(child,{animation:true});
  }
  function afterWorld(before,state,keys,actionEnabled){
    if(state.tick===before.tick||state.phase!=="battle")return state;
    if(!independent)driveWorld(state,keys,actionEnabled);
    if((independent?state.contacts.some(c=>c.target==="p1"):state.contacts.length)||garra?.cinematic)return state;
    const realHit=resolveStockGarraStandingContact(child,state.p1,{animation:state.animation});
    if(!realHit)return state;
    hit=realHit;
    addEffect("hit",hit.hitCenter.x,hit.hitCenter.y,Math.floor(Math.random()*360));
    hitAudio.playHit(hit);shines.push({color:"#fff",alpha:20,blend:"lighter"});
    shake={power:6,dir:1,age:0};
    const qi=(a,n)=>Math.min(300,(a.qi??0)+n);
    return {...state,p1:{...applyLocalStockHurt(state.p1,hit),qi:qi(state.p1,hit.targetQiDelta)},
      p2:{...state.p2,qi:qi(state.p2,hit.ownerQiDelta)},freeze:hit.freeze,contacts:Object.freeze([...state.contacts,hit])};
  }
  function draw(world){
    for(const [kind,s] of [["actor",garra],["attacker",child]])if(s?.visible){
      const c=findOriginalGarraAssistCell(art,kind,s.frame);
      if(!c)throw new Error("Missing admitted Garra cel");
      world.save();try{
        world.translate(s.x,s.y);world.scale(s.direct,1);
        world.drawImage(art.images[kind],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }finally{world.restore();}
    }
    for(const e of effects){
      const row=visual.read(e.kind,e.age), c=row?.cell;
      if(!c)continue;
      world.save();try{
        world.translate(e.x,e.y);
        if(e.rotation)world.rotate(e.rotation*Math.PI/180);
        world.imageSmoothingEnabled=false;
        world.globalCompositeOperation=row.blendMode==="add"?"lighter":"source-over";
        world.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }finally{world.restore();}
    }
  }
  return Object.freeze({beforeWorld,afterWorld,draw,advanceOwnerMeter,
    beforeContacts:independent?(pair,world,keys)=>{driveWorld({...pair,animation:world.animation},keys,world.actionEnabled);return {suppressContacts:!!garra?.cinematic};}:null,
    unlock(){audio.unlock();hitAudio.unlock();},
    drawShines(ctx){
      for(const s of shines){ctx.save();try{
        ctx.globalCompositeOperation=s.blend;ctx.globalAlpha=s.alpha/100;ctx.fillStyle=s.color;
        ctx.fillRect(0,shiftY,800,600);
      }finally{ctx.restore();}}
    },
    mapVisible:()=>!garra?.cinematic,shiftY:()=>shiftY,
    witness:()=>Object.freeze({verified:true,fzqi,frame:garra?.frame??null,visible:!!garra?.visible,
      x:garra?.x??null,y:garra?.y??null,direct:garra?.direct??null,black:!!garra?.cinematic,paused:!!garra?.cinematic,
      child,hit,stageShiftY:shiftY,shines:Object.freeze(shines.map(s=>Object.freeze({...s}))),
      visualEffects:Object.freeze(effects.map(e=>Object.freeze({...e,frame:visual.read(e.kind,e.age)?.frame??null}))),
      events:Object.freeze([...events])}),
    clearActor(){garra=child=hit=shake=null;events=[];effects=[];shines=[];shiftY=0;},
    destroy(){audio.destroy();hitAudio.destroy();art.dispose();visual.dispose?.();},
  });
}
