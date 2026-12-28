export async function verifyOneTailDownU({load,grant,mission,state,ok}){
 const [player,strike,cam,U,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-one-tail-down-u","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active==="naruto-yw-move")break;}
  ok(a.actorSymbol===1302&&a.active==="naruto-yw-move","actual one-tail");const warm=a;
  const step=(a,v,k,t,animation=t%2===0)=>{const r=player.stepArcadeNarutoPlayer(a,mission,v,k,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source down U "+r?.boundary);return player.captureArcadeNarutoRender(r.actor,mission);};
  const keys={down:true,skill:true},missing=player.stepArcadeNarutoPlayer(warm,mission,target,keys,{...ctx,tick:1,animation:false,resources:{...grant,p1:{...grant.p1,narutoFormDownU:null}}});ok(missing.boundary==="naruto-one-tail-down-u-source","no substitute");
  let at={};const trials=[];
  for(const gap of [20,110,-250]){
   let a=warm,v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000}),seen=false;const roots=new Set(),steels=new Set(),hits=[],cues=[],flight=new Set();
   for(let t=1;t<350;t++){
    const animation=t%2===0;a=step(a,v,t===1?keys:{},t);if(a.active==="naruto-yw-down-u"){seen=true;roots.add(a.frame);if(a.steel)steels.add(a.frame);if(a.formCue)cues.push(a.formCue);if(gap<0&&!at[a.frame])at[a.frame]=a;ok(U.ownsOneTailDownU(a,mission)&&!U.ownsOneTailDownU({...a},mission),"signed down U actor");}
    v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});if(v.flyPhase)flight.add(v.flyPhase);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const n=lane.beginHurt(h,v);ok(n&&n.actionState===22&&n.vecX===10*facing&&!n.vecY,"original Type3 horizontal heavy");v=lane.retainGauges(n,{qi:n.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});hits.push([h.frame,h.hitVO.id,h.hpAfter]);}}
    if(seen&&a.active==="naruto-yw-move"&&v.active==="move")break;
   }
   ok(roots.size===20&&cues.join()==="370,372,373"&&steels.size===9&&a.frame===1&&Math.abs(a.qi-(gap>0?20.2:10))<1e-7&&v.hp===(gap>0?940:1000)&&Math.abs(v.qi-(gap>0?4.8:0))<1e-7&&(gap>0?hits.length===1&&hits[0][0]===(gap===20?371:377)&&["beaten","fly","land","bounce","down","get-up"].every(p=>flight.has(p)):hits.length===0),"native down U "+JSON.stringify({gap,roots:[...roots],hits,cues,qi:a.qi,vhp:v.hp,vqi:v.qi,flight:[...flight]}));
   trials.push({gap,hits,cues,roots:[...roots],steels:[...steels],flight:[...flight],qi:a.qi,vqi:v.qi,vhp:v.hp});
  }
  const counters=[];
  for(const frame of [370,371,379,380]){
   const victim=player.retainArcadeNarutoGauges(at[frame],mission,{qi:10,energy:100,energyCooldown:0}),body=player.readArcadeNarutoPlayerBody(victim,mission);let proof;
   for(let gap=25;gap<=60&&!proof;gap+=2){let chad=lane.beginTarget({x:victim.x+facing*gap,y,facing:-facing,hp:1000});
    for(let t=1;t<=80;t++){const animation=t%2===0;chad=lane.advance(chad,victim,{action:t===1?"attack":"idle",left:false,right:false},{...ctx,tick:t,animation});const j=chad.candidateJ;if(!animation||j?.frame!==165)continue;
     const marker=grant.p2.stageTwo.firstJ.attackArea(j.frame,j.x,j.y,j.facing),rect=marker&&rects.stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},body);if(!rect)continue;
     const r=player.receiveArcadeNarutoMelee(victim,mission,grant.p2.stageTwo,j,{animation:true,attacker:chad});
     if(frame>=371&&frame<=379){ok(r?.hit?.kind==="steel"&&r.actor.hp===987&&r.actor.energy===92&&r.actor.qi===11.6&&r.actor.frame===frame&&r.actor.vec2X===-2*facing&&r.actor.steelContactFlash&&r.actor.hitGap===4,"actual steel");
      const n=step(r.actor,target,{},1,false);ok(Math.abs(n.x-(r.actor.x-facing))<1e-8&&n.vecX===0&&Math.abs(n.vec2X+1.4*facing)<1e-8,"secondary physical steel displacement");}
     else ok(r?.hit?.kind==="hit"&&r.actor.hp===980&&r.actor.frame===801&&!r.actor.steel,"actual no steel");
     proof={frame,enemy:j.frame,kind:r.hit.kind,hp:r.actor.hp,energy:r.actor.energy,qi:r.actor.qi};break;
    }}
   ok(proof,"actual candidate counter "+frame);counters.push(proof);
  }
  a=warm;const grants={};for(let t=1;t<=300;t++){a=step(a,target,a.formCut===3?{}:{attack:true},t);if(a.active==="naruto-yw-chain"&&a.formCut===3&&!grants[a.frame])grants[a.frame]=a;if(grants[191])break;}
  const branches=[];for(const frame of [180,181,190,191]){const base=grants[frame],r=step(base,target,keys,1,false),allowed=frame>=181&&frame<191;
   ok(allowed?r.active==="naruto-yw-down-u"&&r.frame===366&&Math.abs(r.x-base.x-base.vecX*.5)<1e-8&&r.vecX===0:r.active==="naruto-yw-chain","source J3 grant "+frame);branches.push([frame,r.active,r.frame,r.x-base.x]);}
  reports.push({facing,trials,counters,branches});
 }return reports;
}
