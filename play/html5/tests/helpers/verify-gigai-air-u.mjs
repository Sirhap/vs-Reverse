import assert from "node:assert/strict";
export function recordGigaiAirU(){
 const sounds=[],draws={actor:0,impact:0,guard:0,floor:0,smoke:0},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){const k={"179/2385":"actor","756/756":"impact","220/1050":"guard","868/201":"floor","1420/648":"smoke"}[im.width+"/"+im.height];if(k)draws[k]++;}return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length].join("/"));return Reflect.apply(start,this,a);};
 window.__gigaiAirU={sounds,draws};
}
export async function verifyGigaiAirU({p,until,down,up,touchCombat}){
 const kind=process.env.BVN_GIGAI_AIR_U,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiAirU),
 wait=(fn,label,step=5)=>until(fn,label,{step,n:1300}),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1;
 const guard=kind==="front"||kind==="rear";
 if(kind!=="far"){
  await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=(kind==="link"?35:102),"actual source skill gap");await up("d");await wait(idle,"actual source settle");
 }
 const before=await last(),m0=await media();
 if(kind==="link"){
  await p.keyboard.down("w");await p.keyboard.down("j");await wait(w=>w.g.r.p1Mode==="up-j"&&w.g.r.p1.frame===317,"actual W+J source air-U grant");
  await p.keyboard.up("j");await p.keyboard.up("w");
 }else{
  await down("k");await wait(w=>w.g.r.p1Mode==="jump"&&w.g.r.p1.frame===48,"jump windup");await up("k");
  if(guard){if(kind==="rear")await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p1.inAir&&w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"actual original defense warmed during jump");}
  else await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<551,"actual signed airborne K");
 }
 await down("u");await wait(w=>w.g.r.p1Mode==="air-u","actual airborne U");await up("u");
 await wait(w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1&&!w.g.r.freeze,"air U original recovery",10);
 if(guard){await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");}
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"same original target restored",10);
 const rows=await after(before.world),hitRows=rows.filter(r=>r.airUContact),h=hitRows[0]?.airUContact,m=await media(),sounds=m.sounds.slice(m0.sounds.length),
 req=rows.flatMap(r=>r.events).find(e=>e.type==="air-u-request"),events=rows.flatMap(r=>r.events.filter(e=>e.chain==="air-u")),floor=[...new Set(rows.flatMap(r=>r.airUFloor?.map(x=>x.source)??[]))];
 console.log(JSON.stringify({kind,touchCombat,gap:before.p2.x-before.p1.x,req,hits:hitRows.map(r=>[r.airUContact.sourceFrame,r.airUContact.victimFrame,r.airUContact.kind,r.airUContact.hpBefore,r.airUContact.hpAfter,r.airUContact.energyBefore,r.airUContact.energyAfter,r.freeze]),draws:m.draws,sounds,floor}));
 assert.equal(req.from,kind==="link"?"up-j":"jump");if(kind==="link")assert.equal(req.grantFrame,317);
 assert(events.some(e=>e.seat===1&&e.type==="air-u-fall"&&e.callbackFrame===133));assert(events.some(e=>e.type==="land"&&e.seat===1));
 assert(m.draws.actor>m0.draws.actor&&sounds.includes("44100/2/25344")&&sounds.includes("22050/1/12691")&&rows.some(r=>r.airUShine>0));
 if(kind==="far"){assert(!h);assert.equal(m.draws.impact,m0.draws.impact);assert.deepEqual(floor,[]);}
 else if(kind==="front"){assert.equal(hitRows.length,1);assert.deepEqual([h.kind,h.hpLost,h.energyBefore,h.energyAfter,h.effect.symbolId,hitRows[0].freeze],["block",6,100,76,663,24]);assert(m.draws.guard>m0.draws.guard&&sounds.includes("22050/1/14842"));assert.deepEqual(floor,[]);}
 else{
  assert.equal(hitRows.length,1);assert.deepEqual([h.kind,h.rawDamage,h.hpLost,h.hurtVelocity.y,h.effect.symbolId,hitRows[0].freeze],["hit",120,120,6,679,24]);
  assert.deepEqual([h.hpBefore,h.hpAfter],kind==="link"?[880,760]:[1000,880]);if(kind==="link")assert(h.victimFrame>=1034&&h.victimFrame<=1040);
  assert(m.draws.floor>m0.draws.floor&&m.draws.smoke>m0.draws.smoke&&m.draws.impact>m0.draws.impact&&sounds.includes("11025/1/9216")&&sounds.includes("22050/1/33888"));assert.deepEqual(floor,[280,246]);assert(rows.some(r=>r.p2.frame===1070)&&rows.some(r=>r.p2.frame===1079));
 }
}
