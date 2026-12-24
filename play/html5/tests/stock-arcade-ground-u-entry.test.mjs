import test from "node:test";
import assert from "node:assert/strict";
import {enterStockIchigoGroundU} from "../core/stock-ichigo-ground-u.mjs";
import {advanceStockWalkPosition} from "../core/stock-walk.mjs";
test("explicit walking grant spends original old vector; other hosts keep their prior admission",()=>{
 for(const f of [-1,1]){
   const a={id:"ichigo",active:"move",pose:"walk",frame:12,actionState:0,x:500,y:570,vecX:6*f,vecY:0,facing:f,alive:true,grounded:true,inAir:false};
   const moved=advanceStockWalkPosition(a);
   assert.equal(enterStockIchigoGroundU(moved,{skill:true},{actionEnabled:true}),null);
   const u=enterStockIchigoGroundU(moved,{skill:true},{actionEnabled:true,allowWalk:true});
   assert.deepEqual([u.x,u.frame,u.active,u.vecX,u.facing],[500+3*f,274,"ground-u",0,f]);
   for(const v of [{...moved,frame:26},{...moved,vecX:0},{...moved,vecY:1},{...moved,actionState:21},{...moved,inAir:true}])assert.equal(enterStockIchigoGroundU(v,{skill:true},{actionEnabled:true,allowWalk:true}),null);
 }
});
