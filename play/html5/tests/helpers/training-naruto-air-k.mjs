import assert from "node:assert/strict";
export function observeNarutoAirK(){
 const sounds=[],draws=[],proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,start=AudioBufferSourceNode.prototype.start;
 proto.drawImage=function(im,...a){const r=Reflect.apply(draw,this,[im,...a]);
  if(this.canvas.id==="duel"&&a.length===8){
    const id=({"47/519":"actor","342/22":"launch","333/17":"land","111/101":"air"})[im.width+"/"+im.height];
    if(id)draws.push([id,a[1],this.globalCompositeOperation]);
  }return r;};
 AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer;
  if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels===1){
    if(b.sampleRate===11025&&b.length===8064)sounds.push(7);
    if(b.sampleRate===22050&&b.length===3990)sounds.push(17);
  }return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__narutoAirK",{get:()=>({draws:[...draws],sounds:sounds.slice()})});
}
export async function verifyNarutoAirK({p,cdp,waitFight}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const media=()=>p.evaluate(()=>__narutoAirK);
 const w=async(f,label)=>(await waitFight(f,label)).last;
 const point=await p.locator('#local-duel-controls [data-key="Numpad2"]').boundingBox();assert(point?.width&&point.height);
 const tp={id:6,x:point.x+point.width/2,y:point.y+point.height/2};
 for(const scenario of ["single","double","attack-veto"]){
  const base=await w(r=>r.p2.y===570&&r.p2.frame===1,"settled main floor"),m=await media();
  if(scenario==="double")await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[tp]});
  else await p.keyboard.down("Numpad2");
  await w(r=>r.p2.k&&r.p2.y<550,"original Naruto K enters air");
  if(scenario==="single")await p.keyboard.up("Numpad2");
  if(scenario==="attack-veto")await p.keyboard.down("Numpad1");
  if(scenario==="double"){
    await w(r=>r.narutoJump?.event==="air-launch"&&r.narutoJump.jumpTimes===0,"original second F59");
    await w(r=>r.p2.y<350,"second jump apex");
    await w(r=>r.p2.y>390,"descending after second and no third");
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }
  const landing=await w(r=>r.p2.y===570&&r.p2.frame===1,"genuine landing");
  if(scenario==="attack-veto"){await p.keyboard.up("Numpad2");await p.keyboard.up("Numpad1");}
  await w(r=>r.p2.frame===1&&!r.p2.k&&!r.p2.j,"fresh neutral");
  const rows=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w).map(r=>({y:r.p2.y,frame:r.p2.frame,hp:r.p2.hp,ev:r.narutoJump?.event,fx:r.narutoJump?.fx})),base.world);
  const cues=rows.filter(r=>["launch","air-launch","land"].includes(r.ev));
  assert.deepEqual(cues.map(r=>r.ev),scenario==="double"?["launch","air-launch","land"]:["launch","land"]);
  const height=570-Math.min(...rows.map(r=>r.y));assert(scenario==="double"?height>220:Math.abs(height-116.25)<.01);
  assert(rows.every(r=>r.hp===1000));assert.equal(landing.p2.hp,1000);
  const mm=await media();assert.deepEqual(mm.sounds.slice(m.sounds.length),scenario==="double"?[7,7,17]:[7,17]);
  const drawn=mm.draws.slice(m.draws.length);assert(drawn.some(r=>r[0]==="actor"&&r[1]===75));assert(drawn.some(r=>r[0]==="launch"));assert(drawn.some(r=>r[0]==="land"));
  assert.equal(drawn.some(r=>r[0]==="air"&&r[2]==="lighter"),scenario==="double");
  console.log(JSON.stringify({narutoAirK:scenario,height,fx:cues.map(x=>x.ev),sounds:mm.sounds.slice(m.sounds.length),nativeTouch:scenario==="double"}));
 }
}
