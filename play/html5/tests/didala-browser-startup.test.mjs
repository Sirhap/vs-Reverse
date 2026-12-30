import assert from "node:assert/strict";
import test from "node:test";
import {startDidalaContext} from "./helpers/didala-evidence.mjs";

const stall=()=>new Promise(()=>{});

test("close stalled Chrome before starting a second context",async()=>{
 const events=[];
 const launch=async()=>{
  events.push("launch");
  return {
   newContext:events.length===1?stall:async()=>"ready",
   close:async()=>events.push("close")
  };
 };
 const {context}=await startDidalaContext(launch,{},10);
 assert.equal(context,"ready");
 assert.deepEqual(events,["launch","close","launch"]);
});

test("a second context timeout fails and closes both browsers",async()=>{
 let closed=0;
 const launch=async()=>({newContext:stall,close:async()=>closed++});
 await assert.rejects(startDidalaContext(launch,{},10),/context creation timed out/);
 assert.equal(closed,2);
});

test("context errors other than timeout propagate without retry",async()=>{
 let closed=0;
 const launch=async()=>({
  newContext:async()=>{throw Error("invalid options");},
  close:async()=>closed++
 });
 await assert.rejects(startDidalaContext(launch,{},10),/invalid options/);
 assert.equal(closed,1);
});
