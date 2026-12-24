import assert from "node:assert/strict";
import {verifyShikaiJ1} from "./verify-shikai-j1.mjs";
export function recordSelectedShikaiPortrait(){
 const result=[],draw=OffscreenCanvasRenderingContext2D.prototype.drawImage;
 OffscreenCanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const ret=Reflect.apply(draw,this,[im,...a]);
  if(this.canvas.width===110&&this.canvas.height===70&&im instanceof ImageBitmap&&im.width===102&&im.height===64){
   const q=new OffscreenCanvas(102,64).getContext("2d");Reflect.apply(draw,q,[im,0,0]);
   result.push([[8,8],[30,20],[50,30],[70,45],[90,55]].map(([x,y])=>Array.from(q.getImageData(x,y,1,1).data)));
  }return ret;
 };
 window.__selectedShikaiPortrait=result;
}
export async function verifySelectedShikai({p,c,until,down,up,touchCombat,approach}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1500}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const original=[[102,93,128,255],[22,18,22,255],[249,220,204,255],[112,104,138,255],[161,150,172,255]],obsolete=[[67,64,72,255],[27,18,15,255],[245,213,189,255],[168,179,214,255],[155,172,207,255]];
 const pixels=await p.evaluate(()=>__selectedShikaiPortrait);assert(pixels.some(x=>JSON.stringify(x)===JSON.stringify(original)));assert(!pixels.some(x=>JSON.stringify(x)===JSON.stringify(obsolete)));
 await wait(idle,"original direct Shijie stands");
 await down("d");await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="walk"&&w.g.r.p1.vecX===9,"source direct Shijie walk");await up("d");await wait(idle,"direct walk returned");
 const cdp=touchCombat?await c.newCDPSession(p):null;
 if(cdp){const boxes=await Promise.all(["J","K"].map(k=>p.locator('#local-duel-controls [data-key="Key'+k+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
 else{await down("j");await down("k");}
 await wait(w=>w.g.r.held.j&&w.g.r.held.k,"real forbidden re-transformation chord");
 if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await up("k");await up("j");}await wait(w=>idle(w)&&!w.g.r.held.j&&!w.g.r.held.k,"no fake re-transformation and actual release");
 await verifyShikaiJ1({p,until,down,up});await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"direct opponent healed",30);
 await approach();await p.keyboard.down("Numpad1");await wait(w=>w.g.r.p2.pose==="attack","real opponent strikes direct role");await p.keyboard.up("Numpad1");
 await wait(w=>w.g.r.p1.hp===980&&w.g.r.p1.frame===950,"direct Shijie receives original Naruto contact");await wait(w=>idle(w)&&w.g.r.p1.hp===1000,"direct role recovered",30);
 const r=await rows();assert(r.every(w=>w.p1.fighterId==="rukia_shijie"&&w.p1.actorSymbol===952&&w.p1.outerFrame===3));
 assert(!r.some(w=>w.p1Mode==="wankai"||w.events.some(e=>e.type==="wankai-request"||e.type==="wankai-handoff")));
 assert(r.some(w=>w.p1Mode==="shikai-jump"&&w.p1.frame===58&&w.p1.y<570));
 console.log(JSON.stringify({trueSelectedShikai:true,fighterId:"rukia_shijie",outerFrame:3,actorSymbol:952,portraitPixels:original,firstJ:[155,970],received:[950,980],noTransform:true,walk:9,jump:58}));
}
