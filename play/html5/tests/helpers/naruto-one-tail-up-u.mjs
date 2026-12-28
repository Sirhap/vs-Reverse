export async function verifyOneTailUpU({load,grant,mission,state,ok}){
 const [player,strike,cam,U]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-one-tail-up-u"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active==="naruto-yw-move")break;}
  ok(a.actorSymbol===1302&&a.active==="naruto-yw-move","actual one-tail");const warm=a,keys={up:true,skill:true};
  const step=(a,v,k,t,animation=t%2===0)=>{const r=player.stepArcadeNarutoPlayer(a,mission,v,k,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source up U "+r?.boundary);return player.captureArcadeNarutoRender(r.actor,mission);};
  const missing=player.stepArcadeNarutoPlayer(warm,mission,target,keys,{...ctx,tick:1,animation:false,resources:{...grant,p1:{...grant.p1,narutoFormUpU:null}}});ok(missing.boundary==="naruto-one-tail-up-u-source","no substitute");
  const trials=[];
  for(const gap of [65,-250]){
   let a=warm,v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000}),seen=false,minY=y;const roots=new Set(),hits=[],cues=[],fall=new Set(),events=[];
   for(let t=1;t<450;t++){const animation=t%2===0;a=step(a,v,t===1?keys:{},t);if(a.active==="naruto-yw-up-u"){seen=true;roots.add(a.frame);if(a.formCue)cues.push(a.formCue);ok(U.ownsOneTailUpU(a,mission)&&!U.ownsOneTailUpU({...a},mission),"signed up U actor");}
    v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});minY=Math.min(minY,v.y);if(v.active==="j4-fall")fall.add(v.frame);if(v.move?.evidence?.event==="land")events.push(v.move.evidence.event);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const n=lane.beginHurt(h,v);ok(n&&n.actionState===21&&n.vecX===0,"ordinary lift");v=lane.retainGauges(n,{qi:n.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});hits.push([h.frame,h.hitVO.id,h.hpAfter,n.vecY,n.inAir,n.actionState]);}}
    if(seen&&a.active==="naruto-yw-move"&&v.active==="move")break;
   }
   ok(roots.size===29&&cues.join()==="407,411,412,418"&&a.frame===1&&v.frame===1&&Math.abs(a.qi-(gap>0?11.8:5))<1e-7&&v.hp===(gap>0?960:1000)&&Math.abs(v.qi-(gap>0?3.2:0))<1e-7&&(gap>0?hits.map(h=>h.slice(0,4).join()).join("|")==="413,zh3,980,-11|419,zh3,960,-8"&&minY<500&&hits[1][4]:hits.length===0),"native up U "+JSON.stringify({gap,roots:[...roots],hits,cues,qi:a.qi,vhp:v.hp,vqi:v.qi,minY,fall:[...fall],events}));
   trials.push({gap,hits,cues,roots:[...roots],minY,fall:[...fall],events,qi:a.qi,vqi:v.qi,vhp:v.hp});
  }
  a=warm;const grants={};for(let t=1;t<=350;t++){a=step(a,target,a.formCut===4?{}:{attack:true},t);if(a.active==="naruto-yw-chain"&&a.formCut===4&&!grants[a.frame])grants[a.frame]=a;if(grants[219])break;}
  const branches=[];for(const frame of [209,210,219]){const base=grants[frame],r=step(base,target,keys,1,false),allowed=frame>=210;
   ok(allowed?r.active==="naruto-yw-up-u"&&r.frame===403&&Math.abs(r.x-base.x-base.vecX*.5)<1e-8&&r.vecX===0:r.active==="naruto-yw-chain","source J4 grant "+frame);branches.push([frame,r.active,r.frame,r.x-base.x]);}
  function linked(gap){
   let a=warm,v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000}),fourth=false,cast=false,from=null,minY=y;const hits=[],roots=new Set();
   for(let t=1;t<500;t++){
    const animation=t%2===0,k={};if(!fourth){if(a.active==="naruto-yw-chain"&&a.formCut===4)fourth=true;else k.attack=true;}
    if(fourth&&!cast&&a.active==="naruto-yw-chain"&&a.formCut===4&&a.frame>=210&&a.frame<220){Object.assign(k,keys);from=a.frame;cast=true;}
    a=step(a,v,k,t);if(a.active==="naruto-yw-up-u")roots.add(a.frame);
    v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});minY=Math.min(minY,v.y);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const n=lane.beginHurt(h,v);if(!n)return null;hits.push([a.active,h.frame,h.hitVO.id,h.hpAfter,n.vecY,v.inAir]);v=lane.retainGauges(n,{qi:n.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});}}
    if(cast&&a.active==="naruto-yw-move"&&v.active==="move")break;
   }
   return {gap,from,hits,roots:[...roots],minY,end:[a.frame,v.frame,a.qi,v.qi,v.hp]};
  }
  const links=[];for(let gap=20;gap<=85;gap+=5){const r=linked(gap);links.push(r);if(r?.hits.some(h=>h[2]==="k3")&&r.hits.filter(h=>h[0]==="naruto-yw-up-u").length===2)break;}
  const follow=links.at(-1),uh=follow?.hits.filter(h=>h[0]==="naruto-yw-up-u");
  ok(follow?.from===210&&follow?.hits.some(h=>h[2]==="k3")&&uh.length===2&&uh.every(h=>h[4]===-8&&h[5])&&follow.roots.length===29&&follow.end.join()==="1,1,39,16,800"&&follow.hits.map(h=>h[2]).join()==="k1,k1,k2,k3,zh3,zh3","native J4 lift→up U "+JSON.stringify(links));
  reports.push({facing,trials,branches,follow});
 }return reports;
}
