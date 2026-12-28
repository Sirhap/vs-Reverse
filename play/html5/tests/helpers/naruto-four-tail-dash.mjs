export async function verifyFourTailDash({load,grant,mission,state,ok}){
 const [player,strike,cam,dash,I,WI,SI,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-dash","stock-arcade-naruto-four-tail-i","stock-arcade-naruto-four-tail-wi","stock-arcade-naruto-four-tail-si","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const warm=player.retainArcadeNarutoGauges(a,mission,{qi:300,energy:100,energyCooldown:0,energyOverLoad:false}),controls={dash:true,[facing===1?"right":"left"]:true},at={},history=[];
  const missing=player.stepArcadeNarutoPlayer(warm,mission,target,controls,{...ctx,animation:false,resources:{...grant,p1:{...grant.p1,narutoFourDash:null}}});ok(missing.boundary==="naruto-four-tail-dash-source","no substitute dash");
  const no=player.stepArcadeNarutoPlayer(player.retainArcadeNarutoGauges(warm,mission,{energy:19,energyOverLoad:true}),mission,target,controls,{...ctx,animation:false});ok(no.actor.active!=="naruto-sw-dash","overload refuses");
  const overdraft=player.stepArcadeNarutoPlayer(player.retainArcadeNarutoGauges(warm,mission,{energy:19,energyOverLoad:false}),mission,target,controls,{...ctx,animation:false});ok(overdraft.actor.energy===0&&overdraft.actor.energyOverLoad,"one source overdraft");
  a=warm;for(let t=1;t<100;t++){
   const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?controls:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"source dash timeline "+r?.boundary);a=r.actor;
   if(!at[a.frame]||a.active==="naruto-sw-move")at[a.frame]=a;
   if(t===1||t%2===0)history.push([a.frame,a.fourDashState.child,a.vecX*facing,a.energy,a.canBeHit,a.isCross,a.fourDashState.shadow,(a.x-warm.x)*facing]);
   if(a.active==="naruto-sw-move")break;
  }
  ok(a.frame===1&&a.energy===80&&a.energyCooldown===13&&Math.abs((a.x-warm.x)*facing-262.5)<1e-8&&history.map(r=>r[0]).join()==="32,33,34,35,36,37,38,39,40,41,42,1"&&at[32].actionState===15&&!at[32].canBeHit&&at[33].vecX*facing===30&&at[33].isCross&&at[39].fourDashState.shadow&&!at[40].fourDashState.shadow&&at[41].dampingX===15&&at[41].canBeHit&&!at[41].isCross,"native dash clock "+JSON.stringify(history));
  const branches=[];
  for(const [api,keys,name,need] of [[I,{super:true},"naruto-sw-i",100],[WI,{up:true,super:true},"naruto-sw-wi",100],[SI,{down:true,super:true},"naruto-sw-si",300]]){
   const grantFn=api.hasFourTailIGrant??api.hasFourTailWIGrant??api.hasFourTailSIGrant;
   ok(!dash.hasFourTailDashBishaGrant({...at[33]})&&!dash.hasFourTailDashBishaGrant(at[32])&&dash.hasFourTailDashBishaGrant(at[33])&&dash.hasFourTailDashBishaGrant(at[40])&&!dash.hasFourTailDashBishaGrant(at[41]),"dash grant window");
   for(const frame of [32,33,40,41]){const start=player.retainArcadeNarutoGauges(at[frame],mission,{qi:need}),r=player.stepArcadeNarutoPlayer(start,mission,target,keys,{...ctx,animation:false});
    if(frame===32||frame===41){ok(r.actor.active==="naruto-sw-dash"&&r.actor.qi===need&&!grantFn(at[frame]),"no early/late super");continue;}
    ok(r.actor.active===name&&r.actor.qi===0&&r.actor.fourDashState.phase==="cancel"&&!r.actor.isCross&&!r.actor.isDashing&&r.actor.isApplyG&&r.actor.vecX===0&&Math.abs((r.actor.x-start.x)*facing-15)<1e-8,"consume exact bisha dash grant "+JSON.stringify(r.actor));branches.push([name,frame,r.actor.frame,r.actor.qi]);
   }
   const low=player.stepArcadeNarutoPlayer(player.retainArcadeNarutoGauges(at[36],mission,{qi:need-1}),mission,target,keys,{...ctx,animation:false});ok(low.actor.active==="naruto-sw-dash"&&low.actor.qi===need-1,"no qi keeps dash");
  }
  const counters=[];
  for(const frame of [33,41]){
   const victim=player.retainArcadeNarutoGauges(at[frame],mission,{qi:0}),body=player.readArcadeNarutoPlayerBody(victim,mission);let proof;
   for(let gap=25;gap<=55&&!proof;gap+=2){let chad=lane.beginTarget({x:victim.x+facing*gap,y,facing:-facing,hp:1000});
    for(let t=1;t<=80;t++){const animation=t%2===0;chad=lane.advance(chad,victim,{action:t===1?"attack":"idle",left:false,right:false},{...ctx,tick:t,animation});
     const j=chad.candidateJ;if(!animation||j?.frame!==165)continue;
     const marker=grant.p2.stageTwo.firstJ.attackArea(j.frame,j.x,j.y,j.facing),rect=marker&&rects.stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},body);if(!rect)continue;
     const received=player.receiveArcadeNarutoMelee(victim,mission,grant.p2.stageTwo,j,{animation:true,attacker:chad});
     if(frame===33)ok(!received,"actual source intersecting J invulnerability");
     else ok(received?.hit.kind==="hit"&&received.actor.hp===980&&received.actor.qi===1.6&&received.actor.active==="naruto-sw-hurt"&&received.actor.frame===940&&!received.actor.isCross&&!received.actor.isDashing,"actual vulnerable brake contact");
     proof={dashFrame:frame,opponentFrame:j.frame,rect,hit:received?.hit??null};break;
    }
   }
   ok(proof,"actual intersecting original Chad J at dash frame "+frame);counters.push(proof);
  }
  reports.push({facing,history,branches,counters,dx:(a.x-warm.x)*facing});
 }return reports;
}
