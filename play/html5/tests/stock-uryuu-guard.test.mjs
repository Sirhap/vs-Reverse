import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {URYUU_GUARD_PROFILE as profile,readStockGuardBody,createStockGuard,pollStockGuard,stepStockGuardAnimation} from "../core/stock-guard.mjs";
import {uryuuGuard,isUryuuDefenseEntry} from "../core/stock-uryuu-defense.mjs";
const m=JSON.parse(readFileSync(new URL("../assets/stock-uryuu-encounter/manifest.json",import.meta.url),"utf8"));
test("signed #387 961–964 / 967 light guard holds body and real 150 stamina maximum, opposite forms rejected",()=>{
 const a={id:"uryuu",actorSymbol:387,slot:"p2",x:510,y:570,facing:-1,energyMax:150,energy:150,grounded:true,alive:true,pose:"idle"};
 let s=createStockGuard(a,{profile});assert.equal(s.energyMax,150);
 s=pollStockGuard(s,{down:true});for(let i=0;i<9;i++)s=stepStockGuardAnimation(s,{down:true});assert.equal(s.frame,964);assert.equal(s.defenseActive,true);
 const apply=(t,x,y)=>[t[4]+(t[0]*x+t[2]*y)/65536,t[5]+(t[1]*x+t[3]*y)/65536];
 for(const f of [961,962,963,964,967]){const b=m.rows[f].body;assert(b);const r=readStockGuardBody(f,profile),p=apply(m.outer,...apply(b,0,0)),q=apply(m.outer,...apply(b,1319,810));assert.deepEqual([r.x,r.y,r.x+r.width,r.y+r.height].map(n=>+n.toFixed(5)),[...p,...q].map(n=>+(n/20).toFixed(5)));}
 for(const f of [960,965,966,968,985])assert.equal(readStockGuardBody(f,profile),null);
 assert.throws(()=>createStockGuard({...a,actorSymbol:388},{profile}));assert(!isUryuuDefenseEntry({id:"uryuu",reactions:{actor:387},uryuuGuard:{}}));assert(!uryuuGuard.hasGrant({...s,active:"uryuu-guard",uryuuDefenseGrant:{frame:964}}));
});
