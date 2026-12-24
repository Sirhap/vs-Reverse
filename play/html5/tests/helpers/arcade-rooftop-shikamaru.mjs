// This is a signed resource/AI+effect component, driven with fixed in-range
// fighter positions. The caller generates the real third-stage Winner receipt;
// no candidate's normal action loop or third-stage outcome is claimed here.
export async function trialRooftopShikamaru({next,loads,load,canvas,ctx,roll,level,bad=""}){
 const ok=(v,m)=>{if(!v)throw Error(m);};
 const [wl,ex,hosts,guard]=await Promise.all(["stock-arcade-winner-loading","stock-loading-fighter-executor","stock-arcade-shikamaru-host","stock-guard"].map(load));
 ok(!wl.createArcadeWinnerLoading({mission:{...next},catalog:loads}),"forged third mission");
 let ms=0;const loader=wl.createArcadeWinnerLoading({mission:next,catalog:loads,now:()=>ms});
 ms=999;loader.tick();ok(loader.read().state.completed===0&&loader.read().state.phase==="delay","third real delay");
 for(let i=0;i<1000&&!["ready-boundary","failed"].includes(loader.read().state.phase)&&!loader.read().boundary;i++){
  ms+=100;loader.tick();await new Promise(r=>setTimeout(r,7));
 }
 const st=loader.read(),r=loader.takeReady();
 if(bad){ok(!r&&st.state.phase==="failed"&&st.state.completed===({shikamaru:3,hit:3,roof:4,bgm:5})[bad],"third bad part "+JSON.stringify(st.boundary));loader.dispose();return {level,failed:bad,completed:st.state.completed};}
 ok(r&&st.state.completed===6&&!loader.takeReady(),"third genuine ready "+JSON.stringify(st.boundary));
 const {resources:v,receipts}=r,ids=receipts.map(r=>r.id);
 ok(v.mission===next&&v.p2.stageTwo.id===next.p2.fighter&&v.enemyShikamaru.face("small")?.width===50&&v.map.scene==="louding"&&
    v.bgm[1].id===next.p2.fighter&&v.bgm[1].url==="assets/bgm/naruto.mp3"&&v.bgm[1].rate===.7&&v.bgm[2].url==="assets/bgm/wind.mp3","third exact packs");
 ok(ex.ownsStockBattleLoadingReceipts(v,receipts)&&!ex.ownsStockBattleLoadingReceipts(v,receipts.map(x=>({...x}))),"third receipt owner");
 ok(!hosts.createArcadeShikamaruHost({resources:{...v},receipts})&&!hosts.createArcadeShikamaruHost({resources:v,receipts:receipts.map(x=>({...x}))}),"forged host");
 const host=hosts.createArcadeShikamaruHost({resources:v,receipts}),show=hosts.createArcadeShikamaruPresentation(v.enemyShikamaru);
 ok(host&&show,"third source host/presentation");
 // Both are actual signed roof geometry, no lower-stage floor substitution.
 const floor=v.map.stage.floors.find(f=>f.y===115.5);
 ok(floor&&floor.xFrom<400&&floor.xTo>600,"rooftop plane");
 const seat=(slot,id,x,facing)=>({slot,id,x,y:floor.y,facing,renderX:x,renderY:floor.y,grounded:true,alive:true,inAir:false,
  isTouchBottom:false,platformContact:floor,hp:1000,hpMax:1000,fzqi:100,qi:7,energy:100,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
  active:"move",pose:"idle",canBeHit:true,isAllowBeHit:true,hitGap:0,vecX:0,vecY:0});
 let p1={...seat("p1","ichigo",410,1),frame:754,cachedBodyFrame:754,actionState:20,actionLabel:"防御",active:"guard",pose:"guard",
    guardProfile:guard.ICHIGO_GUARD_PROFILE,isDefensing:true,defending:true,defenseActive:true};
 let p2=seat("p2",next.p2.fighter,570,-1);
 const decisions=[];
 for(const [state,draw] of [[0,0],[12,0],[13,0],[20,.05],[20,.0499]])decisions.push(host.sample({...p1,actionState:state},draw));
 ok(decisions.slice(0,4).every(d=>!d.assist),"original exact AI denial");
 ok(decisions.at(-1).assist===(level===6),"original Lv threshold");
 let events=[],contacts=[],paint=0,stops=0,freeze=0,bind=[];
 // Fixture after authorized RNG draws, no mutation of mission or loaded packs.
 function wall(input=true,paused=false,animation=true){
  const w=host.beginWall({controlsEnabled:input,paused,effectAnimation:animation});
  if(!paused&&!w.pauseWorld&&freeze===0){
   p2=w.beforeOwner(p2);p2=w.afterOwner(p2,animation);
   if(p1.active==="shikamaru-bind")p1=hosts.stepShikamaruVictim(p1,{animation});
   const pair={p1,p2,contacts:[]},c={animation,mode:20};
   w.beforeContacts(pair,c);const next=w.afterContacts(pair,c);
   if(next.freeze)freeze=next.freeze;
   ({p1,p2}=next);contacts.push(...next.contacts);
  }else if(freeze>0&&!paused)freeze--;
  const evidence=w.finish();show.consume(evidence);
  events.push(...evidence.events);ctx.clearRect(0,0,800,600);show.draw(ctx,evidence);show.drawShines(ctx,evidence);
  if(ctx.getImageData(350,45,330,75).data.some((v,i)=>i%4===3&&v))paint++;
  if(w.pauseWorld)stops++;
  if(p1.active==="shikamaru-bind")bind.push(p1.bindHold);
  return evidence;
 }
 // Even a successful original level6 AI decision cannot call with depleted
 // meter, an air/action-state lock, or a spawn over an unverified ledge.
 const full=p2;p2={...full,fzqi:99};ok(!wall().actor,"low FZ denied");p2={...full,grounded:false,inAir:true};ok(!wall().actor,"air denied");
 p2={...full,actionState:10};ok(!wall().actor,"attack denied");
 p2={...full,x:floor.xTo-1,facing:-1};const edge=wall();ok(!edge.actor&&(level!==6||edge.events.some(e=>e.type==="unsupported-spawn")),"off-edge explicit support boundary");
 p2=full;
 for(let i=0;i<420;i++){wall(true,false,i%2===0);}
 if(level===1)ok(events.length===0&&contacts.length===0&&!host.read().state.actor,"Lv1 original no call");
 else{
  ok(events.filter(e=>e.type==="call").length===1,"one full-meter source call");
  ok(events.some(e=>e.type==="shadow-check")&&events.some(e=>e.type==="detach"&&e.frame===81),"root and detached child");
  ok(contacts.length===1&&contacts[0].target==="p1"&&contacts[0].sourceFrame===4&&contacts[0].hpAfter===990&&contacts[0].freeze===24,"type11 guarded P1 direct hurt");
  ok(bind.includes(63)&&bind.includes(0)&&p1.active==="move"&&!p1.defenseActive,"actual stopped hurt release");
  ok(events.some(e=>e.type==="child-retire"&&e.frame===65)&&events.some(e=>e.type==="retire"&&e.frame===149)&&paint>0&&stops>0,"independent real lifetimes/art");
 }
 const sound=[30,38,84].map(f=>v.enemyShikamaru.media.sound(f).length);
 const result={ids,aiLevel:level,decisions,contacts,events:events.map(e=>[e.type,e.frame??null]),paint,stops,sound};
 host.dispose();show.dispose();v.dispose();loader.dispose();
 ok(!hosts.createArcadeShikamaruHost({resources:v,receipts})&&!host.read().state.actor,"disposed third owner");
 return result;
}
