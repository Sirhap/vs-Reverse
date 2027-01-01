import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

// Original homepage settings and selected actors; no game state, clock,
// health or RNG writes. The input policy only reads actual screen evidence.
await withDefaultCpuFight(async({p,url,live,state,until,boardAt,errors})=>{
  let navigations=0;p.on("framenavigated",frame=>{if(frame===p.mainFrame())navigations++;});
  const read=()=>p.evaluate(()=>({e:bvnLocalDuelEvidence,r:bvnLocalDuelEvidence.rows.at(-1)}));
  const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
  const middle=async z=>tap(z.x+(z.width??z.w)/2,z.y+(z.height??z.h)/2);
  let key=null;async function set(n){if(n===key)return;if(key)await p.keyboard.up(key);key=n;if(key)await p.keyboard.down(key);}
  const results=new Map(),hits=new Map();let lastTick=-1,terminal=null,retreat=false;
  try{
    for(let i=0;i<2400&&!terminal;i++){
      const {r,rows}=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t)}),lastTick);
      if(i%120===0)console.error("real Mode22 progress",JSON.stringify({i,round:r.round,clock:r.clockTime,hp:[r.p1.hp,r.p2.hp],positions:[r.p1.x,r.p2.x],frames:[r.p1.frame,r.p2.frame],phase:r.gamePhase,divider:r.countdownDivider}));
      for(const row of rows){
        lastTick=row.tick;assert.equal(row.p2HumanInput,false);assert.equal(row.cpu.controlledTape,false);
        for(const c of row.contacts){
          if(!c.attacker?.startsWith("p")||!c.target?.startsWith("p")||c.hpAfter>=c.hpBefore)continue;
          hits.set(row.tick+":"+c.attacker,{round:row.round,tick:row.tick,divider:row.countdownDivider,contact:c});
        }
        if(row.result?.card?.kind==="winner"){
          const v={round:row.round,wins:[row.result.p1Wins,row.result.p2Wins],outcome:row.result.outcome,pose:row.result.pose,divider:row.countdownDivider,clock:row.clockTime};
          results.set(row.round,v);
          if(Math.max(...v.wins)===2)terminal=v;
        }
      }
      if(terminal)break;
      const dx=r.p2.x-r.p1.x;
      if(r.stage==="active"&&r.sourceActionOpen&&r.gamePhase==="battle"){
        // A source KO is not admitted on a pinned wall. Physically retreat
        // toward mid-stage, allow the real CPU to follow; don't replay or
        // write position or force a legal body.
        if(r.p2.hp<=80&&(r.p2.x<72||r.p2.x>928))retreat=true;
        if(retreat&&r.p2.x>=112&&r.p2.x<=888)retreat=false;
        if(r.p1.pose==="attack"||r.p1.actionState!==0)await set(null);
        else if(retreat)await set(r.p1.x<450?"d":r.p1.x>550?"a":null);
        else if(Math.abs(dx)>54||r.p1.facing!==Math.sign(dx))await set(dx>0?"d":"a");
        else await set("j");
      }else await set(null);
      await p.clock.runFor(70);assert.deepEqual(errors,[]);
    }
  }finally{await set(null);}
  console.error("real completed Mode22 rounds",JSON.stringify([...results.values()]));
  const fatal=[...hits.values()].findLast(x=>x.contact.kind==="ko");
  console.error("real last fatal",JSON.stringify(fatal));
  assert(terminal&&terminal.outcome.cause==="ko"&&terminal.outcome.winner===1&&terminal.wins[0]===2,"natural P1 final KO is required");
  assert(fatal?.round===terminal.round&&fatal.contact.attacker==="p1"&&fatal.contact.target==="p2"&&fatal.contact.hpAfter===0);
  assert(fatal.divider>0&&fatal.divider<31,"actual final KO must retain nonzero source divider");
  assert([...hits.values()].some(x=>x.contact.attacker==="p2"),"real CPU contact during previous bout");

  // Hold the physical combat key while the old result retires; the new board
  // must not silently confirm or accept its stale action.
  await p.keyboard.down("KeyJ");
  const returned=await boardAt("fighter");
  assert.deepEqual(returned.board.seats.map(s=>[s.id,s.frame]),[[null,null],[null,null]]);
  const old=await p.evaluate(()=>({e:bvnLocalDuelEvidence,marker:window.__cpuReopenDocument}));
  assert(old.e.returnedToSelect&&old.e.cpuSeriesHandoff);assert.equal(old.e.cpuSeriesHandoff.completedRound,terminal.round);
  const oldTick=old.e.rows.at(-1).tick;
  await p.clock.runFor(100);assert.equal((await read()).r.tick,oldTick,"retired bout cannot tick");
  await p.keyboard.up("KeyJ");

  for(const stage of ["fighter","assist"]){
    await boardAt(stage);await tap(40,125);
    const a=await until(s=>s.board?.stage===stage&&s.board.seats[0].frame===13&&!s.board.seats[1].hidden,"fresh P1 "+stage);assert.equal(a.board.seats[0].id,stage==="fighter"?"ichigo":"kon");
    await tap(750,125);const b=await until(s=>s.board?.stage===stage&&s.board.seats[1].frame===5,"fresh P2 "+stage);assert.equal(b.board.seats[1].id,stage==="fighter"?"naruto":"garra");
  }
  const map=await boardAt("map");await middle(map.board.zones.right);
  const city=await until(s=>s.board?.map==="xianshi","fresh original city");await middle(city.board.zones.center);
  const loaded=await until(s=>s.board?.loading?.completed===6,"fresh six signed loading steps",{step:22,limit:1600});
  assert.equal(loaded.board.mode,22);
  assert.deepEqual(await p.evaluate(()=>window.bvnCharacterSelectEvidence.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id])),[["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
  await until(s=>s.fight?.mode===22&&(s.fight.intro||s.fight.opening),"fresh actual intro",{step:16,limit:1600});
  let fresh=await read();
  assert.equal(fresh.e.bout,2);assert.equal(fresh.e.clockOrigin,"completed-series-reused");
  assert.equal(fresh.e.priorResult,null);assert.equal(fresh.e.clockHandoff?.sameClock,true);
  assert.deepEqual([fresh.e.clockHandoff.before.round,fresh.e.clockHandoff.before.renderTimeFrame,
    fresh.e.clockHandoff.after.round,fresh.e.clockHandoff.after.gameTime,fresh.e.clockHandoff.after.renderTimeFrame],
    [terminal.round+1,fatal.divider,1,60,fatal.divider]);
  await until(s=>s.fight?.opening===58,"new source F58",{step:16,limit:1200});
  assert.equal((await read()).r.sourceActionOpen,false);
  await until(s=>s.fight?.opening===88,"new source F88",{step:16,limit:1200});
  await until(s=>s.fight?.stage==="active"&&s.fight.active,"new genuine active world",{step:16,limit:100});
  fresh=await read();
  const first=fresh.e.rows.find(r=>r.stage==="active"&&r.sourceActionOpen);
  assert.deepEqual([first.round,first.p1.hp,first.p2.hp,first.p1.qi,first.p2.qi,first.result.p1Wins,first.result.p2Wins],[1,500,500,0,0,0,0]);
  assert(!first.p1.j&&!first.p2.j&&!first.contacts.length&&!first.p2HumanInput);
  assert.deepEqual([first.p1.energy,first.p2.energy],[100,100]);
  assert.deepEqual(fresh.e.gauges.seats.map(x=>x.fzqi),[100,100]);
  assert.equal(fresh.e.cpu.controlledTape,false);
  const oldVersion=await p.evaluate(()=>window.__cpuReopenDocument);
  assert.equal(oldVersion,old.marker);assert.equal(navigations,0,"no document navigation across real select and build");
  await until(s=>s.fight?.time===59,"first countdown using preserved residue",{step:16,limit:150});
  fresh=await read();
  const activeBeforeDecrement=fresh.e.rows.filter(r=>r.stage==="active"&&r.sourceActionOpen);
  const i=activeBeforeDecrement.findIndex(r=>r.clockTime===59);
  assert(i>=0);assert.equal(activeBeforeDecrement.slice(0,i+1).filter(r=>r.animation).length,31-fatal.divider);

  let p1Hit=null,p2Hit=null;const freshHits=new Map();
  try{for(let i=0;i<350&&!(p1Hit&&p2Hit);i++){
    const {e,r}=await read();
    for(const row of e.rows)if(row.stage==="active"){
      assert.equal(row.p2HumanInput,false);
      for(const c of row.contacts??[])if(c.hpAfter<c.hpBefore&&c.attacker?.startsWith("p")){
        freshHits.set(row.tick+":"+c.attacker,c);
        if(c.id==="k1"&&c.attacker==="p1"&&[131,132].includes(c.sourceFrame))p1Hit??=c;else if(c.id==="k1"&&c.attacker==="p2"&&[132,133].includes(c.sourceFrame))p2Hit??=c;
      }
    }
    if(p1Hit&&p2Hit)break;
    const dx=r.p2.x-r.p1.x;
    if(r.p1.pose==="attack"||r.p1.actionState!==0)await set(null);
    else if(Math.abs(dx)>54||r.p1.facing!==Math.sign(dx))await set(dx>0?"d":"a");
    else await set(p1Hit?null:"j");
    await p.clock.runFor(70);assert.deepEqual(errors,[]);
  }}finally{await set(null);}
  assert(p1Hit&&p2Hit,"fresh genuine contacts from physical P1 and natural CPU");
  await p.clock.runFor(100);
  const media=await p.evaluate(()=>window.__cpuReopenMedia);
  assert(media.audio.some(x=>x.bout===2&&x.samples===7423&&x.state==="running"));
  assert(media.audio.some(x=>x.bout===2&&x.samples===16128&&x.state==="running"));
  assert(media.ichigo>0&&media.naruto>0);
  assert.equal(p.url(),url.href);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({defaultEntry:true,firstBout:[...results.values()],fatal,secondBout:{sameDocument:true,scoreReset:[0,0],hp:[500,500],
    clockHandoff:fresh.e.clockHandoff,firstCountdownAnimations:31-fatal.divider,p1Hit,p2Hit,media}}));
},{
 expectedHp:500,
 beforeSelection:async({p,menuRow,until,tap})=>{
   await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);
   for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("a");
   assert.equal(await p.evaluate(()=>bvnStockTitleEvidence.settings.events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value").at(-1)?.value),.5);
   assert.equal(await p.evaluate(()=>bvnStockTitleEvidence.settings.values.fightTime),60);
   for(let i=0;i<5;i++)await p.keyboard.press("s");await p.keyboard.press("j");
   await until(s=>s.menu?.titleInput,"LIFE APPLY");await tap(390,300);await until(s=>s.menu?.menuInput,"menu after APPLY");
 },
 configurePage:async({p})=>p.addInitScript(()=>{
   Object.defineProperty(window,"__cpuReopenDocument",{value:"one-document"});
   window.__cpuReopenMedia={audio:[],ichigo:0,naruto:0};
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
     const e=window.bvnLocalDuelEvidence;if(this.buffer&&!this.loop&&e?.bout===2)
       window.__cpuReopenMedia.audio.push({bout:e.bout,samples:this.buffer.length,state:this.context.state});
     return Reflect.apply(start,this,args);
   };
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(...args){
     if(this.canvas.id==="duel"&&window.bvnLocalDuelEvidence?.bout===2){
       if(args[0]?.width===116&&args[0]?.height===605)window.__cpuReopenMedia.ichigo++;
       if(args[0]?.width===59&&args[0]?.height===184)window.__cpuReopenMedia.naruto++;
     }
     return Reflect.apply(draw,this,args);
   };
 })
});
