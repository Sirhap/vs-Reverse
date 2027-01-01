import test from "node:test";
import assert from "node:assert/strict";
import {publishStockEvidenceGeneration,readStockEvidenceHistory} from "../core/stock-evidence-generations.mjs";

test("Native witness getter identity stays unchanged across a validated stage replacement",()=>{
  const page={},name="bvnLocalDuelEvidence";
  let first=Object.freeze({round:2,tick:500});
  assert.equal(publishStockEvidenceGeneration(page,name,()=>first),1);
  const descriptor=Object.getOwnPropertyDescriptor(page,name);
  assert.equal(descriptor.configurable,false);
  assert.equal(descriptor.set,undefined);
  assert.equal(page[name],first);
  const fresh=Object.freeze({round:1,tick:0});
  assert.equal(publishStockEvidenceGeneration(page,name,()=>fresh),2);
  assert.equal(Object.getOwnPropertyDescriptor(page,name).get,descriptor.get);
  assert.equal(page[name],fresh);
  assert.deepEqual(readStockEvidenceHistory(page,name),{generation:2,past:[{generation:1,receipt:first}]});
  first=Object.freeze({round:3,tick:700});
  assert.deepEqual(readStockEvidenceHistory(page,name).past[0].receipt,{round:2,tick:500});
});

test("Evidence channels and pages are isolated; history retains only the last two",()=>{
  const duel="bvnLocalDuelEvidence",select="bvnCharacterSelectEvidence",page={},other={};
  for(let i=1;i<5;i++)publishStockEvidenceGeneration(page,duel,()=>i);
  publishStockEvidenceGeneration(page,select,()=>"fighter");
  publishStockEvidenceGeneration(other,duel,()=>"another");
  assert.equal(page[duel],4);
  assert.equal(page[select],"fighter");
  assert.equal(other[duel],"another");
  assert.deepEqual(readStockEvidenceHistory(page,duel).past.map(x=>x.generation),[2,3]);
  assert.throws(()=>publishStockEvidenceGeneration(page,"unexpectedGlobal",()=>null),TypeError);
});

test("Exact R5, R4, R3 and R2 native witness channels remain distinct read-only providers",()=>{
  const page={},r3="bvnStockBleachThirdIntro",r2="bvnStockBleachSecondIntro",r4="bvnStockBleachFourthIntro",r5="bvnStockBleachFifthIntro";
  publishStockEvidenceGeneration(page,r2,()=>Object.freeze({index:1}));
  assert.equal(publishStockEvidenceGeneration(page,r3,()=>Object.freeze({index:2})),1);
  assert.equal(publishStockEvidenceGeneration(page,r4,()=>Object.freeze({index:3})),1);
  assert.equal(publishStockEvidenceGeneration(page,r5,()=>Object.freeze({index:4})),1);
  assert.equal(page[r5].index,4);assert.equal(page[r2].index,1);assert.equal(page[r3].index,2);assert.equal(page[r4].index,3);
  assert.equal(Object.getOwnPropertyDescriptor(page,r3).set,undefined);
  assert.equal(Object.getOwnPropertyDescriptor(page,r4).set,undefined);
  assert.equal(Object.getOwnPropertyDescriptor(page,r5).set,undefined);
  assert.throws(()=>publishStockEvidenceGeneration(page,"bvnStockBleachSixthIntro",()=>null),TypeError);
});
