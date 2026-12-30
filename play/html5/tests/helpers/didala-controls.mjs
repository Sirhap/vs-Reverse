import assert from "node:assert/strict";

export async function didalaControls({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){
  for(let i=0;i<420;i++){
   const row=await read();
   if(pred(row))return row;
   await p.clock.runFor(18);
  }
  throw Error(label+" "+JSON.stringify((await read()).p2));
 }
 const session=await c.newCDPSession(p);
 async function press(key,pred){
  const touchPoints=[];
  for(const code of [key].flat()){
   const point=await p.locator('#local-duel-controls .p2 button[data-key="'+code+'"]:visible').boundingBox();
   assert(point,code);
   touchPoints.push({id:touchPoints.length+1,x:point.x+point.width/2,y:point.y+point.height/2});
  }
  await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints});
  try{return await wait(pred,key);}
  finally{await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 }
 return {read,wait,press};
}
