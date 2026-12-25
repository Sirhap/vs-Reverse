import assert from "node:assert/strict";
export function observeIchigoU(){
  const cells=[],voices=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const sheets={"121/629":"caster","56/507":"bullet","101/454":"victim","101/433":"victim-fly",
    "756/756":"impact","930/88":"floor","582/300":"low-floor","161/1137":"throw2","283/2547":"type6","134/630":"catch"};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    const r=Reflect.apply(draw,this,[image,...args]),name=sheets[[image.width,image.height].join("/")];
    if(this.canvas.id==="duel"&&args.length===8&&name)cells.push([name,args[1],Math.sign(this.getTransform().a)]);
    return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    if(b&&!this.loop)voices.push([b.sampleRate,b.numberOfChannels,b.length,this.context.state]);
    return r;
  };
  Object.defineProperty(window,"__uCells",{get:()=>cells.slice()});
  Object.defineProperty(window,"__uVoices",{get:()=>voices.slice()});
}
export async function verifyTrainingIchigoU({p,cdp,waitFight}){
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const since=async tick=>(await rows()).filter(r=>r.tick>=tick);
  const idle=()=>waitFight(r=>r.p1.frame===1&&!r.p1.u,"Ichigo U did not return idle");
  // The restored W+U remains a distinct source action, never a neutral-U substitute.
  await p.keyboard.down("w");await p.keyboard.down("u");await p.clock.runFor(225);
  assert(!(await rows()).some(r=>r.p1.frame>=274&&r.p1.frame<=298||r.groundUShots?.length));
  await p.keyboard.up("u");await p.keyboard.up("w");
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.upUShots?.length??0)===0,"Distinct W+U drained before neutral U");
  const voiceCursor=await p.evaluate(()=>window.__uVoices.length);
  // True cast by touch on default training camera.
  const control=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();
  assert(control?.height>0,"verified neutral U should be visible");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:13,
    x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const birth=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame),"physical U did not enter F274");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await waitFight(r=>r.groundUShots?.length>0,"F281 did not detach original bullet");
  const hit=await waitFight(r=>r.p2.hp===920,"Expected source Type5 80 damage");
  const c=(await since(birth.last.tick)).flatMap(r=>r.contacts).find(c=>c.id==="zh1");
  assert.deepEqual([c.hitType,c.hpBefore,c.hpAfter,c.hurtVelocity.x],[5,1000,920,3]);
  assert(hit.last.p1.energy===100&&hit.last.p2.energy===100&&hit.last.p1.qi===300&&hit.last.p2.qi===300);
  const fly=await waitFight(r=>r.p2.frame===1046,"Expected original victim fly phase");
  await waitFight(r=>r.p2.frame===1061,"Expected bounced floor phase");
  await waitFight(r=>r.p2.frame===1070,"Expected down phase");
  await waitFight(r=>r.p2.frame===1079,"Expected get-up phase");
  const restored=await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.tick>fly.last.tick,"Expected recovery and training HP refill");
  assert.equal((await since(birth.last.tick)).flatMap(r=>r.contacts).filter(c=>c.id==="zh1").length,1);
  // A reverse cast, away from living opponent, must leave through the map edge.
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1,"Cannot reverse cast");
  await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1&&r.p1.facing===-1,"Reverse neutral stance");
  await p.keyboard.down("u");const away=await waitFight(r=>r.p1.u&&[274,275].includes(r.p1.frame)&&r.p1.facing===-1,"Reverse U did not start");
  await p.keyboard.up("u");await waitFight(r=>r.groundUShots?.some(s=>s.facing===-1),"Reverse projectile not drawn");
  await waitFight(r=>r.groundUShots?.length===0,"Projectile did not leave scene");await idle();
  assert(!(await since(away.last.tick)).some(r=>r.contacts.length));
  const painted=await p.evaluate(()=>window.__uCells);
  for(const dir of [1,-1])for(const name of ["caster","bullet"])assert(painted.some(row=>row[0]===name&&row[2]===dir));
  const voices=(await p.evaluate(()=>window.__uVoices)).slice(voiceCursor);
  for(const name of ["victim","victim-fly","impact","floor","low-floor"])
    assert(painted.some(row=>row[0]===name),"Missing painted original "+name);
  const signature={"22050/1/15868":84,"22050/1/11291":87,"22050/1/10944":1,
    "11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  const cues=voices.flatMap(v=>signature[v.slice(0,3).join("/")]?[[signature[v.slice(0,3).join("/")],v[3]]]:[]);
  assert.deepEqual(cues,[84,87,1,6,16,22,84,87].map(id=>[id,"running"]));
  console.log(JSON.stringify({trainingIchigoU:true,hit:[c.id,c.hitType,c.hpBefore,c.hpAfter],fly:true,restored:restored.last.p2.hp,reverseWhiff:true,cues}));
}
