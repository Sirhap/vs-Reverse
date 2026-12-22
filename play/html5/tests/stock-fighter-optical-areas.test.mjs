import test from "node:test";
import assert from "node:assert/strict";
import {createStockFighterOpticalAreas} from "../core/stock-fighter-optical-areas.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
test("native bdmn optical rows agree with the separately extracted hit-profile at all first-J phases and mirrors",()=>{
 const read=createStockFighterOpticalAreas();
 for(const [id,frames] of [["ichigo",[1,127,131,138]],["naruto",[1,128,132,133,139]]])for(const frame of frames)for(const facing of [1,-1]){
  const b=readStockFirstJFrame(id,frame).body, x=346,y=570;
  assert.deepEqual(read([{id,frame,x,y,facing}]),[{x:x+(facing===1?b.x:-b.x-b.width),y:y+b.y,width:b.width,height:b.height}]);
 }
});
test("getArea holds the last measured Rectangle on authored markerless frames, never reuses one from another fighter",()=>{
 const read=createStockFighterOpticalAreas();const a={id:"ichigo",x:300,y:570,facing:1,frame:618};
 const [saved]=read([a]);assert(saved);assert.deepEqual(read([{...a,frame:619,x:400}]),[saved]);
 assert.deepEqual(read([{...a,id:"rukia",frame:257}]),[null]);
 assert.deepEqual(read([{...a,id:"unknown"}]),[null]);
});
