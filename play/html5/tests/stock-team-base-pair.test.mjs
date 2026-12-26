import test from "node:test";
import assert from "node:assert/strict";
import {isStockTeamExtraBasePair,createStockTeamBasePairContacts} from "../core/stock-team-ichigo-mirror.mjs";
import {createStockTeamBasePairCpu} from "../core/stock-team-candidate-neutral.mjs";
test("extra base-pair admission does not replace the original default team CPU or accept transformations",()=>{
 for (const a of ["ichigo","naruto","naruto_yw","ichigo_zero"])for(const b of ["ichigo","naruto","naruto_xianren","ichigo_neixu"]){
  const allowed=["ichigo:ichigo","naruto:ichigo","naruto:naruto"].includes(a+":"+b);
  assert.equal(isStockTeamExtraBasePair(a,b),allowed);
 }
 const one={id:"naruto",cacheKey:"p1_naruto",pack:{}},two={id:"naruto",cacheKey:"p2_naruto",pack:{}};
 const fake={receipt:{},teams:[[one],[two]]};
 assert.equal(createStockTeamBasePairContacts(fake,one,two,Symbol(),Symbol()),null);
 assert.equal(createStockTeamBasePairCpu(fake,two),null);
});
