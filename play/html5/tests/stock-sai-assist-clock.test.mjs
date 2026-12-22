import test from "node:test";import assert from "node:assert/strict";
import {createSai,stepSai,createSaiInk,stepSaiInk,grantSaiSpeed,stepSaiSpeed} from "../core/stock-sai-assist-clock.mjs";
test("Sai's actor and one-shot target-X ink have independent clocks",()=>{
 let a=createSai({ownerId:"p1",x:460,y:570,direct:-1}),ink=null;
 assert.equal(a.x,490);const events=[...a.events];
 for(let f=3;f<=54;f++){
  assert.equal(stepSai(a,{animation:false}).frame,f-1);
  const source=f>=16&&f<=30?"effect":"world";
  assert.equal(stepSai(a,{animation:true,source:source==="world"?"effect":"world"}).frame,f-1);
  a=stepSai(a,{animation:true,source,target:{x:510+f,y:400}});
  events.push(...a.events);if(f===32)ink=createSaiInk(a.events[0]);
 }
 assert.deepEqual(events.map(e=>[e.type,e.frame]),[["portal",2],["bisha",15],["speed",15],["restore",30],["ink",32],["shine",33],["sound",33],["portal",54],["remove",54]]);
 assert.equal(a.active,false);assert.equal(ink.x,542);assert.equal(ink.y,575);
 for(let f=1;f<=27;f++){assert.equal(ink.frame,f);assert.equal(ink.active,f<27);assert.equal(ink.hitActive,5<=f&&f<=20);
  assert.equal(ink.visible,f<=22);assert.equal(ink.x,542);ink=stepSaiInk(ink,true);}
 assert.throws(()=>createSaiInk({type:"ink",frame:32,x:10,y:10,direct:1}));
});
test("speed grant does not stack, expires only on the owner's 300 running callbacks",()=>{
 let a=grantSaiSpeed(null,"p1",7);assert.equal(a.value,12);
 assert.equal(stepSaiSpeed(a,"p2",true),a);assert.equal(stepSaiSpeed(a,"p1",false),a);
 for(let i=0;i<88;i++)a=stepSaiSpeed(a,"p1",true);a=grantSaiSpeed(a,"p1",a.value);assert.equal(a.value,12);
 for(let i=0;i<299;i++)a=stepSaiSpeed(a,"p1",true);assert.equal(a.value,12);a=stepSaiSpeed(a,"p1",true);assert.equal(a.value,7);
});
