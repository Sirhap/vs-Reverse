import assert from "node:assert/strict";
export function observeIchigoFirstGuard(){
 const audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;let actor=0,shield=0;
 CanvasRenderingContext2D.prototype.drawImage=function(i,...args){if(this.canvas.id==="duel"){if(i.width===64&&i.height===119)actor++;if(i.width===112&&i.height===546&&this.globalCompositeOperation==="lighter")shield++;}return Reflect.apply(draw,this,[i,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__firstGuard",{get:()=>({actor,shield,audio:audio.slice()})});
}
export async function verifyIchigoFirstGuard({p,cdp,waitFight,mode="basic"}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.hp===1000&&r.p2.hp===1000&&r.p1.qi===300&&!r.groundBisha.shots.length,"warm neutral restored");
 const point=async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b);return{id:i+1,x:b.x+b.width/2,y:b.y+b.height/2};};
 const press=async(keys,touch)=>{if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(keys.map(point))});else for(const k of keys)await p.keyboard.down(k);};
 const release=async(keys,touch)=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):Promise.all([...keys].reverse().map(k=>p.keyboard.up(k)));
 await idle();
 // Set the source real front-fist distance.
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<34&&r.p1.facing===1&&r.p2.facing===-1,"near opposite bodies");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 if(mode==="low"){
  const paid=[];
  for(const dir of ["a","d","a","d","a","d"]){await p.keyboard.down(dir);await p.keyboard.down("l");const w=await waitFight(r=>r.p1.active==="dash"&&r.p1.frame===35,"actual low-energy dash");paid.push(w.last.p1.energy);await p.keyboard.up("l");await p.keyboard.up(dir);await waitFight(r=>r.p1.frame===1,"real dash ends");await p.clock.runFor(35);}
  assert.deepEqual(paid,[80,60,40,20,0,0]);
 }
 if(mode==="basic"||mode==="low"||mode==="rear"){
  const touch=mode==="low";
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<38,"P2 real fist range");await p.keyboard.up("ArrowLeft");
  await press(["KeyS"],touch);const guard=(await waitFight(r=>r.p1.frame===756&&r.p1.guarding,"authentic original #642 warm guard")).last;
  if(mode==="rear"){await p.keyboard.down("a");await waitFight(r=>r.p1.frame===756&&r.p1.facing===-1,"authentic guard turns away");await p.keyboard.up("a");}
  const before=await p.evaluate(()=>__firstGuard);
  await p.keyboard.down("Numpad1");const hit=(await waitFight(r=>r.contacts.some(c=>c.attacker==="p2"&&c.target==="p1"),"genuine front guard hit")).last;await p.keyboard.up("Numpad1");await release(["KeyS"],touch);
  const h=hit.contacts.find(c=>c.attacker==="p2");
  console.log(JSON.stringify({mode,touch,guard:guard.p1.frame,hit:[h.kind,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter,hit.p1.frame,h.holdAnimation],p1:hit.p1}));
  if(mode==="rear"){assert.equal(h.hpAfter,980);assert.equal(hit.p1.frame,777);await idle();return;}
  assert.deepEqual([h.kind,h.hpBefore,h.hpAfter,h.energyAfter],[mode==="low"?"break":"block",1000,mode==="low"?997:999,mode==="low"?0:96]);
  if(mode==="low")assert.equal(hit.p1.frame,777);await idle();const m=await p.evaluate(()=>__firstGuard);assert(m.actor>before.actor&&m.audio.slice(before.audio.length).includes(13824));if(mode==="low")assert(m.audio.slice(before.audio.length).includes(9216));
  return;
 }
 // Warm guard in actual ordinary mode and the four source grants;
 // keep the opposing body at distance so the casts are genuine misses.
 await p.keyboard.down("a");await waitFight(r=>Math.abs(r.p2.x-r.p1.x)>210&&r.p1.facing===-1,"real far guard orientation");await p.keyboard.up("a");await idle();
 if(mode==="roof"){
    if((await rows()).at(-1).p1.x<330){await p.keyboard.down("d");await waitFight(r=>r.p1.x>340,"west approach from outside roof");await p.keyboard.up("d");await idle();}
    await p.keyboard.down("k");await waitFight(r=>r.p1.y<550,"roof launch");await p.keyboard.down("a");
    await waitFight(r=>r.ichigoJump?.event==="air-launch","roof real double K");await p.keyboard.up("k");await waitFight(r=>r.p1.x<260,"roof real position");await p.keyboard.up("a");
    await waitFight(r=>r.p1.frame===1&&r.p1.y===493.20000000000005,"original west roof");
    await p.keyboard.down("s");await waitFight(r=>r.p1.frame===756&&r.p1.guarding,"real roof guard");await p.keyboard.down("k");
    const drop=(await waitFight(r=>r.p1.frame===69&&r.ichigoJump?.event==="drop","original guard roof S+K")).last;
    await p.keyboard.up("k");await p.keyboard.up("s");const end=(await waitFight(r=>r.p1.frame===1&&r.p1.y===570,"genuine floor recovery")).last;
    assert.equal(drop.p1.actionState,20);console.log(JSON.stringify({roof:493.20000000000005,drop:drop.p1,land:end.p1}));return;
 }
 for(const [keys,admitted,touch] of [[["KeyS","KeyJ","KeyK"],186,true],[["KeyS","KeyW","KeyU"],306,true],[["KeyS","KeyJ","KeyU","KeyI"],671,true]]){
  await press(["KeyS"],touch);let g=(await waitFight(r=>r.p1.frame===756&&r.p1.guarding,"warm source guard for grant")).last;
  if(mode==="recovery"){await release(["KeyS"],touch);g=(await waitFight(r=>r.p1.frame===759,"native guard recovery grant")).last;}
  await press(keys,touch);const cast=(await waitFight(r=>r.p1.admitted===admitted,"native previous guard grant "+admitted)).last;await release(keys,touch);
  await idle();const t=(await rows()).filter(r=>r.tick>=g.tick&&r.tick<=cast.tick);assert(t.slice(0,-1).every(r=>r.p1.frame!==1));
  if(admitted===671)assert.equal(cast.p1.qi,0);console.log(JSON.stringify({guard:g.p1.frame,admitted,touch,qi:cast.p1.qi,frame:cast.p1.frame}));
 }
}
