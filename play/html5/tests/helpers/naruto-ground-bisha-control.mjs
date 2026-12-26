// Called in a browser origin where the actual six loading jobs have completed.
export async function verifyNarutoGroundBishaControl({load,grant,mission,state,ok,fatal=false,early=false}){
 const [player,strike,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,pack=grant.p1.narutoGroundBisha,rows=[];
 const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts});
 for(const face of [1,-1])for(const far of fatal||early?[false]:[false,true])for(const life of early?[10,30,60,210,240]:[fatal?300:1000]){
  let victim=lane.beginTarget({x:1000+(far?400:27)*face,y,facing:-face,hp:life}),attacker=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing:face});
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),attacker,victim);
  const base={stage,camera,mode:20,actionEnabled:true,narutoGroundBisha:pack,bishaJustHit:id=>lane.justHit(victim,id)};
  const ctrl={super:true},weak=player.retainArcadeNarutoGauges(attacker,mission,{qi:99.99});
  ok(player.stepArcadeNarutoPlayer(weak,mission,victim,ctrl,{...base,animation:false}).actor.active!=="naruto-ground-bisha","99.99 qi refusal");
  attacker=player.retainArcadeNarutoGauges(attacker,mission,{qi:100});
  ok(!player.stepArcadeNarutoPlayer({...attacker},mission,victim,ctrl,base)&&player.stepArcadeNarutoPlayer(attacker,mission,victim,ctrl,{...base,narutoGroundBisha:{...pack}}).boundary==="naruto-ground-bisha-source","reject forged pack or actor");
  const frames=new Set(),hits=[],frozen=new Set(),fly=new Set(),sounds=[];
  for(let t=1;t<=430;t++){
   const c={...base,animation:t%2===0,tick:t},prior=attacker.bishaState?.casterOnly;
   const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,t===1?ctrl:{},c);ok(r&&!r.boundary,"original ground I "+r?.boundary);attacker=r.actor;
   if(attacker.active==="naruto-ground-bisha"){frames.add(attacker.frame);if(attacker.bishaState?.cueFrame)sounds.push(...pack.sounds(attacker.frame).map(s=>s.length));}
   if(!prior){victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);if(victim.flyPhase)fly.add(victim.flyPhase);}
   if(attacker.bishaState?.casterOnly)frozen.add(attacker.x+":"+victim.x+":"+victim.frame);
   const hit=!prior&&lane.sample(attacker,victim,{animation:c.animation,opposingPair:true});if(hit){
    ok(!lane.sample({...attacker},victim,{animation:true,opposingPair:true})&&!lane.sample(attacker,{...victim},{animation:true,opposingPair:true}),"forged marker/body refused");
    hits.push([attacker.frame,hit.hitVO.id,hit.hpAfter]);
    if(early&&hit.hpAfter===0){
     const death=await load("stock-arcade-naruto-bisha-early-death"),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,attacker,victim,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
     ok(!death.beginArcadeNarutoBishaEarlyFatal({...args,attacker:{...attacker}})&&!death.beginArcadeNarutoBishaEarlyFatal({...args,endLocked:true}),"unowned first contact");
     let z=death.beginArcadeNarutoBishaEarlyFatal(args);ok(z&&!death.beginArcadeNarutoBishaEarlyFatal(args)&&!death.ownsArcadeNarutoBishaEarlyFatal({...z}),"one-time early death "+JSON.stringify(hits));
     const residual=[],cues=[],initialQi=z.actor.qi;
     for(let j=1;j<=850&&z.phase!=="dead";j++){
      const tick=j%2===0,old=z;const v=player.stepArcadeNarutoPlayer(attacker,mission,z.actor,{}, {...c,tick:t+j,animation:tick,actionEnabled:false,bishaJustHit:id=>z.phase==="beaten"&&z.actor.lastHurtId===id});
      ok(v&&!v.boundary,"original winner continues");attacker=v.actor;
      const step=death.advanceArcadeNarutoBishaEarlyFatal(old,{animationTick:tick,speedPlus:.5,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});
      z=step.state;cues.push(...step.events.map(e=>e.soundId));
      if(tick){const h=death.sampleArcadeNarutoBishaLocked(z,attacker);if(h){
       ok(!death.sampleArcadeNarutoBishaLocked(z,attacker)&&!death.claimArcadeNarutoBishaLocked(h.death,z,{...attacker},h.hit)&&death.claimArcadeNarutoBishaLocked(h.death,z,attacker,h.hit)&&!death.claimArcadeNarutoBishaLocked(h.death,z,attacker,h.hit),"no replay");
       residual.push([h.hit.frame,h.hit.hitVO.id,h.hit.power]);z=h.death;
      }}
     }
     ok(z.phase==="dead"&&z.actor.hp===0&&!z.actor.alive&&z.lockedFinal&&z.lockedCount===residual.length&&residual.at(-1)?.[1]==="bs"&&attacker.qi===0&&Math.abs(z.actor.qi-initialQi-residual.reduce((n,h)=>n+h[2]*.08,0))<1e-7&&cues.join(",")==="16,22","genuine residual charge and flight "+JSON.stringify({life,hits,residual,cues,phase:z.phase,initialQi,qi:z.actor.qi}));
     rows.push({face,life,first:hits.at(-1),residual,cues,qi:z.actor.qi});break;
    }
    if(fatal&&hit.hpAfter===0){
     const death=await load("stock-arcade-naruto-down-j-death"),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,attacker,victim,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
     ok(hit.hitVO.id==="bs"&&!death.beginArcadeNarutoDownJFatal(args)&&!death.beginArcadeNarutoGroundBishaFatal({...args,attacker:{...attacker}})&&!death.beginArcadeNarutoGroundBishaFatal({...args,isTimerOver:true}),"genuine terminal type-5 bisha only");
     let z=death.beginArcadeNarutoGroundBishaFatal(args),first=z;ok(z&&death.ownsArcadeNarutoGroundBishaFatal(z)&&!death.ownsArcadeNarutoDownJFatal(z)&&!death.ownsArcadeNarutoType5Fatal({...z})&&!death.beginArcadeNarutoGroundBishaFatal(args),"one-time original bisha death "+JSON.stringify({exists:!!z,actor:[attacker.active,attacker.frame,attacker.grounded,attacker.inAir,attacker.isTouchBottom,attacker.isTouchSide,attacker.x,attacker.y,attacker.bishaState?.hit?.vo===hit.hitVO],target:[victim.id,victim.active,victim.hp,victim.grounded,victim.inAir,victim.isTouchBottom,victim.isTouchSide,victim.x,victim.y],hit,stage:[stage.left,stage.right,stage.playerBottom]}));
     const ph=new Set(),cues=new Set();for(let i=0;i<800&&z.phase!=="dead";i++){
      ph.add(z.phase);const r=death.advanceArcadeNarutoType5Fatal(z,{animationTick:i%4===0,speedPlus:.25,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});z=r.state;for(const e of r.events)cues.add(e.soundId);
     }
     ok(z.phase==="dead"&&first.actor.vecX===10*face&&first.actor.vecY===0&&first.actor.qi===8&&[...cues].join(",")==="16,22"&&!z.actor.alive,"source pull-up stages and death");
     rows.push({face,hits,phases:[...ph,z.phase],floor:[...cues],qi:attacker.qi});break;
    }
    victim=lane.beginHurt(hit,victim);ok(victim,"ordinary original victim");}
   if(t>5&&attacker.active==="move"&&victim.active==="move")break;
  }
  if(fatal||early){ok(hits.at(-1)?.[2]===0,"reach actual terminal");continue;}
  ok(attacker.active==="move"&&victim.active==="move"&&frames.has(615)&&frames.has(637)&&frames.has(638)&&frames.has(648)&&frames.has(704)&&frozen.size===1&&attacker.qi===0,"clock and single payment");
  ok(far?hits.length===0&&frames.has(694)&&!frames.has(651)&&!fly.size:hits.length>=3&&hits.at(-1)[1]==="bs"&&frames.has(651)&&frames.has(680)&&fly.has("bounce")&&fly.has("get-up"),"real justHit fork "+JSON.stringify({far,hits,frames:[...frames],fly:[...fly]}));
  rows.push({face,far,hits,frames:[...frames].length,frozen:[...frozen],fly:[...fly],sounds});
 }
 return rows;
}
