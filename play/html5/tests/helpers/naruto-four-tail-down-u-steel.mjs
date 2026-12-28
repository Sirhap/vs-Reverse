// Full original ordinary contact ownership, not a fabricated VO or direct HP write.
export async function verifyFourTailDownUSteel({load,grant,mission,state,ok}){
 const [player,strike,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const entry=grant.p2.stageTwo,stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),rows=[];
 for(const facing of [1,-1]){
  let v=lane.beginTarget({x:1000+facing*30,y,facing:-facing,hp:1000}),a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing},1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,v),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  let receipt=null;const gaps=new Set(),x0=a.x,frames=new Set();
  for(let t=1;t<100;t++){
   const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{down:true,skill:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"steel action");a=player.captureArcadeNarutoRender(r.actor,mission);
   v=lane.advance(v,a,{action:t===1?"attack":"idle",left:false,right:false},{...ctx,tick:t,animation});
   if(animation&&v.candidateJ&&!receipt){const h=player.receiveArcadeNarutoMelee(a,mission,entry,v.candidateJ,{animation,attacker:v});
    if(h){ok(!h.boundary&&h.hit.kind==="steel"&&h.hit.actionFrame>=404&&h.hit.actionFrame<=410,"authentic steel contact");receipt=h.hit;a=h.actor;ok(a.steelContactFlash&&a.hitGap===4&&!a.canBeHit&&a.active==="naruto-sw-down-u","keep action and glow");}}
   if(receipt)gaps.add(a.hitGap);if(a.active==="naruto-sw-down-u")frames.add(a.frame);if(receipt&&a.active==="naruto-sw-move")break;
  }
  ok(receipt&&a.hp===987&&a.qi===11.6&&receipt.energyAfter===92&&receipt.energyBefore===100&&receipt.hpAfter===987&&gaps.has(4)&&gaps.has(0)&&a.active==="naruto-sw-move"&&a.frame===1&&a.x*facing<x0*facing,"ground steel source numbers "+JSON.stringify({a,receipt,gaps:[...gaps]}));
  rows.push({facing,actionFrame:receipt.actionFrame,hp:[receipt.hpBefore,receipt.hpAfter],energy:[receipt.energyBefore,receipt.energyAfter],qi:[receipt.qiBefore,receipt.qiAfter],secondary:receipt.vec2X,gaps:[...gaps],frames:[...frames]});
 }return rows;
}
