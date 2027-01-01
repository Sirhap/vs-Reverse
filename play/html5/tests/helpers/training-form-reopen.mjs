import assert from "node:assert/strict";

// The game owns both worlds. No reload, model mutation or synthetic end event.
export async function verifyFormReopen({p,waitFight,until,tap,tapRow,tapZone}){
  const [generation,titleGen,selectorGen]=await p.evaluate(()=>[bvnStockTrainingFightEvidence.generation,bvnStockTitleEvidence.generation,bvnCharacterSelectEvidence.generation]);
  await p.keyboard.down("j"); await p.keyboard.down("k");
  await waitFight(r=>r.groundBisha?.form?.[0]===2,"original change");
  await p.keyboard.up("j"); await p.keyboard.up("k");
  await waitFight(r=>r.groundBisha?.form?.[1]===1168&&r.p1.frame===1,"new form standing");
  await p.keyboard.down("o");
  const live=await waitFight(r=>r.kon?.visible,"live Kon under the transformed owner");
  await p.keyboard.up("o");
  assert(live.last.p1.fzqi<1&&live.last.p2.fzqi===100);
  await p.keyboard.down("Escape");
  const paused=await waitFight((r,e)=>e.pause?.open,"pause with active summons");
  await p.keyboard.up("Escape");
  assert(paused.last.kon.visible&&paused.last.groundBisha.form[1]===1168);
  const title=e=>e.pause.paint.rows.find(r=>r.key==="game-title");
  await tapZone(title(paused),51);
  const focus=await waitFight((r,e)=>e.pause?.paint?.focus==="game-title","focus Return");
  await tapZone(title(focus),52);
  const yes=e=>e.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  const confirm=await waitFight((r,e)=>e.pause?.titleConfirm?.tweenProgress===1,"show confirm");
  await tapZone(yes(confirm),53);
  const focused=await waitFight((r,e)=>e.pause?.titleConfirm?.paint?.focus==="yes","focus yes");
  await tapZone(yes(focused),54);
  await until(w=>w.title?.generation===titleGen+1&&w.title.titleInput&&!w.battle,"retire old fight");
  const media=()=>p.evaluate(()=>({form:__bankaiProof.form,pcm:__bankaiProof.airHurtPcm.slice()}));
  const retired=await media();assert(retired.form>0);
  await tap(390,300,55);await until(w=>w.title?.menuInput,"second menu");
  await tapRow("training",56);await p.clock.runFor(250);await tapRow("training",57);
  const newBoard=w=>w.select?.generation===selectorGen+1&&w.select.stage==="fighter";
  const prep=await until(w=>newBoard(w)||w.title?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"reopened practice package");
  if(!newBoard(prep))await tapRow("training",62);
  await until(w=>newBoard(w)&&w.select.inputReady,"fresh selector");
  for(const stage of ["fighter","assist"]){
    await until(w=>w.select?.stage===stage&&w.select.inputReady,"select "+stage);
    await tap(40,125,58);await until(w=>w.select?.seats?.[0].frame===13&&!w.select.seats[1].hidden,"P1 "+stage);
    await tap(750,125,59);
  }
  const map=await until(w=>w.select?.stage==="map"&&w.select.inputReady,"fresh map");
  await tapZone(map.select.mapPaint.hitZones.right,60);
  const city=await until(w=>w.select?.mapId==="xianshi","reselect city");
  await p.clock.runFor(900);await tapZone(city.select.mapPaint.hitZones.center,61);
  const fresh=await waitFight((r,e)=>e.generation===generation+1&&r?.actionEnabled&&!r.overlayFrame,"new fight!");
  const end=await waitFight(r=>r?.world>=fresh.last.world+125,"past both old summon timelines");
  const clean=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),fresh.last.tick);
  assert(clean.length>=125&&clean.every(r=>!r.groundBisha?.form&&!r.kon.visible&&!r.garra.visible&&!r.garra.child?.visible&&
    !r.kon.buff&&!r.contacts.length&&[r.p1,r.p2].every(a=>a.frame===1&&a.hp===1000&&a.qi===300&&a.fzqi===100)));
  const after=await media(),late=after.pcm.slice(retired.pcm.length);
  assert.equal(after.form,retired.form,"retired Bankai still drew");
  assert(!late.some(n=>[17952,35210,8992,11520].includes(n)),"retired summon emitted an authored marker");
  await p.keyboard.down("o");
  const again=await waitFight(r=>r.kon.events.some(x=>x.type==="kon-summon"),"fresh owner can summon independently");
  await p.keyboard.up("o");
  assert(again.last.p1.fzqi<1&&!again.last.groundBisha?.form&&!again.last.garra.visible);
  console.log(JSON.stringify({old:generation,new:generation+1,pausedKon:paused.last.kon.frame,cleanWorlds:end.last.world-fresh.last.world,formDraws:retired.form,lateAssistAudio:false,newSummon:true}));
}
