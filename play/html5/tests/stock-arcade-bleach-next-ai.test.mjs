import {test} from "node:test";
import assert from "node:assert/strict";
import {readArcadeBleachSecondNeutralGrant as second,readArcadeBleachThirdNeutralGrant as third} from "../core/stock-arcade-candidate-ai.mjs";
// Direct SWF AImain F2 four-corner world bounds from the separately pinned
// original F2 #642/#499/#696 and F3 #1168/#952 or F2 #640 source placements.
const expected=[
 [second,"ichigo",127,[-7.75,-38,61.314903259277344,40.5],368,[15.3,-219.17816238403321,171.21376495361326,176.89233474731446]],
 [second,"rukia",149,[-16.35,-37.75,71.32373352050782,40.5],440,[-4.55,-175.2781623840332,152.2195022583008,159.13156204223634]],
 [second,"renji",131,[15.5,-37.50986175537109,107.49882202148437,40.52842712402344],380,[5.609043884277344,-57.123619079589844,170.934797668457,63.721909360447896]],
 [third,"ichigo_wanjie",145,[-9.25,-38.35,61.314903259277344,40.5],427,[-26.3,-202.513525390625,190.92953033447267,197.97769775390626]],
 [third,"rukia_shijie",151,[7.65,-38.75,71.3237335205078,40.5],492,[-5.45,-190.05559158325195,191.06891250610352,197.20721511840821]],
 [third,"byakuya",131,[-8.25,-57.8,61.314903259277344,56.69975280761719],383,[-24.3,-191.463525390625,190.92953033447267,197.97893371582032]]
];
for(const [read,id,j,jBody,u,uBody] of expected)test(id+" actual separately sourced ground and rotated AI marker",()=>{
 for(const [key,frame,bounds] of [["attack",j,jBody],["zhao3",u,uBody]]){
  const v=read(id,key);assert.equal(v.frame,frame);assert.equal(v.breaks,false);assert(Object.isFrozen(v)&&Object.isFrozen(v.body));
  for(const [i,k] of ["x","y","width","height"].entries())assert(Math.abs(v.body[k]-bounds[i])<1e-8,k);
 }
 assert.equal((read===second?third:second)(id,"attack"),null);
});
test("missing source labels and blank AI markers remain missing; break flags use original getHitVOLike",()=>{
 assert.equal(second("renji","bisha").body,null);assert.equal(second("rukia","bishaUp"),null);
 assert.equal(second("rukia","bishaAIR").body,null);assert.equal(third("byakuya","bishaAIR").body,null);
 assert.equal(second("ichigo","skill1").breaks,true);assert.equal(second("rukia","zhao2").breaks,true);
 assert.equal(second("renji","bishaSuper").breaks,true);assert.equal(third("ichigo_wanjie","skill1").breaks,true);
 assert.equal(third("rukia_shijie","zhao2").breaks,true);assert.equal(third("byakuya","bishaSuper").breaks,true);
});
