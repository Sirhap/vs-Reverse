// Actual original mission/player/three source-bound opponent packs in Chromium.
export async function verifyNarutoUpperBisha({load,grant,mission,state,ok,fatal=false,early=false}){
 const [player,strike,clone,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","stock-arcade-naruto-upper-bisha","game-camera"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,upper=grant.p1.narutoUpperBisha,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),out=[];
 for(const life of early?[30,90,180,300]:[fatal?320:1000])for(const d of [1,-1]){
  let a=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing:d}),v=lane.beginTarget({x:1000+d*330,y,facing:-d,hp:life}),child=null;
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,v);
  const base={stage,camera,mode:20,actionEnabled:true,narutoUpperBisha:upper};
  const bad=player.retainArcadeNarutoGauges(a,mission,{qi:99.99}),input={super:true,up:true};
  ok(player.stepArcadeNarutoPlayer(bad,mission,v,input,base).actor.active!=="naruto-upper-bisha","under price");
  a=player.retainArcadeNarutoGauges(a,mission,{qi:100});ok(player.stepArcadeNarutoPlayer(a,mission,v,input,{...base,narutoUpperBisha:{...upper}}).boundary==="naruto-upper-bisha-source","forged source");
  const hits=[],sounds=[],positions=new Set(),bodyAbsent=[],flying=new Set();let anchor,deadAt,seen=false,snapshot=null,hurtY=null;
  for(let t=1;t<660;t++){
   const animation=t%2===0,prior=a.bishaState?.casterOnly,ctx={...base,tick:t,animation};
   const r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?input:{},ctx);ok(r&&!r.boundary,"caster step");a=r.actor;
   if(a.active==="naruto-upper-bisha"){seen=true;if(animation&&!a.bishaState.body)bodyAbsent.push(a.frame);
    if(a.bishaState.cueFrame===719)sounds.push(...upper.sounds(737,719).map(s=>s.length));
    if(a.bishaState.cueFrame===791){snapshot=v.x;ok(!clone.spawnNarutoUpperClone(upper,a,mission,{...v},grant.p2.stageTwo),"no substituted aim");child=clone.spawnNarutoUpperClone(upper,a,mission,v,grant.p2.stageTwo);ok(child&&child.x===v.x&&child.y===a.y-30.2&&!clone.spawnNarutoUpperClone(upper,a,mission,v,grant.p2.stageTwo),"author's target X and unscaled Y");anchor=[child.x,child.y];}
   }
   if(!prior){v=lane.advance(v,a,{action:"idle",left:false,right:false},ctx);}
   if(child){const old=child;child=clone.stepNarutoUpperClone(upper,child,ctx);if(!child)deadAt=old.frame+1;else{
    positions.add(child.x);if(child.cue)sounds.push(...upper.sounds(518,child.frame).map(s=>s.length));
    if(animation){const h=lane.sampleClone(a,v,child);if(h){hits.push([h.frame,h.hitVO.id,h.hpAfter]);
     if((fatal||early)&&h.hpAfter===0){
      const death=await load("stock-arcade-naruto-upper-bisha-death"),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit:h,attacker:a,victim:v,clones:[child],autoEndRoundAble:true,endLocked:false,isTimerOver:false};
      ok(h.hitVO.id===(early?"sbs":"sbs2")&&!death.beginNarutoUpperBishaFatal({...args,clones:[{...child}]})&&!death.beginNarutoUpperBishaFatal({...args,isTimerOver:true}),"only live terminal clone");
      let z=death.beginNarutoUpperBishaFatal(args);ok(z&&death.ownsNarutoUpperBishaFatal(z)&&!death.ownsNarutoUpperBishaFatal({...z})&&!death.beginNarutoUpperBishaFatal(args),"signed final "+JSON.stringify({hit:h,a:[a.active,a.frame,a.isTouchBottom,a.x,a.y],v:[v.active,v.frame,v.isTouchBottom,v.x,v.y,v.hp],child:[child.symbol,child.frame]}));
      const ph=new Set(),floor=[],remaining=[];let gone=null;
      for(let j=1;j<800&&(z.phase!=="dead"||child);j++){
       ph.add(z.phase);const animation=j%4===0,r=death.advanceNarutoUpperBishaFatal(z,{animationTick:animation,speedPlus:.25,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});z=r.state;floor.push(...r.events.map(e=>e.soundId));
       if(child){const old=child;child=clone.stepNarutoUpperClone(upper,child,{stage,animation,speedPlus:.25});if(!child)gone=old.frame+1;
        else if(early&&animation){ok(!death.sampleNarutoUpperBishaLocked(z,{...child},a),"clone copy denied");const locked=death.sampleNarutoUpperBishaLocked(z,child,a);if(locked){
         ok(!death.claimNarutoUpperBishaLocked(locked.death,z,{...a},locked.hit)&&death.claimNarutoUpperBishaLocked(locked.death,z,a,locked.hit)&&!death.claimNarutoUpperBishaLocked(locked.death,z,a,locked.hit)&&!death.sampleNarutoUpperBishaLocked(z,child,a),"locked contact cannot be replayed");
         z=locked.death;remaining.push([child.frame,locked.hit.hitVO.id]);ok(z.actor.hp===0&&!z.actor.alive,"never revives");
        }}}
      }
      ok(gone===72&&z.phase==="dead"&&floor.join(",")==="16,22"&&Math.abs(z.actor.qi-26.4)<1e-7,"authentic fatal flight "+JSON.stringify({gone,phase:z.phase,floor,qi:z.actor.qi,ph:[...ph],at:[v.y,v.vecY,child?.frame]}));
      if(early)ok(remaining.length===11-hits.length&&remaining.at(-1)?.[0]===48&&remaining.at(-1)?.[1]==="sbs2","must finish original sequence "+JSON.stringify({life,hits,remaining}));
      out.push({d,life,hits,remaining,gone,ph:[...ph,z.phase],floor});break;
     }
     v=lane.beginHurt(h,v);ok(v,"original hurt");v=lane.retainGauges(v,{qi:v.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.13});if(h.hitVO.id==="sbs")hurtY=v.vecY;}}
   }}
   if(v.flyPhase)flying.add(v.flyPhase);if(t>5&&seen&&deadAt&&a.active==="move"&&v.active==="move")break;
  }
  if(fatal||early){ok(hits.at(-1)?.[2]===0,"final attained");continue;}
  ok(seen&&positions.size===1&&Math.abs(v.x-snapshot)>10&&deadAt===72&&sounds.length===21,"separate nonfollowing clone "+JSON.stringify({anchor,deadAt,n:sounds.length,positions:[...positions],x:v.x}));
  ok(bodyAbsent.join(",")===Array.from({length:70},(_,i)=>719+i).join(","),"original body disabled through F788");
  ok(hits.length===11&&hits.at(-1)[1]==="sbs2"&&v.hp===670&&hurtY===2&&Math.abs(a.qi-42.9)<1e-8&&Math.abs(v.qi-26.4)<1e-8&&flying.has("bounce")&&flying.has("get-up"),"original ten + final "+JSON.stringify({hits,qi:[a.qi,v.qi],flying:[...flying],hurtY,anchor,pose:v.pose}));
  out.push({d,anchor,deadAt,hits,qi:[a.qi,v.qi],flying:[...flying]});
 }return out;
}
