// Called in a browser origin where the actual six loading jobs have completed.
export async function verifyNarutoGroundBishaControl({load,grant,mission,state,ok}){
 const [player,strike,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,pack=grant.p1.narutoGroundBisha,rows=[];
 const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts});
 for(const face of [1,-1])for(const far of [false,true]){
  let victim=lane.beginTarget({x:1000+(far?400:27)*face,y,facing:-face,hp:1000}),attacker=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing:face});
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
    hits.push([attacker.frame,hit.hitVO.id,hit.hpAfter]);victim=lane.beginHurt(hit,victim);ok(victim,"ordinary original victim");}
   if(t>5&&attacker.active==="move"&&victim.active==="move")break;
  }
  ok(attacker.active==="move"&&victim.active==="move"&&frames.has(615)&&frames.has(637)&&frames.has(638)&&frames.has(648)&&frames.has(704)&&frozen.size===1&&attacker.qi===0,"clock and single payment");
  ok(far?hits.length===0&&frames.has(694)&&!frames.has(651)&&!fly.size:hits.length>=3&&hits.at(-1)[1]==="bs"&&frames.has(651)&&frames.has(680)&&fly.has("bounce")&&fly.has("get-up"),"real justHit fork "+JSON.stringify({far,hits,frames:[...frames],fly:[...fly]}));
  rows.push({face,far,hits,frames:[...frames].length,frozen:[...frozen],fly:[...fly],sounds});
 }
 return rows;
}
