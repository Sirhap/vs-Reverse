export async function verifyFourTailGuard({load,grant,mission,state,ok}){
 const [player,strike,cam,G,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-guard","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const step=(a,k,t)=>{const r=player.stepArcadeNarutoPlayer(a,mission,target,k,{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"source guard "+r?.boundary+" "+JSON.stringify({active:a.active,frame:a.frame,y:a.y,vy:a.vecY,inAir:a.inAir,gravity:a.gravity,age:a.formHurtAge,hold:a.formHurtHold,grounded:a.grounded}));return player.captureArcadeNarutoRender(r.actor,mission);};
  for(let t=1;t<=12;t++)a=step(a,{},t);
  const warm=a,missing=player.stepArcadeNarutoPlayer(warm,mission,target,{down:true},{...ctx,animation:false,resources:{...grant,p1:{...grant.p1,narutoFourGuard:null}}});ok(missing.boundary==="naruto-four-tail-guard-source","no substitute guard");
  const roots=new Set(),children=new Set(),at={};let active=false;
  for(let t=1;t<=30;t++){a=step(a,{down:true},t);roots.add(a.frame);if(a.frame===919)children.add(a.formChild);if(!at[a.frame])at[a.frame]=a;active||=a.defenseActive;}
  ok(roots.has(916)&&roots.has(917)&&roots.has(918)&&roots.has(919)&&children.size===4&&active&&!at[916].defenseActive&&a.actionState===20&&G.hasFourTailGuardGrant(a),"source stopped root/nested clock "+JSON.stringify({roots:[...roots],children:[...children],first:at[916].defenseActive,active}));
  const guard=a,branches=[];const low=step(player.retainArcadeNarutoGauges(guard,mission,{qi:299}),{down:true,super:true},1);ok(low.active==="naruto-sw-guard"&&low.defenseActive&&low.qi===299,"299 qi remains guard, no super");
  for(const [keys,name,qi] of [[{down:true,attack:true},"naruto-sw-sj",0],[{down:true,skill:true},"naruto-sw-down-u",0],[{down:true,super:true},"naruto-sw-si",300]]){
   const r=step(player.retainArcadeNarutoGauges(guard,mission,{qi}),keys,1);
   ok(r.active===name&&!r.defenseActive&&!r.isDefensing&&!r.defenseHiting&&r.qi===0,"genuine guard grant "+name);branches.push([name,r.frame]);}
  for(const k of [{attack:true},{skill:true},{super:true},{up:true,attack:true},{dash:true}]){const r=step(guard,k,1);ok(r.active==="naruto-sw-guard","no false guard grant");}
  let results=[];
  for(const variant of ["front","low","rear","late"]){
   const base=variant==="late"?at[917]:guard,victim=player.retainArcadeNarutoGauges(base,mission,{qi:0,energy:variant==="low"?3:100,energyCooldown:0});
   const body=player.readArcadeNarutoPlayerBody(victim,mission),side=variant==="rear"?-facing:facing;let result;
   for(let gap=25;gap<=55&&!result;gap+=2){let chad=lane.beginTarget({x:victim.x+side*gap,y,facing:-side,hp:1000});
    for(let t=1;t<=80;t++){const animation=t%2===0;chad=lane.advance(chad,victim,{action:t===1?"attack":"idle",left:false,right:false},{...ctx,tick:t,animation});const j=chad.candidateJ;if(!animation||j?.frame!==165)continue;
     const marker=grant.p2.stageTwo.firstJ.attackArea(j.frame,j.x,j.y,j.facing),rect=marker&&rects.stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},body);if(!rect)continue;
     result=player.receiveArcadeNarutoMelee(victim,mission,grant.p2.stageTwo,j,{animation:true,attacker:chad});break;}}
   ok(result?.actor,"real guard contact "+variant+" "+JSON.stringify(result));
   let v=result.actor;const h=result.hit,frames=new Set(),after=[v.hp,v.energy,v.qi,v.frame,v.hitGap,v.defenseHold,v.formHurtHold];
   if(variant==="front"){ok(h.kind==="block"&&v.hp===999&&v.energy===96&&v.qi===1.6&&v.actionState===20&&v.defenseHold===5,"front blocked");const denied=step(v,{down:true,attack:true},1);ok(denied.active==="naruto-sw-guard","held block disallows skill");}
   else if(variant==="low")ok(h.kind==="break"&&v.hp===997&&v.energy===0&&v.qi===1.6&&v.frame===940&&v.formHurtHold===42,"low guard break");
   else ok(h.kind==="hit"&&v.hp===980&&v.energy===100&&v.qi===1.6&&v.frame===940&&!v.defenseActive,"rear/late unguarded");
   for(let t=1;t<280;t++){v=step(v,{},t);frames.add(v.frame);if(v.active==="naruto-sw-move"&&v.frame===1)break;}
   ok(v.active==="naruto-sw-move"&&v.frame===1&&(variant==="front"?frames.has(922):frames.has(947)),"source guard/hurt recovery");
   results.push({variant,kind:h.kind,after,frames:[...frames],end:[v.hp,v.energy,v.qi]});
  }
  for(let t=1;t<45;t++){a=step(a,{},t);if(a.active==="naruto-sw-move")break;}
  ok(a.frame===1&&!a.defenseActive,"release guard");reports.push({facing,roots:[...roots],children:[...children],branches,results});
 }return reports;
}
