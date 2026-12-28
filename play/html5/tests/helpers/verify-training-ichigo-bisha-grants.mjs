import assert from "node:assert/strict";
export {observeIchigoBisha} from "./training-ichigo-ground-bisha.mjs";
export async function verifyIchigoBishaGrants({p,cdp,waitFight}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.qi===300&&r.p2.hp===1000&&!r.groundBisha.shots.length&&!(r.upUShots?.length),"both original stand");
 const point=async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b);return{id:i+1,x:b.x+b.width/2,y:b.y+b.height/2};};
 async function aimFar(){
  const x=(await idle()).last.p1.x;
  if(x<420){await p.keyboard.down("d");await waitFight(r=>r.p1.x>425,"move to center");await p.keyboard.up("d");await idle();}
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<420,"face away from original target");await p.keyboard.up("a");await idle();
 }
 async function startMove(kind){
  const keys=kind==="up-j"?["w","j"]:kind==="down-u"?["s","u"]:["j"];
  for(const k of keys)await p.keyboard.down(k);
  const born=kind==="up-j"?238:kind==="down-u"?306:127,begin=await waitFight(r=>r.p1.admitted===born,"original prior "+kind);
  if(kind==="j2")await waitFight(r=>r.p1.admitted===144,"native second J");
  for(const k of [...keys].reverse())await p.keyboard.up(k);
  const grant=kind==="j1"?135:kind==="j2"?152:kind==="up-j"?259:328;
  const opened=await waitFight(r=>r.p1.frame===grant,"original grant F"+grant);
  return {start:begin.last.tick,grant,opened:opened.last.tick};
 }
 async function superSkill(keys,touch,frame){
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(keys.map(point))});
  else for(const k of keys)await p.keyboard.down(k);
  const birth=await waitFight(r=>r.p1.admitted===frame,"true granted special F"+frame);
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else for(const k of [...keys].reverse())await p.keyboard.up(k);
  return birth.last;
 }
 for(const [kind,keys,frame,touch] of [["j1",["KeyI"],486,false],["j2",["KeyS","KeyI"],671,true],["up-j",["KeyW","KeyI"],617,false],["down-u",["KeyS","KeyI"],671,true]]){
  await aimFar();const start=await startMove(kind),cast=await superSkill(keys,touch,frame);
  assert.equal(cast.p1.qi,frame===671?0:200);await idle();
  const t=(await rows()).filter(r=>r.tick>=start.start),prior=t.filter(r=>r.tick>=start.opened&&r.tick<cast.tick),after=t.filter(r=>r.tick>=cast.tick);
  assert(prior.length&&prior.every(r=>r.p1.frame!==1));assert(after.some(r=>r.groundBisha.casterOnly));
  assert(!after.some(r=>r.contacts.length));assert.deepEqual([...new Set(after.flatMap(r=>r.groundBisha.shots.map(s=>s[0])))],frame===486?[519,530,551]:[]);
  console.log(JSON.stringify({kind,grant:start.grant,from:prior.at(-1).p1.frame,frame,touch,q:cast.p1.qi,casterOnly:after.filter(r=>r.groundBisha.casterOnly).length}));
 }
 // Actual forward F328->I after the natural missed checker. Both casters
 // are real standing main-street opponents before the old source movement.
 await p.keyboard.down("d");await waitFight(r=>r.p1.x>310,"return to central floor");await p.keyboard.up("d");await idle();
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<316,"actual left edge of center");await p.keyboard.up("a");await idle();
 await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>700,"actual distant target");await p.keyboard.up("ArrowRight");await idle();
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p1.facing===1&&r.p2.facing===-1,"actual opposite faces");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 const from=await startMove("down-u"),media=await p.evaluate(()=>__ichigoBishaObserved),cast=await superSkill(["KeyI"],true,486);assert.equal(cast.p1.qi,200);
 await waitFight(r=>r.p1.frame>=593&&r.p1.frame<=599,"complete original I");
 await idle();const t=(await rows()).filter(r=>r.tick>=from.start),hits=t.flatMap(r=>r.contacts),after=t.filter(r=>r.tick>=cast.tick),end=await p.evaluate(()=>__ichigoBishaObserved);
 console.log(JSON.stringify({kind:"down-u",frame:486,grant:from.grant,touch:true,qi:cast.p1.qi,hits:hits.map(h=>[h.id,h.issuedAt,h.hpAfter]),draw:end.shapes.length-media.shapes.length,pcm:end.audio.slice(media.audio.length)}));
 assert(!t.slice(0,t.findIndex(r=>r.tick===cast.tick)).some(r=>r.p1.frame===1));assert(!t.some(r=>r.p1.downUTriggered));
 assert.deepEqual([...new Set(after.flatMap(r=>r.groundBisha.shots.map(s=>s[0])))],[519,530,551]);
 assert(hits.some(h=>h.id==="bs1"||h.id==="bs"));assert(end.shapes.length-media.shapes.length>60);
}
