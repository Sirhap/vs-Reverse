import test from "node:test";
import assert from "node:assert/strict";
import {source} from "../core/original-stock-team-extra-ai-data.mjs";
import {readStockTeamExtraNeutralGrant as grant,readArcadeBleachSecondNeutralGrant as second,readArcadeBleachThirdNeutralGrant as third} from "../core/stock-arcade-candidate-ai.mjs";

const expected={
 ichigo:[642,127,"skill1"],rukia:[499,149,"zhao2"],rukia_shijie:[952,151,"zhao2"],
 didala:[524,125,"zhao2"],grimmjow:[515,133,"zhao2"],
 ichigo_neixu:[729,174,"zhao1"],ichigo_xuhua_half:[1855,148,"skill1"],
 kakashi_sw:[551,145,"zhao2"],kenshin:[618,156,"skill2"],
 naruto_yw:[1302,132,"skill2"],obito:[449,134,"zhao3"],
 orihime:[503,367,"zhao2"],sasuke_zy:[966,132,"zhao2"],
 soifon:[492,374,"zhao2"]
};
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
test("Fourteen independent legal source forms retain exactly their own ground AImain and break grants",()=>{
 assert.deepEqual(Object.keys(source).sort(),Object.keys(expected).sort());
 for(const [id,[actor,frame,breaker]] of Object.entries(expected)){
  assert.equal(source[id].actor,actor);
  assert(Object.isFrozen(source[id])&&Object.isFrozen(source[id].skills));
  assert.equal(grant(id,"attack").frame,frame);
  assert.deepEqual(Object.keys(source[id].skills),keys);
  assert.deepEqual(keys.filter(key=>grant(id,key).breaks),[breaker]);
  for(const key of keys){
   const r=grant(id,key);assert(Number.isInteger(r.frame)&&r.frame>0);
   assert(Object.isFrozen(r)&&Object.isFrozen(r.body));
   assert(r.body.width>0&&r.body.height>0);
  }
 }
 assert.equal(grant("sasuke","attack"),null);
 assert.equal(grant("naruto","attack"),null);
 assert.equal(grant("ichigo_zero","attack"),null);
 assert.equal(grant("soifon","attackAIR"),null);
});
test("Original Deidara signed nested marker bounds, no guessed common fighter radius",()=>{
 const body=grant("didala","attack").body;
 assert.equal(body.x,4.2);
 assert(Math.abs(body.y-((-478+(9-500)*65582/65536)/20))<1e-9);
 assert(Math.abs(body.width-(37656*1319/65536/20))<1e-9);
 assert(Math.abs(body.height-(65582*41314*810/65536**2/20))<1e-9);
 assert.notDeepEqual(body,grant("grimmjow","attack").body);
});

test("Base Ichigo, Gigai Rukia and Shikai Rukia use distinct actual signed root forms and nested markers",()=>{
 const [i,r,sh]=["ichigo","rukia","rukia_shijie"].map(id=>grant(id,"attack").body);
 assert.equal(i.x,(20+10-185)/20);assert.equal(r.x,(-11+10-326)/20);assert.equal(sh.x,(-11+10+154)/20);
 assert(Math.abs(r.width-sh.width)<1e-9);assert.notEqual(i.width,r.width);
 assert.notDeepEqual(grant("rukia","skill1").body,grant("rukia_shijie","skill1").body);
 assert.equal(grant("ichigo","skill1").frame,186);assert.equal(grant("rukia","zhao2").frame,385);assert.equal(grant("rukia_shijie","zhao2").frame,442);
});

test("Team ground-only overlap cannot replace previously signed Arcade air/super grants",()=>{
 for(const [id,arcade] of [["ichigo",second],["rukia",second],["rukia_shijie",third]]){
  for(const key of keys)assert.deepEqual(grant(id,key),arcade(id,key));
  assert.equal(grant(id,"bishaSuper"),null);
  assert(arcade(id,"bishaSuper"));
 }
 assert.equal(grant("rukia","bishaAIR"),null);
 assert.equal(second("rukia","bishaAIR").body,null);
});
