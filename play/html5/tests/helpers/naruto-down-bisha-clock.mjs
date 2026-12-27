// Runs inside the six-receipt Chromium test. This is not default-menu input.
export async function verifyNarutoDownBishaClock({load,grant,mission,state,ok}){
 const [media,clock,player,strike,cam]=await Promise.all(["original-naruto-down-bisha","stock-arcade-naruto-down-bisha-clock","stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const pack=await media.loadOriginalNarutoDownBisha(),stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),out=[];
 try{
 for(const facing of [1,-1]){
  const a=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing}),v=lane.beginTarget({x:1000+facing*200,y,facing:-facing,hp:500}),moved=lane.beginTarget({x:v.x+100*facing,y,facing:-facing,hp:500});
  const actor=player.retainArcadeNarutoGauges(a,mission,{qi:300}),args={pack,mission,resources:grant,receipts:state.completedReceipts,actor,target:v,input:{down:true,super:true},actionEnabled:true};
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,v);
  const walked=player.stepArcadeNarutoPlayer(actor,mission,v,{right:true},{mode:20,stage,camera,tick:1,animation:true,actionEnabled:true}).actor;
  ok(walked.pose==="walk"&&!clock.beginNarutoDownBishaCast({...args,actor:walked}),"setMoveAction has no super grant");
  for(const bad of [{resources:{...grant}},{actor:{...actor}},{actor:player.retainArcadeNarutoGauges(a,mission,{qi:299.99})},{pack:{...pack}},{target:{...v}},{input:{up:true,super:true}},{actionEnabled:false}])ok(!clock.beginNarutoDownBishaCast({...args,...bad}),"bounded original cast");
  // Drive the actual J1→J2→J3 controller and inspect the original F178 grant.
  for(const at of [177,178,184,185]){
   let j=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing});j=player.retainArcadeNarutoGauges(j,mission,{qi:300});
   const opts={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,narutoChain:grant.p1.narutoChain,narutoJ4:grant.p1.narutoJ4,narutoDownBisha:pack,actionEnabled:true};
   for(let n=1;n<220;n++){const r=player.stepArcadeNarutoPlayer(j,mission,v,j.actionLabel==="砍3"?{}:{attack:true},{...opts,tick:n,animation:n%2===0});ok(r&&!r.boundary,"real J3 chain");j=r.actor;if(j.frame===at)break;}
   ok(j.frame===at,"J3 frame "+at);const r=player.stepArcadeNarutoPlayer(j,mission,v,{down:true,super:true},{...opts,tick:221,animation:false});
   if(at===178||at===184)ok(r.actor.active==="naruto-down-bisha"&&r.actor.qi===0&&!r.boundary,"real J3 grant consumed");
   else ok(r.actor.active==="naruto-j-chain"&&r.actor.qi===300,"J3 outside source window rejected");
  }
  let guard=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing});guard=player.retainArcadeNarutoGauges(guard,mission,{qi:300});
  const opt={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,narutoDownBisha:pack,actionEnabled:true};
  for(let n=1;n<20;n++){guard=player.stepArcadeNarutoPlayer(guard,mission,v,{down:true},{...opt,tick:n,animation:n%2===0}).actor;if(guard.defenseActive)break;}
  ok(guard.active==="guard"&&guard.defenseActive,"actual stable guard");
  const superGuard=player.stepArcadeNarutoPlayer(guard,mission,v,{down:true,super:true},{...opt,tick:20,animation:true});
  ok(!superGuard.boundary&&superGuard.actor.active==="naruto-down-bisha"&&superGuard.actor.qi===0&&!superGuard.actor.defenseActive&&!superGuard.actor.isDefensing,"real original guard super grant and defense exit");
  if(mission.p2.fighter!=="uryuu"){
   const seed=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing}),q=player.retainArcadeNarutoGauges(seed,mission,{qi:300});
   const enemy=grant.p2.stageTwo;
   let struck=null;
   for(let gap=15;gap<40&&!struck;gap+=4){
    let foe=lane.beginTarget({x:1000+gap*facing,y,facing:-facing,hp:500});
    for(let n=1;n<80;n++){foe=lane.advance(foe,q,{action:"attack",left:false,right:false},{animation:n%2===0,camera,actionEnabled:true});
     if(foe.candidateJ&&enemy.firstJ.attackArea(foe.frame,foe.x,foe.y,foe.facing)){const p=player.retainArcadeNarutoGauges(q,mission,{qi:300}),r=player.stepArcadeNarutoPlayer(p,mission,foe,{down:true,super:true},{...opt,animation:false,tick:n});
      ok(r.actor.frame===841&&player.readArcadeNarutoPlayerBody(r.actor,mission),"original startup body");
      struck=player.receiveArcadeNarutoMelee(r.actor,mission,enemy,foe.candidateJ,{animation:true,attacker:foe});if(struck)break;}
    }
   }
   ok(struck?.hit?.kind==="hit"&&struck.actor.pose==="hurt"&&struck.actor.bishaState===null&&struck.actor.hp<1000&&struck.actor.qi<300,"an actual melee interrupts startup; not silent immunity");
  }
  let s=clock.beginNarutoDownBishaCast(args),child=null,old=null,gone=0,childHits=0,freeze=0,minY=y,anchor,cell=0,land,cues=[],ownHits=[],floors=[],flyFrames=[],lastX=0;
  ok(clock.readNarutoDownBishaCasterBody(s)&&s.frame===841&&s.actionState===13&&s.qi===0&&!clock.beginNarutoDownBishaCast(args)&&!clock.beginNarutoDownBishaSelfFly({...s}),"single paid cast");
  const all={left:-10000,top:-10000,right:10000,bottom:10000};
  const renderChild=animation=>{if(!child)return;old=child;child=clock.stepNarutoDownBishaChild(child,{animation});if(!child){gone=old.frame+1;return;}
   ok(child.x===anchor[0]&&child.y===anchor[1]&&!child.isAttacking&&!child.isApplyG,"no target seeking, AI threat or gravity");if(animation&&clock.sampleNarutoDownBishaChild(child,all))childHits++;
  };
  for(let w=1;w<900&&s.phase==="cast";w++){
   const animation=w%2===0,prev=s,victim=s.frame>=918?moved:v;
   ok(!clock.stepNarutoDownBishaCast({...s},victim,{camera,animation}),"forged cast");s=clock.stepNarutoDownBishaCast(s,victim,{camera,animation});ok(s&&!clock.stepNarutoDownBishaCast(prev,victim,{camera,animation}),"world cannot double advance");
   if(s.frame>=843)ok(!clock.readNarutoDownBishaCasterBody(s),"no invented body mid-super");
   if(s.casterOnly)freeze++;if(s.cue)cues.push(s.cue);minY=Math.min(minY,s.y);
   if(s.cue===918)ok(s.x===v.x&&s.facing===facing,"real F918 X sample");if(s.frame>=918&&s.frame<1008)ok(s.x===v.x,"no pursuit after sample");
   if(animation&&clock.sampleNarutoDownBishaBody(s,all))ownHits.push(s.frame);
   if(s.cue===963){ok(s.y===y-150&&s.vecY===8&&s.floorArmed,"original instant lift then descent");}
   if(s.cue===989){ok(!s.inAir&&!s.floorArmed&&!s.vecY&&prev.sawAir,"true floor switches label");land=w;}
   if(s.cue===991){child=clock.spawnNarutoDownBishaChild(s);ok(child&&!clock.spawnNarutoDownBishaChild(s)&&!clock.sampleNarutoDownBishaChild(child,all),"no double-spawn nor F1 pre-cache hit");anchor=[child.x,child.y];ok(child.x===s.x-125.65*facing-.65&&child.y===s.y-174.75,"original child registration");}
   else renderChild(animation);
   cell++;
  }
  ok(s.phase==="self-fly"&&land&&anchor&&freeze===136&&s.hp===1000&&s.vecX===-15*facing&&s.vecY===-5,"release into self-fly "+JSON.stringify({s,land,anchor,freeze,cell}));lastX=s.x;
  let f=clock.beginNarutoDownBishaSelfFly(s);ok(f&&f.state.frame===1046&&f.receipt.events.length===0&&f.state.childFrame===2&&!clock.beginNarutoDownBishaSelfFly(s),"starts at real fly, once, no damage sound");
  for(let w=1;w<400&&(f.state.phase!=="idle"||child);w++){
   const animation=w%2===0;f=clock.stepNarutoDownBishaSelfFly(f.state,{animation,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
   if(animation&&flyFrames.at(-1)!==f.state.phase)flyFrames.push(f.state.phase);floors.push(...f.receipt.events.flatMap(e=>(e.effects??[]).map(v=>v.soundId)));renderChild(animation);
  }
  ok(f.state.phase==="idle"&&f.state.frame===1&&f.state.hp===s.hp&&(f.state.x-lastX)*facing<0&&floors.join(",")==="16,22"&&gone===39&&childHits===34,"self recovers, detached #581 lives independently "+JSON.stringify({f:f.state,gone,childHits,flyFrames,floors}));
  out.push({facing,freeze,land,cues,ownHits,anchor,gone,childHits,flyFrames,floors,minY});
 }return out;
 }finally{pack.dispose();}
}
