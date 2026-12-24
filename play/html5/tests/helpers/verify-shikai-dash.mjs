import assert from "node:assert/strict";
export function recordShikaiDash(){
 const shots=new Set(),media=new WeakMap(),draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;let sounds=0;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...r){const out=Reflect.apply(draw,this,[im,...r]);
  if(this.canvas.id!=="duel"||r.length!==8||!(im instanceof ImageBitmap))return out;
  const dir=Math.sign(this.getTransform().a);
  if(im.width===110&&im.height===538)shots.add("dust/"+dir);
  if(im.width===68&&im.height===145){
   if(!media.has(im)){const g=new OffscreenCanvas(68,145).getContext("2d");g.drawImage(im,0,0);const d=g.getImageData(1,1,66,41).data;let blue=true,max=0;
    for(let i=0;i<d.length;i+=4)if(d[i+3]){blue&&=d[i+1]>=100&&d[i+2]===255;max=Math.max(max,d[i+3]);}media.set(im,{blue,max});}
   const p=media.get(im);shots.add([p.blue?"blue":"actor",dir,r[1],p.max,this.globalAlpha<1?"fade":"root"].join("/"));
  }return out;};
 AudioBufferSourceNode.prototype.start=function(...a){const out=Reflect.apply(start,this,a);if(!this.loop&&this.buffer?.length===17952)sounds++;return out;};
 Object.defineProperty(window,"__shikaiDashNative",{get:()=>({shots:[...shots],sounds})});
}
export async function verifyShikaiDash({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1600}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 await wait(idle,"formed host before own L");await down("d");await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<65,"physical initial cross range");await up("d");await wait(idle,"near host");
 async function begin(dir){
  const stamp=(await rows()).at(-1).world,keys=[dir===1?"d":"a","l"];await chord(keys,true);
  await wait(w=>w.g.r.p1Mode==="shikai-dash"&&w.g.r.held.l,"native transformed L");await chord(keys,false);return stamp;
 }
 for(const dir of [1,-1]){
  const stamp=await begin(dir);
  if(dir<0){await wait(w=>w.g.r.p1.frame===45&&w.g.r.p1Mode==="shikai-dash","brake revokes original cancel");await chord(["i"],true);await wait(w=>w.g.r.p1.frame===47&&w.g.r.held.i,"sampled late I still in dash");await chord(["i"],false);}
  await wait(idle,"native dash return");const r=(await rows()).filter(w=>w.world>=stamp),events=r.flatMap(w=>w.events),entry=events.find(e=>e.type==="shikai-dash-enter"),launch=events.find(e=>e.type==="shikai-dash-launch"),native=await p.evaluate(()=>__shikaiDashNative);
  const move=r.filter(w=>w.p1Mode==="shikai-dash"&&w.p1.frame>=34&&w.p1.frame<=44);
  console.log(JSON.stringify({dir,entry,launch,final:r.at(-1).p1.x,target:r.at(-1).p2.x,brake:r.find(w=>w.p1.frame===45)?.p1,native}));
  assert(entry?.frame===33&&entry.energyBefore-entry.energyAfter===20);assert(launch?.frame===34&&launch.facing===dir&&launch.effect===386);
  assert(move.length&&move.every(w=>w.p1.vecX===22.5*dir&&w.dashCross&&!w.p1.allowBeHit));
  assert(r.some(w=>w.p1.frame===43&&w.p1.childFrame===2));assert(r.some(w=>w.p1.frame===45&&!w.dashCross&&w.p1.allowBeHit&&w.p1.dampingX===11.25));
  assert(events.some(e=>e.type==="shikai-dash-idle"&&e.frame===48)&&!events.some(e=>e.type.includes("bisha-request")));
  assert(r.some(w=>w.shikaiDashFx?.some(e=>e.source===386))&&r.some(w=>w.shikaiDashShadow.paintOrder.some(e=>e.facing===dir&&Math.abs(e.alpha-.7)<.001)));
  if(dir>0)assert(r.at(-1).p1.x>r.at(-1).p2.x&&launch.x<r.at(-1).p2.x);
  assert(native.shots.some(x=>x.startsWith("actor/"+dir+"/1/204/"))&&native.shots.some(x=>x.startsWith("blue/"+dir+"/")&&x.endsWith("/fade"))&&native.shots.includes("dust/"+dir));
 }
 // Each source F34–44 bisha grant is independently entered by real controls.
 for(const [keys,mode,cost] of [[["i"],"shikai-bisha",100],[["w","i"],"shikai-upper-bisha",100],[["s","i"],"shikai-super-bisha",300]]){
  const s=await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300,"source cancel host ready",30),dir=s.g.r.p1.x<s.g.r.p2.x?1:-1;
  const stamp=await begin(dir);await wait(w=>w.g.r.dashCross&&w.g.r.p1.frame>=34&&w.g.r.p1.frame<=40,"live source F34 dash grant");
  await chord(keys,true);await wait(w=>w.g.r.p1Mode===mode,"actual dash cancel "+mode);await chord(keys,false);
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"actual canceled bisha recovery",35);
  const r=(await rows()).filter(w=>w.world>=stamp),events=r.flatMap(w=>w.events),cancel=events.find(e=>e.type==="shikai-dash-cancel"),req=events.find(e=>e.type===mode+"-request");
  assert(cancel?.frame>=34&&cancel.frame<45&&cancel.into===mode&&req?.grantFrame===cancel.frame&&req.qiBefore===300&&req.qiAfter===300-cost);
  assert(!r.find(w=>w.p1Mode===mode)?.shikaiDashShadow.active);
  console.log(JSON.stringify({cancel:mode,grant:cancel.frame,qi:[req.qiBefore,req.qiAfter],screen:r.some(w=>mode.includes("super")?w.superScreen?.face:w.bishaScreen)}));
 }
}
