export async function verifyFourTailAirHurt({load,grant,mission,state,ok}){
 const [player,strike,cam,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const warm=a;
  const step=(a,k,t)=>{const r=player.stepArcadeNarutoPlayer(a,mission,target,k,{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"source hurt "+r?.boundary);return player.captureArcadeNarutoRender(r.actor,mission);};
  for(const kind of ["jump","air-j","air-u","grounded-air-j"]){
   a=warm;let started=false;const candidates=[],grounded=kind==="grounded-air-j";
   for(let t=1;t<180;t++){let k=t===1?{jump:true}:{};if(!started&&kind!=="jump"&&a.active==="naruto-sw-jump"&&a.inAir){k=kind==="air-j"||grounded?{attack:true}:{skill:true};started=true;}
    a=step(a,k,t);if(a.inAir!==grounded&&a.active==="naruto-sw-"+(grounded?"air-j":kind)&&a.cachedBodyFrame===a.frame)candidates.push(a);
    if(a.active==="naruto-sw-move"&&t>10)break;}
   let proof;
   for(const v0 of candidates){if(proof)break;const v=player.retainArcadeNarutoGauges(v0,mission,{qi:0}),body=player.readArcadeNarutoPlayerBody(v,mission);
    for(let gap=25;gap<=60&&!proof;gap+=2){let chad=lane.beginTarget({x:v.x+facing*gap,y,facing:-facing,hp:1000});for(let t=1;t<=80;t++){
     const animation=t%2===0;chad=lane.advance(chad,v,{action:t===1?"attack":"idle",left:false,right:false},{...ctx,tick:t,animation});
     const j=chad.candidateJ;if(!animation||j?.frame!==165)continue;
     const marker=grant.p2.stageTwo.firstJ.attackArea(j.frame,j.x,j.y,j.facing),rect=marker&&rects.stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},body);if(!rect)continue;
     const r=player.receiveArcadeNarutoMelee(v,mission,grant.p2.stageTwo,j,{animation:true,attacker:chad});ok(r?.actor&&r.hit.sourceAction===(grounded?"naruto-four-tail-hurt":"naruto-four-tail-air-hurt")&&r.actor.hp===980&&r.actor.qi===1.6&&r.actor.frame===940&&r.actor.vecY===(grounded?0:-3)&&r.actor.actionState===21&&!r.actor.fourAirJState&&!r.actor.fourAirUState,"actual incoming counter "+JSON.stringify(r));
     let n=r.actor,roots=new Set(),minY=n.y,fall=false,land=false;
     for(let i=1;i<250;i++){n=step(n,{},i);roots.add(n.frame);minY=Math.min(n.y,minY);fall||=n.active==="naruto-sw-jump"&&n.inAir;land||=n.move?.evidence?.event==="land";if(n.active==="naruto-sw-move"&&n.frame===1)break;}
     ok(n.active==="naruto-sw-move"&&n.frame===1&&roots.has(947)&&n.hp===980&&n.qi===1.6&&(grounded?minY===v.y:minY<v.y)&&!n.fourAirSpent&&n.y===y,"ordinary air counter recovery "+JSON.stringify({n,roots:[...roots],minY}));
     proof={kind,origin:[v.frame,v.x,v.y,v.vecX,v.vecY],enemy:j.frame,hit:r.hit,minY,roots:[...roots],fall,land,end:[n.frame,n.y,n.hp,n.qi]};break;
    }}
   }
   ok(proof,"real original incoming airborne contact "+kind+" "+JSON.stringify(candidates.map(a=>[a.frame,a.y])));reports.push({facing,...proof});
  }
 }return reports;
}
