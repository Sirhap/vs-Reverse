import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasStockAirStrikeGrant} from "../core/jump-preview-state.mjs";
import {stepKenshinAir,sampleKenshinAir} from "../core/stock-kenshin-air.mjs";
const read=name=>readFileSync(new URL("../assets/stock-kenshin-air/"+name,import.meta.url));
const sha=data=>createHash("sha256").update(data).digest("hex");

test("normal Kenshin #618: every exported aerial BDMN, attack window, child and SoundInfo",()=>{
 const data=read("manifest.json"),pack=JSON.parse(data);
 assert.equal(sha(data),"971ecb478290245bc32caf05f42b9ae44d0a2df5e6bcdf79f65e854d38138b16");
 assert.equal(pack.actor,618);assert.deepEqual(pack.outer,[65536,0,0,65582,-10,-469]);
 assert.equal(pack.children[83].length,10);
 assert.equal(Object.keys(pack.rows).length,61);
 for(const [frame,[layers,body,attack]] of Object.entries(pack.rows)){
  assert.deepEqual(body,[26463,0,0,72356,-315,-416]);
  const expected=frame>=83&&frame<90?[80688,0,0,133860,-692,-713]:
   frame>=110&&frame<=126?[43052,0,0,62992,-129,-564]:
   frame>=128&&frame<130?[139400,0,0,110519,-348,-856]:null;
  assert.deepEqual(attack,expected,"attack F"+frame);
  assert(layers.length>0);
  for(const [symbol] of layers)for(const [leaf] of pack.children[symbol])assert(pack.cells[leaf]);
 }
 for(const asset of [pack.atlas,...Object.values(pack.audio)])assert.equal(sha(read(asset.path)),asset.sha256);
 assert.deepEqual(Object.values(pack.audio).map(x=>[x.id,x.hz,x.count,x.in44??0,x.out44??0]),
  [[39,44100,8064,0,5286],[57,11025,7488,6200,0],[60,11025,6345,0,0],[90,11025,9216,0,0]]);
});
test("one signed airborne grant, no copied grant or unsigned attack",()=>{
 let move=createJumpPreviewState(createStockWalk("kenshin",{x:500,y:570,facing:1}));
 for(let world=1;world<25;world++)move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,airJumpEnabled:true});
 assert(hasStockAirStrikeGrant(move,"kenshin"));assert.equal(move.jumpState.airHitTimes,1);
 assert(!hasStockAirStrikeGrant({...move},"kenshin"));
 assert(!hasStockAirStrikeGrant(move,"kenshin_bdz"));
 const a={...move.actor,slot:"p2",actorSymbol:618,alive:true,active:"move",move};
 assert.equal(stepKenshinAir({},a,{attack:true},{}),null);
 assert.equal(sampleKenshinAir({},a,{}),null);
});
