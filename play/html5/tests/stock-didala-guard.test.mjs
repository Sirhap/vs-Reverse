import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DIDALA_GUARD_PROFILE,readStockGuardBody} from "../core/stock-guard.mjs";

const manifest=JSON.parse(readFileSync(new URL("../assets/stock-didala-reactions/manifest.json",import.meta.url),"utf8"));
const fixed=65536,twips=20;
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/fixed+tx/twips,(b*x+d*y)/fixed+ty/twips];
function manifestBody(frame){
 const mark=manifest.rows[String(frame)]?.[1];
 assert(mark,"manifest bdmn marker "+frame);
 const corners=[[0,0],[1319/twips,0],[0,810/twips],[1319/twips,810/twips]].map(([x,y])=>point(manifest.outer,...point(mark,x,y)));
 const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
 return {x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y};
}
test("Didala original F883/F890 guard body matches signed reactions manifest",()=>{
 assert.equal(manifest.schema,"didala-reactions/v1");
 assert.equal(manifest.actor,524);
 assert.deepEqual([DIDALA_GUARD_PROFILE.fighterId,DIDALA_GUARD_PROFILE.actorSymbol,DIDALA_GUARD_PROFILE.defenseType,DIDALA_GUARD_PROFILE.speed,DIDALA_GUARD_PROFILE.start,DIDALA_GUARD_PROFILE.hold,DIDALA_GUARD_PROFILE.recovery],["didala",524,1,10,883,886,890]);
 const expected=manifestBody(883);
 assert(expected.width>0&&expected.height>0&&Number.isFinite(expected.y)&&expected.y>-100);
 for(let frame=883;frame<=906;frame++)assert.deepEqual(manifestBody(frame),expected);
 for(const frame of [883,884,885,886,890]){
  const body=readStockGuardBody(frame,DIDALA_GUARD_PROFILE);
  assert(body&&["x","y","width","height"].every(k=>Math.abs(body[k]-expected[k])<1e-9));
 }
 for(const frame of [887,888,889,891,906])assert.equal(readStockGuardBody(frame,DIDALA_GUARD_PROFILE),null);
});
