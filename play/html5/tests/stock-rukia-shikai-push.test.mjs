import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {readStockRukiaPush} from "../core/stock-rukia-body-pair.mjs";
test("after the actual transform a walking #952 applies the original 2:3 mass split against #737; no cross or forged body",()=>{
 let s=create({training:true,allowWanKai:true,allowDash:true,allowJ1Guard:true});const initialTargetX=s.p2.x,req={attack:true,jump:true},events=[];
 function go(a={},b={}){const q=step(s,{p1:a,p2:b},{animation:s.tick%2===1});s=q.state;events.push(...q.receipt.events);return q.receipt;}
 go(req);for(let i=0;i<220&&s.p1.phase!=="idle";i++)go();
 for(let i=0;i<100;i++)go({right:true});
 const all=events.filter(e=>e.type==="shikai-body-push");assert(all.length>10);assert(s.p1.x<s.p2.x);assert(s.p2.x>initialTargetX);
 assert(all.every(e=>e.dxA<0&&e.dxB>0&&Math.abs(e.dxA/e.dxB+3)<1e-8));assert.equal(readStockRukiaPush({...s.p1},s.p2,{p2Mode:"idle",p2Warm:true,p1Wall:false,p2Wall:false}),null);
});
