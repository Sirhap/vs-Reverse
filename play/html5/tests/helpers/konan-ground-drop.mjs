import assert from "node:assert/strict";
export async function verifyKonanGroundDrop({p,cdp,wait,read}){
 const S="ArrowDown",K="Numpad2",J="Numpad1",U="Numpad4";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle/HP recovery");
 const walk=async(key,pred)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&pred(w.f.p2),"actual walk to original roof x",22);await p.keyboard.up(key);await idle();};
 await p.evaluate(async()=>{
  const {loadOriginalStockGroundJumpFx}=await import("./core/original-stock-ground-jump-fx.mjs"),pack=await loadOriginalStockGroundJumpFx({air:true});if(!pack)throw Error("missing original ground jump/landing media");
  const sounds=[7,17].map(n=>[n,pack.audio[n].sampleRate,pack.audio[n].getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanDropMedia={actor:0,jump:0,land:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===512&&image.height===638)konanDropMedia.actor++;if(image.width===342&&image.height===22)konanDropMedia.jump++;if(image.width===333&&image.height===17)konanDropMedia.land++;}return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanDropMedia.sounds.push(n);return start.apply(this,args);};
  pack.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanDropMedia,sounds:konanDropMedia.sounds.length})),delta=m=>p.evaluate(m=>{const {sounds,...r}=konanDropMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),sounds:sounds.slice(m.sounds)};},m);
 const jumpToRoof=async()=>{await p.keyboard.down(K);await wait(w=>w.f.p2.frame===58,"actual roof launch",4);await p.keyboard.up(K);await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y<540,"actual original roof landing",4);};
 const drop=async(route,touchInput=false)=>{
  const old=(await read()).f,m=await snap(),t=old.tick;
  if(touchInput)await touch([S,K]);else{await p.keyboard.down(S);await p.keyboard.down(K);}
  await wait(w=>w.f.narutoJump?.event==="drop"&&w.f.p2.frame===68,"source S+K drop",4);
  if(touchInput)await touch([]);else{await p.keyboard.up(K);await p.keyboard.up(S);}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"source drop floor landing",4);
  const rows=await rowsSince(t),start=rows.find(r=>r.narutoJump?.event==="drop"),events=rows.filter(r=>r.narutoJump?.event).map(r=>[r.narutoJump.event,r.p2.frame,r.narutoJump.jumpTimes]),draw=await delta(m);
  console.log(JSON.stringify({route,from:[old.p2.frame,old.p2.x,old.p2.y,old.p2.facing],initial:[start?.p2.y,start?.p2.vecY,start?.p2.actionState],events,draw,frames:[...new Set(rows.map(r=>r.p2.frame))],minY:Math.min(...rows.map(r=>r.p2.y)),end:[rows.at(-1).p2.x,rows.at(-1).p2.y,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  assert.equal(start.p2.y,old.p2.y+1);assert.equal(start.p2.vecY,5);assert.equal(start.p2.actionState,20);assert(!start.p2.konanDefense);
  assert.deepEqual(events.map(x=>[x[0],x[2]]),[["drop",0],["land",2],["idle",2]]);assert([73,74].includes(events[1][1]));assert.equal(Math.min(...rows.map(r=>r.p2.y)),old.p2.y+1);assert.equal(rows.at(-1).p2.qi,old.p2.qi);assert.equal(rows.at(-1).p2.energy,old.p2.energy);assert(draw.actor>0&&draw.land>0&&!draw.jump);assert.deepEqual(draw.sounds,[17]);
 };
 // Main floor S+K refuses drop and remains original guard.
 let old=(await read()).f,m=await snap();await touch([S,K]);await wait(w=>w.f.p2.frame===931&&w.f.p2.k,"main floor original S+K still guard",4);await touch([]);await idle();
 let rows=await rowsSince(old.tick);assert(rows.some(r=>r.p2.frame===931&&r.p2.k)&&!rows.some(r=>r.narutoJump?.event==="drop"));assert(rows.every(r=>r.p2.y===570));assert.deepEqual((await delta(m)).sounds,[]);console.log(JSON.stringify({route:"bottom",frames:[...new Set(rows.map(r=>r.p2.frame))],drop:false}));
 // Real keyboard walk to east roof, normal K, guard then down-through.
 await walk("ArrowRight",a=>a.x>820);await jumpToRoof();
 await p.keyboard.down(S);await wait(w=>w.f.p2.frame===931,"roof source guard",4);await drop("east-guard");
 // True direct standing, mirror on west roof after moving across the stage.
 await walk("ArrowLeft",a=>a.x<170);await jumpToRoof();await drop("west-stand-touch",true);
 // Ordinary same-direction next K recovers source roof, F934 grants drop as well.
 await jumpToRoof();await p.keyboard.down(S);await wait(w=>w.f.p2.frame===931,"west guard",4);await p.keyboard.up(S);await wait(w=>w.f.p2.frame===934,"west F934 recovery",4);await drop("west-recovery");
 // The real post-drop ordinary actions still run. At main floor test S+J+K and U+K priority before drop.
 for(const [keys,frame,label] of [[[S,J,K],269,"lower J"],[[S,U,K],442,"lower U"]]){
  const t=(await read()).f.tick;await touch(keys);await wait(w=>[frame,frame+1].includes(w.f.p2.frame),"native "+label+" before drop",4);await touch([]);await idle();const r=await rowsSince(t);assert(!r.some(x=>x.narutoJump?.event==="drop"));console.log(JSON.stringify({route:label,frames:[...new Set(r.map(x=>x.p2.frame))]}));
 }
 // Restore outer ordinary J / physical P1 counter arrangement.
 const last=(await read()).f;
 // Lower U can toss #642 onto the actual west roof. Walk off it rather
 // than treating a vertical mismatch as a missing ordinary J1 hit.
 if(last.p1.y<570){await p.keyboard.down(last.p1.x<500?"KeyD":"KeyA");await wait(w=>w.f.p1.y===570,"target walks off true roof",22);await p.keyboard.up(last.p1.x<500?"KeyD":"KeyA");await idle();}
 if((await read()).f.p2.x<(await read()).f.p1.x){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p1.x-w.f.p2.x<30,"real close from left",16);await p.keyboard.up("ArrowRight");await idle();
  await p.keyboard.down("ArrowRight");await p.keyboard.down(K);await wait(w=>w.f.p2.x>w.f.p1.x+60,"true K back across",16);await p.keyboard.up(K);await p.keyboard.up("ArrowRight");await idle();
 }
 if((await read()).f.p2.y<570){const dir=(await read()).f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(dir);await wait(w=>w.f.p2.y===570,"actual floor",22);await p.keyboard.up(dir);await idle();}
 // No artificial position changes: direct gap check every real callback.
 if((await read()).f.p2.x-(await read()).f.p1.x>30){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<30,"real close",4);await p.keyboard.up("ArrowLeft");await idle();}
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
