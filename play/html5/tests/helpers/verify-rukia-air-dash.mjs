import assert from "node:assert/strict";
export function recordRukiaAirDash(){
 const trace=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(bitmap,...rect){
   const ret=Reflect.apply(draw,this,[bitmap,...rect]);
   if(this.canvas.id==="duel"&&bitmap instanceof ImageBitmap&&rect.length===8){
     const id=bitmap.width===69&&bitmap.height===1028?365:bitmap.width===110&&bitmap.height===538?386:
       bitmap.width===62&&bitmap.height===193?(this.globalAlpha<1?"shadow":"actor"):null;
     if(id)trace.push([id,Math.sign(this.getTransform().a),rect[1],this.globalCompositeOperation]);
   }return ret;
 };
 AudioBufferSourceNode.prototype.start=function(...a){const ret=Reflect.apply(start,this,a),b=this.buffer;
   if(!this.loop&&b?.length===17952&&b.numberOfChannels===1&&b.sampleRate===22050)trace.push([18]);return ret;};
 Object.defineProperty(window,"__nativeAirDash",{get:()=>trace.slice()});
}
export async function verifyRukiaAirDash({p,until,up,down}){
 const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
 const wait=(f,name)=>until(f,name,{step:8,n:700});
 const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1&&!w.g.r.freeze;
 const key=p.keyboard;
 async function flight(direction,follow){
   await wait(w=>idle(w)&&w.g.r.p1.energy===100,"ground stamina restored before K");
   const index=await p.evaluate(()=>__nativeAirDash.length),stamp=(await rows()).at(-1).world;
   if(direction===-1){
     await key.down("a");await wait(w=>w.g.r.p1.facing===-1&&w.g.r.p1.pose==="walk","real left walk");await key.up("a");
     await wait(idle,"real facing retained into K");
   }
   await down("k");await wait(w=>w.g.r.p1Mode==="jump"&&w.g.r.p1.y<530,"trusted grounded K rose above 530");await up("k");
   // doDashAir retains caster facing, even if the opposite direction is physically held.
   const opposite=direction===1?"a":"d";await key.down(opposite);await down("l");
   const air=(await wait(w=>w.g.r.p1Mode==="air-dash"&&w.g.r.held.l,"true K to air-L")).g.r;
   await up("l");await key.up(opposite);assert.equal(air.p1.facing,direction);assert(air.p1.y<530);assert.equal(air.p1.energy,70);
   await wait(w=>w.g.r.p1Mode==="air-dash"&&w.g.r.p1.frame>=30,"active airborne F29 dash");
   await key.down("s");await key.down("i");await wait(w=>w.g.r.p1.frame===33&&w.g.r.held.s&&w.g.r.held.i,"air S+I cannot use ground super");
   await key.up("s");await wait(w=>w.g.r.p1.frame===35&&w.g.r.held.i,"air I cannot use ground bisha during dash");await key.up("i");
   const fall=(await wait(w=>w.g.r.p1Mode==="air-dash"&&w.g.r.p1.frame===63,"source F43 switched to F63 fall")).g.r;
   if(follow){
     await key.down("i");await wait(w=>w.g.r.p1Mode==="air-bisha"&&w.g.r.held.i,"post-dash fall grants air I");await key.up("i");
   }else{
     await down("l");await wait(w=>w.g.r.p1.frame===63&&w.g.r.p1.y>fall.p1.y+4&&w.g.r.held.l,"no second air dash before landing");await up("l");
   }
   await until(w=>idle(w)&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"actors and qi recovered after airborne dash",{step:45});
   const r=(await rows()).filter(v=>v.world>stamp),events=r.flatMap(v=>v.events);
   const start=events.filter(e=>e.type==="air-dash-enter"),launch=events.filter(e=>e.type==="dash-launch"),stop=events.find(e=>e.type==="dash-stop"),finish=events.find(e=>e.type==="dash-fall");
   assert.equal(start.length,1);assert.equal(start[0].frame,28);assert([53,58].includes(start[0].grantFrame));assert.equal(start[0].energyBefore-start[0].energyAfter,30);
   assert.equal(launch.length,1);assert.deepEqual([launch[0].frame,launch[0].facing,launch[0].effect,launch[0].sound],[29,direction,365,18]);assert.equal(stop.frame,38);assert.equal(finish.frame,43);
   const active=r.filter(v=>v.p1Mode==="air-dash"&&v.p1.frame>=29&&v.p1.frame<=42);assert(active.length>=25);
   assert(active.every(v=>Math.abs(v.p1.y-launch[0].y)<1e-8&&v.p1.inAir));assert(active.some(v=>v.dashCross));assert(active.filter(v=>v.p1.frame>=38).every(v=>!v.dashCross));
   assert((fall.p1.x-launch[0].x)*direction>160);assert(r.some(v=>v.dashFx.some(e=>e.source===365&&e.y===launch[0].y)));assert(!r.some(v=>v.dashFx.some(e=>e.source===386)));
   assert(!events.some(e=>e.type==="super-bisha-request"||e.type==="bisha-request"));assert(events.some(e=>e.type==="land"&&e.frame===68));
   if(follow){const req=events.find(e=>e.type==="air-bisha-request");assert.equal(req.grantFrame,63);assert.equal(req.qiBefore-req.qiAfter,100);}
   const out=await p.evaluate(i=>__nativeAirDash.slice(i),index);
   assert.equal(out.filter(([id])=>id===18).length,1);assert(!out.some(([id])=>id===386));
   for(const id of [365,"shadow","actor"])assert(out.some(([v,d,,op])=>v===id&&d===direction&&op==="source-over"));
   console.log(JSON.stringify({sourceAirDash:true,direction,grant:start[0].grantFrame,cost:30,y:launch[0].y,fall:fall.p1.frame,airBisha:follow,audio:18,dust:365}));
 }
 await flight(1,false);await flight(-1,true);
}
