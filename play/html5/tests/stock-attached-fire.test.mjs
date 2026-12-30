import test from "node:test";
import assert from "node:assert/strict";
import {startStockAttachedFire,stepStockAttachedFire} from "../core/stock-attached-fire.mjs";
test("original #73 follows hurt victim, loops native 1–11, exits 13–22 without teleport",()=>{
 const contact={x:120,y:350},hurt={x:125,y:400,actionState:21};
 let s=startStockAttachedFire(hurt,contact);assert.deepEqual([s.display,s.next,s.x,s.y],[0,0,125,400]);
 const out=[];
 for(let i=0;i<14;i++) {s=stepStockAttachedFire(s,true,{...hurt,x:125+i,y:400-i});out.push(s.display);}
 assert.deepEqual(out,[0,1,2,3,4,5,6,7,8,9,10,11,1,2]);assert.deepEqual([s.x,s.y],[138,387]);
 const frozen=stepStockAttachedFire(s,false,{...hurt,x:150,y:370});assert.deepEqual([frozen.display,frozen.next,frozen.x,frozen.y],[2,3,150,370]);
 let exit=stepStockAttachedFire(frozen,true,{x:160,y:570,actionState:23});assert.deepEqual([exit.display,exit.next,exit.x,exit.y,exit.finished],[13,14,150,370,true]);
 for(let i=14;i<=22;i++){exit=stepStockAttachedFire(exit,true,{x:180,y:570,actionState:0});assert.equal(exit.display,i);assert.deepEqual([exit.x,exit.y],[150,370]);}
 assert.equal(stepStockAttachedFire(exit,true,hurt),null);
});
