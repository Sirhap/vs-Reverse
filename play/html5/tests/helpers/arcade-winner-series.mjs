// Exercise the source world/timer/result through two real time-outs. Idle P2
// is the fixture's input, not an assertion about a full arcade AI strategy.
export async function playWinnerSeries(mission,stage,base){
  const mod=name=>import(new URL(name+".mjs",base).href);
  const [{createStockRematchTimeResult},ending,trans,pose,{createLocalDuel,stepLocalDuel},{makeLocalStockStep},
    {pushLocalStockBodies,resolveLocalStockContacts},{createArcadeFirstStageActor}]=await Promise.all(
    ["stock-rematch-time-result-runtime","local-duel-result-flow","stock-settlement-stage","stock-winner-pose","local-duel-state","local-duel-actors","local-duel-contact","stock-rematch-intro-preview"].map(mod));
  const actors=createArcadeFirstStageActor(mission),noop=()=>{};
  const host=createStockRematchTimeResult({mode:20,mission,arcadeActors:actors,ending:{core:ending,play:noop},
    victory:{camera:trans,pose,play:noop},transition:{core:trans},roundUi:{play:noop}});
  const stepActor=makeLocalStockStep({capabilities:{p1:["walk","ground-j1"],p2:["walk"]}});
  let battle={...createLocalDuel({mode:20,createActor:actors,stage,fightTime:30}),arcadeMission:mission};
  let receipt=null,score=0;const hits=[];
  for(let i=0;i<8800&&!receipt;i++){
    const world={world:i,animation:i%2===0},opening=host.beforeWorld(world,battle),prior=battle;
    const fresh=battle.p2.hp===battle.p2.hpMax,dx=battle.p2.x-battle.p1.x;
    const p1=!fresh?{}:Math.abs(dx)>36?{left:dx<0,right:dx>0}:{attack:true};
    battle=stepLocalDuel(battle,[p1,{}],{stepActor,pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,starting:opening?.starting===true});
    for(const h of battle.contacts)if(h.attacker==="p1"&&h.hitVO){hits.push(h);score+=h.hitVO.power*(mission.keyMode===0?1:.8);}
    battle=host.afterWorld(battle,world,battle.tick!==prior.tick,prior);receipt=host.claimArcadeSeries();
  }
  if(!receipt||hits.length<2)throw Error("Two genuine time-over wins not reached: "+JSON.stringify({phase:battle.phase,hits:hits.length,hp:battle.p2.hp,clock:battle.clock.snapshot()}));
  return {receipt,score};
}
