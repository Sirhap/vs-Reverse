import assert from "node:assert/strict";
export function observeIchigoFloorDash(){
 const draws={actor:0,dust:0,air:0},audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===76&&i.height===193)draws.actor++;if(i.width===110&&i.height===538)draws.dust++;if(i.width===69&&i.height===1028)draws.air++;}return Reflect.apply(draw,this,[i,...a]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__floorDash",{get:()=>({draws:{...draws},audio:audio.slice()})});
}
export async function verifyIchigoFloorDashGrants({p,cdp,waitFight}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.qi===300&&r.p1.energy>=100&&r.p1.y===570&&!(r.groundBisha.shots.length)&&!(r.upUShots?.length),"original idle/recovered energy");
 const point=async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b);return{id:i+1,x:b.x+b.width/2,y:b.y+b.height/2};};
 async function press(keys,touch){
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(keys.map(point))});
  else for(const k of keys)await p.keyboard.down(k);
 }
 async function release(keys,touch){if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else for(const k of [...keys].reverse())await p.keyboard.up(k);}
 async function aim(){const x=(await idle()).last.p1.x;if(x<400){await p.keyboard.down("d");await waitFight(r=>r.p1.x>410,"walk to center");await p.keyboard.up("d");await idle();}
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<405,"face away");await p.keyboard.up("a");await idle();}
 async function runDash(kind,touch,skill=null){
  await aim();let grant=null;
  if(kind==="walk"){await p.keyboard.down("a");await waitFight(r=>r.p1.frame>=10&&r.p1.frame<=25,"source walk");grant=(await rows()).at(-1).p1.frame;}
  if(kind==="j3"){await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===164,"original J3");await p.keyboard.up("j");await waitFight(r=>r.p1.frame===173,"F173 original dash grant");grant=173;}
  if(kind==="up-u"){await press(["KeyW","KeyU"],false);await waitFight(r=>r.p1.admitted===368,"original W+U");await release(["KeyW","KeyU"],false);await waitFight(r=>r.p1.frame===383,"F383 original dash grant");grant=383;}
  const stamp=(await rows()).at(-1).tick,energy=(await rows()).at(-1).p1.energy,media=await p.evaluate(()=>__floorDash);
  await press(["KeyL"],touch);const launch=await waitFight(r=>r.p1.active==="dash"&&r.p1.frame===35&&r.ichigoDash?.phase==="motion","native ground F35 launch");await release(["KeyL"],touch);
  if(kind==="walk")await p.keyboard.up("a");assert.equal(launch.last.p1.vecX,-15);assert.equal(launch.last.p1.energy,energy-20);assert.equal(launch.last.p1.y,570);
  let birth=null;
  if(skill){await press(skill[0],touch);const w=await waitFight(r=>r.p1.admitted===skill[1],"original dash to special");birth=w.last;await release(skill[0],touch);assert.equal(birth.p1.qi,skill[1]===671?0:200);}
  await idle();
  const t=(await rows()).filter(r=>r.tick>=stamp),m=await p.evaluate(()=>__floorDash),launches=t.flatMap(r=>r.ichigoDash?.events??[]).filter(e=>e.type==="dash-launch");
  const events=t.flatMap(r=>r.ichigoDash?.events??[]),cancel=events.find(e=>e.type==="dash-cancel");
  console.log(JSON.stringify({kind,touch,grant,skill:skill?.[1]??null,launch:[launch.last.p1.frame,launch.last.p1.energy,launch.last.p1.vecX],cancel:cancel?.frame??null,events:events.map(e=>[e.type,e.frame]),dust:m.draws.dust-media.draws.dust,air:m.draws.air-media.draws.air,audio:m.audio.slice(media.audio.length),shadow:t.some(r=>r.ichigoDashShadow?.oldestFirst?.length)}));
  assert.equal(launches.length,1);assert(!launches[0].airborne);assert(m.audio.slice(media.audio.length).includes(17952));
  assert(m.draws.dust>media.draws.dust&&m.draws.air===media.draws.air);if(skill){assert(t.some(r=>r.ichigoDashShadow?.events?.some(e=>e.type==="shadow-stop")));assert(cancel&&cancel.frame>=35&&cancel.frame<46);assert(!events.some(e=>e.type==="dash-idle"));}else {assert(t.some(r=>r.ichigoDashShadow?.oldestFirst?.length));assert(events.some(e=>e.type==="dash-stop"&&e.frame===46)&&events.some(e=>e.type==="dash-idle"&&e.frame===49));}
 }
 for(const pair of [["stand",false],["walk",true],["j3",false],["up-u",true]])await runDash(...pair);
 for(const [keys,frame,touch] of [[["KeyI"],486,false],[["KeyW","KeyI"],617,true],[["KeyS","KeyI"],671,false]])await runDash("stand",touch,[keys,frame]);
}
