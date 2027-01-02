import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";

async function observe(p){
 await p.evaluate(async()=>{
  const K=await import("./core/original-stock-kakashi.mjs"),F=await import("./core/original-stock-ground-jump-fx.mjs");
  const [actor,fx]=await Promise.all([K.loadOriginalKakashiMotion(),F.loadOriginalStockGroundJumpFx({air:true})]);
  if(!K.isOriginalKakashiMotion(actor)||!F.isVerifiedOriginalStockAirJumpFx(fx))throw Error("Missing signed Kakashi / common jump media");
  const keys=[[7,fx.audio[7]],[17,fx.audio[17]],[40,actor.sound(46)]];
  try{
   for(const f of [44,49,54,64,65,66,67,68])for(const d of [-1,1]){
    const box=actor.bodyArea(f,640,570,d);
    if(!box||box.y!==570-23.2-16.25||Math.abs(box.width-28581/65536*1319/20)>1e-6||
       box.height!==65253/65536*810/20||Math.abs(box.x-(640-d*12.3-(d===-1?box.width:0)))>1e-6||
       actor.attackArea(f,640,570,d))throw Error("Kakashi body F"+f);
   }
  }finally{actor.dispose();fx.dispose();}
  const seen=window.kakashiJump={paint:[],sounds:[],touch:0};
  document.addEventListener("touchstart",e=>{
   if(e.isTrusted&&e.target.closest?.('#local-duel-controls [data-key="Numpad2"]'))seen.touch++;
  },true);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"){
    const kind=({"120x3045":"actor","342x22":"jump","111x101":"air","333x17":"land"})[image.width+"x"+image.height];
    if(kind)seen.paint.push(kind==="actor"?[kind,args[1],Math.sign(this.getTransform().a)].join():kind+":"+this.globalCompositeOperation);
   }
   return draw.call(this,image,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b&&!this.loop&&this.context.state==="running")for(const [id,ref] of keys){
    if(b.length!==ref.length||b.sampleRate!==ref.sampleRate||b.numberOfChannels!==ref.numberOfChannels)continue;
    const pcm=ref.getChannelData(0);
    if(b.getChannelData(0).every((v,i)=>v===pcm[i]))seen.sounds.push(id);
   }
   return start.apply(this,args);
  };
 });
}

export async function verifyKakashiSecondJump({p,wait,read,cdp}){
 const idle=()=>wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.y===570&&!w.f.freeze,"recovered",14);
 const K="Numpad2",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),media=()=>p.evaluate(()=>window.kakashiJump);
 const frame=f=>wait(w=>w.f.p2.frame===f,"Kakashi F"+f,8);
 async function touch(on){
  const r=await p.locator('#local-duel-controls [data-key="Numpad2"]').boundingBox();assert(r?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?[{id:8,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 }
 await idle();await observe(p);
 for(const route of ["keyboard","touch","early"]){
  const mirror=route==="touch",early=route==="early",axis=mirror?-1:1,key=mirror?"ArrowLeft":"ArrowRight";
  await down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===axis&&(mirror?w.f.p2.x<590:w.f.p2.x>615),"face on open floor",12);await up(key);
  const before=(await idle()).f,old=await media();
  const press=()=>mirror?touch(true):down(K),release=()=>mirror?touch(false):up(K);
  await press();await frame(49);
  if(early){
   await release();await wait(w=>!w.f.p2.k,"release first K",4);await press();
   await wait(w=>w.f.p2.k&&w.f.p2.frame===49,"early second K",4);await release();
  }else{
   await frame(54);await p.clock.runFor(245);
   const second=(await read()).f;
   if(second.p2.frame!==49)console.log(JSON.stringify({route,second:second.p2,jump:second.narutoJump}));
   assert.equal(second.p2.frame,49,"held K must relaunch after the F54 regrant");
   if(process.env.BVN_KAKASHI_SHOTS){
    const data=await p.evaluate(()=>document.querySelector("#duel").toDataURL());
    await writeFile(process.env.BVN_KAKASHI_SHOTS+"/"+route+".png",Buffer.from(data.split(",")[1],"base64"));
   }
   await down(key);await p.clock.runFor(85);await up(key);
   await frame(54);await p.clock.runFor(225);await release();
  }
  await idle();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  const now=await media(),sounds=now.sounds.slice(old.sounds.length),paint=[...new Set(now.paint.slice(old.paint.length))];
  const events=rows.filter(r=>r.narutoJump?.event).map(r=>[r.tick,r.narutoJump.event,r.narutoJump.jumpTimes,r.p2.frame,r.p2.y,r.p2.vecY]);
  const travel=rows.at(-1).p2.x-before.p2.x,touchCount=now.touch-old.touch;
  console.log(JSON.stringify({route,events,sounds,paint,travel,touchCount,minY:Math.min(...rows.map(r=>r.p2.y))}));
  assert.deepEqual(events.map(e=>e.slice(1,3)),[["admit",2],["launch",1],...early?[]:[["air-launch",0]],["land",2],["idle",2]]);
  assert.deepEqual(events[1].slice(3),[49,570,-16]);
  assert.equal(touchCount,Number(mirror));assert.equal(rows.at(-1).p2.frame,1);
  assert(rows.every(r=>!r.contacts.length&&r.p2.frame!==46));
  assert.deepEqual(sounds,early?[7,17]:[7,7,17]);
  assert(paint.includes("jump:source-over")&&paint.includes("land:source-over"));
  assert.equal(paint.includes("air:lighter"),!early);
  for(const y of [647,736,825,914,1003])assert(paint.includes(["actor",y,axis].join()));
  if(early){
   assert(rows.some((r,i)=>r.p2.k&&r.p2.frame===49&&i>0&&!rows[i-1].p2.k));
   assert.equal(travel,0);
  }else{
   const mid=rows.find(r=>r.p2.frame===54),second=events[2],lastMid=rows.find(r=>r.tick>second[0]&&r.p2.frame===54);
   assert.equal(second[0]-mid.tick,12);assert.equal(second[3],49);assert.equal(second[5],-16);
   assert(Math.abs(second[4]-438.9)<1e-6);
   assert(rows.some(r=>r.tick>=lastMid.tick+10&&r.p2.k&&r.narutoJump.jumpTimes===0),"held K after second regrant");
   const moving=rows.filter(r=>r.p2[mirror?"left":"right"]);
   assert(moving.length>=4);assert.equal(travel,5*axis*moving.length);
  }
 }
}
