export async function verifyFourTailJump({load,grant,mission,state,ok}){
 const [player,strike,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*530,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const missing=player.stepArcadeNarutoPlayer(a,mission,target,{jump:true},{...ctx,tick:1,animation:false,resources:{...grant,p1:{...grant.p1,narutoFourJump:null}}});ok(missing.boundary==="naruto-four-tail-jump-source","no one-tail substitution");
  const warm=a,events=[],roots=new Set(),kids=new Set(),positions=[],launches=[];
  let requested=false,third=false,minY=y;
  for(let t=1;t<=500;t++){
   const j=a.move?.jumpState,dir={[facing===1?"right":"left"]:true};
   let jump=t===1;if(j?.inAir&&j.jumpGranted&&j.jumpTimes===1&&!requested){requested=true;jump=true;}
   if(j?.inAir&&j.jumpGranted&&j.jumpTimes===0&&!third){third=true;jump=true;}
   const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,target,{...dir,jump},{...ctx,tick:t,animation});ok(r&&!r.boundary,"source jump "+r?.boundary);a=r.actor;
   const e=a.move?.evidence;if(e?.event){events.push(e.event);if(["launch","air-launch"].includes(e.event))launches.push([e.event,a.frame,a.vecY,e.jumpTimes,a.x,a.y]);}
   if(a.active==="naruto-sw-jump"){
    ok(a.move.jumpState.fighter==="naruto_sw"&&a.actorSymbol===1858,"original form profile");roots.add(a.frame);
    if(a.frame===55||a.frame===63)kids.add(a.formChild);
    if(a.cachedBodyFrame===a.frame){const b=player.readArcadeNarutoPlayerBody(a,mission);ok(b&&Math.abs(b.right-b.left-30.63933792114258)<1e-7,"authored body");}
    if(a.inAir){minY=Math.min(minY,a.y);positions.push([a.frame,a.y,a.x,e.jumpTimes]);}
   }
   if(a.active==="naruto-sw-move"&&events.includes("idle"))break;
  }
  ok(requested&&third&&events.join()==="admit,launch,air-launch,land,idle"&&launches.map(x=>[x[1],x[2],x[3]].join()).join("|")==="55,-15,1|55,-15,0"&&a.frame===1&&a.y===y&&a.move.evidence.jumpTimes===2&&a.actorSymbol===1858&&minY<330&&kids.size===4&&roots.has(48)&&roots.has(63)&&(roots.has(75)||roots.has(76))&&roots.has(79)&&Math.sign(a.x-warm.x)===facing,"source double K "+JSON.stringify({events,launches,minY,roots:[...roots],kids:[...kids],end:a.frame,x:a.x,y:a.y,j:a.move?.evidence}));
  reports.push({facing,events,launches,minY,roots:[...roots],kids:[...kids],end:[a.x,a.y,a.frame]});
 }return reports;
}
