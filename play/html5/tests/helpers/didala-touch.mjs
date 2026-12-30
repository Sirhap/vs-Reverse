import assert from "node:assert/strict";

export async function exerciseDidalaTouch({p,c}){
 const session=await c.newCDPSession(p);
 const send=(type,touchPoints)=>session.send("Input.dispatchTouchEvent",{type,touchPoints});
 const buttons="#local-duel-controls .p2 button";
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1).p2);
 async function wait(pred,label){
  for(let i=0;i<350;i++){
   const a=await read();
   if(pred(a))return;
   await p.clock.runFor(20);
  }
  throw Error(label+" "+JSON.stringify(await read()));
 }
 for(const [width,height] of [[844,390],[390,844]]){
  await p.setViewportSize({width,height});
  await p.clock.runFor(120);
  const points=await p.locator(buttons+":visible").evaluateAll(nodes=>Object.fromEntries(nodes.map(b=>{
   const {x,y,width,height}=b.getBoundingClientRect();
   const cx=x+width/2,cy=y+height/2;
   if(x<0||y<0||x+width>innerWidth||y+height>innerHeight||document.elementFromPoint(cx,cy)!==b)throw Error(b.dataset.key+" outside or obscured");
   return [b.dataset.key,{x:cx,y:cy}];
  })));
  assert.deepEqual(Object.keys(points).sort(),["ArrowDown","ArrowLeft","ArrowRight","ArrowUp","Numpad1","Numpad2","Numpad3","Numpad4"]);
  if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE+"-"+width+".png"});
  for(const [direction,action,frame] of [["ArrowDown","Numpad4",334],["ArrowUp","Numpad4",380],["ArrowDown","Numpad1",215],["ArrowUp","Numpad1",250],[null,"Numpad4",301]]){
   await wait(a=>a.pose==="idle","not idle");
   const fingers=[direction,action].filter(Boolean).map((key,i)=>({id:i+1,...points[key]}));
   await send("touchStart",fingers);
   await wait(a=>a.frame===frame||a.frame===frame+1,"touch "+frame);
   await send("touchEnd",[]);
   await wait(a=>a.pose==="idle","recovery "+frame);
   await p.clock.runFor(100);
   assert.equal((await read()).pose,"idle");
  }
  console.log(width,height,"Didala touch directions, skill and release passed");
 }
 await p.setViewportSize({width:844,height:390});
 await p.clock.runFor(120);
}
