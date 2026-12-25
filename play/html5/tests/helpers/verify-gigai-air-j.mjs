import assert from "node:assert/strict";
export function recordGigaiAirJ(){
 const sounds=[],draws={actor:0,shadow:0,spark:0,guard:0},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){const key={"165/1953":"actor","165/1850":"shadow","59/185":"spark"}[im.width+"/"+im.height];if(key)draws[key]++;if(im.width===941&&im.height===1166&&[[803,686],[868,686],[1,883],[76,883],[166,883],[253,883],[333,883]].some(([x,y])=>a[0]===x&&a[1]===y))draws.guard++;}return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length].join("/"));return Reflect.apply(start,this,a);};
 window.__gigaiAirJ={sounds,draws};
}
export async function verifyGigaiAirJ({p,until,down,up,touchCombat}){
 const kind=process.env.BVN_GIGAI_AIR_J,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiAirJ),
 wait=(fn,label,step=5)=>until(fn,label,{step,n:1400}),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1;
 const guard=kind==="front"||kind==="rear";
 if(kind!=="far"){await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=32,"real approach");await up("d");await wait(idle,"near settled");}
 const before=await last(),m0=await media();
 await down("k");await wait(w=>w.g.r.p1Mode==="jump"&&w.g.r.p1.frame===48,"actual jump windup");await up("k");
 if(guard){if(kind==="rear")await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive&&w.g.r.p1.inAir,"real aerial near guard");}
 else if(kind==="far"){
  await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.frame===58&&w.g.r.p1.y<460,"first real airborne apex");
  await down("k");await wait(w=>w.g.r.p1.frame===53&&w.g.r.p1.y<470,"second real jump");await up("k");
  await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<350,"double jump original apex");
 }else await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<551,"original airborne grant");
 await down("j");await wait(w=>w.g.r.p1Mode==="air-j"&&w.g.r.p1.frame>=86,"physical air J");await up("j");
 // Original air J consumes its air/jump grant: held K or a second J cannot restart the dive.
 await down("k");await wait(w=>w.g.r.p1Mode==="air-j"&&w.g.r.p1.frame>=88,"still original air J");await up("k");
 await wait(w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1&&!w.g.r.freeze,"source land and stand",8);
 if(guard){await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");}
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"same target restored",10);
 const rows=await after(before.world),hits=rows.filter(r=>r.airJContact).map(r=>r.airJContact),m=await media(),sounds=m.sounds.slice(m0.sounds.length),
 ev=rows.flatMap(r=>r.events.filter(e=>e.chain==="air-j"&&e.seat===1)),shadowMax=Math.max(...rows.map(r=>r.airJShadow?.paintOrder.length??0));
 console.log(JSON.stringify({kind,touchCombat,gap:before.p2.x-before.p1.x,hits:hits.map(h=>[h.sourceFrame,h.kind,h.hpLost,h.hurtVelocity.x,h.hurtVelocity.y,h.energyBefore,h.energyAfter]),draws:m.draws,sounds,shadowMax,events:ev.filter(e=>["swing","land","idle","air-j-loop","air-j-request"].includes(e.type)).map(e=>[e.type,e.frame])}));
 assert.equal(ev.filter(e=>e.type==="air-j-request").length,1);assert(ev.some(e=>e.type==="land"&&e.frame===68));
 assert(m.draws.actor>m0.draws.actor&&rows.some(r=>r.airJShadow?.active));
 if(kind==="near"||kind==="far")assert(m.draws.shadow>m0.draws.shadow&&shadowMax>0);
 assert(sounds.includes("44100/2/13824")&&sounds.includes("44100/1/5286")&&sounds.includes("22050/1/3990"));
 if(kind==="far"){assert.equal(hits.length,0);assert(Math.max(...rows.filter(r=>r.p1Mode==="air-j"&&r.p1.frame>=86).map(r=>r.p1.frame))>=95);assert.equal(m.draws.spark,m0.draws.spark);}
 else if(kind==="front"){assert.equal(hits.length,1);assert.deepEqual([hits[0].kind,hits[0].hpLost,hits[0].energyBefore,hits[0].energyAfter,hits[0].effect.symbolId],["block",2,100,92,678]);assert(m.draws.guard>m0.draws.guard&&rows.some(r=>r.directionGuardFx?.some(e=>e.source===678)));}
 else{assert.equal(hits.length,1);assert.deepEqual([hits[0].kind,hits[0].hpLost,hits[0].hurtVelocity.x,hits[0].hurtVelocity.y,hits[0].effect.symbolId],["hit",40,3,6,690]);assert(m.draws.spark>m0.draws.spark&&sounds.includes("22050/1/16128"));assert(rows.some(r=>r.p2.frame===1033));}
}
