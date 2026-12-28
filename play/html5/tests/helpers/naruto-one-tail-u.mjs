export async function verifyOneTailU({load,grant,mission,state,ok}){
 const [player,strike,cam,U]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-one-tail-u"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*80,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active==="naruto-yw-move")break;}
  ok(a.actorSymbol===1302&&a.active==="naruto-yw-move","one-tail actual transfer");const warm=a;
  const step=(a,v,k,t,animation=t%2===0)=>{const r=player.stepArcadeNarutoPlayer(a,mission,v,k,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source U "+r?.boundary);return player.captureArcadeNarutoRender(r.actor,mission);};
  const missing=player.stepArcadeNarutoPlayer(warm,mission,target,{skill:true},{...ctx,tick:1,animation:false,resources:{...grant,p1:{...grant.p1,narutoFormU:null}}});ok(missing.boundary==="naruto-one-tail-u-source","no substitute");
  for(const gap of [80,-230]){
   let a=warm,v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000});const roots=new Set(),hits=[],cues=[],at={};let seen=false;
   for(let t=1;t<350;t++){
    const animation=t%2===0;a=step(a,v,t===1?{skill:true}:{},t);if(a.active==="naruto-yw-u"){seen=true;roots.add(a.frame);if(a.formCue)cues.push(a.formCue);if(!at[a.frame])at[a.frame]=a;ok(U.ownsOneTailU(a,mission)&&!U.ownsOneTailU({...a},mission),"signed U actor");}
    v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const n=lane.beginHurt(h,v);ok(n&&n.actionState===21,"ordinary U hit");v=lane.retainGauges(n,{qi:n.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});hits.push([h.frame,h.hitVO.id,h.hpAfter,v.vecX*facing]);}}
    if(seen&&a.active==="naruto-yw-move"&&v.active==="move")break;
   }
   ok(roots.size===24&&cues.join()==="341,342,346"&&a.frame===1&&Math.abs(a.qi-(gap>0?11.8:5))<1e-7&&v.hp===(gap>0?960:1000)&&Math.abs(v.qi-(gap>0?3.2:0))<1e-7&&(gap>0?hits.map(x=>x.slice(0,4).join()).join("|")==="342,zh1,980,2|346,zh11,960,-4":hits.length===0),"native U "+JSON.stringify({gap,roots:[...roots],hits,cues,qi:a.qi,vhp:v.hp,vqi:v.qi}));
   const branches=[];
   if(gap<0)for(const frame of [350,351,357,358]){const r=step(at[frame],v,{attack:true},1,false),allowed=frame>=351&&frame<358;ok(allowed?(r.active==="naruto-yw-j"&&r.frame===132&&r.formUState===null):(r.active==="naruto-yw-u"&&r.frame===frame),"source U→J grant "+frame);branches.push([frame,r.active,r.frame]);}
   reports.push({facing,gap,hits,cues,branches,frames:[...roots],end:[a.frame,v.frame,a.qi,v.qi,v.hp]});
  }
 }return reports;
}
