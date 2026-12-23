// Evaluated inside the real browser loader with the six-job one-shot claim.
export async function trialForestStrikes(q){
 const api=await import("./stock-arcade-candidate-strike.mjs"),{resolveStagePosition}=await import("./xianshi-stage.mjs");
 const {resources,receipts}=q,mission=resources.mission,entry=resources.p2.stageTwo,id=entry.id,opts={resources,receipts,mission,entry,input:{attack:true},enabled:true,preempted:false};
 const symbol={kakashi:642,lee:472,neji:539},speed={kakashi:10,lee:10,neji:8};
 const actor=(i,x,facing,walk=false)=>({...resolveStagePosition({x,y:317.85,facing,vecY:0},{stage:resources.map.stage}),
  id:i===1?"ichigo":id,actorSymbol:i===1?642:symbol[id],frame:walk?12:1,child:walk?0:2,pose:walk?"walk":"idle",actionState:0,actionLabel:walk?"走":"站立",
  vecX:walk?(i===1?6:speed[id])*facing:0,hitGap:0,cachedBodyFrame:walk?12:1,grounded:true,alive:true,energy:100,qi:0,hp:1000,hpMax:1000,isAllowBeHit:true,
  defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 const flags={hitEnabled:true,simultaneous:false,earlierContact:false},out=[];
 for(const seat of [1,2])for(const facing of [1,-1])for(const walk of [false,true]){
  const a=actor(seat,565,facing,walk),v=actor(3-seat,565+facing*21,-facing);const strike=api.openArcadeForestStrike({...opts,seat,attacker:a});
  if(!strike)throw Error("open "+id+" seat "+seat+" walk "+walk);
  if(api.openArcadeForestStrike({...opts,seat,attacker:{...a,platformContact:{...a.platformContact}}})||
    api.openArcadeForestStrike({...opts,seat,attacker:a,mission:{...mission}})||api.openArcadeForestStrike({...opts,seat,attacker:a,receipts:receipts.map(r=>({...r}))}))throw Error("forged owner admitted");
  let hit,prev=null,media=0;for(let t=0;t<40&&!hit;t++){
   strike.step({worldRan:true,animationTick:t%2===1});
   if(seat===2&&t%2===1){const pose=strike.read();if(pose.pose!=="idle"){const ctx=new OffscreenCanvas(190,160).getContext("2d");if(!entry.firstJ.draw(ctx,pose.frame,95,110,facing,0))throw Error("missing combat cel "+id+"/"+pose.frame);media++;}}
   if(strike.contact({...v,cachedBodyFrame:null},flags)||strike.contact({...v,platformContact:{...v.platformContact}},flags)||strike.contact({...v,x:1300},flags)||strike.contact(v,{...flags,simultaneous:true}))throw Error("false reaction");
   hit=strike.contact(v,flags);if(hit&&t%2!==1)throw Error("contact on nonanimation");prev=strike.read().frame;
  }
  if(!hit||!hit.rect?.width||strike.contact(v,flags)||api.claimArcadeCandidateHit({...hit},mission,entry,v)||api.claimArcadeCandidateHit(hit,mission,entry,{...v})||
    !api.claimArcadeCandidateHit(hit,mission,entry,v)||api.claimArcadeCandidateHit(hit,mission,entry,v))throw Error("lost or replayed hit "+id+" "+seat+" "+facing+" "+prev);
  out.push({seat,facing,walk,frame:hit.frame,hp:hit.hpAfter,power:hit.power,hurt:hit.hitVO.hurtTime,box:[hit.rect.width,hit.rect.height],x:hit.pushX,media});
  strike.retire();
 }
 return out;
}
