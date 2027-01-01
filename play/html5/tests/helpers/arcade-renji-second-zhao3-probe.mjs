// Test-only controlled original AI row. No game state or engine clock writes.
// This module is imported into the real no-parameter browser fixture only.
export function createRenjiZhao3RollControl({lines,marker,idleBody}){
 const stats={calls:0,forwarded:0,high:0,move:[],chosen:null};
 let row=null;
 const world=(r,a)=>({left:a.x+r.x*a.facing-(a.facing<0?r.width:0),right:a.x+r.x*a.facing+(a.facing>0?r.width:0),top:a.y+r.y,bottom:a.y+r.y+r.height});
 const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 const ready=(a,b)=>a?.id==="naruto"&&a.actorSymbol===737&&b?.id==="renji"&&b.actorSymbol===696&&
   a.alive&&b.alive&&a.hp>140&&a.actionState===0&&a.pose==="idle"&&a.frame===1&&a.cachedBodyFrame===1&&a.vecX===0&&a.vecY===0&&
   a.isAllowBeHit&&b.actionState===0&&["idle","walk"].includes(b.pose)&&b.cachedBodyFrame===b.frame&&
   [a,b].every(v=>v.grounded&&!v.inAir&&v.isTouchBottom&&!v.isTouchSide&&!v.vec2X&&v.y===570)&&a.x<b.x&&a.facing===1&&b.facing===-1;
 function roll({g,mission,stack}){
  if(!g||mission?.index!==1||mission.p1?.fighter!=="naruto"||mission.p2?.fighter!=="renji"||mission.map!=="xianshi"||
    mission.aiLevel!==1||g.phase!=="battle"||!stack?.includes("sampleArcadeBleachSecondNeutral")){stats.forwarded++;return null;}
  const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
  stats.calls++;
  const a=g.p1,b=g.p2,gap=Math.abs(a.x-b.x);
  if(caller===lines.dash)row={tick:g.tick,skill:0,available:b.pose==="walk"?["skill2","zhao1","zhao3"]:b.pose==="idle"?["skill1","skill2","zhao1","zhao2","zhao3"]:[]};
  if(caller===lines.skill&&row?.tick===g.tick){
   const key=row.available[row.skill++];
   if(!stats.chosen&&key==="zhao3"&&ready(a,b)&&gap>=78&&gap<=96&&overlaps(world(marker,b),world(idleBody,a))){
    stats.chosen={tick:g.tick,key,roll:.001074,caller,skillIndex:row.skill,gap,p1:{x:a.x,frame:a.frame,pose:a.pose},p2:{x:b.x,frame:b.frame,pose:b.pose}};
    return stats.chosen.roll;
   }
  }
  // A close-range source move can restart an expired moveFrame hold, not
  // move an actor by itself. The AI source still checks direction/range.
  if(!stats.chosen&&caller===lines.move&&gap>96&&a.actionState===0&&b.actionState===0){
   stats.move.push({tick:g.tick,gap,roll:.15});return .15;
  }
  stats.high++;return .95;
 }
 return {roll,stats};
}
export function installRenjiZhao3Probe(config){
 const w=window,c=createRenjiZhao3RollControl(config),audio=[],draw={renji:0,narutoHurt:0},keys=[];
 const read=()=>w.bvnStockBleachSecondIntro?.ground;
 const old=Math.random;
 Math.random=()=>{const g=read(),mission=w.bvnStockArcadeEvidence?.mission,stack=Error().stack;
  const value=c.roll({g,mission,stack});return value===null?old():value;};
 const d=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
  const result=Reflect.apply(d,this,[image,...args]),g=read();
  if(g&&this.canvas.id==="duel"&&args.length===8){
   if(image.width===252&&image.height===3908&&g.p2.active==="renji-ground-u")draw.renji++;
   if(image.width===52&&image.height===160&&g.p1.active==="hurt")draw.narutoHurt++;
  }
  return result;
 };
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
  if(read()&&this.buffer&&!this.loop)audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
  return Reflect.apply(start,this,args);
 };
 for(const type of ["keydown","keyup"])addEventListener(type,e=>{if(e.isTrusted&&read()&&["KeyA","KeyD","KeyJ"].includes(e.code))keys.push([type,e.code]);});
 Object.defineProperty(w,"__bvnRenjiZhao3Fixture",{value:Object.freeze({read:()=>({stats:c.stats,audio,draw,keys,missionDraws:w.missionDraws})}),configurable:false});
}
