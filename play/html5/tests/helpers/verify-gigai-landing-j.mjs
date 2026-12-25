import assert from "node:assert/strict";
export function recordGigaiLandingJ(){
 const starts=[],draws={attack:0},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im.width===102&&im.height===256)draws.attack++;return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)starts.push(this.buffer.sampleRate+"/"+this.buffer.numberOfChannels+"/"+this.buffer.length);return Reflect.apply(start,this,a);};
 window.__gigaiLandingJ={starts,draws};
}
export async function verifyGigaiLandingJ({p,until,down,up,touchCombat}){
 const from=process.env.BVN_GIGAI_LANDING_J,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiLandingJ),
 wait=(fn,label,step=5)=>until(fn,label,{step,n:1500}),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1;
 let origin=from;
 if(from==="roof"||from==="platform-fall"){
  await down("k");await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<550,"native roof entry K");await up("k");await down("a");await wait(w=>w.g.r.p1.x<285,"original west roof steer");await up("a");
  if(from==="platform-fall"){await wait(w=>idle(w)&&Math.abs(w.g.r.p1.y-493.2)<.01,"actual west roof");await down("d");await wait(w=>w.g.r.p1Mode==="platform-fall","source F63 edge fall");await up("d");}
  else origin="jump";
 }else{
  await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=(from==="air-u"?102:32),"real source range");await up("d");await wait(idle,"before landing move");
  await down("k");await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<551,"actual jump");await up("k");
  const key={"air-j":"j","air-u":"u","air-dash":"l","air-bisha":"i"}[from];
  if(key){await down(key);await wait(w=>w.g.r.p1Mode===from,"actual "+from);await up(key);}
 }
 await wait(w=>w.g.r.p1Mode===origin&&w.g.r.p1.phase==="landing"&&w.g.r.p1.frame===69,"F69 pregrant");
 const before=await last(),m0=await media();
 await down("j");await wait(w=>w.g.r.p1Mode==="j1"&&w.g.r.events.some(e=>e.type==="landing-j"),"F70 original landing attack grant");await up("j");
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"landing J and same target restored",10);
 const rows=await after(before.world),ev=rows.flatMap(r=>r.events).find(e=>e.type==="landing-j"),hit=rows.find(r=>r.contact?.hitVO.id==="k1")?.contact,m=await media();
 console.log(JSON.stringify({from,input:touchCombat?"touch":"key",beforeFrame:before.p1.frame,beforeY:before.p1.y,grant:ev,hit:hit?[hit.sourceFrame,hit.victimFrame,hit.hpBefore,hit.hpAfter]:null,sounds:m.starts.slice(m0.starts.length),draws:m.draws.attack-m0.draws.attack}));
 assert.deepEqual([before.p1.frame,ev.grantFrame,ev.from,ev.frame],[69,70,origin,149]);
 assert(m.draws.attack>m0.draws.attack&&m.starts.slice(m0.starts.length).includes("44100/1/8064"));
 assert(rows.some(r=>r.p1Mode==="j1"&&r.p1.frame===151));
 if(from==="jump")assert.deepEqual([hit.victimFrame,hit.hpBefore,hit.hpAfter],[1,1000,970]);
 else if(from==="air-j"){assert(hit.victimFrame>=1034&&hit.victimFrame<=1040);assert.deepEqual([hit.hpBefore,hit.hpAfter],[960,930]);}
 else assert(!hit);
 if(from==="roof")assert(Math.abs(before.p1.y-493.2)<1);else if(from==="platform-fall")assert(before.p1.y===570);
}
