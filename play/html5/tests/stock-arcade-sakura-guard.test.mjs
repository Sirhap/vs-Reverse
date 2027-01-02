import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {ARCADE_ENEMY_GUARD_PROFILES,createStockGuard,pollStockGuard,stepStockGuardAnimation,readStockGuardBody,isStockArcadeEnemyGuard,applyStockGuardContact} from "../core/stock-guard.mjs";
const root=new URL("../assets/stock-sakura-guard/",import.meta.url);
const manifest=JSON.parse(await readFile(new URL("manifest.json",root)));
const actor={id:"sakura",actorSymbol:629,x:400,y:570,facing:-1,grounded:true,alive:true,hp:500,hpMax:500,energy:100,pose:"idle"};
const down={down:true};
test("Sakura exact signed original F908/F911/F915, work-independent guard timing and original marker",()=>{
 const p=ARCADE_ENEMY_GUARD_PROFILES.sakura;
 assert(p);assert.deepEqual([p.actorSymbol,p.start,p.hold,p.recovery,p.defenseType,p.speed],[629,908,911,915,1,6]);
 assert.deepEqual([manifest.actor,manifest.start,manifest.hold,manifest.recovery],[629,908,911,915]);
 assert.equal(manifest.cells[534].bitmap,533);assert.equal(manifest.cells[536].bitmap,535);
 const b=awaitReadBody(p);
 assert.deepEqual(b,{x:-11.35,y:-44.014599609375,width:21.665001678466798,height:44.74601551797241});
 let s=pollStockGuard(createStockGuard(actor,{profile:p}),down);
 assert.equal(s.frame,908);assert.equal(s.defenseActive,false);
 for(let i=0;i<3;i++)s=stepStockGuardAnimation(pollStockGuard(s,down),down);
 assert.equal(s.frame,911);assert.equal(s.defenseActive,true);assert(isStockArcadeEnemyGuard({...s,active:"guard"}));
 assert.throws(()=>createStockGuard({...actor,actorSymbol:548},{profile:p}));
 const vo={id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false};
 const blocked=applyStockGuardContact(s,Object.freeze({kind:"block",hpBefore:500,hpAfter:498,chip:2,energyBefore:s.energy,energyAfter:s.energy-8,victimQiGain:3.2,hitVO:vo,hitGap:4,holdAnimation:5,vectorX:3,dampingX:1}));
 assert(blocked);assert.equal(blocked.hp,498);assert.equal(blocked.energy,s.energy-8);assert.equal(blocked.hitGap,4);assert.equal(blocked.qi,3.2);
});
function awaitReadBody(p){return readStockGuardBody(908,p);}
test("original source manifest and original atlas are fixed, no additional actor audio",async()=>{
 assert.equal(manifest.source,"8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099");
 assert.deepEqual(manifest.frames.slice(0,8),[534,534,536,536,536,536,536,534]);
 assert.equal(manifest.frames[9],536);assert.equal(manifest.audio,undefined);
 const png=await readFile(new URL("guard.png",root));assert.equal(createHash("sha256").update(png).digest("hex"),manifest.atlas.sha256);
 assert.deepEqual([manifest.atlas.width,manifest.atlas.height],[30,99]);
});
