import assert from "node:assert/strict";
// Observe calls on the real duel canvas and WebAudio node, never mutate the combat model.
export function recordRukiaDash(){
  const shots=new Set(),media=new WeakMap(),draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;let sounds=0;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...r){
    const out=Reflect.apply(draw,this,[im,...r]);
    if(this.canvas.id!=="duel"||r.length!==8||!(im instanceof ImageBitmap))return out;
    const dir=Math.sign(this.getTransform().a);
    if(im.width===110&&im.height===538)shots.add("dust/"+dir);
    if(im.width===62&&im.height===193&&r[2]===60&&r[3]===47){
      if(!media.has(im)){
        const g=new OffscreenCanvas(62,193).getContext("2d");g.drawImage(im,0,0);const pix=g.getImageData(0,0,62,193).data;
        let n=0,blue=true;for(let i=0;i<pix.length;i+=4)if(pix[i+3]){n++;blue&&=pix[i+1]>=100&&pix[i+2]===255;}
        media.set(im,n>0&&blue?"blue":"body");
      }
      shots.add([media.get(im),dir,r[1],this.globalAlpha<1?"fading":"opaque"].join("/"));
    }return out;
  };
  AudioBufferSourceNode.prototype.start=function(...a){const out=Reflect.apply(start,this,a),b=this.buffer;
    if(!this.loop&&b?.length===17952&&b.sampleRate===22050&&b.numberOfChannels===1)sounds++;return out;};
  Object.defineProperty(window,"__realRukiaDash",{get:()=>({shots:[...shots],sounds})});
}
export async function verifyRukiaDash({p,until,down,up,approach}){
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const peek=()=>p.evaluate(()=>window.__realRukiaDash);
  const fresh=async stamp=>(await rows()).filter(r=>r.world>stamp);
  const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
  const wait=(fn,l)=>until(fn,l,{step:8,n:600});
  const press=p.keyboard;
  async function begin(key){
    // On the next non-animation world, the raw F28 before launch should be visible.
    await wait(w=>idle(w)&&w.g.r.animation,"fresh native ground tick");
    const before=(await rows()).at(-1).world;
    if(key)await press.down(key);
    await down("l");const s=await wait(w=>w.g.r.p1Mode==="dash"&&w.g.r.held.l,"trusted L began F28");
    await up("l");if(key)await press.up(key);return {before,entry:s.g.r};
  }
  for(const dir of [1,-1]){
    const n=(await peek()).sounds,{before}=await begin(dir>0?"d":"a");
    if(dir<0){
      await wait(w=>w.g.r.p1Mode==="dash"&&w.g.r.p1.frame===38,"dashStop clears grant");
      await press.down("i");await wait(w=>w.g.r.p1.frame===41&&w.g.r.held.i,"late I sampled but not granted");await press.up("i");
    }
    await wait(idle,"native dash brake and idle");const r=await fresh(before),events=r.flatMap(v=>v.events);
    const entry=events.find(e=>e.type==="dash-enter"),launch=events.find(e=>e.type==="dash-launch");
    assert.equal(entry.frame,28);assert.equal(entry.energyBefore-entry.energyAfter,20);assert(r.some(v=>v.held.l&&v.p1.energy===entry.energyAfter));
    assert.deepEqual([launch.frame,launch.facing,launch.effect,launch.sound],[29,dir,386,18]);
    assert.equal(events.find(e=>e.type==="dash-stop")?.frame,38);assert.equal(events.find(e=>e.type==="dash-idle")?.frame,43);
    assert(!events.some(e=>e.type.includes("bisha-request")||e.chain==="down-j"));
    const move=r.filter(v=>v.p1Mode==="dash"&&v.p1.frame>=29&&v.p1.frame<38);assert(move.every(v=>v.dashCross&&v.p1.vecX===18*dir));
    assert(r.some(v=>v.p1.frame===38&&!v.dashCross));assert(r.some(v=>v.dashFx.some(f=>f.source===386&&f.owner==="dash")));
    assert(r.some(v=>v.dashShadow.paintOrder.some(s=>s.facing===dir&&Math.abs(s.alpha-.7)<.001)));assert((r.at(-1).p1.x-launch.x)*dir>160);
    const a=await peek();assert.equal(a.sounds,n+1);assert(a.shots.includes("dust/"+dir));assert(a.shots.some(v=>v.startsWith("blue/"+dir+"/")&&v.endsWith("fading")));assert(a.shots.some(v=>v.startsWith("body/"+dir+"/")&&v.endsWith("opaque")));
  }
  async function cancel(superMove){
    const {before}=await begin("d");
    await wait(w=>w.g.r.dashCross&&(superMove?w.g.r.p1.x>w.g.r.p2.x+4:w.g.r.p1.frame===29),"live dash grant");
    if(superMove)await press.down("s");await press.down("i");
    const mode=superMove?"super-bisha":"ground-bisha";
    await wait(w=>w.g.r.p1Mode===mode&&w.g.r.held.i,"dash canceled into "+mode);
    await press.up("i");if(superMove)await press.up("s");
    const screen=w=>superMove?w.g.r.superScreen?.face:w.g.r.bishaScreen;
    const cut=(await wait(w=>screen(w)?.frame>=4,"real #926 rendered"));
    assert.equal(screen(cut).slot,superMove?2:1);
    await until(w=>idle(w)&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"actors, HP and qi restored",{step:61});
    const r=await fresh(before),evt=r.flatMap(v=>v.events).find(e=>e.type===(superMove?"super-bisha-request":"bisha-request"));
    assert.equal(evt.from,"dash");assert(evt.grantFrame>=29&&evt.grantFrame<38);
    assert.deepEqual([evt.qiBefore,evt.qiAfter],[300,superMove?0:200]);assert(!r.find(v=>v.p1Mode===mode)?.dashShadow.active);
    console.log(JSON.stringify({nativeDashCancel:mode,grant:evt.grantFrame,slot:screen(cut).slot,afterQi:evt.qiAfter,minimumTargetHp:Math.min(...r.map(v=>v.p2.hp))}));
  }
  await cancel(false);await approach();await cancel(true);
  const last=(await rows()).at(-1);if(last.p1.x>last.p2.x&&last.p1.y===last.p2.y){
    await begin("a");await wait(idle,"recross for ordinary ground regression");
  }
  console.log(JSON.stringify({nativeDash:true,bothDirections:true,staminaCost:20,lateIRejected:true,...await peek()}));
}
