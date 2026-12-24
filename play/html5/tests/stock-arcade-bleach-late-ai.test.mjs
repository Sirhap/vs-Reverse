import {test} from "node:test";
import assert from "node:assert/strict";
import {readArcadeBleachFourthNeutralGrant as fourth,readArcadeBleachFifthNeutralGrant as fifth,readArcadeBleachSixthNeutralGrant as sixth,readArcadeBleachSeventhNeutralGrant as seventh,readArcadeBleachEighthNeutralGrant as eighth} from "../core/stock-arcade-candidate-ai.mjs";
// Independent direct 4-corner source bounds, including the highly rotated
// final Aizen range and the actual F5 hollow #2310 (not the half-hollow F4).
const e=[
 [fourth,"kenpachi",136,[-40.4,-43.16351165771484,95.27710037231445,34.4364237121772],458,[5.046292114257812,-194.71981506347657,92.75998382568359,195.50562974531204]],
 [fourth,"ikkaku",153,[6,-29.153684997558592,86.32590942382812,14.204986130353062],478,[-8.303089904785157,-151.38942260742186,140.68823852539063,140.64729671739042]],
 [fourth,"toushirou",148,[-27.35,-40.511967468261716,77.40993957519532,40.52842712402344],432,[6.399382019042969,-150.2889663696289,72.59834899902343,150.3069346519187]],
 [fifth,"ichigo_xuhua",126,[-9.25,-38.3,61.314903259277344,40.5],445,[-26.3,-202.463525390625,190.92953033447267,197.97769775390626]],
 [sixth,"toushirou_wanjie",150,[-17.35,-41.261967468261716,77.40993957519532,40.52842712402344],445,[24.29938201904297,-202.17483367919922,106.6662094116211,180.5548354620114]],
 [sixth,"byakuya_wanjie",154,[-47.45,-54.8,167.92615356445313,56.69975280761719],319,[-71.3,-60.35,157.56774291992187,61.24639739990234]],
 [sixth,"mayuri",145,[-1.25,-34.15719451904297,53.29757461547852,34.43580529745668],397,[101.09938201904296,-134.377490234375,77.69132003784179,42.26493565924464]],
 [seventh,"ulquiorra",118,[-4.65,-49.25,44.679474639892575,23.475860595703125],378,[71.55,-199.05,210.76104888916012,114.56680068969727]],
 [seventh,"yin",151,[-2.3,-42.05,61.268612670898435,17.79908752441406],500,[52.6,-169.7,38.13036270141601,97.13177490234374]],
 [eighth,"aizen",177,[-29.423062896728517,-68.74439697265625,86.97588062870781,58.52051092358306],687,[28.21849594116211,-637.7639244079589,24.80607509042602,1391.7257698456524]]
];
for(const [read,id,j,jBody,u,uBody] of e)test(id+" source marker and rotated grant",()=>{
 for(const [key,frame,bounds] of [["attack",j,jBody],["zhao3",u,uBody]]){
  const v=read(id,key);assert.equal(v.frame,frame);assert.equal(v.breaks,false);assert(Object.isFrozen(v.body));
  for(const [i,k] of ["x","y","width","height"].entries())assert(Math.abs(v.body[k]-bounds[i])<1e-8,k);
 }
 for(const other of [fourth,fifth,sixth,seventh,eighth])if(other!==read)assert.equal(other(id,"attack"),null);
});
test("Aizen actually has an air-special AI marker; other forms retain absent source marker",()=>{
 assert.equal(eighth("aizen","zhao1").frame,519);assert.equal(eighth("aizen","bishaAIR").frame,1139);assert(eighth("aizen","bishaAIR").body.width>1150);
 assert.equal(fifth("ichigo_xuhua","bishaAIR").body,null);assert.equal(sixth("toushirou_wanjie","bishaAIR").body,null);
});
