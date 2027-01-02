import assert from "node:assert/strict";
export async function verifyKonanAirJ({p,cdp,wait,read}){
 const K="Numpad2",J="Numpad1";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle/HP recovery");
 const walk=async(key,pred)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&pred(w.f),"actual movement",16);await p.keyboard.up(key);await idle();};
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),F=await import("./core/original-first-j-fx.mjs"),N=await import("./core/original-naruto-j1-fx.mjs"),G=await import("./core/original-stock-ground-jump-fx.mjs");
  const [air,fist,slash,g]=await Promise.all([E.loadOriginalKonanAirJ(),N.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),F.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),G.loadOriginalStockGroundJumpFx({air:true})]);
  if(!E.isOriginalKonanAirJ(air)||!F.isVerifiedOriginalFirstJFx(slash)||!N.isVerifiedOriginalNarutoJ1Fx(fist)||!g)throw Error("missing original air J signed art or hit media");
  if(Array.from({length:20},(_,i)=>air.sound(90+i)).some(Boolean))throw Error("source F90–109 has no StartSound");
  const sounds=[[3,fist.audio.hit],[27,slash.audio.hit],[7,g.audio[7]],[17,g.audio[17]]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanAirJMedia={actor:0,bodySigns:[],fist:0,slash:0,land:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===396){konanAirJMedia.actor++;konanAirJMedia.bodySigns.push(Math.sign(this.getTransform().a));}
   if(image.width===59&&image.height===184&&this.globalCompositeOperation==="lighter")konanAirJMedia.fist++;
   if(image.width===116&&image.height===605&&this.globalCompositeOperation==="lighter")konanAirJMedia.slash++;
   if(image.width===333&&image.height===17)konanAirJMedia.land++;
  }return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanAirJMedia.sounds.push(n);return start.apply(this,args);};
  air.dispose();fist.dispose();slash.dispose();g.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanAirJMedia,bodySigns:konanAirJMedia.bodySigns.length,sounds:konanAirJMedia.sounds.length,allPCM:rooftopObserved.formats.length})),delta=m=>p.evaluate(m=>{const {bodySigns,sounds,...r}=konanAirJMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),signs:[...new Set(bodySigns.slice(m.bodySigns))],sounds:sounds.slice(m.sounds),allPCM:rooftopObserved.formats.slice(m.allPCM)};},m);
 const jump=async t=>{if(t)await touch([K]);else await p.keyboard.down(K);await wait(w=>w.f.p2.frame===58,"source K",4);if(t)await touch([]);else await p.keyboard.up(K);};
 const route=async(name,touchInput,near)=>{
  const old=(await read()).f,m=await snap(),t=old.tick;await jump(touchInput);
  await wait(w=>w.f.p2.frame===63&&w.f.p2.vecY>=0&&w.f.p2.y>545,"original late downward air",4);
  if(touchInput)await touch([J,"ArrowRight"]);else await p.keyboard.down(J);
  await wait(w=>[90,91].includes(w.f.p2.frame)&&w.f.p2.konanAirJ,"true F90 air J input",4);
  if(!touchInput)await p.keyboard.up(J);
  await wait(w=>w.f.p2.frame===102&&w.f.p2.konanAirJ?.skill,"source F102 live U authorization",4);
  if(touchInput){await touch([]);}else{
   await p.keyboard.down(K);await wait(w=>w.f.p2.k&&w.f.p2.konanAirJ,"real K during signed jump budget zero",4);await p.keyboard.up(K);
  }
  await wait(w=>w.f.p2.frame===108&&w.f.p2.konanAirJ?.skill===false,"source endAct",4);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"real land after original action",4);
  const rows=await rowsSince(t),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),acts=rows.filter(r=>r.p2.konanAirJ),draw=await delta(m),events=rows.filter(r=>r.narutoJump?.event&&r.p2.active==="move").map(r=>[r.narutoJump.event,r.p2.frame,r.narutoJump.jumpTimes]),windows=[101,102,107,108].map(f=>[f,acts.find(r=>r.p2.frame===f)?.p2.konanAirJ?.skill,acts.find(r=>r.p2.frame===f)?.p2.konanAirJ?.airMove]);
  console.log(JSON.stringify({route:name,facing:old.p2.facing,frames:[...new Set(acts.map(r=>r.p2.frame))],events,windows,hits,draw,move:[acts[0]?.p2.x,acts.at(-1)?.p2.x],end:[rows.at(-1).p2.x,rows.at(-1).p2.y,rows.at(-1).p2.energy,rows.at(-1).p2.qi]}));
  assert(acts.length>20&&acts.every(r=>r.p2.konanAirJ.jumpTimes===0&&r.p2.konanAirJ.airHitTimes===0));assert.deepEqual(windows,[[101,false,true],[102,true,true],[107,true,true],[108,false,false]]);
  assert(events.some(e=>e[0]==="land"&&e[2]===2)&&events.some(e=>e[0]==="idle"));assert(!events.some(e=>e[0]==="air-launch"));assert(draw.actor>0&&draw.signs.includes(old.p2.facing)&&draw.land>0);
  assert(rows.at(-1).p2.energy===old.p2.energy&&rows.at(-1).p2.qi===old.p2.qi);
  if(near){
   assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.hpBefore,h.hpAfter]),[["tk1",2,1000,980],["tk",1,980,940]]);assert([91,92].includes(hits[0].sourceFrame)&&[97,98,99].includes(hits[1].sourceFrame));assert.equal(hits[1].hurtVelocity.y,8);assert(draw.fist>0&&draw.slash>0);assert.deepEqual(draw.sounds,[7,3,27,17]);assert(acts.some(r=>r.p2.k&&r.p2.konanAirJ.jumpTimes===0));
  }else{
   assert(!hits.length&&!draw.fist&&!draw.slash);assert.deepEqual(draw.sounds,[7,17]);assert(acts.at(-1).p2.x-acts[0].p2.x>80);
  }
  await idle();
 };
 // Real target at #642 near ground: both authentic marker windows can hit once.
 await route("near-keyboard",false,true);
 // Reverse/far visual, physically entered using trusted touch, original F90 horizontal input.
 await walk("ArrowRight",w=>w.p2.x-w.p1.x>145);await route("reverse-far-touch",true,false);
 if((await read()).f.p2.y<570){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.y===570,"actual walk off roof",16);await p.keyboard.up("ArrowLeft");await idle();}
 if((await read()).f.p1.y<570){const dir=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"actual target walk off roof",16);await p.keyboard.up(dir);await idle();}
 await walk("ArrowLeft",w=>w.p2.x-w.p1.x<30);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
