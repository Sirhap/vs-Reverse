import assert from "node:assert/strict";
export async function verifyKenshinWankai({p,cdp,read,wait}){
 const J="Numpad1",K="Numpad2",mode=process.env.BVN_KENSHIN_WANKAI;
 const fresh=async()=>(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p1.pose==="idle","ordinary Kenshin full qi",10)).f;
 const touch=async keys=>{const points=await Promise.all(keys.map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width);return {id:id+93,x:box.x+box.width/2,y:box.y+box.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:points.length?"touchStart":"touchEnd",touchPoints:points});};
 await p.evaluate(async()=>{
  const {loadOriginalKenshinWankai}=await import("./core/original-stock-kenshin-wankai.mjs"),{loadOriginalStockSuperBishaFlash}=await import("./core/original-stock-super-bisha-flash.mjs"),a=await loadOriginalKenshinWankai(),b=await loadOriginalStockSuperBishaFlash();
  if(!a||!b)throw Error("actual signed form media unavailable");
  const sounds=[[4,b.audio],...[1404,1405,1382,647].map(id=>[id,a.sound(id)])].map(([tag,z])=>({tag,hz:z.sampleRate,n:z.length,ch:[...Array(z.numberOfChannels)].map((_,i)=>z.getChannelData(i).slice())}));
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start,fill=CanvasRenderingContext2D.prototype.fillRect;
  window.wankaiWitness={atlas:0,black:0,flash:0,shine:0,sounds:[],keys:[],touch:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===81&&image.height===2485)wankaiWitness.atlas++;if(image.width===941&&image.height===1166)wankaiWitness.flash++;}return draw.apply(this,[image,...args]);};
  CanvasRenderingContext2D.prototype.fillRect=function(...args){if(this.canvas.id==="duel"&&args[0]===0&&args[1]===0&&args[2]>=800&&args[3]>=600){if(this.fillStyle==="#000000")wankaiWitness.black++;if(this.fillStyle==="#"+(5259320).toString(16)&&this.globalCompositeOperation==="darken")wankaiWitness.shine++;}return fill.apply(this,args);};
  AudioBufferSourceNode.prototype.start=function(...args){const z=this.buffer;if(z&&!this.loop&&this.context.state==="running")for(const q of sounds)if(z.sampleRate===q.hz&&z.length===q.n&&z.numberOfChannels===q.ch.length&&q.ch.every((pcm,i)=>z.getChannelData(i).every((x,k)=>x===pcm[k])))wankaiWitness.sounds.push(q.tag);return start.apply(this,args);};
  for(const type of ["keydown","keyup"])window.addEventListener(type,e=>{if([JKey(),KKey()].includes(e.code))wankaiWitness.keys.push([type,e.code,e.isTrusted]);});
  function JKey(){return "Numpad1";}function KKey(){return "Numpad2";}
  document.addEventListener("touchstart",e=>{if(e.isTrusted)for(const t of e.changedTouches){const key=t.target.closest?.('#local-duel-controls [data-key]')?.dataset?.key;if([JKey(),KKey()].includes(key))wankaiWitness.touch.push(key);}},true);a.dispose();b.dispose();
 });
 const start=await fresh(),tactile=mode==="touch";
 if(mode==="early"){await p.keyboard.down(J);await wait(w=>[156,157].includes(w.f.p2.frame),"native first J before early cancel",3);await p.keyboard.down(K);}else if(tactile)await touch([J,K]);else{await p.keyboard.down(J);await p.keyboard.down(K);}
 let entered;
 try{entered=(await wait(w=>w.f.p2.kenshinTransform?.frame===1069,"native J+K F1069",5)).f;assert.equal(entered.p2.qi,0);assert.equal(entered.p2.actionState,50);if(mode==="early")assert([156,157].includes(entered.p2.kenshinTransform.from));else assert.equal(entered.p2.kenshinTransform.from,1);}
 catch(e){const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).slice(0,20).map(r=>[r.tick,r.p2.frame,r.p2.qi,r.p2.active,r.p2.kenshinTransform??null]),start.tick);console.log("native transform admission trace",JSON.stringify(trace));throw e;}
 finally{if(tactile)await touch([]);else{await p.keyboard.up(K);await p.keyboard.up(J);}}
 const finished=(await wait(w=>w.f.p2.kenshinForm?.actorSymbol===1411&&w.f.p2.pose==="idle","true target #1411 stand",5)).f;
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start.tick),black=rows.filter(r=>r.p2.kenshinTransform?.casterOnly),held=black.slice(1).every(r=>!r.worldRan&&r.world===black[0].world&&r.p1.x===black[0].p1.x&&r.p1.frame===black[0].p1.frame&&r.p1.hp===black[0].p1.hp),focus=black.every(r=>r.kenshinCamera.zoom===3.5),frames=[...new Set(rows.map(r=>r.p2.frame))],media=await p.evaluate(()=>wankaiWitness);
 console.log("native transform",JSON.stringify({mode,from:entered.p2.kenshinTransform.from,frames,black:black.length,held,focus,finish:[finished.p2.actorSymbol,finished.p2.outerFrame,finished.p2.actionState,finished.p2.qi],media}));
 assert.equal(finished.p2.actorSymbol,1411);assert.equal(finished.p2.outerFrame,3);assert.equal(finished.p2.actionState,0);assert.equal(finished.p2.qi,0);
 assert.deepEqual(frames.filter(x=>x>=1069&&x<=1090),Array.from({length:22},(_,i)=>1069+i));
 assert.deepEqual(frames.filter(x=>x>=1314&&x<=1357),Array.from({length:44},(_,i)=>1314+i));
 assert(black.length>=85&&black.length<=86&&held&&focus);assert(rows.some(r=>r.p2.frame>=1339&&r.worldRan&&r.kenshinCamera.zoom<3.5));assert(media.atlas>0&&media.black>0&&media.flash>0&&media.shine>0);assert.deepEqual(media.sounds,[4,1404,1405,1382]);
 if(tactile)assert(media.touch.includes(J)&&media.touch.includes(K));else assert(media.keys.some(x=>x[0]==="keydown"&&x[1]===J&&x[2])&&media.keys.some(x=>x[0]==="keydown"&&x[1]===K&&x[2]));
 const approach=finished.p1.x>finished.p2.x?"ArrowRight":"ArrowLeft",away=approach==="ArrowRight"?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(away);const walked=(await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.vecX)===14,"true target speed 14",5)).f;
 await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=65,"actual target moving away",5);await p.keyboard.up(away);
 await p.keyboard.down(approach);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(approach==="ArrowRight"?1:-1)&&Math.abs(w.f.p2.vecX)===14,"true target reverse walk",5);
 await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=32,"actual target approach",5);await p.keyboard.up(approach);await wait(w=>w.f.p2.pose==="idle","target walk stop",5);
 console.log("true target walk",JSON.stringify({speed:Math.abs(walked.p2.vecX),frame:walked.p2.frame,facing:walked.p2.facing,shadow:(await read()).f.kenshinMedia.wankai.shadow}));
 const p2J=(await read()).f;await p.keyboard.down(J);const opening=(await wait(w=>w.f.p2.kenshinBdzJ?.frame===154,"target J F154",5)).f;assert.equal(opening.p2.vecX,14*opening.p2.facing);await p.keyboard.up(J);
 const hit=(await wait(w=>w.f.contacts.some(h=>h.id==="k1"&&h.attacker==="p2"&&[156,157].includes(h.sourceFrame)),"true target J20 contact",5)).f.contacts.find(h=>h.id==="k1"&&h.attacker==="p2");assert.equal(hit.hpBefore-hit.hpAfter,20);assert.equal(hit.hitType,2);
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","target J and victim recover",5);
 const next=await p.evaluate(()=>wankaiWitness);assert.deepEqual(next.sounds.filter(x=>x===647),[647]);
 const beforeCounter=(await read()).f,towardP1=beforeCounter.p1.x<beforeCounter.p2.x?"KeyD":"KeyA";
 if(Math.abs(beforeCounter.p2.x-beforeCounter.p1.x)>26||beforeCounter.p1.facing!==(towardP1==="KeyD"?1:-1)){await p.keyboard.down(towardP1);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=26&&w.f.p1.facing===(towardP1==="KeyD"?1:-1),"true P1 approach",5);await p.keyboard.up(towardP1);await wait(w=>w.f.p1.pose==="idle","P1 stop",5);}
 await p.keyboard.down("KeyJ");const counter=(await wait(w=>w.f.contacts.some(h=>h.id==="k1"&&h.attacker==="p1"&&h.target==="p2"),"true target light hurt",5)).f;await p.keyboard.up("KeyJ");
 const counterHit=counter.contacts.find(h=>h.id==="k1"&&h.attacker==="p1");assert.equal(counterHit.hpBefore-counterHit.hpAfter,40);assert.equal(counter.p2.frame,1233);assert.equal(counter.p2.actorSymbol,1411);await wait(w=>w.f.p2.frame===1240,"target hurt 7 root advances",5);await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","target hurt resume",5);
 console.log("true target light counter",JSON.stringify({hit:counterHit,frame:counter.p2.frame}));
 await p.keyboard.down(K);await wait(w=>w.f.p2.frame===47&&w.f.p2.vecY<0,"true target jump F47",5);await p.keyboard.up(K);await wait(w=>w.f.p2.frame===52||w.f.p2.frame===57,"target airborne",5);await wait(w=>w.f.p2.pose==="idle","target land",5);
 console.log("true target first J and jump",JSON.stringify({from:p2J.p2.frame,hit,raw:opening.p2.vecX,sounds:next.sounds,atlas:next.atlas}));
}
