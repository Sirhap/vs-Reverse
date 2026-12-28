export async function verifyOneTailDownJ({load,grant,mission,state,ok}){
 const [player,strike,cam,J,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-one-tail-down-j","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active==="naruto-yw-move")break;}
  ok(a.actorSymbol===1302&&a.active==="naruto-yw-move","one-tail source");const warm=a,keys={down:true,attack:true},at={},trials=[],counters=[],branches=[];
  const step=(a,v,k,t,animation=t%2===0)=>{const r=player.stepArcadeNarutoPlayer(a,mission,v,k,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source down J "+r?.boundary);return player.captureArcadeNarutoRender(r.actor,mission);};
  const missing=player.stepArcadeNarutoPlayer(warm,mission,target,keys,{...ctx,tick:1,animation:false,resources:{...grant,p1:{...grant.p1,narutoFormDownJ:null}}});ok(missing.boundary==="naruto-one-tail-down-j-source","no substitute");
  for(const gap of [55,110,-250]){
   a=warm;let v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000}),seen=false;const roots=new Set(),steels=new Set(),hits=[],cues=[],flight=new Set(),missing=[];
   for(let t=1;t<350;t++){
    const animation=t%2===0;a=step(a,v,t===1?keys:{},t);
    if(a.active==="naruto-yw-down-j"){seen=true;roots.add(a.frame);if(a.steel)steels.add(a.frame);if(a.formCue)cues.push(a.formCue);if(gap<0&&!at[a.frame]&&a.cachedBodyFrame===a.frame)at[a.frame]=a;ok(J.ownsOneTailDownJ(a,mission)&&!J.ownsOneTailDownJ({...a},mission),"signed down J");if(a.cachedBodyFrame===a.frame&&!player.readArcadeNarutoPlayerBody(a,mission))missing.push(a.frame);}
    v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});if(v.flyPhase)flight.add(v.flyPhase);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const n=lane.beginHurt(h,v);ok(n&&n.actionState===22&&n.vecX===10*facing&&n.vecY===0,"original horizontal heavy");v=lane.retainGauges(n,{qi:n.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});hits.push([h.frame,h.power,h.hpAfter]);}}
    if(seen&&a.active==="naruto-yw-move"&&v.active==="move")break;
   }
   ok(roots.size===18&&cues.join()==="229"&&steels.size===6&&a.frame===1&&Math.abs(a.x-warm.x-149.5*facing)<1e-7&&Math.abs(a.qi-(gap>0?44:10))<1e-7&&v.hp===(gap>0?800:1000)&&(gap>0?hits.length===1&&hits[0][0]>=231&&hits[0][0]<=233&&v.qi===16&&["beaten","fly","land","bounce","down","get-up"].every(p=>flight.has(p)):hits.length===0&&v.qi===0)&&[...new Set(missing)].join()==="235,236,237,238,239,240","native down J "+JSON.stringify({gap,hits,cues,steels:[...steels],missing,roots:[...roots],flight:[...flight],qi:a.qi,vhp:v.hp}));
   trials.push({gap,hits,cues,roots:[...roots],steels:[...steels],flight:[...flight],qi:a.qi,vqi:v.qi,vhp:v.hp,dx:a.x-warm.x});
  }
  for(const frame of [228,229,234,235,240,241]){
   const victim=player.retainArcadeNarutoGauges(at[frame],mission,{qi:10,energy:100,energyCooldown:0}),body=player.readArcadeNarutoPlayerBody(victim,mission);if(frame>=235&&frame<=240){ok(!body,"missing authored body");counters.push({frame,missing:true});continue;}let proof;
   for(let gap=25;gap<=60&&!proof;gap+=2){let chad=lane.beginTarget({x:victim.x+facing*gap,y,facing:-facing,hp:1000});
    for(let t=1;t<=80;t++){const animation=t%2===0;chad=lane.advance(chad,victim,{action:t===1?"attack":"idle",left:false,right:false},{...ctx,tick:t,animation});const j=chad.candidateJ;if(!animation||j?.frame!==165)continue;
     const marker=grant.p2.stageTwo.firstJ.attackArea(j.frame,j.x,j.y,j.facing),rect=marker&&rects.stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},body);if(!rect)continue;
     const r=player.receiveArcadeNarutoMelee(victim,mission,grant.p2.stageTwo,j,{animation:true,attacker:chad});if(frame>=229&&frame<235){ok(r?.hit?.kind==="steel"&&r.actor.hp===987&&r.actor.energy===92&&r.actor.qi===11.6&&r.actor.frame===frame&&r.actor.vec2X===-2*facing&&r.actor.vecX===15*facing,"original moving steel");const n=step(r.actor,target,{},1,false);ok(Math.abs(n.x-r.actor.x-6.5*facing)<1e-8&&n.vecX===15*facing,"primary + secondary physics");}
     else ok(r?.hit?.kind==="hit"&&r.actor.hp===980&&r.actor.frame===801,"ordinary nonsteel");proof={frame,kind:r.hit.kind,hp:r.actor.hp};break;
    }}
   ok(proof,"actual incoming "+frame);counters.push(proof);
  }
  a=warm;const grants={};for(let t=1;t<=300;t++){a=step(a,target,a.formCut===3?{}:{attack:true},t);if(a.active==="naruto-yw-chain"&&a.formCut===3&&!grants[a.frame])grants[a.frame]=a;if(grants[191])break;}
  for(const frame of [180,181,190,191]){const base=grants[frame],r=step(base,target,keys,1,false),allowed=frame>=181&&frame<191;ok(allowed?r.active==="naruto-yw-down-j"&&r.frame===224&&Math.abs(r.x-base.x-base.vecX*.5)<1e-8&&r.vecX===0:r.active==="naruto-yw-chain","source J3 grant "+frame);branches.push([frame,r.active,r.frame,r.x-base.x]);}
  reports.push({facing,trials,counters,branches});
 }return reports;
}
