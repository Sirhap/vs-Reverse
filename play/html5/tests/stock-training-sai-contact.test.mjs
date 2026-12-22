import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";
import {saiContact} from "../core/stock-training-sai-lane.mjs";
const {ink:frames}=JSON.parse(await readFile(new URL("../assets/stock-sai-assist/timeline.json",import.meta.url)));
const ink={active:true,hitActive:true,frame:5,x:500,y:575,direct:1},v={id:"naruto",x:500,y:570,facing:-1,hpMax:1000,hp:1000,
 active:"move",alive:true,hitGap:0,pose:"idle",grounded:true,cachedBodyFrame:1,frame:1};
test("image extents do not grant an ink hit; reject missed, expired, guarded, lethal and stale-body targets",()=>{
 assert.equal(saiContact(ink,frames,v,true).hpAfter,990);
 for(const d of [{x:650},{active:"guard"},{hp:10},{hitGap:1},{cachedBodyFrame:null},{id:"ichigo"},{y:400}])assert.equal(saiContact(ink,frames,{...v,...d},true),null);
 for(const d of [{frame:4},{frame:21},{frame:25},{active:false}])assert.equal(saiContact({...ink,...d},frames,v,true),null);
 assert.equal(saiContact(ink,frames,v,false),null);
 const normal=saiContact(ink,frames,{...v,x:535},true),flipped=saiContact({...ink,direct:-1},frames,{...v,x:465,facing:1},true);
 assert(Math.abs((normal.hitCenter.x+flipped.hitCenter.x)-1000)<1e-10);assert.equal(normal.hitCenter.y,flipped.hitCenter.y);
});
